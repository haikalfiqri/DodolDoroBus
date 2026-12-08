// Read-only: collects the Korean text stored in the database into translations-ko.json.
// Tables that hold player data (students, or anything with student_id) are skipped.
import { writeFileSync } from 'node:fs'
import pg from 'pg'
try { process.loadEnvFile() } catch { /* use the real environment */ }

const url = process.env.DATABASE_URL
const client = new pg.Client({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false } })
await client.connect()
await client.query('SET default_transaction_read_only = on')

const { rows: cols } = await client.query(`
  SELECT c.table_name t, c.column_name c FROM information_schema.columns c
  JOIN information_schema.tables x USING (table_schema, table_name)
  WHERE c.table_schema = 'public' AND x.table_type = 'BASE TABLE'
    AND c.data_type IN ('text', 'character varying', 'jsonb', 'ARRAY')
    AND c.table_name NOT IN ('students', 'users', 'translations', 'schema_migrations')
    AND c.table_name NOT IN (SELECT table_name FROM information_schema.columns WHERE table_schema = 'public' AND column_name = 'student_id')
  ORDER BY 1, 2`)

const found = new Map()
const walk = (v, where) => {
  if (typeof v === 'string') { if (/[가-힣]/.test(v) && !found.has(v)) found.set(v, where) }
  else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x, where)
}
for (const { t, c } of cols) {
  const { rows } = await client.query(`SELECT "${c}" v FROM "${t}"`)
  for (const r of rows) walk(r.v, `${t}.${c}`)
}
await client.end()
writeFileSync('translations-ko.json', JSON.stringify([...found].map(([ko, where]) => ({ where, ko })), null, 1))
console.log(`Saved ${found.size} Korean strings to translations-ko.json`)
