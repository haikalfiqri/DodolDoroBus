/* Battle motion: attacks, hits, dodges and KO, played with the Web Animations API.
   Everything here is visual only (no game rules): battle.ts decides WHAT happened, this file shows it.
   All effects are drawn inside the battle scene, positioned from the real sprite boxes, so they line up
   on every screen size. With "reduce motion" turned on in the OS, effects are shorter and don't shake. */

import type { Category } from '../types'

export const CAT_COLOR: Record<Category, string> = { digital: '#38bdf8', ai: '#a78bfa', making: '#fbbf24', computing: '#34d399' }
const ENEMY_COLOR = '#f43f5e'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const t = (ms: number) => (reduced() ? Math.round(ms * 0.4) : ms)

interface Pt { x: number; y: number }

/** centre of an element (or a point a fraction down its height), in scene coordinates */
function at(el: HTMLElement, scene: HTMLElement, fy = 0.5): Pt {
  const r = el.getBoundingClientRect(), s = scene.getBoundingClientRect()
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height * fy }
}
function layer(scene: HTMLElement): HTMLElement {
  let l = scene.querySelector<HTMLElement>('.fx-layer')
  if (!l) { l = document.createElement('div'); l.className = 'fx-layer'; scene.appendChild(l) }
  return l
}
function add(scene: HTMLElement, cls: string, p: Pt, style = ''): HTMLElement {
  const d = document.createElement('div')
  d.className = cls
  d.style.cssText = `left:${p.x}px;top:${p.y}px;${style}`
  layer(scene).appendChild(d)
  return d
}
const done = (a: Animation): Promise<void> => a.finished.then(() => undefined, () => undefined)

/** a glowing orb flies from one sprite to the other on an arc. fizzle = it fades out halfway (a miss). */
async function orb(scene: HTMLElement, from: Pt, to: Pt, color: string, fizzle = false): Promise<void> {
  const o = add(scene, 'fx-orb', from, `--c:${color}`)
  const dx = to.x - from.x, dy = to.y - from.y, lift = -Math.min(120, Math.abs(dx) * 0.25)
  const frames: Keyframe[] = fizzle
    ? [{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 },
       { transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3 + lift}px)) scale(1)`, opacity: 1, offset: 0.55 },
       { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45 + lift + 30}px)) scale(.2)`, opacity: 0 }]
    : [{ transform: 'translate(-50%,-50%) scale(.6)' },
       { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 + lift}px)) scale(1.1)`, offset: 0.5 },
       { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)` }]
  // a short trail of fading copies behind the orb
  const trail = [0.08, 0.16].map((delay) => {
    const c = add(scene, 'fx-orb trail', from, `--c:${color}`)
    c.animate(frames, { duration: t(420), delay: t(delay * 420), easing: 'ease-in', fill: 'forwards' })
    return c
  })
  await done(o.animate(frames, { duration: t(420), easing: 'ease-in', fill: 'forwards' }))
  o.remove(); setTimeout(() => trail.forEach((c) => c.remove()), t(120))
}

/** star-shaped flash and sparks where a hit lands */
function burst(scene: HTMLElement, p: Pt, color: string, big = false): void {
  const b = add(scene, 'fx-burst', p, `--c:${color}`)
  void done(b.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${big ? 1.8 : 1.3}) rotate(45deg)`, opacity: 0 }],
    { duration: t(380), easing: 'ease-out' })).then(() => b.remove())
  const n = reduced() ? 0 : big ? 14 : 9
  for (let i = 0; i < n; i++) {
    const s = add(scene, 'fx-spark', p, `--c:${color}`)
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.4, d = (big ? 90 : 60) + Math.random() * 30
    void done(s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(.2)`, opacity: 0 }],
    { duration: t(480), easing: 'cubic-bezier(.2,.8,.4,1)' })).then(() => s.remove())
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
    { transform: 'translate(-50%,-100%) scale(1)', opacity: 1, offset: 0.6 },
    { transform: 'translate(-50%,-170%) scale(1)', opacity: 0 },
  ], { duration: t(1300), easing: 'ease-out' })).then(() => d.remove())
}

function shake(scene: HTMLElement, px: number): void {
  if (reduced()) return
  scene.animate([0, 1, 2, 3, 4].map((i) => ({ transform: i === 4 ? 'none' : `translate(${(i % 2 ? -1 : 1) * px}px, ${(i % 2 ? 1 : -1) * px * 0.5}px)` })), { duration: 260 })
}
function flash(el: HTMLElement, color: 'white' | 'red'): Promise<void> {
  const f = color === 'white' ? 'brightness(3) saturate(0)' : 'brightness(1.2) sepia(1) saturate(6) hue-rotate(-50deg)'
  return done(el.animate([{ filter: f }, { filter: 'none' }, { filter: f }, { filter: 'none' }], { duration: t(360) }))
}
function knock(el: HTMLElement, dir: 1 | -1): Promise<void> {
  return done(el.animate([{ transform: 'none' }, { transform: `translateX(${dir * 22}px) rotate(${dir * 6}deg)` }, { transform: `translateX(${-dir * 8}px)` }, { transform: 'none' }],
    { duration: t(420), easing: 'ease-out' }))
}
function lunge(el: HTMLElement, dir: 1 | -1, dist = 46): Promise<void> {
  return done(el.animate([{ transform: 'none' }, { transform: `translateX(${-dir * 12}px) scale(.96)`, offset: 0.3 }, { transform: `translate(${dir * dist}px, -10px) scale(1.04)`, offset: 0.65 }, { transform: 'none' }],
    { duration: t(420), easing: 'ease-in-out' }))
}

/** pet attacks the anomaly. hit=false: the orb fizzles (wrong answer). */
export async function petAttack(scene: HTMLElement, pet: HTMLElement, enemy: HTMLElement, cat: Category, hit: boolean, damage: number, combo: number): Promise<void> {
  const color = CAT_COLOR[cat]
  void lunge(pet, 1)
  await new Promise((r) => setTimeout(r, t(160)))
  await orb(scene, at(pet, scene, 0.45), at(enemy, scene, 0.5), color, !hit)
  if (!hit) {
    void done(pet.animate([{ transform: 'none' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], { duration: t(500) }))
    floatText(scene, enemy, '빗나감', 'miss', 0.8)
    return
  }
  const big = combo >= 1.5
  burst(scene, at(enemy, scene, 0.5), color, big)
  shake(scene, big ? 8 : 5)
  void flash(enemy, 'white')
  void knock(enemy, 1)
  floatText(scene, enemy, `-${damage}`, 'dmg', big ? 1.3 : 1)
  if (combo > 1) setTimeout(() => floatText(scene, enemy, `콤보 ×${combo.toFixed(1)}`, 'combo', 0.55), t(180))
  await new Promise((r) => setTimeout(r, t(250)))
}

/** the anomaly's attack lands on the pet (dodge question answered wrong) */
export async function enemyHit(scene: HTMLElement, pet: HTMLElement, enemy: HTMLElement, damage: number): Promise<void> {
  void lunge(enemy, -1, 34)
  await new Promise((r) => setTimeout(r, t(160)))
  await orb(scene, at(enemy, scene, 0.5), at(pet, scene, 0.5), ENEMY_COLOR)
  burst(scene, at(pet, scene, 0.5), ENEMY_COLOR)
  shake(scene, 7)
  void flash(pet, 'red')
  void knock(pet, -1)
  floatText(scene, pet, `-${damage}`, 'hurt')
  await new Promise((r) => setTimeout(r, t(250)))
}

/** the pet hops out of the way (dodge question answered right) */
export async function petDodge(scene: HTMLElement, pet: HTMLElement, enemy: HTMLElement): Promise<void> {
  void lunge(enemy, -1, 34)
  const ghost = pet.cloneNode(true) as HTMLElement
  ghost.removeAttribute('id'); ghost.classList.add('fx-ghost')
  pet.parentElement?.appendChild(ghost)
  void done(ghost.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: t(500) })).then(() => ghost.remove())
  floatText(scene, pet, '회피!', 'dodge', 0.9)
  await done(pet.animate([{ transform: 'none' }, { transform: 'translate(-40px, -36px) rotate(-10deg)', offset: 0.4 }, { transform: 'translate(-30px, 0)', offset: 0.7 }, { transform: 'none' }],
    { duration: t(520), easing: 'ease-out' }))
}

/** the anomaly is calmed down: spin, shrink and sparkle away */
export async function enemyKO(scene: HTMLElement, enemy: HTMLElement): Promise<void> {
  burst(scene, at(enemy, scene, 0.5), '#fde047', true)
  await done(enemy.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px) rotate(-20deg) scale(1.05)', opacity: 1, offset: 0.25 },
    { transform: 'translateY(30px) rotate(200deg) scale(.1)', opacity: 0 }], { duration: t(800), easing: 'ease-in', fill: 'forwards' }))
}
