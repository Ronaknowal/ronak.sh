"""python -B check_numbers.py : the numbers printed on the page against the programs and their saved results."""
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/reward-shaping.jsx"), encoding="utf8").read()
os.chdir(os.path.join(ROOT, "public/learn-code/reward-shaping"))
sys.path.insert(0, os.getcwd())
from count_bonus import interval
from house import GAMMA as g, NEXT, RING, S, best_values, distances
from moving_target import RATES, learned, true_value
from payments import hall, shaping
from televisions import difference, load
from two_streams import limit
bad = done = 0


def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page:
            bad += 1
            print("NOT ON THE PAGE:", t)


for name, block in re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S):
    saved = open(name.replace(".py", ".stdout.txt"), encoding="utf8").read().replace("\r", "").strip()
    done += 1
    bad += block.strip() != saved
    print("output of", name, "ok" if block.strip() == saved else "DIFFERS")
lim = (1 - g * g) / (g * g + g - 1)
has(f"above {lim:.4f}", f"{g / (1 - g * g):.2f}\\\\,c_", f"0.95^{{16}} = {g ** 16:.2f}")
has(f"0.95 · 3 − 2 = {g * 3 - 2:.2f}", f"0.95 · 2 − 3 = −{3 - g * 2:.1f}", f"0.85 − 0.95 · 1.1 = −{g * 1.1 - .85:.3f}", f"0.95² = {g * g:.2f}")
assert np.isclose(.85 - g * 1.1, -(1 - g * g) * 2) and hall(.94)[0] < hall(.94)[1] < hall(.96)[0]
phi = np.random.default_rng(0).normal(size=S) * 3
q, v = best_values()
rest = np.arange(S) != RING
assert np.abs(best_values(shaping(phi))[0] - (q - phi[:, None]))[rest].max() < 5e-15
best = np.sort(((NEXT == RING) + shaping(v))[rest], 1)
assert np.abs(best[:, -1]).max() < 1e-9
# check question in section 2: as large a fine for a step away stops the pacing, at every size tried
d = distances()
for c in (.05, .12, .3, 1, 5):
    q, _ = best_values(c * (d[NEXT] < d[:, None]) - c * (d[NEXT] > d[:, None]))
    s = 0
    for _ in range(17):
        s = NEXT[s, q[s].argmax()]
    assert s == RING, c
has(f"0.95 · 5 − 0 = {g * 5:.2f}", f"0.95 · 5 − 5 = −{5 - g * 5:.2f}")
t = {k: {w: np.array(x) for w, x in o.items()} for k, o in json.load(open("results/count_bonus.json")).items()}
a, b = t["optimistic start only"], t["optimistic start and bonus"]
lo, hi = interval(a["found"], b["found"])
has(f"{np.median(a['found']) - np.median(b['found']):.0f} steps sooner (difference of the medians, 95% interval {lo:.0f} to {hi:.0f})")
lo, hi = interval(a["solved"], b["solved"])
has(f"runs from {lo:.0f} to {hi:.0f} steps")
assert (t["score: stay near, random 30%"]["found"] < 0).all() and 6 < np.median(t["bonus paid, random 30%"]["found"]) / np.median(a["found"]) < 7.5
has("0.10 · 0.89/0.01 = 8.9")
D = lambda *x: difference(load(*x[0]), load(*x[1]))
print(D(("forward", "few"), ("rnd", "few")), D(("icm1000", "fresh"), ("icm12000", "fresh")), D(("icm12000", "fresh"), ("icm12000", "off")), D(("icm12000", "remote"), ("icm12000", "fresh")))
assert D(("forward", "few"), ("rnd", "few")) == "51 points (50 to 54)"; has("is 51 points lower than for the forward guess (95% interval 50 to 54)")
assert D(("icm1000", "fresh"), ("icm12000", "fresh")) == "42 points (30 to 55)"; has("by 42 points (95% interval 30 to 55)")
assert D(("icm12000", "fresh"), ("icm12000", "off")) == "20 points (8 to 32)"; has("still 20 points (8 to 32) above")
assert D(("icm12000", "remote"), ("icm12000", "fresh")) == "33 points (23 to 45)"; has("33 points above fresh pictures (23 to 45)")
assert D(("icm12000", "few"), ("icm12000", "off")) == "1 points (-10 to 7)"; has("The difference is 1 point (95% interval −10 to 7)")
has(f"the share is {100 * np.median(load('icm12000', 'few')['late']):.0f}%, and {100 * np.median(load('icm12000', 'off')['late']):.0f}% without")
assert all(np.median(load("icm", k)["late"]) > .8 for k in ("fresh", "few", "remote")); has("spent more than 80% of its time")
has(f"{(t['random 10%']['found'] < 0).sum()} of 100 such runs never found the ring")
rows = [line.split("median ")[1].split(",")[0] for line in open("scaling-new-seeds.stdout.txt") if "median " in line]
has(f"{rows[0]}, {rows[1]} and {rows[2]}")
few = np.median(load("rnd", "few")["share"], 1)
print("RND, few pictures, share by 1,000 steps", np.round(few, 2))
assert round(100 * few.max()) == 64 and few.argmax() < 6 and few[12:].min() > .37 and few[12:].max() < .45
has("rose to 64% early", "near 40% for the last 8,000 steps")
m = lambda a, k: 100 * np.median(load(a, k)["late"])
has(f"spends {m('forward', 'fresh'):.0f}% of its time", f"already spends {m('forward', 'off'):.0f}%", f"But at {m('icm12000', 'fresh'):.0f}% it", f"stays at {m('icm12000', 'remote'):.0f}%")
assert 68 < m("forward", "fresh") - m("forward", "off") < 70; has("a little under 70 points")
r = lambda arm, w: np.median(load(arm, "fresh")[w])
has(f"from {r('icm12000', 'test_before'):.2f} before any training to {r('icm12000', 'test_after'):.2f}", f"the ratio is {np.median(load('icm12000', 'remote')['test_after']):.2f}")
L = lambda rate, fades, gamma=g: list(learned(RATES[rate], fades, gamma).values())[-1]
has(f"has reached {L('1/k', False):.2f}", f"is {L('1/k', True, 0):.3f} after 10,000 visits, and the bonus is {10001 ** -.5:.3f}", f"is {L('1/k', True):.2f} instead of {true_value(10000, True):.2f}",
    f"ends at {L('0.1', True):.2f}", f"steady bonus ({L('20/(19 + k)', False):.2f})", f"come down to {L('20/(19 + k)', True):.2f}")
has(f"more than {limit(False):.2f}", f"evening, {limit(True):.2f} is enough", f"{3 * g ** 16:.2f} against {g ** 3:.2f}", f"{g ** 3 / (1 - g ** 4):.2f} against {3 * g ** 16 / (1 - g ** 17):.2f}")
frames = 128 * 30000 * 128 * 4
has(f"{frames / 1e9:.2f} billion frames")
print("days at 60 frames a second:", round(frames / 60 / 86400, 1))
print(done, "checked,", bad, "bad")
