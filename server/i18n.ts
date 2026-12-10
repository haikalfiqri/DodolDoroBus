/**
 * English responses: when the browser has the cookie lang=en, every string in a JSON reply
 * that matches translations.source is swapped for translations.target.
 * Admin routes are never translated, so the admin cannot save English over the Korean originals.
 */
import type { Request, Response, NextFunction } from 'express'
import { pool, q } from './db.js'
import { shuffle } from './game.js'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Values that must stay as stored: user input, and Korean keyword answers/tiles. */
const KEEP = new Set(['nickname', 'username', 'token', 'code', 'tiles', 'correctAnswer'])

/** Keyword questions need their own English answers and tiles (table keyword_translations). */
type Keyword = { prompt_ko: string; answers: string[]; tiles: string[]; ko: string | null }
let keywords = new Map<string, Keyword>()
export const englishAnswers = (promptKo: string): string[] => keywords.get(promptKo)?.answers ?? []
let cache: { at: number; map: Map<string, string> } | null = null

async function dictionary(): Promise<Map<string, string>> {
  if (cache && Date.now() - cache.at < 60_000) return cache.map
  try {
    const rows = await q<{ source: string; target: string }>(pool, "SELECT source, target FROM translations WHERE lang='en'")
    const words = await q<Keyword>(pool, `SELECT k.prompt_ko, k.answers, k.tiles, x.answer->>0 AS ko
      FROM keyword_translations k LEFT JOIN questions x ON x.prompt = k.prompt_ko AND x.mission_type_id = 'keyword'`)
    keywords = new Map(words.map((w) => [w.prompt_ko, w]))
    cache = { at: Date.now(), map: new Map(rows.map((r) => [r.source, r.target])) }
  } catch (e) {
    console.warn('[i18n] no translations:', (e as Error).message)
    cache = { at: Date.now(), map: new Map() }
  }
  return cache.map
}

/** Sentences with a number inside, which a whole-string lookup can't match. */
const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^이번엔 알이 안 나왔어요 \(알이 나올 확률 (\d+(?:\.\d+)?)%\)$/, (m) => `No egg this time (egg chance ${m[1]}%)`],
]
function translateString(s: string, map: Map<string, string>): string {
  const hit = map.get(s)
  if (hit !== undefined) return hit
  for (const [re, en] of PATTERNS) { const m = s.match(re); if (m) return en(m) }
  return s
}

function translate(v: unknown, map: Map<string, string>): unknown {
  if (typeof v === 'string') return translateString(v, map)
  if (Array.isArray(v)) return v.map((x) => translate(x, map))
  if (v && Object.getPrototypeOf(v) === Object.prototype) {
    const o = v as Record<string, any>
    const out: Record<string, any> = Object.fromEntries(Object.entries(o).map(([k, x]) => [k, KEEP.has(k) ? x : translate(x, map)]))
    // a keyword question: swap in the English letters and box count
    const kw = o.missionType === 'keyword' ? keywords.get(o.prompt) : undefined
    if (kw && o.payload?.tiles) out.payload = { ...out.payload, tiles: shuffle([...kw.tiles]), len: kw.answers[0].length }
    // the correct answer shown after a keyword question
    if (typeof o.correctAnswer === 'string') {
      const hit = [...keywords.values()].find((w) => w.ko === o.correctAnswer)
      if (hit) out.correctAnswer = hit.answers[0].toUpperCase()
    }
    return out
  }
  return v   // numbers, booleans, null, Date
}

/** True when the browser asked for English (cookie lang=en, set by src/i18n.ts). */
export const wantsEnglish = (req: Request): boolean => /(?:^|;\s*)lang=en(?:;|$)/.test(req.headers.cookie ?? '')

/** English species names from content/pets.json (the pet_species table only has name_ko). */
let speciesEn: Map<string, string> | null = null
function speciesEnglish(): Map<string, string> {
  if (!speciesEn) {
    try {
      const file = JSON.parse(readFileSync(join(process.cwd(), 'content/pets.json'), 'utf8')) as { pets: { id: string; name_en?: string }[] }
      speciesEn = new Map(file.pets.filter((s) => s.name_en).map((s) => [s.id, s.name_en!]))
    } catch (e) {
      console.warn('[i18n] no English species names:', (e as Error).message)
      speciesEn = new Map()
    }
  }
  return speciesEn
}

/** Pet names are 1-8 characters (database check), so these English species names get a short pet name. */
const SHORT_EN: Record<string, string> = { red_panda: 'RedPanda', snow_leopard: 'Leopard', bonghwang: 'Phoenix', blue_dragon: 'Dragon' }
const fitName = (speciesId: string, name: string): string => (name.length <= 8 ? name : (SHORT_EN[speciesId] ?? name.slice(0, 8)))

/**
 * The name a new pet starts with: the species name in the player's language.
 * It is saved as the pet's own name, so it never changes later, and the player can rename it.
 */
export function defaultPetName(english: boolean, speciesId: string, nameKo: string): string {
  const en = english ? speciesEnglish().get(speciesId) : undefined
  return en ? fitName(speciesId, en) : nameKo.slice(0, 8)
}

/**
 * Mail titles are saved in Korean with names inside ("[코덱스의 시험] 광장의 새싹 ★★★"), so a whole-string
 * lookup never matches them. This rewrites the known title shapes in English; anything else comes back unchanged.
 * Friend nicknames are player input and stay as they are.
 */
export async function englishMailTitle(title: string): Promise<string> {
  const map = await dictionary()
  const name = (ko: string) => map.get(ko) ?? ko
  let m: RegExpMatchArray | null
  if (title === '[코덱스] 도로랜드 입단 환영 선물') return '[Codex] DOROLAND welcome gift'
  if (title === '[오늘의 퀘스트] 완료 보상') return '[Quests] Quest reward'
  if ((m = title.match(/^\[코덱스의 시험\] (.+?) (★+)( \+ 오늘 첫 클리어)?$/))) return `[Codex's Trial] ${name(m[1])} ${m[2]}${m[3] ? ' + first clear today' : ''}`
  if ((m = title.match(/^\[배틀룸\] (.+)의 기록 도전 (승리|참가)$/))) return `[Battle Room] ${m[2] === '승리' ? 'Beat' : 'Challenged'} ${m[1]}'s record`
  return title
}

export async function englishReplies(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (wantsEnglish(req) && !req.path.includes('/admin')) {
    const map = await dictionary()
    const send = res.json.bind(res)
    res.json = (body: unknown) => send(translate(body, map))
  }
  next()
}
