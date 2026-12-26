"""python -B check_claims.py [page.txt [labels.txt]] : lab model against Python, printed numbers against programs and runs, practice, leaks. Writes nothing."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.stats import norm
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
CODE = os.path.join(ROOT, "public/learn-code/meta-bayes"); sys.path.insert(0, CODE); os.chdir(CODE)
import torch
import books as bk, clocks as c, particles as pt
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)

# 1. Labs
worst = 0
for k, spread, wobble, days, low, high, cover in v["belief"]:
    b = c.belief([3.0], 1, 0, spread, readings=k, days=days, wobble=wobble)
    real, stated = b[2][0, 0], wobble * np.sqrt(days)
    worst = max(worst, abs(c.edge(b, .025)[0] - low), abs(c.edge(b, .975)[0] - high), abs(2 * norm.cdf(1.959963984540054 * stated / real) - 1 - cover))
print("belief lab", len(v["belief"]), "states, largest difference", worst)
_, x, off = c.draw_clocks(np.random.default_rng(7000), 100, "two makers")
for name, rule in (("two", c.two_makers), ("crowd", lambda m: bk.crowd(m, x, off))):
    r = np.array(v[name]); b = rule(r[:, 0])
    print(name, "largest difference in minutes", np.abs(np.array([c.edge(b, .025), c.edge(b, .975)]).T - r[:, 1:3]).max(), "in score", np.abs(c.log_score(b, np.full(len(r), 20.)) - r[:, 3]).max())
slope = pt.bells_slope((.5, .5), (-c.CENTRE, c.CENTRE), (c.INSIDE, c.INSIDE), c.WOBBLE)
print("particles, largest difference", max(np.abs(pt.climb(pt.spaced(n), [m], slope, 100, push=push)[0].numpy() - p).max() for push, n, m, p in v["particles"]))
print("play lab, inside of shown [all], [unclear]:", v["play"])

# 2. Saved outputs are what the programs print (quick ones)
for name in ("hand_numbers", "practice_rare_maker"):
    now = subprocess.run([sys.executable, "-B", name + ".py"], capture_output=True, text=True, check=True).stdout
    print(name, "output unchanged:", now.split() == open(name + ".stdout.txt").read().split())

# 3. Numbers of the page
src = open(os.path.join(ROOT, "src/learn/data/topics/meta-bayes.jsx"), encoding="utf8").read(); plain = src.replace("−", "-"); bad = []
def need(*texts): bad.extend(t for t in texts if t not in plain)
T = c.two_makers(c.MEANS); S = c.cell_shares()
def row(name, b):
    q, u, w, s, _ = c.summary(c.mark(b, T), S); need(f"['{name}', '{q:.1%}', '{u:.1%}', '{w:.0f}', '{s:.2f}']")
row("belief that knows both makers", T); row("one bell with the same two spreads", c.one_maker(c.MEANS)); row("one adapted answer (MAML)", c.point(c.MEANS))
for days in (1, 7, 30):
    b, p = c.one_maker([3.0], days=days), c.point([3.0], days=days)
    need(f"['{days}', '{c.edge(b, .025)[0]:.1f} to {c.edge(b, .975)[0]:.1f}', '{c.edge(p, .025)[0]:.1f} to {c.edge(p, .975)[0]:.1f}', '95%', '{c.point_cover(days):.1%}']")
for s in (2, 4, 6, 8): need(f"['{s}', '{c.moved_cover(s, 3):.1%}', '{c.moved_cover(s, 10):.1%}']")
rows = {}
for n, push, steps, q, u, s in re.findall(r"(\d+) particles, (push|no push)\s+(\d+): ([\d.]+%) ([\d.]+%) (-[\d.]+)", open("particles.stdout.txt").read()): rows[n, steps, push] = q, f"{float(s):.2f}"
for n, steps in (("5", "3"), ("5", "100"), ("5", "300"), ("20", "100"), ("20", "300")):
    a, b = rows[n, steps, "push"], rows[n, steps, "no push"]; need(f"['{n} particles, {steps} steps', '{a[0]}', '{b[0]}', '{a[1]}', '{b[1]}']")
hand = open("hand_numbers.stdout.txt").read()
for t in ("277", "239", "3.46", "1.10", "2.31", "97.4%", "95.1%", "87.6%", "73.4%", "4.6%"): assert t in hand, t; need(t)
print("numbers missing from the page:", bad)

# 4. Practice
w = 2 / (2 + 64 / 36); sd = np.sqrt((1 - w) * 36 + 16); mid = 10 + 8 * w
print("1:", round(w, 3), round(mid, 2), round(sd, 2), round(mid - 1.96 * sd, 1), round(mid + 1.96 * sd, 1), round(2 * norm.cdf(7.84 / sd) - 1, 3))
h = 1.96 * np.sqrt(1220); print("2:", round(h, 1), [round(2 * norm.cdf(h / np.sqrt(q)) - 1, 3) for q in (1920, 520)])
z, n, q = 1.96, 40, 38 / 40; m = (q + z * z / 2 / n) / (1 + z * z / n); e = z * np.sqrt(q * (1 - q) / n + z * z / 4 / n / n) / (1 + z * z / n); print("6:", round(m - e, 3), round(m + e, 3))
rng = np.random.default_rng(5); habit = rng.normal(0, 6, 1000); x = habit + rng.normal(0, 8, 1000); y = habit + rng.normal(0, 8 / np.sqrt(30), 1000); five = []
for _ in range(5):
    i = rng.integers(0, 1000, 1000); step, start = np.polyfit(x[i], y[i], 1); five.append((start + 4 * step, start + 50 * step))
a, b = np.array(five).T; w = 36 / 100; print("5:", a.round(2), b.round(1), "ranges", np.ptp(a).round(2), np.ptp(b).round(1), "honest spread", np.sqrt((1 - w) * 36).round(2), "reading 50 is", 50 / 10, "spreads out")
assert "say " + ", ".join(f"{t:.2f}" for t in a[:4]) + f" and {a[4]:.2f}" in src and "say " + ", ".join(f"{t:.1f}" for t in b[:4]) + f" and {b[4]:.1f}" in src
spreads = [float(t.split("spread ")[1]) for t in v["stated"]]; print("lab 1 can state", len(spreads), "beliefs, largest spread", max(spreads), "| the answer 4.80 among them:", 4.8 in spreads)
body, practice = src.split('data-lesson-ending="practice"')
outputs = "".join(open(f, encoding="utf8").read() for f in os.listdir(".") if f.endswith(".stdout.txt") and not f.startswith("practice"))
labels = "\n".join(v["stated"]) + (open(sys.argv[2], encoding="utf8").read() if len(sys.argv) > 2 else "")
for where, text in (("body", body), ("outputs", outputs), ("labels of labs and drawings", labels)):
    print("practice answers in the", where + ":", [t for t in ("0.529", "14.2", "25.5", "68.5", "99.7%", "88%", "4.8 ", "4.80", "18.3", "0.36", "83.5", "98.6%", "64.0%", "71.9%", "97.9%", "kiln", "colleague", "ward ", "Twins") if t in text])
if PAGE:
    page = open(PAGE, encoding="utf8").read()
    for t in ("undefined", "NaN", "Infinity", "\\", "{", "}", "[object", "@@"):
        if t in page: print("raw text on the page:", t, page[max(0, page.index(t) - 60):page.index(t) + 40])
    print("words on the page", len(page.split()))
