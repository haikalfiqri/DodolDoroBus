"""Write battle expression variants: pet_<id>_<form>_<face>.svg for every pet, form and face in lib.FACES.
The normal art (pet_<id>_<form>.svg) is not touched. Used by the battle screen (src/ui/battleFx.ts)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from pets_baby import BABIES
from pets_a import PETS_A
from pets_b import PETS_B
# same table as build.py (importing build.py would rebuild and overwrite the normal files)
RAR = {"dog": "common", "cat": "common", "rabbit": "common", "fox": "uncommon", "penguin": "uncommon",
       "red_panda": "uncommon", "wolf": "rare", "panda": "rare", "eagle": "rare", "lion": "epic", "tiger": "epic",
       "snow_leopard": "epic", "haechi": "mythic", "bonghwang": "mythic", "blue_dragon": "mythic"}
fns = {**PETS_A, **PETS_B}
OUTDIR = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(OUTDIR, exist_ok=True)
n = 0
for face in FACES:
    FACE["now"] = face
    for pid, fn in BABIES.items():
        open(f"{OUTDIR}/pet_{pid}_baby_{face}.svg", "w").write(svg(fn(), title=f"{pid} baby {face}"))
        jr = fn(scarf=RARITY[RAR[pid]]["c1"], brows=True)
        sc, dy = (1.08, 30) if pid == "rabbit" else (1.18, 0)
        jr = f'<g transform="translate(200 {352+dy}) scale({sc}) translate(-200 -352)">{jr}</g>'
        open(f"{OUTDIR}/pet_{pid}_junior_{face}.svg", "w").write(svg(jr, title=f"{pid} junior {face}"))
        n += 2
    for pid, fn in fns.items():
        body = fn()
        open(f"{OUTDIR}/pet_{pid}_adult_{face}.svg", "w").write(svg(body, title=f"{pid} {face}"))
        d, back, front = aura(RAR[pid], uid=f"{pid}{face}")
        rg, css = rim(body, RARITY[RAR[pid]]["c2"], 14, pid + face)
        rg2, css2 = rim(body, RARITY[RAR[pid]]["c3"], 22, pid + face + "o")
        open(f"{OUTDIR}/pet_{pid}_shining_{face}.svg", "w").write(svg(back + rg2 + rg + body + front, defs=d, title=f"{pid} shining {face}"))
        n += 2
FACE["now"] = "normal"
print(n, "face files")
