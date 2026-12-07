// Farm API test (server/farm.ts). With the API running: node scripts/farmtest.mjs
// Env: API (default http://localhost:3000) and DATABASE_URL (it changes timestamps to simulate days passing — use a local DB, never production).
try { process.loadEnvFile() } catch { /* no .env: use the real environment */ }
import pg from 'pg'
const API = (process.env.API ?? 'http://localhost:3000') + '/api'
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
let failures = 0
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) failures++ }
function client() {
  let cookie = ''
  return async (method, path, body, raw = false) => {
    const r = await fetch(API + path, { method, headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined })
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0]
    const j = await r.json().catch(() => ({}))
    if (raw) return { status: r.status, ...j }
    if (!r.ok) throw new Error(`${method} ${path} ${r.status} ${j.error}`)
    return j
  }
}
const kid = client(), adm = client()
const user = 'farm' + Date.now().toString(36)
await kid('POST', '/auth/register', { username: user, password: 'pw1234', nickname: '농부' })
const ob = await kid('POST', '/onboarding', { petName: '첫째' })
ok(!(await kid('GET', '/me')).unlocked.farm, 'new student: farm locked')
ok((await kid('GET', '/farm', null, true)).status === 403, 'GET /farm refused before c1s4')

await adm('POST', '/auth/login', { username: 'admin', password: 'admin1234' })
const sid = (await adm('GET', '/admin/students?search=' + user))[0].id
await adm('PUT', `/admin/students/${sid}/progress`, { chapter: 1, upTo: 4, stars: 3 })
ok((await kid('GET', '/me')).unlocked.farm, 'admin progress to stage 4 opens the farm')
let f = await kid('GET', '/farm'); f = await kid('GET', '/farm')
ok(f.clover === 20 && f.plots.length === 6 && f.pastureSlots === 4, 'farm opens once with 20 welcome clover, 6 plots, 4 spots')

const sp = (await adm('GET', `/admin/students/${sid}`)).species.map((s) => s.id).filter((x) => x !== 'haechi').slice(0, 6)
for (const s of sp) await adm('POST', `/admin/students/${sid}/pets`, { speciesId: s, level: 4 }).catch(() => {})
let pets = await kid('GET', '/pets')
const partner = pets.find((p) => p.isPartner), others = pets.filter((p) => !p.isPartner)
ok((await kid('POST', '/farm/pasture', { petId: partner.id }, true)).status === 409, 'partner cannot graze')
for (const p of others.slice(0, 4)) f = await kid('POST', '/farm/pasture', { petId: p.id })
ok(f.pets.length === 4 && f.ratePerHour > 0, `4 pets grazing, ${f.ratePerHour} clover/hour, field ${f.fieldType}`)
ok((await kid('POST', '/farm/pasture', { petId: others[4].id }, true)).status === 409, 'pasture full at 4')

// 10 hours pass
await db.query(`UPDATE farms SET banked_at = now() - interval '10 hours' WHERE student_id=$1`, [sid])
await db.query(`UPDATE farm_pets SET since = now() - interval '10 hours' WHERE student_id=$1`, [sid])
f = await kid('GET', '/farm')
ok(f.basket === 48, `basket stops at its cap after 10 hours (${f.basket}/48)`)
f = await kid('POST', '/farm/collect')
ok(f.clover === 68 && f.basket === 0, `collect moves 48 into the wallet (${f.clover})`)
let bad = await db.query('UPDATE students SET clover = 9999 WHERE id=$1', [sid]).then(() => false, () => true)
ok(bad, 'direct UPDATE of students.clover is refused by the trigger')
bad = await db.query(`UPDATE clover_ledger SET delta = 999 WHERE student_id=$1`, [sid]).then(() => false, () => true)
ok(bad, 'clover_ledger rows cannot be edited')
const sum = (await db.query('SELECT sum(delta)::int s FROM clover_ledger WHERE student_id=$1', [sid])).rows[0].s
ok(sum === f.clover, 'clover = sum of the ledger')

// a pet leaves: what it earned stays
await db.query(`UPDATE farms SET banked_at = now() - interval '1 hour' WHERE student_id=$1`, [sid])
await db.query(`UPDATE farm_pets SET since = now() - interval '1 hour' WHERE student_id=$1`, [sid])
const before = (await kid('GET', '/farm')).basket
f = await kid('DELETE', `/farm/pasture/${others[0].id}`)
ok(f.pets.length === 3 && f.basket >= before, `recalling a pet keeps the basket (${before} -> ${f.basket})`)

// garden
f = await kid('POST', '/farm/plant', { idx: 0, crop: 'carrot' })
ok(f.clover === 63 && f.plots[0].crop === 'carrot', 'plant carrot costs 5')
ok((await kid('POST', '/farm/plant', { idx: 0, crop: 'beet' }, true)).status === 409, 'cannot plant on a growing plot')
ok((await kid('POST', '/farm/plant', { idx: 1, crop: 'pumpkin' })).plots[1].crop === 'pumpkin', 'plant pumpkin')
await adm('POST', `/admin/students/${sid}/farm`, { clover: -40 })
ok((await kid('POST', '/farm/plant', { idx: 2, crop: 'pumpkin' }, true)).status === 402, 'not enough clover -> 402')
f = await kid('POST', '/farm/water', { all: true })
ok(f.plots[0].daysGrown === 1 && f.plots[0].wateredToday, 'water all: +1 day')
ok((await kid('POST', '/farm/water', { idx: 0 }, true)).status === 409, 'second watering the same day does nothing')
await db.query(`UPDATE farm_plots SET last_watered_on = last_watered_on - 3 WHERE student_id=$1`, [sid])   // missed two days
f = await kid('GET', '/farm')
ok(f.plots[0].daysGrown === 1 && !f.plots[0].ready, 'missed days only pause growth (nothing dies)')
f = await kid('POST', '/farm/water', { idx: 0 })
ok(f.plots[0].ready, 'carrot ready after its 2nd watering day')
ok((await kid('POST', '/farm/harvest', { idx: 1 }, true)).status === 409, 'cannot harvest an unready pumpkin')
f = await kid('POST', '/farm/harvest', { idx: 0 })
ok(f.food.carrot === 1 && f.plots[0] === null, 'harvest -> 1 carrot in the food basket')
ok((await kid('POST', '/farm/rain', null, true)).status === 409, 'rain needs a battle win today')

// feeding: carrot is loved by digital pets
pets = await kid('GET', '/pets')
const digital = pets.find((p) => p.type === 'digital' && !p.fedToday) ?? pets.find((p) => !p.fedToday)
const r = await kid('POST', '/farm/feed', { petId: digital.id, crop: 'carrot' })
ok(r.xp === (digital.type === 'digital' ? 30 : 15), `feed carrot: +${r.xp} XP (${digital.type}${r.loved ? ', loved x2' : ''})`)
ok((await kid('POST', `/pets/${digital.id}/feed`, null, true)).status === 409, 'heart feeding the same day is refused (one slot a day)')
ok((await kid('POST', '/farm/feed', { petId: pets.find((p) => p.id !== digital.id).id, crop: 'carrot' }, true)).status === 409, 'no carrots left -> refused')

// mood: a grazing pet that was not fed for days is not sad
const g = others[1]
await db.query(`UPDATE pets SET last_fed_on = current_date - 5, born_on = current_date - 9 WHERE id=$1`, [g.id])
ok((await kid('GET', '/pets')).find((p) => p.id === g.id).mood === 'calm', 'a grazing pet is never sad')
// making it partner takes it out of the pasture
await kid('PATCH', `/pets/${g.id}`, { isPartner: true })
f = await kid('GET', '/farm')
ok(!f.pets.some((p) => p.petId === g.id), 'new partner leaves the pasture')
ok((await kid('GET', '/pets')).find((p) => p.id === g.id).mood === 'sad', 'out of the pasture, the hungry pet is sad again')

// upgrades
await adm('POST', `/admin/students/${sid}/farm`, { clover: 1000 })
f = await kid('POST', '/farm/upgrade', { id: 'plots' }); f = await kid('POST', '/farm/upgrade', { id: 'pasture' }); f = await kid('POST', '/farm/upgrade', { id: 'basket' })
ok(f.plots.length === 9 && f.pastureSlots === 5 && f.basketCap === 72, 'upgrades: 9 plots, 5 spots, basket 72')
ok((await kid('POST', '/farm/upgrade', { id: 'basket' }, true)).status === 409, 'basket upgrade only once')
await adm('POST', `/admin/students/${sid}/farm`, { grow: true })
ok((await kid('GET', '/farm')).plots[1].ready, 'admin "grow all" makes the pumpkin ready')
console.log(failures ? `\n✘ ${failures} FAILED` : '\n✔ all farm checks passed')
await db.end(); process.exit(failures ? 1 : 0)
