"""Pixel art for the 펫 농장 (farm): crops at each growth stage, clover coin, water drop, sparkle and three 240x150
backgrounds (shown at x6). Rectangles only. Run `python3 tools/farm_art.py` inside an empty folder that has an art/ subfolder; public/art/farm/ holds the files the game uses (farm_bg.png = bg_pixel without the soil patch)."""
import math, random

def svg(grid, pal):
    H = len(grid); W = len(grid[0]); out = []
    for y, row in enumerate(grid):
        x = 0
        while x < W:
            c = row[x]
            if pal.get(c):
                x2 = x
                while x2 < W and row[x2] == c: x2 += 1
                out.append(f'<rect x="{x}" y="{y}" width="{x2-x}" height="1" fill="{pal[c]}"/>')
                x = x2
            else: x += 1
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" shape-rendering="crispEdges">' + ''.join(out) + '</svg>'

def save(name, grid, pal):
    w = max(len(r) for r in grid)
    open(f'art/{name}.svg', 'w').write(svg([r.ljust(w, '.') for r in grid], pal))

K = '#2a1d14'
soil = {'k': K, 's': '#7a4a2a', 'S': '#9b6236', 'd': '#5c3720', 'g': '#4fae4a', 'G': '#2f7d34', 'l': '#8fd86b'}
base = ["....kkkkkkkk....", "...kSSSSSSSSk...", "..kSsSsSsSsSsk..", "..kssdsssdsssk..", "...kkkkkkkkkk..."]
E = "................"
save('crop_seed', [E]*11 + base, soil)
save('crop_sprout', [E, E, E, E, E, "......k...k.....", ".....kGk.kGk....", ".....kGlkllGk...", "......kkGGkk....", ".......kGk......", ".......kGk......",
                     "....kkkkGkkk...."] + base[1:], soil)
save('crop_grow', [E, "......k..k......", ".....kGkkGk.....", "....kGlGGlGk.k..", "..k.kGGlGGGkkGk.", ".kGkkGlGGlGkGlk.", ".kGlGkGGGGkGlGk.", "..kGlGkGGkGGGk..", "...kkGkGGkGkk...", ".....kkGGkk.....", ".......kGk......",
                   "....kkkkGkkk...."] + base[1:], soil)
save('crop_carrot', ["......kk.kk.....", ".....kGGkGlk....", "......kGlGk.....", ".....kkkGkkk....", "....koooooook...", "....kohooOook...", "....kooooOok....", ".....koooook....", ".....kooOOok....", "......kooOk.....", "......koook.....", ".......kook.....", ".......kok......", "........k.......", E, E],
     dict(soil, o='#f08a24', O='#c9611a', h='#ffd19a'))
save('crop_berry', [E, ".......kk.......", "......kGGk......", ".....kGlGGk.....", "....kkkkkkkk....", "...kbbkbbkbbk...", "..kbwbBbwbBbbk..", "..kbbBkbbBkbBk..", "...kkkbbkbbkk...", "....kbbBbwbBk...", "....kbwbBbbBk...", ".....kbBkbBk....", "......kkkkk.....", E, E, E],
     dict(soil, b='#38bdf8', B='#0369a1', w='#e0f7ff'))
save('crop_pumpkin', [E, ".......kk.......", "......kGGk......", ".......kGk......", "...kkkkkkkkkk...", "..kppPppPppPpk..", ".kpppPppPppPppk.", ".kpkvvvvvvvvkpk.", ".kpkvcvvvvcvkpk.", ".kpkvvvvvvvvkpk.", ".kppPppPppPppPk.", ".kpppPppPppPppk.", "..kppPppPppPpk..", "...kkkkkkkkkk...", E, E],
     dict(soil, p='#f59e0b', P='#b45309', v='#1e293b', c='#5eead4'))
save('crop_beet', ["....k.....k.....", "...kGk...kGk....", "...kGlk.klGk....", "....kGkkkGk.....", ".....kkGkk......", "....krrrrrk.....", "...krhrrrRrk....", "..krwhrrrRrrk...", "..krrrrrrRRrk...", "..krrrrrRRrrk...", "...krrrRRrrk....", "....krrRrrk.....", ".....krrrk......", "......krk.......", ".......k........", E],
     dict(soil, r='#be185d', R='#831843', h='#f9a8d4', w='#fde7f3'))
save('crop_corn', ["........k.......", ".......kGk......", "......kGlGk.....", "......kcCck.....", ".....kGchcGk....", "....kGlcCcGlk...", "....kGkhcCkGk...", "....kGkcCckGk...", "....kGkchckGk...", "....kGkcCckGk...", ".....kGkcCkGk...", ".....kGkhckGk...", "......kGcCGk....", ".......kGGk.....", "........kk......", E],
     dict(soil, c='#facc15', C='#ca8a04', h='#fef08a'))
save('clover', ["....kkkkkk....", "..kkyyyyyykk..", ".kyhyyyyyyyYk.", ".kyykgkkgkyYk.", "kyhykglkglkyYk", "kyykggkkggkyYk", "kyyykkGGkkkyYk", "kyykggkkggkyYk", "kyykglkkglkyYk", ".kyykkGkkkyYk.", ".kyyyykGkyYYk.", "..kkYyyyYYkk..", "....kkkkkk...."],
     {'k': K, 'y': '#facc15', 'Y': '#d97706', 'h': '#fef9c3', 'g': '#22c55e', 'G': '#15803d', 'l': '#86efac'})
save('drop', ["....kk....", "...kbbk...", "...kbbk...", "..kbwbbk..", "..kbwbbk..", ".kbwbbbbk.", ".kbwbbbbk.", ".kbbbbBbk.", ".kbbbbBbk.", "..kbbBBk..", "...kkkk..."],
     {'k': K, 'b': '#38bdf8', 'B': '#0284c7', 'w': '#e0f2fe'})
save('spark', ["....k....", "...kyk...", "...kyk...", "kkkyhykkk", "kyyhhhyyk", "kkkyhykkk", "...kyk...", "...kyk...", "....k...."], {'k': K, 'y': '#fde047', 'h': '#fffbeb'})

W, H = 240, 150
def blank(c): return [[c]*W for _ in range(H)]
def rect(g, x, y, w, h, c):
    for j in range(max(0, y), min(H, y+h)):
        for i in range(max(0, x), min(W, x+w)): g[j][i] = c
def disc(g, cx, cy, r, c, sy=1.0):
    for j in range(max(0, int(cy-r*sy-1)), min(H, int(cy+r*sy+2))):
        for i in range(max(0, cx-r-1), min(W, cx+r+2)):
            if (i-cx)**2 + ((j-cy)/sy)**2 <= r*r: g[j][i] = c
def out(name, g, pal): open(f'art/{name}.svg', 'w').write(svg([''.join(r) for r in g], pal))
random.seed(7)

# A) 도트 목장 — cozy pixel farm (matches the stage map backgrounds)
g = blank('a')
for j in range(46):
    for i in range(W): g[j][i] = 'a' if j < 18 else ('b' if j < 32 else 'c')
for cx, cy in [(30, 12), (120, 8), (170, 16)]:
    disc(g, cx, cy, 7, 'w', 0.5); disc(g, cx+7, cy+1, 6, 'w', 0.5); disc(g, cx-7, cy+2, 5, 'w', 0.5)
for i in range(W):
    for j in range(int(40+5*math.sin(i/14)+3*math.sin(i/5.3)), 52): g[j][i] = 'h'
for j in range(52, H):
    for i in range(W): g[j][i] = 'g' if (i//6 + j//6) % 2 == 0 else 'G'
for _ in range(220): g[random.randrange(56, H)][random.randrange(W)] = 'l'
for j in range(52, H): rect(g, 112 + int(2*math.sin(j/9)), j, 10 + (j-52)//12, 1, 'p')
rect(g, 0, 58, W, 1, 'f'); rect(g, 0, 63, W, 1, 'f')
for i in range(2, W, 8): rect(g, i, 55, 2, 11, 'F')
rect(g, 196, 30, 34, 26, 'r')
for k in range(12): rect(g, 194+k, 30-k, 38-2*k, 1, 'R')
rect(g, 208, 42, 10, 14, 'd'); rect(g, 212, 42, 1, 14, 'k'); rect(g, 200, 36, 6, 5, 'y'); rect(g, 220, 36, 6, 5, 'y')
for tx in [6, 26]: rect(g, tx+5, 40, 3, 16, 't'); disc(g, tx+6, 36, 9, 'T'); disc(g, tx+4, 33, 4, 'l')
for j in range(74, 142):
    for i in range(128, 236):
        if g[j][i] in 'gGl': g[j][i] = 'm' if (i//6 + j//6) % 2 else 'n'
out('bg_pixel', g, {'a': '#7dd3fc', 'b': '#a5e1fb', 'c': '#c9eefd', 'w': '#ffffff', 'h': '#6bbf73', 'g': '#5cb85c', 'G': '#54ad54', 'l': '#8ad97a', 'p': '#d6b27a',
                    'f': '#8b5a2b', 'F': '#6b4220', 'r': '#c2413a', 'R': '#7f1d1d', 'k': '#2a1d14', 'd': '#5c3720', 'y': '#fde68a', 't': '#6b4220', 'T': '#2f8a3e', 'm': '#8a5a34', 'n': '#7f522f'})

# B) 한옥 마당 — Korean courtyard: stone wall, giwa shed, onggi jars, persimmon tree
g = blank('a')
for j in range(50):
    for i in range(W): g[j][i] = 'a' if j < 20 else ('b' if j < 36 else 'c')
for i in range(W):
    for j in range(int(30+10*math.sin(i/22)+4*math.sin(i/7)), 50): g[j][i] = 'M'
rect(g, 0, 44, W, 16, 's')
for j in range(44, 60, 4):
    off = (j//4) % 2 * 5
    for i in range(-off, W, 10): rect(g, i, j, 9, 3, 'S' if (i//10 + j) % 3 else 's'); rect(g, i+9, j, 1, 4, 'k')
rect(g, 0, 42, W, 2, 'K'); rect(g, 0, 41, W, 1, 'k')
for j in range(60, H):
    for i in range(W): g[j][i] = 'y' if (i//8 + j//8) % 2 == 0 else 'Y'
for _ in range(160): g[random.randrange(62, H)][random.randrange(W)] = 'z'
rect(g, 192, 36, 42, 26, 'w'); rect(g, 196, 42, 10, 20, 'd'); rect(g, 214, 44, 12, 8, 'o'); rect(g, 219, 44, 1, 8, 'k')
for k in range(7): rect(g, 186+k, 35-k, 54-2*k, 1, 'K')
rect(g, 184, 35, 4, 2, 'K'); rect(g, 236, 35, 4, 2, 'K')
rect(g, 4, 68, 48, 3, 'S')
for jx, r in [(12, 6), (26, 7), (41, 5)]: disc(g, jx, 68-r, r, 'O', 1.1); rect(g, jx-r+2, 68-2*r-2, 2*r-4, 2, 'o')
rect(g, 64, 28, 3, 34, 't'); disc(g, 65, 24, 13, 'T')
for x, y in [(58, 20), (70, 26), (62, 30), (74, 18), (66, 14), (56, 26)]: rect(g, x, y, 2, 2, 'p')
for j in range(76, 142):
    for i in range(128, 236):
        if g[j][i] in 'yYz': g[j][i] = 'm' if (i//8 + j//8) % 2 else 'n'
out('bg_hanok', g, {'a': '#f5e9d3', 'b': '#efdcbc', 'c': '#e8cfa4', 'M': '#9aa79a', 's': '#a8a29e', 'S': '#8a847f', 'k': '#3f3a36', 'K': '#44403c', 'y': '#d9b883', 'Y': '#d1ae77',
                    'z': '#c49a5e', 'w': '#f8f1e3', 'd': '#7c4a2a', 'o': '#6b3f21', 'O': '#5b3a24', 't': '#5b3a24', 'T': '#4d7c3a', 'p': '#ea580c', 'm': '#8b6a44', 'n': '#82623e'})

# C) 레트로 퓨처 온실 — night greenhouse with neon grid (matches the new pixel question panel)
g = blank('a')
for j in range(70):
    for i in range(W): g[j][i] = 'a' if j < 25 else ('b' if j < 45 else 'c')
for _ in range(90): g[random.randrange(40)][random.randrange(W)] = 'w'
disc(g, 120, 62, 26, 's')
for j in range(46, 70, 4): rect(g, 90, j, 60, 1, 'c')
for i in range(W):
    for j in range(int(56+4*math.sin(i/11)), 70): g[j][i] = 'm'
for j in range(70, H):
    for i in range(W): g[j][i] = 'f'
for j in [72, 75, 79, 84, 90, 97, 105, 114, 124, 136, 149]: rect(g, 0, j, W, 1, 'n')
for k in range(-14, 15):
    for j in range(70, H):
        x = int(120 + k*(j-62)*0.9)
        if 0 <= x < W: g[j][x] = 'n'
for gx in [8, 190]:
    rect(g, gx, 30, 42, 40, 'G')
    for i in range(gx, gx+42, 7): rect(g, i, 30, 1, 40, 'N')
    for k in range(10): rect(g, gx+k*2, 30-k, 42-k*4, 1, 'N')
for j in range(76, 142):
    for i in range(128, 236):
        if g[j][i] == 'f': g[j][i] = 'z'
out('bg_synth', g, {'a': '#1e1b4b', 'b': '#312e81', 'c': '#5b21b6', 'w': '#e0e7ff', 's': '#f472b6', 'm': '#4c1d95', 'f': '#1a1033', 'n': '#7c3aed', 'G': '#0f766e', 'N': '#5eead4', 'z': '#2a1650'})
print('ok')
