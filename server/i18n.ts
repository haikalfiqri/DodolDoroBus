/**
 * English responses: when the browser has the cookie lang=en, every string in a JSON reply
 * that matches translations.source is swapped for translations.target.
 * Admin routes are never translated, so the admin cannot save English over the Korean originals.
 */
import type { Request, Response, NextFunction } from 'express'
import { pool, q } from './db.js'
import { shuffle } from './game.js'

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

function translate(v: unknown, map: Map<string, string>): unknown {
  if (typeof v === 'string') return map.get(v) ?? v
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

export async function englishReplies(req: Request, res: Response, next: NextFunction): Promise<void> {
  const en = /(?:^|;\s*)lang=en(?:;|$)/.test(req.headers.cookie ?? '')
  if (en && !req.path.includes('/admin')) {
    const map = await dictionary()
    const send = res.json.bind(res)
    res.json = (body: unknown) => send(translate(body, map))
  }
  next()
}
