/* Battle motion: attacks, hits, dodges, KO and the result screen, played with the Web Animations API.
   Everything here is visual only (no game rules): battle.ts decides WHAT happened, this file shows it.
   All effects are drawn inside the battle scene, positioned from the real sprite boxes, so they line up
   on every screen size. With "reduce motion" turned on in the OS, effects are shorter and don't shake.

   Each moment has a wind-up, the action and a reaction, so it reads clearly:
     attack   기 모으기 (crouch, 기합 face) → 던지기 (paw swings over the head) → orb flies → hit / miss reaction
     dodge    "!" (놀람 face) → enemy orb flies → pet jumps over it with afterimages → lands happy
     hurt     "!" (놀람 face) → enemy orb flies → 아야 face, knocked back, sweat → shivers, shakes it off
   The pet's faces are drawn by tools/pet_art/build_faces.py: /art/svg/pet_<id>_<form>_<face>.svg. */

import { tr } from '../i18n'
import type { Category } from '../types'
import { sfx } from './sound'

export const CAT_COLOR: Record<Category, string> = { digital: '#38bdf8', ai: '#a78bfa', making: '#fbbf24', computing: '#34d399' }
const ENEMY_COLOR = '#f43f5e'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** overall pace: 1 = as designed, 1.1 = 10% slower. Every effect below goes through t(). */
const PACE = 1.1
const t = (ms: number) => Math.round(ms * PACE * (reduced() ? 0.4 : 1))
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, t(ms)))

interface Pt { x: number; y: number }

/** a point inside an element (fractions of its box), in coordinates of `host` */
function at(el: HTMLElement, host: HTMLElement, fy = 0.5, fx = 0.5): Pt {
  const r = el.getBoundingClientRect(), s = host.getBoundingClientRect()
  return { x: r.left - s.left + r.width * fx, y: r.top - s.top + r.height * fy }
}
function layer(host: HTMLElement): HTMLElement {
  let l = host.querySelector<HTMLElement>(':scope > .fx-layer')
  if (!l) { l = document.createElement('div'); l.className = 'fx-layer'; host.appendChild(l) }
  return l
}
function add(host: HTMLElement, cls: string, p: Pt, style = '', html = ''): HTMLElement {
  const d = document.createElement('div')
  d.className = cls
  d.style.cssText = `left:${p.x}px;top:${p.y}px;${style}`
  d.innerHTML = html
  layer(host).appendChild(d)
  return d
}
const done = (a: Animation): Promise<void> => a.finished.then(() => undefined, () => undefined)
const play = (el: HTMLElement, frames: Keyframe[], ms: number, easing = 'ease-in-out', fill: FillMode = 'none') =>
  done(el.animate(frames, { duration: t(ms), easing, fill }))

/* ---------- faces ---------- */
export type Face = 'normal' | 'focus' | 'surprised' | 'hurt' | 'happy' | 'sad'
const FACES: Face[] = ['focus', 'surprised', 'hurt', 'happy', 'sad']

/** the pet's normal art path, remembered on the <img> the first time */
function baseSrc(img: HTMLImageElement): string | null {
  if (!img.dataset.base) {
    // /art/svg/pet_<id>_<form>.svg, or the animated pet_<id>_shining_anim.svg
    const m = img.getAttribute('src')?.match(/^(\/art\/svg\/pet_[a-z_]+?_(?:baby|junior|adult|shining))(?:_anim)?\.svg$/)
    if (!m) return null
    img.dataset.base = m[1]
    img.dataset.normal = img.getAttribute('src')!
  }
  return img.dataset.base
}
/** swap the pet's face. 'normal' puts the original art back. */
export function setFace(pet: HTMLElement, face: Face): void {
  const img = pet.querySelector<HTMLImageElement>('img.pet')
  if (!img) return
  const base = baseSrc(img)
  if (!base) return
  img.src = face === 'normal' ? img.dataset.normal! : `${base}_${face}.svg`
}
/** load the 5 face files in the background so swapping is instant */
export function preloadFaces(pet: HTMLElement): void {
  const img = pet.querySelector<HTMLImageElement>('img.pet')
  const base = img && baseSrc(img)
  if (base) FACES.forEach((f) => { new Image().src = `${base}_${f}.svg` })
}

/* ---------- small marks above the pet (drawn, not emoji) ---------- */
const MARK: Record<string, string> = {
  bang: '<svg viewBox="0 0 60 60"><path d="M30 4 L40 6 L34 40 L26 40 Z" fill="#fde047" stroke="#14213d" stroke-width="3" stroke-linejoin="round"/><circle cx="29" cy="51" r="6" fill="#fde047" stroke="#14213d" stroke-width="3"/></svg>',
  sweat: '<svg viewBox="0 0 60 60"><path d="M30 6 q18 26 0 40 q-18 -14 0 -40z" fill="#7dd3fc" stroke="#14213d" stroke-width="3"/><path d="M26 30 q-2 6 2 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 60 60"><path d="M30 2 L36 24 L58 30 L36 36 L30 58 L24 36 L2 30 L24 24 Z" fill="#fef08a" stroke="#f59e0b" stroke-width="2"/></svg>',
  note: '<svg viewBox="0 0 60 60"><path d="M22 44 V12 L46 6 V38" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><ellipse cx="16" cy="45" rx="8" ry="6" fill="#fff"/><ellipse cx="40" cy="39" rx="8" ry="6" fill="#fff"/></svg>',
  dots: '<svg viewBox="0 0 60 60"><circle cx="14" cy="34" r="5" fill="#fff" stroke="#14213d" stroke-width="2"/><circle cx="30" cy="34" r="5" fill="#fff" stroke="#14213d" stroke-width="2"/><circle cx="46" cy="34" r="5" fill="#fff" stroke="#14213d" stroke-width="2"/></svg>',
  cloud: '<svg viewBox="0 0 120 80"><path d="M24 50 a18 18 0 0 1 8 -34 a24 24 0 0 1 44 -4 a20 20 0 0 1 22 38 z" fill="#475569" stroke="#1e293b" stroke-width="3"/></svg>',
  paw: '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="32" rx="18" ry="15" fill="#fff" stroke="#14213d" stroke-width="4"/><path d="M22 24 v8 M30 22 v9 M38 24 v8" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/></svg>',
}
function mark(host: HTMLElement, kind: keyof typeof MARK, p: Pt, size = 52, life = 1100, rise = -24): void {
  const m = add(host, 'fx-mark', p, `width:${size}px;height:${kind === 'cloud' ? size * 0.67 : size}px`, MARK[kind])
  void done(m.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 1, offset: 0.18 },
    { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.7 }, { transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: 0 }],
  { duration: t(life), easing: 'ease-out' })).then(() => m.remove())
}

/* ---------- shared pieces ---------- */
/** a glowing orb flies from one point to another on an arc. fizzle = it puffs into smoke halfway (a miss). */
async function orb(scene: HTMLElement, from: Pt, to: Pt, color: string, ms: number, fizzle = false): Promise<void> {
  const o = add(scene, 'fx-orb', from, `--c:${color}`)
  const dx = to.x - from.x, dy = to.y - from.y, lift = -Math.min(130, Math.abs(dx) * 0.28)
  const frames: Keyframe[] = fizzle
    ? [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 },
       { transform: `translate(calc(-50% + ${dx * 0.32}px), calc(-50% + ${dy * 0.32 + lift}px)) scale(1)`, opacity: 1, offset: 0.6 },
       { transform: `translate(calc(-50% + ${dx * 0.48}px), calc(-50% + ${dy * 0.48 + lift + 34}px)) scale(.2)`, opacity: 0 }]
    : [{ transform: 'translate(-50%,-50%) scale(.6)' },
       { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 + lift}px)) scale(1.15)`, offset: 0.5 },
       { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)` }]
  const trail = [0.1, 0.2].map((delay) => {
    const c = add(scene, 'fx-orb trail', from, `--c:${color}`)
    c.animate(frames, { duration: t(ms), delay: t(delay * ms), easing: 'ease-in', fill: 'forwards' })
    return c
  })
  await done(o.animate(frames, { duration: t(ms), easing: 'ease-in', fill: 'forwards' }))
  if (fizzle && !reduced()) {
    const p = { x: from.x + dx * 0.48, y: from.y + dy * 0.48 + lift + 34 }
    for (let i = 0; i < 5; i++) {
      const s = add(scene, 'fx-orb trail', p, '--c:#cbd5e1')
      void done(s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 0.7 }, { transform: `translate(calc(-50% + ${(i - 2) * 14}px), calc(-50% - 26px)) scale(1.8)`, opacity: 0 }],
        { duration: t(600) })).then(() => s.remove())
    }
  }
  o.remove(); setTimeout(() => trail.forEach((c) => c.remove()), t(140))
}

/** star-shaped flash and sparks where a hit lands */
function burst(scene: HTMLElement, p: Pt, color: string, big = false): void {
  const b = add(scene, 'fx-burst', p, `--c:${color}`)
  void done(b.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${big ? 1.8 : 1.3}) rotate(45deg)`, opacity: 0 }],
    { duration: t(520), easing: 'ease-out' })).then(() => b.remove())
  const n = reduced() ? 0 : big ? 14 : 10
  for (let i = 0; i < n; i++) {
    const s = add(scene, 'fx-spark', p, `--c:${color}`)
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.4, d = (big ? 90 : 60) + Math.random() * 30
    void done(s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2)`, opacity: 0 }],
    { duration: t(650), easing: 'cubic-bezier(.2,.8,.4,1)' })).then(() => s.remove())
  }
}

/** number (or word) that pops up above a sprite and floats away */
export function floatText(scene: HTMLElement, target: HTMLElement, text: string, kind: 'dmg' | 'hurt' | 'miss' | 'dodge' | 'combo' | 'heart' = 'dmg', size = 1): void {
  const p = at(target, scene, 0.05)
  const d = add(scene, `fx-num ${kind}`, p, `font-size:${Math.round(34 * size)}px`)
  d.textContent = text
  void done(d.animate([
    { transform: 'translate(-50%,-30%) scale(.5)', opacity: 0 },
    { transform: 'translate(-50%,-90%) scale(1.2)', opacity: 1, offset: 0.2 },
    { transform: 'translate(-50%,-100%) scale(1)', opacity: 1, offset: 0.65 },
    { transform: 'translate(-50%,-170%) scale(1)', opacity: 0 },
  ], { duration: t(1600), easing: 'ease-out' })).then(() => d.remove())
}

function shake(scene: HTMLElement, px: number): void {
  if (reduced()) return
  scene.animate([0, 1, 2, 3, 4, 5].map((i) => ({ transform: i === 5 ? 'none' : `translate(${(i % 2 ? -1 : 1) * px}px, ${(i % 2 ? 1 : -1) * px * 0.5}px)` })), { duration: t(380) })
}
function flash(el: HTMLElement, color: 'white' | 'red'): Promise<void> {
  const f = color === 'white' ? 'brightness(3) saturate(0)' : 'brightness(1.2) sepia(1) saturate(6) hue-rotate(-50deg)'
  return play(el, [{ filter: f }, { filter: 'none' }, { filter: f }, { filter: 'none' }], 480)
}
/** the enemy rears back, then springs forward to attack */
async function enemyWindUp(enemy: HTMLElement): Promise<void> {
  await play(enemy, [{ transform: 'none' }, { transform: 'translateX(18px) scale(1.06,.94)' }], 330, 'ease-out')
  void play(enemy, [{ transform: 'translateX(18px) scale(1.06,.94)' }, { transform: 'translateX(-40px)' }, { transform: 'none' }], 420)
}

const CROUCH = 'translateX(-16px) rotate(-8deg) scale(1.03,.9)'
/** 기 모으기 + 던지기: the pet crouches back, then a paw swings over its head and lets the orb go. Returns where it lets go. */
async function windUpAndThrow(scene: HTMLElement, pet: HTMLElement, color: string): Promise<Pt> {
  setFace(pet, 'focus')
  sfx.charge()
  mark(scene, 'star', at(pet, scene, 0.5, 0.2), 30, 450, -6)
  await play(pet, [{ transform: 'none' }, { transform: CROUCH }], 350, 'ease-out')
  sfx.throw()
  const c = at(pet, scene, 0.3), R = pet.getBoundingClientRect().width * 0.42
  // white arc behind the swing
  const sw = add(scene, 'fx-swipe', c, '',
    `<svg width="${R * 2.6}" height="${R * 2.6}" viewBox="-130 -130 260 260"><path d="M-70 40 A80 80 0 0 1 90 -20" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".85"/><path d="M-60 52 A86 86 0 0 1 98 -6" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`)
  void done(sw.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.6 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }],
    { duration: t(380), easing: 'ease-out' })).then(() => sw.remove())
  // the body stretches forward while the paw travels over the head
  void play(pet, [{ transform: CROUCH }, { transform: 'translateX(34px) rotate(10deg) scale(.95,1.08)', offset: 0.45 }, { transform: 'none' }], 760, 'cubic-bezier(.3,1.4,.6,1)')
  const paw = add(scene, 'fx-mark', { x: c.x - R * 0.75, y: c.y + R * 0.3 }, 'width:40px;height:40px', MARK.paw)
  await done(paw.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${R * 0.55}px), calc(-50% - ${R * 1.05}px)) rotate(-30deg)`, opacity: 1, offset: 0.45 },
    { transform: `translate(calc(-50% + ${R * 1.8}px), calc(-50% - ${R * 0.35}px)) rotate(20deg)`, opacity: 1 }], { duration: t(220), easing: 'ease-in', fill: 'forwards' }))
  void done(paw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t(200), fill: 'forwards' })).then(() => paw.remove())
  return { x: c.x + R * 1.05, y: c.y - R * 0.35 }
}

/* ---------- battle moments ---------- */

/** pet attacks the anomaly. hit=false: the orb fizzles (wrong answer). onImpact fires when it lands (for the sound). */
export async function petAttack(scene: HTMLElement, pet: HTMLElement, enemy: HTMLElement, cat: Category, hit: boolean, damage: number, combo: number, onImpact?: () => void): Promise<void> {
  const color = CAT_COLOR[cat]
  const from = await windUpAndThrow(scene, pet, color)
  await orb(scene, from, at(enemy, scene, 0.5), color, hit ? 700 : 650, !hit)
  if (!hit) {
    sfx.miss()
    floatText(scene, enemy, tr('빗나감', 'Miss'), 'miss', 0.8)
    setFace(pet, 'surprised')
    mark(scene, 'dots', at(pet, scene, 0.02, 0.78), 54, 900, -4)
    await play(pet, [{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: 0.3 }, { transform: 'rotate(-7deg) translateY(4px) scale(1.02,.96)', offset: 0.7 }, { transform: 'translateY(4px) scale(1.02,.96)' }], 700)
    mark(scene, 'sweat', at(pet, scene, 0.22, 0.82), 38, 900, 14)
    sfx.shake()
    await wait(450)
    await play(pet, [{ transform: 'translateY(4px) scale(1.02,.96)' }, { transform: 'none' }], 300)
    setFace(pet, 'normal')
    return
  }
  onImpact?.()
  const big = combo >= 1.5
  burst(scene, at(enemy, scene, 0.5), color, big)
  shake(scene, big ? 9 : 7)
  void flash(enemy, 'white')
  void play(enemy, [{ transform: 'none' }, { transform: 'translateX(30px) rotate(9deg)' }, { transform: 'translateX(-10px) rotate(-3deg)' }, { transform: 'none' }], 600, 'ease-out')
  floatText(scene, enemy, `-${damage}`, 'dmg', big ? 1.3 : 1.1)
  if (combo > 1) setTimeout(() => floatText(scene, enemy, `${tr('콤보 ', 'Combo ')}×${combo.toFixed(1)}`, 'combo', 0.55), t(220))
  // 신남: two small hops and sparkles
  setFace(pet, 'happy')
  setTimeout(() => sfx.happy(), t(160))
  mark(scene, 'star', at(pet, scene, 0.15, 0.85))
  setTimeout(() => mark(scene, 'star', at(pet, scene, 0.2, 0.15), 40), t(150))
  await play(pet, [{ transform: 'none' }, { transform: 'translateY(-18px) scale(.97,1.05)', offset: 0.25 }, { transform: 'scale(1.06,.92)', offset: 0.5 }, { transform: 'translateY(-12px)', offset: 0.75 }, { transform: 'none' }], 650, 'ease-out')
  await wait(250)
  setFace(pet, 'normal')
}

/** the anomaly's attack lands on the pet (dodge question answered wrong) */
export async function enemyHit(scene: HTMLElement, pet: HTMLElement, enemy: HTMLElement, damage: number, onImpact?: () => void): Promise<void> {
  setFace(pet, 'surprised')
  mark(scene, 'bang', at(pet, scene, 0.02, 0.72), 48, 900, -6)
  const brace = pet.animate([{ transform: 'none' }, { transform: 'scale(1.04,.94)' }], { duration: t(330), easing: 'ease-out', fill: 'forwards' })
  await enemyWindUp(enemy)
  await orb(scene, at(enemy, scene, 0.5, 0.4), at(pet, scene, 0.5), ENEMY_COLOR, 650)
  onImpact?.()
  sfx.hurt()
  brace.cancel()
  setFace(pet, 'hurt')
  burst(scene, at(pet, scene, 0.5), ENEMY_COLOR, true)
  shake(scene, 9)
  void flash(pet, 'red')
  floatText(scene, pet, `-${damage}`, 'hurt', 1.1)
  mark(scene, 'sweat', at(pet, scene, 0.15, 0.85), 38, 900, 10)
  setTimeout(() => mark(scene, 'sweat', at(pet, scene, 0.25, 0.12), 30, 800, 16), t(120))
  const back = 'translateX(-26px) rotate(-8deg)'
  await play(pet, [{ transform: 'none' }, { transform: 'translateX(-34px) rotate(-12deg) scale(1.02,.94)', offset: 0.35 }, { transform: back }], 520, 'ease-out')
  // 부들부들, then shake it off
  sfx.shake()
  if (!reduced()) await play(pet, [0, 1, 2, 3, 4, 5].map((i) => ({ transform: `translateX(${-26 + (i % 2 ? 4 : -4)}px) rotate(-8deg)` })), 360, 'linear')
  await play(pet, [{ transform: back }, { transform: 'translateX(-8px) rotate(6deg)', offset: 0.45 }, { transform: 'translateX(-4px) rotate(-4deg)', offset: 0.75 }, { transform: 'none' }], 500)
  setFace(pet, 'normal')
}

/** the pet jumps over the anomaly's attack (dodge question answered right) */
export async function petDodge(scene: HTMLElement, pet: HTMLElement, enemy: HTMLElement): Promise<void> {
  setFace(pet, 'surprised')
  mark(scene, 'bang', at(pet, scene, 0.02, 0.72), 48, 900, -6)
  await enemyWindUp(enemy)
  const flight = orb(scene, at(enemy, scene, 0.5, 0.4), { x: -80, y: at(pet, scene, 0.55).y }, ENEMY_COLOR, 900)
  await wait(330)
  setFace(pet, 'focus')
  // afterimages left behind as it jumps
  const img = pet.querySelector<HTMLImageElement>('img.pet')
  if (img && !reduced()) {
    for (const d of [0, 70, 140]) {
      setTimeout(() => {
        const r = pet.getBoundingClientRect()
        const g = add(scene, 'fx-ghost', at(pet, scene, 0.5), `width:${r.width}px;height:${r.height}px`, `<img src="${img.src}" alt="">`)
        void done(g.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: t(420) })).then(() => g.remove())
      }, t(d))
    }
  }
  const landed = 'translate(-24px,0)'
  sfx.dodge()
  setTimeout(() => sfx.land(), t(480))
  await play(pet, [{ transform: 'none' }, { transform: 'translate(-36px,-90px) rotate(-14deg) scale(.96,1.06)', offset: 0.5 }, { transform: 'translate(-24px,0) scale(1.08,.9)', offset: 0.85 }, { transform: landed }],
    560, 'cubic-bezier(.2,.7,.4,1)')
  await flight
  setFace(pet, 'happy')
  sfx.happy()
  floatText(scene, pet, tr('회피!', 'Dodged!'), 'dodge', 0.9)
  mark(scene, 'star', at(pet, scene, 0.2, 0.9), 44)
  await play(pet, [{ transform: landed }, { transform: 'translate(-12px,-10px)', offset: 0.5 }, { transform: 'none' }], 420)
  await wait(250)
  setFace(pet, 'normal')
}

/** the anomaly is calmed down: spin, shrink and sparkle away */
export async function enemyKO(scene: HTMLElement, enemy: HTMLElement): Promise<void> {
  sfx.ko()
  burst(scene, at(enemy, scene, 0.5), '#fde047', true)
  await done(enemy.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px) rotate(-20deg) scale(1.05)', opacity: 1, offset: 0.25 },
    { transform: 'translateY(30px) rotate(200deg) scale(.1)', opacity: 0 }], { duration: t(1000), easing: 'ease-in', fill: 'forwards' }))
}

/* ---------- result screen ---------- */

/** split the big title into letters so each can move */
function letters(title: HTMLElement): HTMLElement[] {
  title.classList.add('split')
  title.innerHTML = [...(title.textContent ?? '')].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')
  return [...title.children] as HTMLElement[]
}

/** win: letters bounce in, the pet jumps 3 times with a happy face, rays turn, notes and sparkles rise */
export async function resultWin(root: HTMLElement): Promise<void> {
  const left = root.querySelector<HTMLElement>('.left'), pet = root.querySelector<HTMLElement>('.rpet'), title = root.querySelector<HTMLElement>('.big')
  if (!left || !pet || !title) return
  sfx.win()
  setFace(pet, 'happy')
  letters(title).forEach((s, i) => s.animate([{ transform: 'translateY(-60px) scale(.4)', opacity: 0 }, { transform: 'translateY(8px) scale(1.15)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }],
    { duration: t(500), delay: t(i * 80), easing: 'ease-out', fill: 'backwards' }))
  const rays = document.createElement('div'); rays.className = 'res-rays'; pet.before(rays)
  if (!reduced()) rays.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 14000, iterations: Infinity })
  await wait(300)
  for (let i = 0; i < 3; i++) {
    mark(left, i % 2 ? 'note' : 'star', at(pet, left, 0.15, i % 2 ? 0.1 : 0.9), i % 2 ? 40 : 46, 1300, -60)
    await play(pet, [{ transform: 'none' }, { transform: 'scale(1.12,.86)', offset: 0.15 }, { transform: `translateY(-70px) rotate(${i % 2 ? 6 : -6}deg) scale(.94,1.08)`, offset: 0.5 },
      { transform: 'scale(1.12,.86)', offset: 0.85 }, { transform: 'none' }], 560)
  }
  if (reduced()) return
  pet.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(.98,1.03)' }, { transform: 'none' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' })
  const tick = setInterval(() => {
    if (!pet.isConnected) { clearInterval(tick); return }
    mark(left, Math.random() < 0.5 ? 'note' : 'star', at(pet, left, 0.1 + Math.random() * 0.3, Math.random() < 0.5 ? 0.05 : 0.95), 36, 1400, -70)
  }, 700)
}

/** lose: letters droop, the screen darkens softly, the pet bows with a sad face under a rain cloud,
    then the cloud clears and it lifts its head: "다시 해 보자!" (the players are kids, so it ends hopeful) */
export async function resultLose(root: HTMLElement): Promise<void> {
  const left = root.querySelector<HTMLElement>('.left'), pet = root.querySelector<HTMLElement>('.rpet'), title = root.querySelector<HTMLElement>('.big')
  if (!left || !pet || !title) return
  const img = pet.querySelector<HTMLElement>('img.pet')
  sfx.lose()
  letters(title).forEach((s, i) => s.animate([{ transform: 'none' }, { transform: `translateY(${10 + (i % 2) * 6}px) rotate(${i % 2 ? 6 : -5}deg)` }],
    { duration: t(900), delay: t(i * 90), easing: 'cubic-bezier(.5,1.6,.6,1)', fill: 'forwards' }))
  await wait(250)
  // the dark covers the whole result screen behind the panels, so there is no hard edge between the halves
  const gloom = document.createElement('div'); gloom.className = 'res-gloom'; root.prepend(gloom)
  gloom.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t(900), fill: 'forwards' })
  setFace(pet, 'sad')
  img?.animate([{ filter: 'none' }, { filter: 'grayscale(.45) brightness(.82)' }], { duration: t(900), fill: 'forwards' })
  const bowed = 'translateY(10px) rotate(9deg) scale(1.03,.93)'
  const bow = pet.animate([{ transform: 'none' }, { transform: bowed }], { duration: t(1300), easing: 'ease-in-out', fill: 'forwards' })
  const cloud = add(left, 'fx-mark', at(pet, left, 0), 'width:110px;height:74px', MARK.cloud)
  cloud.animate([{ opacity: 0, transform: 'translate(-50%,-64%)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: t(700), fill: 'forwards' })
  const rain = reduced() ? 0 : setInterval(() => {
    if (!pet.isConnected) { clearInterval(rain); return }
    const d = add(left, 'fx-rain', at(pet, left, 0.12, 0.38 + Math.random() * 0.26))
    void done(d.animate([{ transform: 'none', opacity: 0.9 }, { transform: 'translateY(70px)', opacity: 0 }], { duration: 700, easing: 'ease-in' })).then(() => d.remove())
  }, 140)
  await done(bow)
  await wait(1200)
  clearInterval(rain)
  if (!pet.isConnected) return
  // 다시 힘내기
  cloud.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-80%)' }], { duration: t(600), fill: 'forwards' })
  gloom.animate([{ opacity: 1 }, { opacity: 0.35 }], { duration: t(800), fill: 'forwards' })
  img?.animate([{ filter: 'grayscale(.45) brightness(.82)' }, { filter: 'none' }], { duration: t(800), fill: 'forwards' })
  setFace(pet, 'focus')
  await done(pet.animate([{ transform: bowed }, { transform: 'translateY(-6px) rotate(-3deg)', offset: 0.6 }, { transform: 'none' }], { duration: t(700), easing: 'ease-out', fill: 'forwards' }))
  const say = add(left, 'fx-say', at(pet, left, 0.12, 1.02), '', tr('다시 해 보자!', 'Let\'s try again!'))
  say.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,-50%)', opacity: 1 }],
    { duration: t(420), fill: 'forwards' })
}
