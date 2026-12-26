"""python -B check_claims.py <page.txt> : lab model against Python, and the numbers of the page against the programs."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.integrate import quad
from scipy.stats import norm
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.join(HERE, "../../../../public/learn-code/meta-problem"); PAGE = os.path.abspath(sys.argv[1]); CODE = os.path.abspath(CODE); sys.path.insert(0, CODE); os.chdir(CODE)
import beyond_a_line as b, sea, walkers as w
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
worst = lambda pairs: max(abs(x - y) for x, y in pairs)
def mix(s, k): a = s**2 / (s**2 + 9 / k); return a, (1 - a)**2 * s**2 + a**2 * 9 / k
print("leaning lab", worst([(x, y) for s, k, a, e in v["lean"] for x, y in zip((a, e), mix(s, k))]))
print("own walker", worst([(e, w.error_for_one(p, a, k)) for p, k, a, e in v["own"]]))
W, sp = b.W, np.sqrt(b.SIGMA_TASK**2 + b.S2); gaps = []
for r, best, line, curve in v["run"]:
    gaps += list(zip(curve, b.best_curve(np.array([0., 4, 7, 9, 11, 16]), True, r)[0]))
    f = lambda m: 0.5 * (norm.pdf(m, 12, sp) + norm.pdf(m, r, sp)) * (lambda p: p * (1 - p))(b.best_curve(np.array([m]), True, r)[1][0])
    gaps.append((best, W * b.S2 + ((1 - W) * (12 - r))**2 * quad(f, -15, 35, points=[r, 12], limit=200)[0]))
    t = 2.25 + (12 - r)**2 / 4; gaps.append((line, t * 4.5 / (t + 4.5)))
print("runners lab", worst(gaps))
S, Q = np.array([p["support"] for p in v["past"]]), np.array([p["query"] for p in v["past"]])
for kind, target in (("query", Q), ("support", S)):
    th, al, out = 8.0, 0.5, [(8.0, 0.5)]
    for step in range(600):
        i = (4 * step + np.arange(4)) % 200; gt, ga = w.outer_gradient(th, al, S[i], target[i]); th, al = th - 0.1 * gt, al - 0.004 * ga; out.append((th, al))
    print("loops lab", kind, np.abs(np.array(out) - v["loops"][kind]).max())

page = open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " "); bad = []
def need(*texts):
    for t in texts:
        if t not in page: bad.append(t)
read = lambda f: open(os.path.join(CODE, f), encoding="utf8").read()
two = read("two_loops.stdout.txt"); need(*re.findall(r"to (1\.\d+), median (1\.\d+)", two)[0])
need(*[x.lstrip("+") for x in re.findall(r"mean (-?[\d.]+) \[(-?[\d.]+), ([\d.]+)\]", two)[0]])
for line in read("how_many_tasks.stdout.txt").splitlines()[2:8]:
    c = re.findall(r"\d+\.\d+%?", line); need(*[c[i] for i in (0, 3, 6, 9, 10)])
rep = read("beyond_a_line.stdout.txt").split("\n\n"); last = rep[-1]
for name in ("remember", "look_up"): need(*re.search(rf"minus {name}: median ([\d.]+) \[([\d.]+), ([\d.]+)\]", last).groups())
for f in ("walkers-1000", "runners-20"):
    rows = json.loads(read(f"runs/{f}.json")); need(*["%.2f" % np.median([r[n] for r in rows]) for n in (("start_well", "remember") if f[0] == "w" else ("start_well", "remember", "look_up"))])
sea_out = read("sea.stdout.txt")
need(*re.search(r"learned (\d\.\d+), believe fully (\d\.\d+), month's average (\d\.\d+)\n", sea_out).groups(), *re.search(r"squared\): learned (\d\.\d+), believe fully (\d\.\d+), month's average (\d\.\d+)", sea_out).groups())
for a, lo, hi, a2, l2, h2 in re.findall(r"minus learned: (-?[\d.]+) \[(-?[\d.]+), ([\d.]+)\].*?without 1997: ([\d.]+) \[(-?[\d.]+), ([\d.]+)\]", sea_out): need(f"{a} ({lo} to {hi})", f"{a2} ({l2} to {h2})")
for row in ("slope", "correl."): need(*re.search(row + r"\.? +(.*)", sea_out).group(1).split())
t = {k: v for k, v in re.findall(r"  (.*?): (-?[\d.]+ to [\d.]+)", sea_out)}; a, c = t["month's average, all years"], t["month's average, without 1997"]
need("t interval runs from " + a, "from " + c, "Looking back after the score:", "between 9.2 and 9.3")
starts = [float(x) for x in re.findall(r"\| +(\d+\.\d+) 1\.000", two)]; assert len(starts) == 20 and 9.2 < min(starts) and max(starts) < 9.3
assert page.index("Which do you believe, then") > page.index("11. Back to dinner"); assert "Mara" not in page[page.index("4. Two loops"):page.index("5. Score on walks")]
need(*read("library_routes.stdout.txt").strip().splitlines())
need("18.4", "16.8", "16.2", "0.8125", "0.6348", "95.4%", "87.3%", "1.083", "17.5", "3.21", "2.93")
P = lambda k: 2 * norm.cdf(np.sqrt(2 * 2.25 + 9 / k) / 1.5) - 1
print("exact:", [round(100 * P(k), 1) for k in (2, 12)], w.avoidable_error(12, 1 / 3, 12), [w.avoidable_error(12, 1 / 3, k) - 9 / k for k in (7, 8, 9)], w.avoidable_error(12, 1 / 3, 2, mu=6), [round(5 * np.sqrt(9 + e), 1) for e in (4.5, 2.25, 1.5)])
print("numbers missing from the page:", bad)
