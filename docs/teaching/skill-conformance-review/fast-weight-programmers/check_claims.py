"""python -B check_claims.py : every number on the page against the programs, and the page's model against club.py."""
import json, os, re, subprocess, sys
from math import log2
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/fast-weights"); sys.path.insert(0, CODE); os.chdir(CODE)
from club import *
from how_many import best_correcting, wrong_sign
page = open(os.path.join(ROOT, "src/learn/data/topics/fast-weights.jsx"), encoding="utf8").read()
rule = json.load(open("runs/rule_evening.json")); res = json.load(open("results.json")); lab = json.load(open("runs/lab_curves.json"))
bad = done = 0
def has(*parts):
    """Each part, filled with computed numbers, must stand on the page."""
    global bad, done
    for text in parts:
        done += 1
        if text not in page: bad += 1; print("NOT ON THE PAGE:", text)
def true(claim, value):
    global bad, done
    done += 1
    if not value: bad += 1; print("FALSE:", claim)
f = lambda v, n=3: f"{v:.{n}f}"
row = lambda *cells: ", ".join(f"'{c}'" for c in cells)

# sections 1 to 3
I, V, R1, U = np.array([1, 0.]), np.array([2, 0, 1.]), np.array([.6, .8]), np.array([0, 3, 1.])
W = np.outer(V, I) + np.outer(U, R1); g = lambda v: "(" + ", ".join(f"{x:g}" for x in np.round(v, 3) + 0.) + ")"
has(f"wanted (2, 0, 1) and gets {g(W @ I)}", f"{g(W @ R1)} instead of (0, 3, 1)")
has(f"9 singers give {100*wrong_sign(9,64):.1f}% wrong answers, 17 give {100*wrong_sign(17,64):.1f}%, 32 give {100*wrong_sign(32,64):.1f}% and 65 give {100*wrong_sign(65,64):.0f}%")
true("bits meet near 255", 128 * 255 < 4096 * log2(256) + 1 and 128 * 257 > 4096 * log2(258))
# section 5
has(f"plus Raj’s share: {g((W + np.outer([0, 1, 1], I)) @ I)}")
C = np.outer(V, I); e = U - C @ R1; C = C + np.outer(e, R1)
has(f"so the difference is ({e[0]:g}, {e[1]:g}, {e[2]:g})".replace("-", "−"), f"Ines gets {g(C @ I)}", f"Her squared error is {((C@I-V)**2).sum():.1f}. With adding it was {((W@I-V)**2).sum():.1f}, and his was {((W@R1-U)**2).sum():.1f}")
true("changed wish exact", np.allclose((W + np.outer(np.array([0, 1, 1]) - W @ I, I)) @ I, [0, 1, 1]))
laps = [((C @ I - V) ** 2).sum()]
for _ in range(2):
    for k, v in ((I, V), (R1, U)): C = C + np.outer(v - C @ k, k)
    laps.append(((C @ I - V) ** 2).sum())
has("falls from " + " to ".join(f(x, 2) for x in laps))
c = free_error(32, 16)
has(f"the fourth last has an error of {c[3]:.2f}, and the first has {c[31]:.2f}", f"The mean is {c.mean():.2f}", f"far worse, {31/16:.2f} for everyone", f"it has {31/47:.2f}, less than correcting even with <em>its</em> best volume, {free_error(32,16,1.,None).mean():.2f}")
for n in (4, 8, 12, 16, 32, 64):
    both, b = best_correcting(n, 16)
    line = row(n, f((n-1)/(n+15)), f(free_error(n, 16, 1., None).mean()), f(both))
    has(line); m = re.search(re.escape(line) + r", '([\d.]+)', '([\d.]+)'", page)
    true(f"strength and best knobs at {n}", m and abs(float(m[1]) - b) <= .0051 and float(m[2]) == max(0, 1 - 16 / n))
# section 6
K = (4, 8, 16, 32)
has(row(*(f(law_adding(k, 8)) for k in K)), row(*(f(law_correcting(k, 8)) for k in K)), row(*(f(rule["rule"][str(k)]["notebook"]) for k in K)), row(*(f(rule["rule"][str(k)]["nearest"]) for k in K)))
true("notebook slightly better than adding", all(0 < law_adding(k, 8) - rule["rule"][str(k)]["notebook"] < .03 for k in K))
ch = rule["change"]["rows"]
has(f"misses {ch['least squares, all pairs'][2]:.2f} eight pairs later", f"and misses {ch['correcting'][2]:.2f}", f"or {1-16/25:.2f} after 16 pairs")
true("told: wins at once", all(a <= b for a, b in zip(ch["least squares, told the moment"], ch["correcting"])))
true("fading: wins from eight", ch["least squares, best fading"][1] > ch["correcting"][1] and ch["least squares, best fading"][2] < ch["correcting"][2])
true("page's printed table", open("rule_evening.stdout.txt", encoding="utf8").read().split("\n\n")[0].rstrip() in page)
# section 7
bl = rule["bleed"]
has(f"still misses {bl['raw voices']:.3f} after 16 pairs. That is almost silence")
for name, key in (("none, raw voices", "raw voices"), ("whitening, from 16 past voices", "map from 16 past voices"), ("whitening, from 160 past voices", "map from 160 past voices"), ("whitening, from 1,600 past voices", "map from 1600 past voices"), ("the exact inverse of the bleed", "exact map"), ("whitening, from this evening’s own 16 voices", "map from this evening's 16 voices")):
    has(f"['{name}', '{bl[key]:.3f}']")
exec(open(os.path.join(HERE, "claims_training.py"), encoding="utf8").read()) if os.path.exists(os.path.join(HERE, "claims_training.py")) else print("training claims not checked yet")
# code shown = code in club.py
squash = lambda s: re.sub(r"\n\s*\n", "\n", s)
source = squash(open("club.py", encoding="utf8").read())
for block in re.search(r"from club.py\">\{`(.*?)`\}", page, re.S)[1].split("\n\n"): true("code shown is code run", block in source)
# the page's model
m = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, check=True).stdout)
true("free errors", all(np.allclose(e, free_error(n, 16, b, None if best else 1.)) for n, b, best, e in m["free"]))
def drawn(k, noise, change, b):
    rng = np.random.default_rng([9, k]); first = min(k, change or k)
    x, v, r = rule_evenings(rng, 3000, first, noise=noise)
    if k > first:
        x2, v2, r = rule_evenings(rng, 3000, k - first, noise=noise); x, v = np.concatenate([x, x2], 1), np.concatenate([v, v2], 1)
    left = lambda d: ((d - r) ** 2).sum((1, 2)).mean() / 4
    a = add(x, v); return left(correct(x, v, b)), left((a * r).sum() / (a * a).sum() * a)
worst = max(max(abs(a - c), abs(b2 - d)) for k, noise, change, b, a, b2 in m["rule"] if k for c, d in [drawn(k, noise, change, b)])
true(f"lab laws against drawn evenings, worst {worst:.3f}", worst < .06); print("lab laws against drawn evenings, largest difference", round(worst, 3))
true("desk lab", all(np.allclose(np.outer(V, I) + np.outer(U, v), w) and np.allclose(np.array(w) @ v, o) for v, w, i, o in m["desk"]))
true("noise 1, full strength never beats silence", all(a >= 1 for k, noise, change, b, a, _ in m["rule"] if noise == 1 and b == 1))
true("notebook best fit after 8", max(lab["0-same"]["fit"][8:16]) < .001)
true("no mark left open", "@@" not in page)
print(done, "claims,", bad, "wrong"); sys.exit(bool(bad))
