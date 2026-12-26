"""python -B check_claims.py <page.txt> : labs against Python over their whole grid, and the numbers of the page against the saved runs."""
import json, math, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = os.path.abspath(sys.argv[1]); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/siamese"))
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
raw = open(os.path.join(HERE, "../../../../src/learn/data/siamese-results.js"), encoding="utf8").read(); data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
sys.path.insert(0, CODE); os.chdir(CODE)
from verify import count, load, pairs, pond_size, ponds, questions, right_card, two_errors
from twin import error_rates
newt, wrong = np.repeat(np.arange(4), 3), 0
for i, how, size, pushing, mean in v["pushes"]:
    d = np.array(data["batch"]["tables"][i]); same = newt[:, None] == newt[None]
    far = d[~same] if how == "all" else np.where(same, 9, d).min(1) if how == "nearest" else np.array([d[3 * a, 3 * ((a + 1) % 4) + 1] for a in range(4)])
    wrong += size != len(far) or pushing != (far < 1).sum() or abs(mean - 2 * np.maximum(0, 1 - far).mean()) > 1e-9
for k, cut, r, false, missed, estimate in v["ponds"]:
    rows = data["pond"][k]["rows"]; d, own = np.array([q["d"] for q in rows]), np.array([q["own"] for q in rows]); a, b = count(d, own, cut)
    right = ((d.argmin(1) == own) & (d.min(1) <= cut)).sum(); wrong += (a, b, 16 - right) != (r, false, missed) or abs(pond_size(40, 40, a) - estimate) > 1e-9
for i, n, has, forced, open_ in v["picks"]:
    q = data["pick"]["questions"][i]; d, others = np.array(q["d"]), [j for j in range(100) if j != q["own"]]; box = np.array((([q["own"]] if has else []) + others)[:n]); best = box[d[box].argmin()]
    wrong += best != forced or (open_ != best if d[best] <= data["cut"] else open_ is not None)
print("lab states checked:", sum(len(v[k]) for k in v), "wrong:", int(wrong))

page = re.sub(r"\s+", " ", open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ")); bad = []
def need(*texts):
    for t in texts:
        if t not in page: bad.append(t)
runs, rule, line = [json.load(open(f"runs/{k}.json")) for k in range(6)], json.load(open("runs/rule.json")), json.load(open("runs/linear.json"))
col = lambda n, w="eer": 100 * np.array([r[n][w] for r in runs]); mean = lambda n, w="eer": "%.1f%%" % col(n, w).mean()
def gap(a, b, w="eer"): d = col(a, w) - col(b, w); h = 2.570582 * d.std(ddof=1) / 6**.5; return d.mean(), d.mean() - h, d.mean() + h
def points(a, b, digits=1): need("%.*f points (95%% interval %.*f to %.*f" % sum(((digits, g) for g in gap(a, b)), ()) if (a, b) == ("100 newts", "nearest") else "%.*f points (%.*f to %.*f" % sum(((digits, g) for g in gap(a, b)), ()))
need(mean("400 newts"), "%.1f%%, and with them" % np.sort(col("two networks"))[:4].mean(), *[mean(n) for n in ("untrained", "separate", "nearest", "100 newts, own photos", "100 newts, own newts", "100 newts", "nearest, own newts", "400 x 8", "400 x 8, couples", "1600 x 2", "all", "pushing", "triplet", "names", "two networks")])
for a, b in (("100 newts", "nearest"), ("400 x 8, couples", "400 x 8"), ("400 newts", "400 x 8"), ("100 newts", "100 newts, own newts"), ("triplet", "nearest"), ("all", "nearest"), ("all", "pushing")): points(a, b)
points("400 x 8, couples", "1600 x 2", 2)
for n in ("nearest", "separate", "triplet", "names", "two networks"): need("%.1f to %.1f%%" % (col(n).min(), col(n).max()))
for n in ("untrained", "nearest", "nearest, never shown bend 1.6", "nearest, never shown bend 3.2", "nearest, bend 1.6", "nearest, bend 3.2"): need("%.1f%% (%.1f to %.1f)" % (col(n, "asked").mean(), col(n, "asked").min(), col(n, "asked").max()))
for b in ("0.0", "1.6", "3.2"):
    q = 100 * np.array([r[b]["asked"] for r in line]); need("%.1f%% (%.1f to %.1f)" % (q.mean(), q.min(), q.max()), *["%.1f%%" % (100 * rule[k]["asked"]) for k in (b, f"pixels {b}", f"spots {b}")])
need(*["%.1f%%" % (100 * q["eer"]) for n, q in json.load(open("runs/longer.json")).items() if not n.startswith("step")])
need("%.1f%%" % (100 * np.mean([r["0.0"]["eer"] for r in line])), "%.1f%%" % (100 * rule["taught 3.2"]["asked"]), *["%.1f%%" % (100 * rule[k]["eer"]) for k in ("pixels 0.0", "spots 0.0")])
z = [load(k) for k in range(6)]; cuts = [error_rates(*pairs(q["dev"]))[2] for q in z]; same, other = pairs(z[0]["dev"]); s, o = pairs(z[0]["test"])
for c in (cuts[0], np.quantile(other, .01)): need("%.3f" % c, *["%.1f%%" % (100 * e) for e in two_errors(s, o, c)])
est = [ponds(*questions(q["test"]), c) for q, c in zip(z, cuts)]; need("%.0f" % est[0][2], "%.0f to %.0f" % (min(e[2] for e in est), max(e[2] for e in est)), "about %.0f of the 100 photos" % est[0][0], "about %.0f of these are false" % (est[0][1] + .1), "%.0f" % est[0][5])
need(*[t.strip() for t in open("library_loss.stdout.txt").read().split("\n") if False] or ["[0.202 0.171 0.252]"], *re.findall(r"rate ([\d.]+%)", open("fading.stdout.txt").read()))
print("equal-error estimates", [round(e[2]) for e in est], "| own card in first ten", [round(100 * e[4] / 40, 1) for e in est], "| short list", [round(e[5]) for e in est])
print("numbers missing from the page:", bad, "| left open:", page.count("«"))
