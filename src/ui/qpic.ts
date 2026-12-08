import type { QuestionGrid } from '../types'
import { esc, sleep } from './dom'
import { ICONS } from './icon-data'

/**
 * Question pictures (question makeover, migration 018): the emoji scene, the command-block map and the robot run.
 * The format of `scene` and `grid` is described next to QuestionPayload in src/types.ts.
 * Questions are still written with emoji; `ic()` draws each one as a line icon (src/ui/icon-data.ts),
 * so the pictures look the same on every device instead of using the device's emoji font.
 */

const seg = new Intl.Segmenter()
/** Escape text for HTML and draw each known emoji in it as an icon. Unknown emoji stay as they are. */
export function ic(text: string): string {
  let out = ''
  for (const { segment: g } of seg.segment(text)) {
    const i = ICONS[g]
    out += i ? `<svg class="ic${i.color ? ' col' : ''}" viewBox="${i.vb}" aria-hidden="true">${i.body}</svg>` : esc(g)
  }
  return out
}

const HEART = ['..11.11.', '.1221221', '.1222221', '.1222221', '..12221.', '...121..', '....1...', '........']
const PIX = `<div class="qp-pix">${HEART.join('').split('').map((k) => `<i class="p${k === '.' ? 0 : k}"></i>`).join('')}</div>`

export function sceneHTML(str: string): string {
  if (str.startsWith('chat:')) {
    const [who, ...lines] = str.slice(5).trim().split(' / ')
    const [face, ...name] = who.split(' ')
    return `<div class="qp-chat"><div class="qp-who"><span>${ic(face)}</span>${esc(name.join(' '))}</div>${lines.map((l) => `<div class="qp-bub">${ic(l)}</div>`).join('')}</div>`
  }
  return str.split(/ (>|\+|\|) /).map((seg, i) => {
    if (i % 2) return seg === '|' ? '<span class="qp-gap"></span>' : `<span class="qp-arrow">${seg === '>' ? '→' : '+'}</span>`
    const toks = seg.split(' ')
    let k = 0
    while (k < toks.length && !/[가-힣A-Za-z]/.test(toks[k])) k++
    const big = toks.slice(0, k).join(' '), cap = toks.slice(k).join(' ')
    const pic = big === '?' ? '<div class="qp-box">?</div>' : big === 'PIX' ? PIX : big ? `<span class="qp-big${[...big].length > 6 ? ' mid' : ''}">${ic(big)}</span>` : ''
    return `<div class="qp-stack">${pic}${cap ? `<span class="qp-cap">${esc(cap)}</span>` : ''}</div>`
  }).join('')
}

const pt = ([r, c]: [number, number]) => `${c + 0.5},${r + 0.5}`

export function gridHTML(g: QuestionGrid): string {
  const cells: string[] = []
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) cells.push(`<i data-c="${r},${c}">${ic(g.items[`${r},${c}`] ?? '')}</i>`)
  const path = g.path ? `<polyline class="qp-path" points="${g.path.map(pt).join(' ')}"/>` : ''
  return `<div class="qp-map" style="--rows:${g.rows};--cols:${g.cols}">
    <div class="qp-cells">${cells.join('')}</div>
    <svg viewBox="0 0 ${g.cols} ${g.rows}" preserveAspectRatio="none">${path}<polyline class="qp-trail" points=""/></svg>
    <div class="qp-bot" style="left:${(g.robot[1] * 100) / g.cols}%;top:${(g.robot[0] * 100) / g.rows}%">${ic('🤖')}</div>
    <div class="qp-done">${ic(g.done ?? '')}</div></div>`
}

/** Drive the robot along `run` inside `root` (a right answer). Resolves when it has arrived. */
export async function runGrid(root: ParentNode, g: QuestionGrid, stepMs = 260): Promise<void> {
  const map = root.querySelector<HTMLElement>('.qp-map')
  if (!map || !g.run.length) return
  const bot = map.querySelector<HTMLElement>('.qp-bot')!, trail = map.querySelector('.qp-trail')!
  const pts: [number, number][] = [g.robot]
  for (const p of g.run) {
    await sleep(stepMs)
    bot.style.left = `${(p[1] * 100) / g.cols}%`; bot.style.top = `${(p[0] * 100) / g.rows}%`
    pts.push(p)
    if (g.pen) trail.setAttribute('points', pts.map(pt).join(' '))
    if (g.collect?.some((c) => c[0] === p[0] && c[1] === p[1])) map.querySelector(`[data-c="${p[0]},${p[1]}"]`)?.classList.add('got')
  }
  await sleep(stepMs)
  map.classList.add('arrived')
  await sleep(500)
}
