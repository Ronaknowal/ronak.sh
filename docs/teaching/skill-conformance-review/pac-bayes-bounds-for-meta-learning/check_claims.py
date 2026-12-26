"""python -B check_claims.py [page.txt] : lab model against Python; printed numbers against the saved runs; practice; leaks."""
import json, os, re, subprocess, sys
from math import log, sqrt
import numpy as np
sys.dont_write_bytecode = True  # this program only reads; it writes no file
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
CODE = os.path.join(ROOT, "public/learn-code/meta-pacbayes"); sys.path.insert(0, CODE); os.chdir(CODE)
import bounds as b, dogs as d
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)

# 1. Labs, on every setting that a control can reach
errors, worst = np.array([4, 3, 1, 0, 1, 3, 4.0]), 0
for place, s, trust, *shown in v["price"]:
    after = d.adapt((place, s, trust), errors); paid = b.price(after, d.shares_before(place, s)); seen = after @ errors / 8
    worst = max(worst, np.abs(np.array([paid, seen, after @ d.TRUE_ERROR[:, 3], *b.one_task(seen, paid, 8)]) - shown).max())
print("price lab", len(v["price"]), "states, largest difference", worst)
worst = max(np.abs(np.array(b.new_task(r[2], r[3], r[0], r[1], 174)) - r[5:]).max() for r in v["gaps"])
print("gaps lab", len(v["gaps"]), "states, largest difference", worst)
print("exact limits", len(v["limits"]), "largest difference", max(abs(float(b.exact_limit(w, n)) - x) for w, n, x in v["limits"]))
print("kennels lab: broken of 400 shown, share in 6,000 more:", v["kennels"])
print("lowest promise reachable in the price lab: root %.3f, sharper %.3f" % (min(r[6] for r in v["price"]), min(r[7] for r in v["price"])))

# 2. Source text of the page against the runs
src = open(os.path.join(ROOT, "src/learn/data/topics/meta-pacbayes.jsx"), encoding="utf8").read(); bad = []
def need(*texts):
    bad.extend(t for t in texts if t not in src)
two = lambda x: "%.2f" % (x + 1e-9)
names = {5: "5", 10: "10", 20: "20", 50: "50", 100: "100", 200: "200", 1000: "1,000"}
import glob
total, fixed_picks = 0, {}
for f in glob.glob("runs/promises-*.json"):
    r = json.load(open(f)); x = np.array(r["rows"]).reshape(r["kennels"], 4, 3); m = np.median(x, 0)
    assert r["any_broken"] == 0 and not (x[:, :3, 0] < x[:, :3, 1]).any() and (x[:, 2, 0] < x[:, 1, 0]).all()
    if r["kennels"] == 10_000: continue
    total += r["kennels"]; n = names[r["dogs"]]
    need(f"['{n}', '{two(m[0, 0])}', '{two(m[1, 0])}', '{two(m[1, 1])}', '", f"['{n}', '{two(m[1, 0])}', '{two(m[1, 1])}', '{two(m[2, 0])}', '{two(m[2, 1])}']")
    assert m[3, 0] < m[2, 0]
    fixed_picks[r["dogs"]] = x[:, :2, 2].mean(0)
assert total == 13_000
assert all((fixed_picks[n] == 0).all() for n in (5, 10, 20))
need(f"100 dogs ({fixed_picks[100][1]:.0%} of the kennels)", f"{fixed_picks[50][0]:.0%} at 50 dogs")
chernoff, exact = float(b.named_beforehand(1 / 8, 8)[1]), float(b.exact_limit(1, 8))
need(f"it gives {chernoff:.3f}, where the exact limit is {exact:.3f}"); assert abs(b.named_beforehand(0, 8)[1] - b.exact_limit(0, 8)) < 1e-9
for line in open("walks-alone.stdout.txt").read().splitlines()[1:]:
    c = re.findall(r"\d*\.\d+|\d+", line); need(f"['{c[0]}', '{two(float(c[1]))}', '{c[2]}', '{two(float(c[3]))}', '{c[4]}']")
for line in open("walks-more.stdout.txt").read().splitlines()[2:6:1]:
    k = re.match(r"\s*(\d+)", line)[1]; best = re.search(r"best learner ([\d.]+)", line)[1]; t, q, tr = re.search(r"\| 1,000 dogs: \(\d, \d, (\d+)\) ([\d.]+), truth ([\d.]+)", line).groups()
    if k != "8": need(f"['{k}', '{t}', '{q}', '{tr}', '{best}']")
votes = open("kennels-votes.stdout.txt").read()
for share, lo, hi in re.findall(r"broken ([\d.]+)%, 95% interval ([\d.]+)% to ([\d.]+)%", votes): need(f"{share}%", f"{lo} to {hi}%")
need("11.0%", "10.9 to 11.1%", "0.485 to 0.456", "0.485 into 0.482", "0.270", "0.489", "0.408", "0.107", "0.646", "0.566", "0.556", "0.461", "0.433", "0.312", "0.532", "0.190", "0.243", "0.043", "4.25", "5.66", "0.091", "0.69")
print("numbers missing from the page:", bad)

# 3. Practice
L = lambda n: log(2 * sqrt(n) / .05)
print("2:", [round(.06 + sqrt((p + L(50)) / 100), 3) for p in (log(4), -log(.7), log(10))], round(.06 + sqrt(log(80) / 100), 3), round(L(50), 2))
for paid in (.2, 3):
    print("3:", paid, [[round(float(x), 3) for x in (g[0], g[1], g[0] + g[1])] for g in (b.new_task(.05, paid, 40, 50, 20), b.new_task(.05, paid, 400, 5, 20))])
print("4:", round(.15 + sqrt(log(20) / 120), 3), log(20) / (2 * .05**2))
body, practice = src.split('data-lesson-ending="practice"'); practice = practice.split('data-lesson-ending="further-learning"')[0]
leaks = [w for w in ("0.325", "0.305", "0.342", "0.269", "0.308", "599", "0.265", "0.409", "0.521", "0.664", "0.863", "0.631", "kettle", "courier", "lift door") if w in body]
print("practice words or answers in the body:", leaks)

if PAGE:
    page = open(PAGE, encoding="utf8").read()
    for w in ("undefined", "NaN", "Infinity", "\\ln", "{", "}", "[object"):
        if w in page: print("raw text on the page:", w, page[max(0, page.index(w) - 60):page.index(w) + 40])
    print("words on the page", len(page.split()))
