// Index benchmark: proves the indexes in db/migrations/005_indexes.sql make the busy queries faster.
//
// 1. fills the database with fake "bench_" students, battles, answers, cell history, eggs and mail
// 2. runs each query WITHOUT the indexes, then WITH them, using EXPLAIN ANALYZE (median of 5 runs)
// 3. prints a table you can paste into docs/db/INDEXES.md or the slides
// 4. deletes the fake data again (indexes stay, exactly as the migration made them)
//
// Usage:  npm run bench:indexes -- --yes [--students 2000] [--answers 300000] [--keep]
// ⚠ Run it on YOUR OWN database branch, never on production: it writes a lot of rows.
import { readFileSync } from 'node:fs'
import pg from 'pg'
try { process.loadEnvFile() } catch { /* no .env file: use the real environment */ }

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? Number(args[i + 1]) : def }
const STUDENTS = opt('students', 2000)
const ANSWERS = opt('answers', 300000)
const KEEP = args.includes('--keep')
const url = process.env.DATABASE_URL
if (!url) { console.error('DATABASE_URL is not set (put it in .env)'); process.exit(1) }
if (!args.includes('--yes')) {
  console.error(`This writes ~${(ANSWERS + STUDENTS * 40).toLocaleString()} rows into ${new URL(url).hostname}.\nUse your own database branch, then run again with --yes`)
  process.exit(1)
}
const db = new pg.Client({ connectionString: url, ssl: /localhost|host=\/|\/tmp/.test(url) ? false : { rejectUnauthorized: false } })
await db.connect()
const q = (sql, p) => db.query(sql, p)

const INDEX_SQL = readFileSync(new URL('../db/migrations/005_indexes.sql', import.meta.url), 'utf8')
const INDEXES = [...INDEX_SQL.matchAll(/CREATE INDEX IF NOT EXISTS (\w+)/g)].map((m) => m[1])

/* ---------- 1. fake data ---------- */
console.log(`Seeding ${STUDENTS} students and ${ANSWERS.toLocaleString()} answers...`)
await q(`DELETE FROM students WHERE username LIKE 'bench\\_%'`)
const species = (await q(`SELECT id FROM pet_species ORDER BY id LIMIT 1`)).rows[0].id
const stage = (await q(`SELECT id FROM story_stages ORDER BY chapter_id, ord LIMIT 1`)).rows[0].id
await q(`INSERT INTO students (username, nickname, password_hash, cells)
  SELECT 'bench_' || g, 'bench' || g, 'x', 0 FROM generate_series(1, $1) g`, [STUDENTS])
await q(`INSERT INTO pets (student_id, species_id, nickname, is_partner, born_on)
  SELECT id, $1, 'bench', true, current_date FROM students WHERE username LIKE 'bench\\_%'`, [species])
// one battle per 10 answers, spread over the bench students
await q(`CREATE TEMP TABLE bs AS SELECT row_number() OVER (ORDER BY s.id) AS n, s.id AS sid, p.id AS pid
  FROM students s JOIN pets p ON p.student_id = s.id WHERE s.username LIKE 'bench\\_%'`)
await q(`CREATE TEMP TABLE bb AS SELECT gen_random_uuid() AS id, b.sid, b.pid, g AS n
  FROM generate_series(1, $1) g JOIN bs b ON b.n = 1 + (g % $2)`, [Math.ceil(ANSWERS / 10), STUDENTS])
await q(`INSERT INTO battles (id, student_id, stage_id, pet_id, phase, energy, max_energy, gauge, started_at, finished_at)
  SELECT id, sid, $1, pid, 'WON', 100, 100, 100, now() - (n || ' minutes')::interval, now() FROM bb`, [stage])
await q(`CREATE TEMP TABLE qq AS SELECT row_number() OVER (ORDER BY id) AS n, id, category_id FROM questions WHERE status = 'approved'`)
const nq = (await q(`SELECT count(*)::int n FROM qq`)).rows[0].n
await q(`INSERT INTO battle_turns (battle_id, student_id, turn_no, actor, question_id, category_id, is_correct, effect, created_at)
  SELECT b.id, b.sid, t, 'PET', qq.id, qq.category_id, random() < 0.7, 'DAMAGE', now() - ((b.n * 10 + t) || ' seconds')::interval
  FROM bb b CROSS JOIN generate_series(1, 10) t JOIN qq ON qq.n = 1 + ((b.n * 7 + t * 13) % $1)`, [nq])
await q(`INSERT INTO cell_ledger (student_id, delta, reason, balance)
  SELECT sid, 5, 'MAIL_CLAIM', g * 5 FROM bs CROSS JOIN generate_series(1, 20) g`)
await q(`INSERT INTO eggs (student_id, rarity_id, source, hatched_at, nest_slot)
  SELECT sid, 'common', 'STORY', CASE WHEN g <= 8 THEN now() END, NULL FROM bs CROSS JOIN generate_series(1, 10) g`)
await q(`INSERT INTO reward_mail (student_id, title, amount, claimed_at)
  SELECT sid, 'bench', 5, CASE WHEN g <= 8 THEN now() END FROM bs CROSS JOIN generate_series(1, 10) g`)
const me = (await q(`SELECT sid FROM bs WHERE n = $1`, [Math.ceil(STUDENTS / 2)])).rows[0].sid

/* ---------- 2. the queries (same SQL as the app) ---------- */
const QUERIES = [
  { name: 'Admin question list (accuracy per question)', table: 'battle_turns', sql: `SELECT q.id,
      (SELECT round(100.0*avg(t.is_correct::int))::int FROM battle_turns t WHERE t.question_id=q.id) AS accuracy,
      (SELECT count(*)::int FROM battle_turns t WHERE t.question_id=q.id) AS answered FROM questions q` },
  { name: 'Accuracy per DIMC category', table: 'battle_turns', sql: `SELECT c.id,
      (SELECT round(100.0*avg(t.is_correct::int))::int FROM battle_turns t WHERE t.category_id=c.id) FROM question_categories c` },
  { name: "A student's cell history (newest 30)", table: 'cell_ledger', sql: `SELECT delta, reason, balance FROM cell_ledger WHERE student_id=${me} ORDER BY id DESC LIMIT 30` },
  { name: "A student's unhatched eggs", table: 'eggs', sql: `SELECT * FROM eggs WHERE student_id=${me} AND hatched_at IS NULL ORDER BY nest_slot NULLS LAST, id` },
  { name: 'Unread mail badge', table: 'reward_mail', sql: `SELECT count(*) FROM reward_mail WHERE student_id=${me} AND claimed_at IS NULL` },
]

// the scan type Postgres used on the query's main table (Seq Scan / Index Scan / Index Only Scan / Bitmap ...)
function scanOn(plan, table) {
  const found = []
  const walk = (n) => {
    if (n['Relation Name'] === table) {
      // a Bitmap Heap Scan gets its index from the Bitmap Index Scan under it
      const idx = n['Index Name'] ?? n.Plans?.find((c) => c['Index Name'])?.['Index Name']
      found.push(n['Node Type'] + (idx ? ` (${idx})` : ''))
    }
    ;(n.Plans ?? []).forEach(walk)
  }
  walk(plan)
  return [...new Set(found)].join(', ') || '-'
}
async function measure() {
  await q('ANALYZE')
  const out = []
  for (const x of QUERIES) {
    const times = []
    let scan = ''
    for (let i = 0; i < 6; i++) {
      const plan = (await q(`EXPLAIN (ANALYZE, FORMAT JSON) ${x.sql}`)).rows[0]['QUERY PLAN'][0]
      if (i > 0) times.push(plan['Execution Time'])        // first run only warms the cache
      scan = scanOn(plan.Plan, x.table)
    }
    times.sort((a, b) => a - b)
    out.push({ ms: times[Math.floor(times.length / 2)], scan })
  }
  return out
}

/* ---------- 3. without vs with ---------- */
for (const i of INDEXES) await q(`DROP INDEX IF EXISTS ${i}`)
console.log('Measuring WITHOUT the 005 indexes...')
const before = await measure()
await q(INDEX_SQL)
console.log('Measuring WITH the 005 indexes...')
const after = await measure()

const rows = (await q(`SELECT (SELECT count(*) FROM battle_turns)::int turns, (SELECT count(*) FROM cell_ledger)::int ledger,
  (SELECT count(*) FROM eggs)::int eggs, (SELECT count(*) FROM reward_mail)::int mail`)).rows[0]
const f = (ms) => (ms < 1 ? ms.toFixed(2) : ms.toFixed(1)) + ' ms'
console.log(`\nData: ${rows.turns.toLocaleString()} answers · ${rows.ledger.toLocaleString()} cell history rows · ${rows.eggs.toLocaleString()} eggs · ${rows.mail.toLocaleString()} mails\n`)
console.log('| Query | Without index | With index | Faster | Plan without → with |')
console.log('|---|---:|---:|---:|---|')
QUERIES.forEach((x, i) => {
  const b = before[i], a = after[i]
  console.log(`| ${x.name} | ${f(b.ms)} | ${f(a.ms)} | ${(b.ms / a.ms).toFixed(0)}× | ${b.scan} → ${a.scan} |`)
})

/* ---------- 4. clean up ---------- */
if (!KEEP) {
  await q(`DELETE FROM students WHERE username LIKE 'bench\\_%'`)
  await q('ANALYZE')
  console.log('\nFake data removed (use --keep to keep it).')
}
await db.end()
