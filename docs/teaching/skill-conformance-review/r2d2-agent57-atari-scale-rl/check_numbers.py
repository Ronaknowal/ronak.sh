"""python -B check_numbers.py : numbers in the text, the figures and the practice against programs and formulas."""
import io, json, math, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(ROOT + "/src/learn/data/topics/atari-scale.jsx", encoding="utf8").read()
figs = open(ROOT + "/src/learn/components/lesson-labs/atari-scale-reading-flow/AtsFigures.jsx", encoding="utf8").read()
os.chdir(ROOT + "/public/learn-code/atari-scale"); sys.path.insert(0, os.getcwd())
env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONDONTWRITEBYTECODE="1")
bad = n = 0
def has(*texts, where=page):
    global bad, n
    for t in texts:
        n += 1
        if t not in where: bad += 1; print("NOT ON THE PAGE:", t)
fresh = {}
for f in sorted(x for x in os.listdir(".") if x.endswith(".stdout.txt")):
    fresh[f] = subprocess.run([sys.executable, "-B", f[:-11]], capture_output=True, text=True, encoding="utf8", env=env, check=True).stdout.strip()
    same = fresh[f] == open(f, encoding="utf8").read().replace("\r", "").strip(); n += 1; bad += not same
    print(f, "equal to a new run" if same else "DIFFERS")
out = lambda name, *t: [has(x, where=fresh[name + ".py.stdout.txt"]) for x in t]
import contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import compress as C, memory as Mm, novelty as N, nights, scores as Sc, cut_trace as T
a, m = Sc.normalised("agent57"), Sc.normalised("muzero"); g = list(Sc.games)
at = lambda word: next(i for i, x in enumerate(g) if word.lower().replace(" ", "") in x.lower().replace(" ", "").replace("_", ""))
jb, sk = at("james"), at("skiing")
has(f"{m.mean():,.0f}%", f"averages {a.mean():,.0f}%", f"{a[sk]:.1f}\\\\%", f"{a[jb]:,.0f}%", f"gives {100*a[jb]/a.sum():.1f}%", f"to {np.delete(a, jb).mean():,.0f}.")
assert 880 < m.mean() - a.mean() < 920 and (m <= 100).sum() == 6 and (m < -1e-9).sum() == 2 and (a > 100).all() and (a > m).sum() == 23 and a.argmin() == sk
s = lambda x: [x.mean(), np.median(x), np.clip(x, 0, 100).mean(), (x > 100).sum()]      # printed with two decimals in the paper
rows = [re.findall(r"'([^']*)'", l) for l in page.splitlines() if l.startswith("  ['")]
for name, x in (("Agent57", a), ("MuZero", m)):
    row = next(r for r in rows if r[0] == name and len(r) == 5); n += 1
    if not np.allclose([float(v.replace(",", "")) for v in row[1:]], s(x), atol=.011): bad += 1; print("TABLE", row, s(x))
cap = lambda c: np.clip(a, 0, c).mean() - np.clip(m, 0, c).mean()
assert cap(2966) > 0 > cap(2967); has("beyond 2,966%")
out("ladder", "0.910", "0.884", "0.585"); has("in 91% of cases", "85% of all draws", "6.8% hit", "17.3% of the draws")
for t in ("85", "6.8", "17.3"): out("ladder", t)
has(f"mean is {(10+79*.1)/80:.3f}", f"={.9*10+.1*(10+7.9)/80:.2f}")
small, now = (.94, 1/1.1), (.95, 1)                 # the lab: a carry of 0.95 today
has(f"is wrong by {Mm.mean_error('stored', small, now, 0):.2f} on average, the zero start by {Mm.mean_error('zero', small, now, 0):.2f}", f"to {Mm.mean_error('stored', small, now, 10):.2f} and {Mm.mean_error('zero', small, now, 10):.2f}")
assert .5 < .99 ** 40 and np.isclose(Mm.mean_error('stored', (.95, -1), now, 0) / Mm.mean_error('zero', small, now, 0), 2)
c, e = (lambda x: float(C.compress(np.array(float(x))))), (lambda y: float(C.expand(np.array(float(y)))))
has(f"turns 1 into {c(1):.3f}, 100 into {c(100):.2f} and 10,000 into {c(10000):.0f}", f"learns {c(100)/2:.3f}", f"that is {e(c(100)/2):.2f}", f"compress(400) is {c(400):.2f}", f"={c(400)/4:.3f}", f"to {e(c(400)/4):.1f}", f"against {c(60):.2f},")
out("novelty", "0.500", "30.5"); out("nights", "8.0", "7.71", "1.39", "4.3", "4.6")
has("all 13,729 walks", "from 8.00 to 1.39", "4.3 to 4.6")
has(f"{10*.99**300:.2f} and the near one {.99**3:.2f}", f"{10*.997**300:.2f} against {.997**3:.2f}")
assert round(100/15) == 7 and round(1/.003/15) == 22 and round(1e4/15/60) == 11
has("6.67, no better", "(6.66)", "5.04", "8.89", "7.73 of a possible 8.09"); out("window_bandit", "6.67", "6.66", "5.04", "8.89", "7.73", "8.09")
has("=2.686", "1.775", "2.125", "only 1.6 best"); out("cut_trace", "2.6863", "1.7750", "2.1250", "1.6")
out("run_summary", "+0.21 [+0.10, +0.30]", "+0.14 [+0.06, +0.22]", "+0.22 [+0.10, +0.30]", "+0.28 [+0.16, +0.38]", "+0.06 [-0.06, +0.17]", "26 of 40 (48 to 79%)", "34 of 40 (70 to 94%)", "31 of 40", "32 of 40", " 0 of 10 (0 to 31%)", "10 of 10 (69 to 100%)", " 1 of 20 (0 to 25%)", "19 of 20 (75 to 100%)", "20 of 20 (83 to 100%)", "0.87 [", "+0.00 [+0.00, +0.01]")
has("26 of 40 runs had solved the task without the lead-in (48 to 79%) and 34 of 40 with it (70 to 94%)", "0.22, from 0.10 to 0.30", "31 against 32 of 40", "0.14, from 0.06 to 0.22", "0.28, from 0.16 to 0.38", "0.06, from −0.06 to 0.17", "It is 1.14 for the stored start alone and 1.34", "0.21, with a 95% interval over runs from 0.10 to 0.30", "right in 87% of the squares (interquartile mean", "(95% interval 0 to 25%)", "19 of 20 runs reach it (75 to 100%), with divided targets 20 of 20 (83 to 100%)")
r_ = json.load(open("runs.json"))["networks"]; assert {x["step_size"] for x in r_ if x["bonus"] == .3} == {.01} and all(min(x["best_moves"]) > .9999 for x in r_ if x["bonus"] == .03)
d = json.load(open("runs.json"))["archive"]; w = np.array(d["whole"]["checks"]); assert (w == 1.5).all()
assert round(200e6/60/86400) == 39 and round(78e9/60/86400/365.25) == 41 and 78000/390 == 200
# practice
r = np.arange(1, 10**5) / 10**5; assert round(float(r[(30*np.log(1-2*r/3)+np.log(r)).argmax()]), 3) == .048
near = lambda x: 1e-4 / (max(x - .008, 0) + 1e-4); sc = lambda v: 1 / (math.sqrt(sum(map(near, v))) + .001)
has(f"={sc([0,0,.05]):.3f}", f"score {sc([.05,.3,2]):.1f}", f"score {sc([0]*3):.3f}", f"to {sum(map(near,[.05,.3,2])):.5f}", f"root is {math.sqrt(sum(map(near,[.05,.3,2]))):.4f}")
q, r, b = [.5, .4, .6, .8], [0, 0, 0, 1], [.6, .7, .9, 0]; er = [x + .9*z - y for x, y, z in zip(r, q, b)]; k = .855
has("Errors: " + ", ".join(f"{x:.2f}" for x in er[:3]) + f" and {er[3]:.2f}", f"={q[0]+er[0]+k*er[1]:.3f}", f"={.9**3:.3f}", f"would be {q[0]+sum(k**i*x for i, x in enumerate(er)):.3f}")
has(f"={4.5+.5**.5:.2f}", f"={4+.5**.5:.2f}")
for x in ([4000,150,140,130,120,90,20,10], [300,280,130,128,118,114,104,102]):
    y = np.sort(np.array(x, float)); has(f"mean {y.mean():.1f}, median {np.median(y):g}, middle half {y[2:6].mean():g}, capped {np.minimum(y,100).mean():g}")
has("or 6.3 years", f"{256*260:,}".replace(",", "{,}"), "about 45,100 seconds or 12.5 hours"); assert round(12e9/60/86400/365.25, 1) == 6.3 and round(3e9/66560, -2) == 45100
print(n, "checked,", bad, "bad")
