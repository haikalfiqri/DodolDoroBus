/**
 * Simple shape outlines for the species that have no drawn art yet, used as 도감 shadows so each
 * locked pet hints at what it is. Drawn in one colour; the 도감 CSS turns them into a dark shadow.
 * When a species gets real art in public/art/svg, it no longer needs an entry here.
 */
const e = (cx: number, cy: number, rx: number, ry: number, rot = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`
const c = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`
const p = (d: string) => `<path d="${d}"/>`
/** the same shapes again, flipped left↔right (for ears, wings, cheeks) */
const both = (s: string) => `${s}<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`
const ring = (cx: number, cy: number, R: number, r: number, n: number) =>
  Array.from({ length: n }, (_, i) => c(+(cx + R * Math.cos((i / n) * 2 * Math.PI)).toFixed(1), +(cy + R * Math.sin((i / n) * 2 * Math.PI)).toFixed(1), r)).join('')
const feet = (y = 89) => e(41, y, 7, 4) + e(59, y, 7, 4)

const SHAPES: Record<string, string> = {
  penguin: e(50, 58, 22, 30) + both(e(28, 62, 6, 15, 20)) + feet(90) + p('M46 30 Q50 18 55 29Z'),
  red_panda: p('M62 82 Q92 84 87 58 Q84 45 75 50 Q80 66 62 70Z') + e(48, 74, 18, 15) + c(48, 46, 21) + both(e(30, 52, 8, 7) + c(31, 28, 7)) + feet(),
  wolf: p('M64 84 Q90 82 92 60 Q82 70 64 72Z') + e(48, 74, 17, 15) + e(48, 46, 20, 18) + both(p('M30 40 L31 12 L45 31Z') + p('M29 48 L20 58 L34 58Z')) + feet(),
  panda: e(50, 74, 21, 17) + e(50, 44, 24, 21) + both(c(30, 26, 8) + e(30, 72, 6, 10, 25)) + feet(90),
  eagle: both(p('M40 54 Q12 44 3 24 Q15 31 21 29 Q17 37 29 41 Q19 44 40 62Z')) + e(50, 64, 15, 22) + c(50, 36, 13) + p('M58 34 Q70 37 61 47Z') + p('M43 82 L50 95 L57 82Z') + feet(88),
  lion: ring(50, 44, 21, 9, 12) + c(50, 44, 20) + both(c(33, 26, 6)) + e(50, 76, 17, 14) + p('M64 80 Q86 86 82 68 L86 67 Q91 91 64 85Z') + c(85, 63, 5) + feet(),
  tiger: e(50, 46, 22, 20) + both(p('M29 49 L18 56 L30 59Z') + p('M30 35 Q28 18 43 28Z')) + e(50, 75, 17, 14) + p('M64 82 Q84 86 84 70 Q84 58 92 56 L94 60 Q88 62 89 72 Q88 91 64 86Z') + feet(),
  snow_leopard: c(50, 46, 21) + both(c(33, 29, 6)) + e(48, 75, 16, 14) + p('M60 84 Q93 90 91 64 Q89 49 76 53 Q71 58 78 62 Q85 78 60 76Z') + feet(),
  haechi: ring(50, 40, 19, 7, 10) + c(50, 44, 19) + p('M45.5 26 L50 2 L54.5 26Z') + p('M41 58 Q50 74 59 58Z') + e(50, 77, 18, 14) + c(76, 68, 7) + c(82, 59, 5) + feet(),
  bonghwang: p('M50 72 Q70 97 94 88 Q77 84 66 70Z') + p('M45 75 Q55 99 81 99 Q62 90 57 72Z') + e(46, 60, 14, 18) + c(50, 34, 11) + p('M47 25 Q43 9 52 14 Q54 5 59 16 Q63 12 58 27Z') + p('M60 33 L70 36 L60 40Z') + p('M40 50 Q18 36 21 18 Q34 36 52 44Z') + e(44, 80, 3, 5) + e(51, 80, 3, 5),
  blue_dragon: p('M62 82 Q87 90 90 72 L97 69 L93 80 Q86 95 62 89Z') + both(p('M34 64 Q11 52 13 38 Q22 46 30 44 Q26 54 37 57Z') + p('M37 32 Q26 11 42 25Z')) + e(48, 73, 17, 15) + e(50, 42, 20, 17) + e(50, 53, 13, 8) + feet(),
}

export const silhouette = (speciesId: string, cls = '') =>
  `<svg class="pet ${cls}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="94" rx="24" ry="4" fill="#0001"/><g fill="#475569">${SHAPES[speciesId] ?? c(50, 60, 26)}</g></svg>`
