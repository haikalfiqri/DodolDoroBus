/**
 * 펫 농장 (pet farm). Tables: db/migrations/019_farm.sql. Screen: src/screens/farm.ts.
 *
 *   목장 (pasture): pets that are not the battle partner rest here and earn 클로버 (clover) every hour.
 *                   The clover collects in a basket that stops filling when full (8 hours by default),
 *                   so students come back once or twice a day instead of grinding.
 *   텃밭 (garden):   clover buys seeds. A seed grows one day each KST day it is watered; a missed day
 *                   only pauses it (nothing dies). Ready crops are harvested into the food basket.
 *   먹이 (food):     feeding uses the same once-a-day slot as feeding with hearts. A pet's favourite
 *                   crop (by type) gives double XP.
 *   단비 (rain):     once a day, after winning a battle that day, rain waters every plot and grows them one extra day.
 *
 * Clover only buys farm things, never cells or eggs, so battles stay the main way to earn rewards.
 * Every number a teacher might want to tune is in FARM below.
 */
import express from 'express'
import type { PoolClient } from 'pg'
import { q, one, tx, kstDay, fail, type Db } from './db.js'
import { content, student, addXp, speciesOf, formOf, type PetRow } from './game.js'
import type * as T from '../src/types.js'

export const FARM = {
  welcome: 20,                                   // clover given when the farm opens
  ratePerHour: { common: 4, uncommon: 6, rare: 8, epic: 10, mythic: 12 } as Record<T.Rarity, number>,
  levelBonusEvery: 2,                            // +1 clover/hour for every 2 levels
  fieldBonus: 1.5,                               // pets of today's field type earn x1.5
  fieldOrder: ['digital', 'ai', 'making', 'computing'] as T.Category[],
  maxPasture: 8, maxPlots: 12,
  crops: {
    carrot: { nameKo: '픽셀 당근', days: 2, price: 5, xp: 15, yield: 1, loves: 'digital' },
    beet: { nameKo: '비트', days: 2, price: 6, xp: 12, yield: 1, loves: 'computing' },
    berry: { nameKo: '데이터 베리', days: 3, price: 10, xp: 25, yield: 1, loves: 'ai' },
    corn: { nameKo: '알고리즘 옥수수', days: 3, price: 12, xp: 15, yield: 2, loves: null },
    pumpkin: { nameKo: '로봇 호박', days: 4, price: 20, xp: 50, yield: 1, loves: 'making' },
  } as Record<string, { nameKo: string; days: number; price: number; xp: number; yield: number; loves: T.Category | null }>,
  upgrades: {
    pasture: { nameKo: '목장 +1자리', price: 200 },
    plots: { nameKo: '텃밭 +3칸', price: 150 },
    basket: { nameKo: '큰 바구니 (72개, 12시간)', price: 180 },
  } as Record<T.FarmUpgradeId, { nameKo: string; price: number }>,
}

interface FarmRow { student_id: number; pasture_slots: number; plots: number; basket_cap: number; banked: string; banked_at: Date; rain_on: string | null }
interface PlotRow { idx: number; crop_id: string; days_grown: number; last_watered_on: string | null }
interface GrazeRow extends PetRow { since: Date }

/** Today's field: one pet type a day earns x1.5 (rotates through the 4 types). */
export function fieldType(day = kstDay()): T.Category {
  const n = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000)
  return FARM.fieldOrder[((n % 4) + 4) % 4]
}
function petRate(c: Awaited<ReturnType<typeof content>>, p: PetRow, field: T.Category): number {
  const sp = speciesOf(c, p.species_id)
  const base = FARM.ratePerHour[sp.rarity_id] + Math.floor(p.level / FARM.levelBonusEvery)
  return sp.type_id === field ? Math.round(base * FARM.fieldBonus) : base
}
/** Clover in the basket right now: what was banked plus what each pet earned since, capped at the basket size. */
function basketNow(c: Awaited<ReturnType<typeof content>>, f: FarmRow, pets: GrazeRow[], now = Date.now()): number {
  const field = fieldType()
  let v = Number(f.banked)
  for (const p of pets) {
    const from = Math.max(new Date(p.since).getTime(), new Date(f.banked_at).getTime())
    v += petRate(c, p, field) * Math.max(0, now - from) / 3600000
  }
  return Math.min(f.basket_cap, v)
}

async function changeClover(db: PoolClient, studentId: number, delta: number, reason: 'WELCOME' | 'GRAZE' | 'SEED' | 'EXPAND' | 'ADMIN', ref: string | null): Promise<number> {
  try {
    return (await one<{ balance: number }>(db, 'INSERT INTO clover_ledger (student_id, delta, reason, ref) VALUES ($1,$2,$3,$4) RETURNING balance', [studentId, delta, reason, ref]))!.balance
  } catch (e) {
    if ((e as { code?: string }).code === '23514') fail(402, '클로버가 부족해요. 목장에서 펫이 클로버를 모아 와요!')
    throw e
  }
}
export { changeClover }

/** Lock (or create) the student's farm. Creating it gives the welcome clover. */
async function farmOf(db: PoolClient, studentId: number): Promise<FarmRow> {
  const s = await student(db, studentId)
  if (!s.unlocks.includes('farm')) fail(403, '농장은 1장 4스테이지를 깨면 열려요')
  let f = await one<FarmRow>(db, 'SELECT * FROM farms WHERE student_id=$1 FOR UPDATE', [studentId])
  if (!f) {
    f = (await one<FarmRow>(db, 'INSERT INTO farms (student_id) VALUES ($1) ON CONFLICT DO NOTHING RETURNING *', [studentId]))
      ?? (await one<FarmRow>(db, 'SELECT * FROM farms WHERE student_id=$1 FOR UPDATE', [studentId]))!
    if (Number(f.banked) === 0 && !(await one(db, `SELECT 1 FROM clover_ledger WHERE student_id=$1 AND reason='WELCOME'`, [studentId]))) {
      await changeClover(db, studentId, FARM.welcome, 'WELCOME', 'farm')
    }
  }
  return f
}
const grazing = (db: Db, studentId: number) =>
  q<GrazeRow>(db, 'SELECT p.*, f.since FROM farm_pets f JOIN pets p ON p.id = f.pet_id WHERE f.student_id=$1 ORDER BY f.since', [studentId])

/** Save what the basket holds now, so a pet can join or leave without losing or inventing clover. */
async function bank(db: PoolClient, f: FarmRow): Promise<void> {
  const c = await content()
  const v = basketNow(c, f, await grazing(db, f.student_id))
  await db.query('UPDATE farms SET banked=$2, banked_at=now() WHERE student_id=$1', [f.student_id, v.toFixed(2)])
}

/** Called when a pet becomes the battle partner: it leaves the pasture (its clover so far stays in the basket). */
export async function leavePasture(db: PoolClient, studentId: number, petId: number): Promise<void> {
  if (!(await one(db, 'SELECT 1 FROM farm_pets WHERE pet_id=$1', [petId]))) return
  const f = (await one<FarmRow>(db, 'SELECT * FROM farms WHERE student_id=$1 FOR UPDATE', [studentId]))!
  await bank(db, f)
  await db.query('DELETE FROM farm_pets WHERE pet_id=$1', [petId])
}

/** The whole farm as the screen needs it. */
export async function farmState(db: PoolClient, studentId: number): Promise<T.FarmState> {
  const c = await content()
  const f = await farmOf(db, studentId)
  const s = await student(db, studentId)
  const [pets, plots, food, wonToday] = await Promise.all([
    grazing(db, studentId),
    q<PlotRow>(db, 'SELECT idx, crop_id, days_grown, last_watered_on::text FROM farm_plots WHERE student_id=$1', [studentId]),
    q<{ crop_id: string; qty: number }>(db, 'SELECT crop_id, qty FROM farm_food WHERE student_id=$1 AND qty > 0', [studentId]),
    one(db, `SELECT 1 FROM battles WHERE student_id=$1 AND phase='WON' AND (finished_at AT TIME ZONE 'Asia/Seoul')::date = $2::date LIMIT 1`, [studentId, kstDay()]),
  ])
  const field = fieldType(), today = kstDay()
  const basket = basketNow(c, f, pets)
  return {
    clover: s.clover, basket: Math.floor(basket), basketCap: f.basket_cap, fieldType: field,
    pastureSlots: f.pasture_slots, maxPasture: FARM.maxPasture,
    pets: pets.map((p) => {
      const sp = speciesOf(c, p.species_id)
      return { petId: p.id, speciesId: p.species_id, nickname: p.nickname, level: p.level, form: formOf(p.level), type: sp.type_id, rarity: sp.rarity_id, rate: petRate(c, p, field), fieldBonus: sp.type_id === field }
    }),
    ratePerHour: pets.reduce((a, p) => a + petRate(c, p, field), 0),
    plots: Array.from({ length: f.plots }, (_, i) => {
      const p = plots.find((x) => x.idx === i)
      if (!p) return null
      const crop = FARM.crops[p.crop_id]
      return { idx: i, crop: p.crop_id, daysGrown: Math.min(p.days_grown, crop.days), days: crop.days, wateredToday: p.last_watered_on === today, ready: p.days_grown >= crop.days }
    }),
    maxPlots: FARM.maxPlots,
    food: Object.fromEntries(food.map((x) => [x.crop_id, x.qty])),
    crops: Object.entries(FARM.crops).map(([id, cr]) => ({ id, ...cr })),
    upgrades: (Object.keys(FARM.upgrades) as T.FarmUpgradeId[]).map((id) => ({
      id, nameKo: FARM.upgrades[id].nameKo, price: FARM.upgrades[id].price,
      available: id === 'pasture' ? f.pasture_slots < FARM.maxPasture : id === 'plots' ? f.plots < FARM.maxPlots : f.basket_cap < 72,
    })),
    rain: { usedToday: f.rain_on === today, wonToday: !!wonToday },
  }
}

export const routes = express.Router()
const sid = (req: express.Request) => req.session!.id
const run = (fn: (db: PoolClient, studentId: number, body: any) => Promise<unknown>) => async (req: express.Request, res: express.Response) => {
  const out = await tx(async (db) => { await fn(db, sid(req), req.body ?? {}); return farmState(db, sid(req)) })
  res.json(out)
}
const intIn = (v: unknown, lo: number, hi: number) => { const n = Number(v); if (!Number.isInteger(n) || n < lo || n > hi) fail(400, 'bad number'); return n }
async function plotOf(db: PoolClient, studentId: number, idx: number) {
  return one<PlotRow>(db, 'SELECT idx, crop_id, days_grown, last_watered_on::text FROM farm_plots WHERE student_id=$1 AND idx=$2 FOR UPDATE', [studentId, idx])
}

routes.get('/farm', async (req, res) => { res.json(await tx((db) => farmState(db, sid(req)))) })

// move the clover in the basket into the wallet
routes.post('/farm/collect', run(async (db, id) => {
  const f = await farmOf(db, id)
  const v = basketNow(await content(), f, await grazing(db, id))
  const n = Math.floor(v)
  if (n < 1) fail(409, '아직 모을 클로버가 없어요')
  await changeClover(db, id, n, 'GRAZE', null)
  await db.query('UPDATE farms SET banked=$2, banked_at=now() WHERE student_id=$1', [id, (v - n).toFixed(2)])
}))

// a pet goes to rest in the pasture
routes.post('/farm/pasture', run(async (db, id, b) => {
  const f = await farmOf(db, id)
  const petId = Number(b.petId)
  const p = (await one<PetRow>(db, 'SELECT * FROM pets WHERE id=$1 AND student_id=$2', [petId, id])) ?? fail(404, 'no pet')
  if (p.is_partner) fail(409, '파트너는 배틀에 나가야 해서 쉴 수 없어요. 다른 펫을 파트너로 바꾸면 쉴 수 있어요.')
  if (await one(db, 'SELECT 1 FROM farm_pets WHERE pet_id=$1', [petId])) fail(409, '이미 목장에서 쉬고 있어요')
  const n = (await one<{ n: number }>(db, 'SELECT count(*)::int n FROM farm_pets WHERE student_id=$1', [id]))!.n
  if (n >= f.pasture_slots) fail(409, '목장 자리가 가득 찼어요. 창고에서 자리를 늘릴 수 있어요.')
  await bank(db, f)
  await db.query('INSERT INTO farm_pets (pet_id, student_id) VALUES ($1,$2)', [petId, id])
}))

// a pet comes back from the pasture (the clover it made stays in the basket)
routes.delete('/farm/pasture/:petId', async (req, res) => {
  const out = await tx(async (db) => {
    await farmOf(db, sid(req))
    await leavePasture(db, sid(req), Number(req.params.petId))
    return farmState(db, sid(req))
  })
  res.json(out)
})

routes.post('/farm/plant', run(async (db, id, b) => {
  const f = await farmOf(db, id)
  const idx = intIn(b.idx, 0, f.plots - 1)
  const crop = FARM.crops[String(b.crop)] ?? fail(400, 'no crop')
  if (await plotOf(db, id, idx)) fail(409, '이미 자라고 있는 밭이에요')
  await changeClover(db, id, -crop.price, 'SEED', String(b.crop))
  await db.query('INSERT INTO farm_plots (student_id, idx, crop_id) VALUES ($1,$2,$3)', [id, idx, String(b.crop)])
}))

// water one plot ({idx}) or all of them ({all:true}); each plot grows one day per KST day it is watered
routes.post('/farm/water', run(async (db, id, b) => {
  const f = await farmOf(db, id)
  const today = kstDay()
  const where = b.all ? '' : 'AND idx = $3'
  const args: unknown[] = [id, today]
  if (!b.all) args.push(intIn(b.idx, 0, f.plots - 1))
  const r = await db.query(`UPDATE farm_plots p SET days_grown = days_grown + 1, last_watered_on = $2
    WHERE student_id = $1 ${where} AND (last_watered_on IS NULL OR last_watered_on <> $2::date)
      AND days_grown < CASE crop_id ${Object.entries(FARM.crops).map(([k, v]) => `WHEN '${k}' THEN ${v.days}`).join(' ')} ELSE 0 END`, args)
  if (!r.rowCount) fail(409, b.all ? '오늘 물을 줄 밭이 없어요' : '오늘은 이미 물을 줬어요')
}))

// 단비: after a battle win today, rain waters every growing plot and grows it one extra day (once a day)
routes.post('/farm/rain', run(async (db, id) => {
  const f = await farmOf(db, id)
  const today = kstDay()
  if (f.rain_on === today) fail(409, '단비는 하루에 한 번이에요')
  if (!(await one(db, `SELECT 1 FROM battles WHERE student_id=$1 AND phase='WON' AND (finished_at AT TIME ZONE 'Asia/Seoul')::date = $2::date`, [id, today]))) {
    fail(409, '오늘 배틀을 한 번 이기면 단비가 내려요')
  }
  const growing = await q<PlotRow>(db, 'SELECT idx, crop_id, days_grown, last_watered_on::text FROM farm_plots WHERE student_id=$1 FOR UPDATE', [id])
  for (const p of growing) {
    const need = FARM.crops[p.crop_id].days
    if (p.days_grown >= need) continue
    const add = (p.last_watered_on === today ? 0 : 1) + 1     // today's watering (if not done yet) + one extra day
    await db.query('UPDATE farm_plots SET days_grown = LEAST($3, days_grown + $4), last_watered_on = $5 WHERE student_id=$1 AND idx=$2', [id, p.idx, need, add, today])
  }
  await db.query('UPDATE farms SET rain_on=$2 WHERE student_id=$1', [id, today])
}))

routes.post('/farm/harvest', run(async (db, id, b) => {
  const f = await farmOf(db, id)
  const idx = intIn(b.idx, 0, f.plots - 1)
  const p = (await plotOf(db, id, idx)) ?? fail(404, '빈 밭이에요')
  const crop = FARM.crops[p.crop_id]
  if (p.days_grown < crop.days) fail(409, '아직 다 자라지 않았어요')
  await db.query('DELETE FROM farm_plots WHERE student_id=$1 AND idx=$2', [id, idx])
  await db.query(`INSERT INTO farm_food (student_id, crop_id, qty) VALUES ($1,$2,$3)
    ON CONFLICT (student_id, crop_id) DO UPDATE SET qty = farm_food.qty + EXCLUDED.qty`, [id, p.crop_id, crop.yield])
}))

routes.post('/farm/upgrade', run(async (db, id, b) => {
  const f = await farmOf(db, id)
  const up = String(b.id) as T.FarmUpgradeId
  const def = FARM.upgrades[up] ?? fail(400, 'no upgrade')
  if (up === 'pasture' && f.pasture_slots >= FARM.maxPasture) fail(409, '목장은 이미 가장 커요')
  if (up === 'plots' && f.plots >= FARM.maxPlots) fail(409, '텃밭은 이미 가장 커요')
  if (up === 'basket' && f.basket_cap >= 72) fail(409, '이미 큰 바구니예요')
  await changeClover(db, id, -def.price, 'EXPAND', up)
  if (up === 'basket') await bank(db, f)
  await db.query(`UPDATE farms SET ${up === 'pasture' ? 'pasture_slots = pasture_slots + 1' : up === 'plots' ? 'plots = LEAST(12, plots + 3)' : 'basket_cap = 72'} WHERE student_id=$1`, [id])
}))

// feed a pet with farm food: same once-a-day slot as feeding with hearts; favourite crop = double XP
routes.post('/farm/feed', async (req, res) => {
  const id = sid(req)
  const out = await tx(async (db) => {
    await farmOf(db, id)
    const c = await content()
    const cropId = String(req.body?.crop)
    const crop = FARM.crops[cropId] ?? fail(400, 'no crop')
    const p = (await one<PetRow>(db, 'SELECT * FROM pets WHERE id=$1 AND student_id=$2 FOR UPDATE', [Number(req.body?.petId), id])) ?? fail(404, 'no pet')
    if (p.last_fed_on === kstDay()) fail(409, '오늘은 이미 먹었어요')
    const left = await one(db, 'UPDATE farm_food SET qty = qty - 1 WHERE student_id=$1 AND crop_id=$2 AND qty > 0 RETURNING qty', [id, cropId])
    if (!left) fail(409, `${crop.nameKo}이(가) 없어요`)
    const loved = crop.loves === speciesOf(c, p.species_id).type_id
    const xp = crop.xp * (loved ? 2 : 1)
    await db.query('UPDATE pets SET last_fed_on=$2 WHERE id=$1', [p.id, kstDay()])
    const levelUp = await addXp(db, c, p, xp)
    return { xp, loved, levelUp, farm: await farmState(db, id) }
  })
  res.json(out)
})

/* ---------- admin test tools ---------- */
export async function adminFarm(studentId: number, body: { clover?: number; grow?: boolean }): Promise<void> {
  await tx(async (db) => {
    const s = await student(db, studentId)
    if (!s.unlocks.includes('farm')) fail(409, '이 학생은 아직 농장이 열리지 않았어요 (1장 4스테이지)')
    await farmOf(db, studentId)
    const n = Number(body.clover ?? 0)
    if (n) {
      if (!Number.isInteger(n) || Math.abs(n) > 10000) fail(400, '클로버는 -10000 ~ 10000')
      if (s.clover + n < 0) fail(400, `클로버가 ${s.clover}개뿐이라 그만큼 뺄 수 없어요`)
      await changeClover(db, studentId, n, 'ADMIN', 'admin')
    }
    if (body.grow) {
      await db.query(`UPDATE farm_plots SET days_grown = CASE crop_id ${Object.entries(FARM.crops).map(([k, v]) => `WHEN '${k}' THEN ${v.days}`).join(' ')} ELSE days_grown END WHERE student_id=$1`, [studentId])
    }
  })
}
