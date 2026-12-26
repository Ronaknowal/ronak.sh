"""python -B check_claims.py : the numbers on the page against the programs and the saved runs, and the page's model against NumPy. Writes nothing."""
import json, os, re, subprocess, sys
from statistics import mean, stdev
os.environ.setdefault("OMP_NUM_THREADS", "1"); sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/hypernets")
sys.path.insert(0, CODE); os.chdir(CODE)
from nets import Net
page = open(os.path.join(ROOT, "src/learn/data/topics/hypernets.jsx"), encoding="utf8").read(); notes = open("data-provenance.md", encoding="utf8").read()
read = lambda n: [json.loads(line) for line in open(f"runs/{n}.jsonl")]
bad = done = 0
def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page: bad += 1; print("NOT ON THE PAGE:", t)
def true(claim, value):
    global bad, done
    done += 1
    if not value: bad += 1; print("FALSE:", claim)
T = {5: 2.7764, 10: 2.2622}
def iv(v): m, h = mean(v), T[len(v)] * stdev(v) / len(v) ** .5; return m, m - h, m + h
two = lambda v, n=4: "', '".join((f"{iv(v)[0]:.{n}f}", f"{iv(v)[1]:.{n}f} to {iv(v)[2]:.{n}f}"))

# hand numbers
hand = subprocess.run([sys.executable, "-B", "hand.py"], capture_output=True, text=True, check=True).stdout
true("saved hand output", hand.split() == open("hand.stdout.txt").read().split())
for t in ("-0.355", "-3.672", "-3.722"): has(t.replace("-", "−")); true("slope " + t, t in hand)
has("0.631 for all three", "0.0625 with 4 pieces, 0.01 with 10", "a = 0.2, b = 1.2", "a = 0.4, b = 1'")
for a, b, c in ((1761, 59713, "everything"), (243, 11380, "two thin"), (160, 8641, "scales")): has(f"'{a:,}', '{b:,}'"); true(c, f"{a:5d}   last" in hand and f"{b:6d}" in hand)
has("'4,076'", "33 · 1,761 = 58,113"); true("chunks", "4076" in hand and "58113" in hand)
start = open("start_size.stdout.txt").read(); true("start law", "2427.3    2430.8 +- 9.9" in start); has("the law says 2,427; in 4,000 starts we measured 2,431 ± 10")
true("first practice output", subprocess.run([sys.executable, "-B", "first_table.py"], capture_output=True, text=True, check=True).stdout.split() == open("first_table.stdout.txt").read().split())

# settings: every final run uses the best tried setting; two named exceptions
final = {(r["world"], r["arm"]): r for r in read("final")}
key = lambda r: (r["size"], r["step"], r.get("hidden", 2), r.get("degree", 0))
for (w, a), r in final.items():
    rows = sorted((q for q in read("settings") if (q["world"], q["arm"]) == (w, a)), key=lambda q: mean(q["error"]))
    if (w, a) == ("bleed", "tables"):                    # writer of 5 set aside; 8 and 12 compared on ten setting shops
        more = {key(q): q["error"] + next(z["error"] for z in rows if key(z) == key(q)) for q in read("settings_more_shops")}
        true("tables chosen on ten shops", key(rows[0])[0] == 5 and all(len(v) == 10 for v in more.values()) and min(more, key=lambda k: mean(more[k])) == key(r))
    elif (w, a) == ("bleed", "shifts"):                  # one layer was a hair better, its final was cut for time
        true("shifts", (round(mean(rows[0]["error"]), 4), round(mean(next(z for z in rows if key(z) == key(r))["error"]), 4)) == (0.0087, 0.0091))
    else: true(f"setting {w} {a}", key(rows[0]) == key(r))
    true(f"rules {w} {a}", r["seeds"] == list(range(10)) and r["weights"] <= 3000 and r["steps"] == 1500)
    true(f"depths tried {w} {a}", {1, 2, 3} <= {q["size"] if a in ("joined", "products", "curves") else q.get("hidden", 2) for q in rows} or a in ("joined", "products"))
E = {k: r["error"] for k, r in final.items()}
for a, name in (("products", "products handed in', 'no', 'yes"), ("first", "first table and its shifts written', 'yes', 'yes"), ("scales", "scales and shifts written (FiLM)', 'yes', 'yes"), ("tables", "all tables and shifts written', 'yes', 'yes"), ("joined", "paper joined to the input', 'no', 'no"), ("shifts", "shifts written', 'yes', 'no")): has(f"['{name}', '{two(E['bleed', a])}']")
for a, name in (("first", "first table and its shifts written, writer with two bent layers"), ("curves", "curves handed in"), ("scales", "scales and shifts written (FiLM)"), ("tables", "all tables and shifts written"), ("joined", "paper joined to the input"), ("products", "products handed in")): has(f"['{name}', '{two(E['odd', a])}']")
gap = lambda a, b: iv([x - y for x, y in zip(a, b)])
g = gap(E["bleed", "tables"], E["bleed", "joined"]); has(f"{g[0]:.4f} on average, with a 95% t interval from {g[1]:.4f} to {g[2]:.4f}".replace("-", "−")); true("ahead in all ten", g[2] < 0 and all(x < y for x, y in zip(E["bleed", "tables"], E["bleed", "joined"])))
true("a seventeenth", 16.5 < mean(E["bleed", "joined"]) / mean(E["bleed", "products"]) < 17.8)
true("first and small products", gap(E["bleed", "first"], E["bleed", "tables"])[2] < 0)
adders, multipliers = [mean(E["bleed", a]) for a in ("joined", "shifts")], [mean(E["bleed", a]) for a in ("products", "first", "tables", "scales")]
true("four above two", max(multipliers) < min(adders))
true("a sixth, ahead in ten", 5.6 < mean(E["odd", "first"]) / mean(E["odd", "curves"]) < 6.7 and all(x < y for x, y in zip(E["odd", "curves"], E["odd", "first"])))
deg = {q["degree"]: mean(q["error"]) for q in read("settings") if q["arm"] == "curves" and q["size"] == 2 and q["step"] == 0.04}
has(f"3, 5 and 7 gave {deg[3]:.4f}, {deg[5]:.4f} and {deg[7]:.4f}")
broke = sorted(next(q for q in read("final_not_used") if q["arm"] == "tables")["error"])
has(f"broke down in three ({broke[7]:.3f}, {broke[8]:.3f} and {broke[9]:.3f}; about 0.002 in the others)"); true("others", broke[0] > .001 and broke[6] < .0025)
true("five times", 4.7 < mean(E["odd", "tables"]) / mean(E["odd", "first"]) < 5.7)
true("products lowest, shifts last, every pair", gap(E["bleed", "products"], E["bleed", "first"])[2] < 0 and gap(E["bleed", "joined"], E["bleed", "shifts"])[2] < 0)
true("odd: first below all, products level with joined", all(gap(E["odd", "first"], E["odd", b])[2] < 0 for b in ("scales", "tables", "joined", "products")) and gap(E["odd", "products"], E["odd", "joined"])[1] < 0 < gap(E["odd", "products"], E["odd", "joined"])[2])
L = {(r["world"], r["arm"]): r["error"] for r in read("long")}
has(f"the joined net reaches {mean(L['bleed','joined']):.4f} and all tables {mean(L['bleed','tables']):.4f}", f"All tables then come close")
true("all tables ahead in each shop", all(a < b for a, b in zip(L["bleed", "tables"], L["bleed", "joined"]))); true("close to the products", 1 < mean(L["bleed", "tables"]) / mean(E["bleed", "products"]) < 2)
small = read("small")[0]; has(f"417 weights it reaches {mean(small['error']):.4f}"); true("small", small["weights"] == 417 and f"{mean(small['error']):.4f}" == f"{mean(E['bleed', 'tables']):.4f}")
law = {(r["world"], r["name"], r["past"]): r for r in json.load(open("runs/rivals.json"))}
true("curve known, bleed", max(law["bleed", "curve known, 12 products", 10]["error"]) < 1e-10)
o = law["odd", "curve known, 12 products", 1500]["error"]; has(f"'{mean(o):.3f}', 'worst shop {max(o):.3f}'")
o = law["odd", "curve known, powers to 5", 1500]; has(f"'{mean(o['error']):.5f}', 'worst shop {max(o['error']):.5f}'"); true("189", o["weights"] == 189); true("a twelfth", 11 < mean(E["odd", "curves"]) / mean(o["error"]) < 13)

# starts
S = {(r["start"], r["step"]): mean(r["error"]) for r in read("starts")}; b = {k: min(S[k, x] for x in (.01, .03, .1) if (k, x) in S) for k in ("usual", "fan-in", "base")}
has(f"an error of {b['usual']:.2f}", f"has {b['fan-in']:.3f} and the shared table {b['base']:.3f}")
# few papers
F = {(r["past"], r["arm"]): r["stopped"] for r in read("few")}
for a, name in (("products", "products handed in"), ("first", "first table written"), ("joined", "paper joined to the input"), ("tables", "all tables written")): has(f"['{name}', '{mean(F[10, a]):.3f}', '{mean(F[30, a]):.3f}']")
o = ("first", "joined", "tables")
true("level at 10", all(gap(F[10, a], F[10, c])[1] < 0 < gap(F[10, a], F[10, c])[2] for a in o for c in o if a < c)); true("products first", all(gap(F[p, "products"], F[p, a])[2] < 0 for p in (10, 30) for a in o))
true("first ahead at 30, tables not", all(x < y for x, y in zip(F[30, "first"], F[30, "joined"])) and gap(F[30, "tables"], F[30, "joined"])[1] < 0 < gap(F[30, "tables"], F[30, "joined"])[2]); true("twenty times", all(mean(F[30, a]) / mean(F[30, "products"]) > 20 for a in o))
old = {(r["past"], r["arm"]): r["stopped"] for r in read("few_round1")}; has(f"two hidden layers instead of one had {mean(old[10, 'tables']):.3f} and {mean(old[30, 'tables']):.3f}")
# strip
R = {r["arm"]: r["error"] for r in read("strip_final")} | {r["name"]: r["error"] for r in read("strip_rivals")}
for a, name in (("products", "reader, then products handed in', 'none"), ("joined", "reader, then paper joined to the input', 'none"), ("first", "reader, then first table written', 'none"), ("ridge", "polynomial fitted to the strip, with a penalty', 'none"), ("average", "net of the average paper, then trained on the strip', '300"), ("fresh", "fresh net, trained on the strip', '300")): has(f"['{name}', '{two(R[a], 3)}']")
true("three patches", max(R["curve known, 3 patches"]) < 1e-12); true("products slightly ahead", gap(R["products"], R["joined"])[2] < 0 and gap(R["products"], R["first"])[2] < 0); true("joined and written level", gap(R["first"], R["joined"])[1] < 0 < gap(R["first"], R["joined"])[2])
has(f"from a strip they have {mean(R['products']):.3f}", "0.012 to 0.018 without a step; best net trained on the strip: 0.078", f"Curves {mean(E['odd','curves']):.4f}, first table written {mean(E['odd','first']):.4f}, plain products {mean(E['odd','products']):.3f}")

# the page's model
m = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, text=True, check=True).stdout)
P = np.array(m["patches"], float)
for tint, thirst, bleed, got in m["paper"]:
    y = P @ np.array([[1, 0], [-bleed, 1]]) * thirst + tint
    line = np.stack([np.column_stack([P[:, i], np.ones(4)]) @ np.linalg.lstsq(np.column_stack([P[:, i], np.ones(4)]), y[:, i], rcond=None)[0] for i in (0, 1)], 1)
    rms = lambda z: ((z - y) ** 2).mean() ** .5
    true(f"paper lab {tint} {thirst} {bleed}", np.allclose([got["miss"][k] for k in ("ordinary", "shift", "scale", "table")], [rms(P), rms(P + (y - P).mean(0)), rms(line), 0], atol=1e-12))
for w, way, c in m["count"]:
    out = {"everything": w*w + 4*w + 1, "thin": 4*w + 2 + 2*w + 1, "scales": 4*w, "chunks": 60}[way]; code = 24 if way == "chunks" else 16
    total = code*32 + 32 + 32*32 + 32 + out*33 + {"everything": 0, "chunks": 8 * -(-(w*w + 4*w + 1)//60)}.get(way, w*w + 4*w + 1)
    true(f"count {w} {way}", c["outputs"] == out and c["total"] == total)
for w, s, sizes in m["start"]:
    for l, v in enumerate(sizes, 1): want = 2 * (w/3)**l if s == "usual" else (2 if l < 3 else 1) * (1 if s == "repaired" else (1 + .1/3)**l); true(f"start lab {w} {s} {l}: {v:.2f} {want:.2f}", abs(v/want - 1) < .15)
# the bill, from the shapes of the final networks
def cost(world, a):
    r = final[world, a]; w, H = r["width"], r["size"]; handed = a in ("joined", "products", "curves"); depth = H if handed else r.get("hidden", 2)
    each = (7 if a == "joined" else 3)*w + w*w*(depth - 1) + 3*w + (depth*w if a == "scales" else 0)
    n = Net(a, w, 0 if handed else H, [0], hidden=depth, degree=r.get("degree", 0))
    true(f"weights {world} {a}", n.count() == r["weights"])
    blocks = 4 * r.get("degree", 1)
    return (0 if a == "joined" else blocks * 4 * w + (48 if a == "curves" else 0) if handed else 4*H + H*H + H*n.outputs), each
for a, c in m["bills"].items():
    once, each = cost("odd", a)
    true(f"bill {a} {once} {each}", (c["once"], c["each"]) == (once, each)); has(f"'{once:,}', '{each:,}', '{mean(E['odd', a]):.4f}']")
has("All tables take {:,} and {:,} there".format(*cost("bleed", "tables")))
true("small products bill", 16 * 18 == 288 and 2 * 3 * 18 == 108); has("288 multiplications once and 108 for each colour")
true("cheaper from the second colour", all(c["once"] + 2*c["each"] < 5600 for k, c in m["bills"].items() if k in ("first", "tables", "scales", "curves")) and all(c["once"] + c["each"] >= 2800 for k, c in m["bills"].items() if k in ("first", "tables", "scales")))
true("no placeholder", "@@" not in page)
for w in ("bleed", "odd"):
    for a in ("joined", "products", "curves", "shifts", "scales", "first", "tables"):
        true(f"six ways searched {w} {a}", (w, a) in (("odd", "shifts"), ("bleed", "curves")) or len([1 for r in read("settings") if (r["world"], r["arm"]) == (w, a)]) >= 7)
print(done, "claims,", bad, "wrong")
