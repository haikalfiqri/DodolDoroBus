/**
 * Per-stage backgrounds. Images live in public/art/bg/, N = 1..5 (chapter), V = 2..9 (variant):
 *   actN.png, actN_V.png                 -> map picture (variants 1-9)
 *   actN_battle.png, actN_V_battle.png   -> picture used during the fight (variants 1-9; falls back to the map picture)
 *   actN_battle_wide.png, ...            -> optional 4.2:1 version shown while the question panel is open
 * (.jpg / .webp also work). A stage without an image keeps the default meadow.
 */
const found = new Map<string, Promise<string | null>>()
const EXT = ['jpg', 'png', 'webp']

// decode() resolves only for a real, fully decoded image (a missing file served as HTML rejects), and warms the cache
const probe = (u: string) => new Promise<boolean>((ok) => { const i = new Image(); i.src = u; i.decode().then(() => ok(true), () => ok(false)) })

// [map, battle] picture for stages 1-7 of each chapter; every stage has its own battle picture
const pic = (map: string, battle = map): [string, string] => [map, battle]
const STAGES: [string, string][][] = [
  [pic('act1'), pic('act1_9'), pic('act1_5'), pic('act1_2', 'act1_4'), pic('act1_6'), pic('act1_3'), pic('act1_7')],
  [pic('act2'), pic('act2_3', 'act2_2'), pic('act2_2', 'act2_3'), pic('act2_4'), pic('act2_5'), pic('act2_6'), pic('act2_7')],
  [pic('act3'), pic('act3_2'), pic('act3_3'), pic('act3_4'), pic('act3_5'), pic('act3_6'), pic('act3_7')],
  [pic('act4'), pic('act4_2'), pic('act4_3'), pic('act4_4'), pic('act4_5'), pic('act4_6'), pic('act4_7')],
  [pic('act5'), pic('act5_2'), pic('act5_3'), pic('act5_4'), pic('act5_5'), pic('act5_6'), pic('act5_7')],
]
// "c2s5" -> map picture, "c2s5_battle" / "c2s5_battle_wide" -> battle pictures; other ids are file names already
const alias = (id: string) => {
  const m = /^c(\d+)s(\d+)(_battle(?:_wide)?)?$/.exec(id)
  const p = m && STAGES[+m[1] - 1]?.[+m[2] - 1]
  return m && p ? (m[3] ? p[1] + m[3] : p[0]) : id
}

export function stageBg(raw: string): Promise<string | null> {
  const id = alias(raw)
  if (!found.has(id)) found.set(id, (async () => { for (const e of EXT) { const u = `/art/bg/${id}.${e}`; if (await probe(u)) return u } return null })())
  return found.get(id)!
}

/** Load + decode every picture a list of stages needs, so the first swipe never stalls. */
export function preloadStageBgs(ids: string[]): void {
  for (const id of ids) { void stageBg(id); void stageBg(`${id}_battle`) }
}

const SWIPE_MS = 750
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Map background. show(stageId, instant, dir) slides the new picture in while the old one drifts a little
 * the other way. dir = 1 (moving to a higher stage): enters from the right, moves right -> left.
 * dir = -1 (moving to a lower stage): enters from the left, moves left -> right. Layers are only removed once the new one fully covers them, so quick
 * hover changes retarget smoothly instead of snapping.
 */
export function mapBgSwiper(host: HTMLElement) {
  const stack = document.createElement('div')
  stack.className = 'bgstack'
  host.prepend(stack)
  let token = 0, cur: string | null | undefined

  async function show(id: string, instant = false, dir: 1 | -1 = 1): Promise<void> {
    const my = ++token
    const url = await stageBg(id)
    if (my !== token || url === cur) return
    cur = url
    host.classList.toggle('hasbg', !!url)
    const el = document.createElement('div')
    el.className = 'bgl' + (url ? '' : ' def')
    if (url) el.style.backgroundImage = `url("${url}")`
    const older = Array.from(stack.children) as HTMLElement[]
    if (instant || reduced() || !older.length) { stack.replaceChildren(el); return }
    el.style.transition = 'none'
    el.style.transform = `translate3d(${100 * dir}%,0,0)`
    stack.append(el)
    void el.offsetWidth
    requestAnimationFrame(() => {
      el.style.transition = ''
      el.style.transform = 'translate3d(0,0,0)'
      older.forEach((l) => { l.style.transform = `translate3d(${-6 * dir}%,0,0) scale(1.12)` })
    })
    let cleaned = false
    const clean = () => { if (cleaned) return; cleaned = true; older.forEach((l) => l.remove()) }
    el.addEventListener('transitionend', (e) => { if (e.target === el && e.propertyName === 'transform') clean() })
    setTimeout(clean, SWIPE_MS + 150)
    while (stack.children.length > 6) stack.firstElementChild!.remove()
  }
  return { show }
}

/**
 * Battle scene: uses `<stageId>_battle.jpg` (another view of the same world as the map picture);
 * falls back to the map picture. Slides in from the right when the battle starts.
 */
export async function paintScene(scene: HTMLElement, id: string): Promise<void> {
  const bat = await stageBg(`${id}_battle`)
  const url = bat ?? (await stageBg(id))
  if (!url || !scene.isConnected) return
  scene.classList.toggle('baked', !!bat)   // battle pictures have the two platforms drawn in
  const el = document.createElement('div')
  el.className = 'scene-bg'; el.style.backgroundImage = `url("${url}")`
  scene.style.setProperty('--bg', `url("${url}")`)   // blurred fill behind the whole-picture view (theme.css)
  scene.classList.add('hasbg'); scene.prepend(el)
  // 4.2:1 version (<act>_battle_wide.png) shown while the question panel is open (theme.css)
  const wide = bat ? await stageBg(`${id}_battle_wide`) : null
  if (!wide || !scene.isConnected) return
  const w = document.createElement('div')
  w.className = 'scene-bg wide'; w.style.backgroundImage = `url("${wide}")`
  scene.classList.add('haswide'); el.after(w)
}
