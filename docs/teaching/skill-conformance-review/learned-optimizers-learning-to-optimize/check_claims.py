"""python -B check_claims.py [folder with page.txt and links.json] : labs against Python, page data against results, numbers in sentences, saved outputs, words, links. Writes nothing."""
import json, os, re, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/learned-opt")
FOLDER = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
sys.path.insert(0, CODE); os.chdir(CODE)
import contextlib, io, pins
with contextlib.redirect_stdout(io.StringIO()): from two_turns import unroll
from scipy.stats import t as student
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout); page = v["data"]
R, Q = json.load(open("results.json")), json.load(open("runs/pins.json")); E = R["errors"]; bad = []
def ok(name, fine): print(("ok   " if fine else "BAD  ") + name); fine or bad.append(name)

# 1. Lab models
def slopes(p, q, h, d=1e-6): return [(unroll(p + d, q, h)[2] - unroll(p - d, q, h)[2]) / 2 / d, (unroll(p, q + d, h)[2] - unroll(p, q - d, h)[2]) / 2 / d]
ok("two turns lab", all(np.allclose([r["e1"], r["e2"], r["score"]], unroll(p, q, h)) and np.allclose([r["slopeP"], r["slopeQ"]], slopes(p, q, h), atol=1e-6) for p, q, h, r in v["turns"]))
fine = True
for h, n, g, rows in v["early"]:
    a = (np.array([1, h]), np.array([n, n * h]), np.array([1, 1 / h])); fine &= abs(g - (0 if n == 0 and h == 1 else pins.score(pins.turns(pins.greedy(200, *a), *a)[-1], a[0]))) < 1e-9
    for J, s, e, late in rows: fine &= e <= pins.fixed(J, *a)[1] * 1.001 + 1e-12 and abs(late - pins.score(pins.turns([s] * 200, *a)[-1], a[0])) < 1e-9
ok("early lab", bool(fine))
for w, a, b in v["pairs"]:
    x = Q["estimates"][str(w)][0]; ok(f"pairs lab, window {w}: {a:.4f} {b:.4f}", abs(a - x[0]) < 5 * x[1] / 60 + 1e-3 and abs(b - x[2]) < 5 * x[3] / 60)

# 2. results.json from the raw files
raw = {u: np.load(f"runs/again_{u.replace(' ', '_')}.npz") for u in E}
for u, z in raw.items():
    fine = True
    for k, e in E[u].items():
        rows = [z[n] for n in z.files if n == k or re.fullmatch(re.escape(k) + r"_\d+", n)]; fine &= abs(10 ** np.mean(rows) - e) < 1e-5 * max(1, e) + 1e-6
    ok("errors from the exams: " + u, bool(fine))
close = lambda a, b: all(close(a[k], b[k]) for k in a) if isinstance(a, dict) else all(map(close, a, b)) if isinstance(a, list) else a == b if isinstance(a, str) else abs(a - b) <= 1e-4 * abs(b) + 1e-9
ok("page data equals results", close(page["errors"], E) and close(page["seeds"], R["seeds"]) and close(page["pins"]["fixed"], Q["fixed"]) and close(page["pins"]["rest"], Q["rest"]) and close(page["pins"]["estimates"], Q["estimates"]))
def interval(x): return float(np.mean(x)), float(student.ppf(.975, len(x) - 1) * np.std(x, ddof=1) / len(x) ** .5)
z = raw["home"]; net, blk, sch = (np.array([z[f"{k}_{s}"] for s in range(21, 26)]) for k in ("network", "blocks", "schedule"))
for name, d in (("network - schedule", net - sch), ("network - blocks", net - blk)):
    q = R["differences"]["home"][name]; ok("interval over pianos: " + name, np.allclose(interval(d.mean(0)), q["pianos"], atol=1e-4)); print("     by run", (10 ** d.mean(1)).round(3), "over runs, paired", interval(d.mean(1)), "stored", q["seeds"])

# 3. Numbers written into sentences
src = open(os.path.join(ROOT, "src/learn/data/topics/learned-opt.jsx"), encoding="utf8").read(); plain = src.replace("−", "-")
def need(text, true=True): ok("on the page: " + text, text in plain and bool(true))
r = lambda u, a, b: E[u][a] / E[u][b]
def state(u, a, b):
    p, q = R["differences"][u][f"{a} - {b}"]["pianos"], R["differences"][u][f"{a} - {b}"]["seeds"]
    if all(m + w < 0 for m, w in (p, q)): return "ahead"
    if all(m - w > 0 for m, w in (p, q)): return "behind"
    return "level" if all(abs(m) + w < .08 for m, w in (p, q)) else "open"
jobs = [u for u in E if u != "home"]; states = lambda b: {u: state(u, "network", b) for u in jobs}
need("20% less error", round(1 - r("home", "network", "schedule"), 2) == .20); need("16% more error", round(r("home", "network", "blocks") - 1, 2) == .16)
by_run = 1 - np.array(R["seeds"]["home"]["network"]) / np.array(R["seeds"]["home"]["schedule"]); need("Three of the five runs reached it; the other two had 11% and 13%", np.array_equal(np.sort(by_run.round(2))[:2], [.11, .13]) and (by_run >= .15).sum() == 3)
h = lambda b, a="network": state("home", a, b)
ok("home: ahead of schedule, behind 15 numbers and 4 dials, level with 24 settings; 15 numbers level with 4 dials", [h("schedule"), h("blocks"), h("4 dials"), h("3 dials, small list"), h("4 dials", "blocks")] == ["ahead", "behind", "behind", "level", "level"])
ok("home, second memory for all: 15 numbers level, network behind", [h("4 dials", "blocks, second memory tuned"), h("4 dials", "network, second memory tuned")] == ["level", "behind"])
ok("extra ratio: level with 4 dials", h("4 dials", "network, extra ratio") == "level" and r("home", "network, extra ratio", "blocks") < 1)
ok("equal speeds and reduced: lead over the schedule gone", all(sum(R["differences"]["home"]["equal speeds - schedule"][k]) > 0 and R["differences"]["home"]["equal speeds - schedule"][k][0] > 0 for k in ("pianos", "seeds")) and r("home", "reduced", "schedule") > 1)
need("the error more than doubles", r("home", "no push", "network") > 2); need("matters much less", r("home", "one scale per block", "network") < 1.1)
ratios = R["learned rules, tuning pianos"]["network, ratio"]; need("tried seven values on the 30 tuning pianos. Two was best", len(ratios) == 7 and min(ratios, key=ratios.get) == "2")
F4 = states("4 dials"); print("    ", F4); need("ahead of the network rule on six jobs, at 400 turns only narrowly, and level with it on ReLU", F4["ReLU"] == "level" and sum(x == "behind" for x in F4.values()) == 6)
F3 = states("3 dials, small list"); print("    ", F3); need("At 400 and 1,000 turns it is not settled", F3 == {"25 turns": "behind", "400 turns": "open", "1000 turns": "open", "48 hidden units": "behind", "two hidden layers": "behind", "ReLU": "ahead", "5 times louder": "behind"})
F2 = states("2 dials, small list"); print("    ", F2); need("on five of the seven jobs", sum(x == "ahead" for x in F2.values()) == 5 and F2["two hidden layers"] == F2["5 times louder"] == "behind")
speed = lambda k: [w[4] for n, w in R["speeds"].items() if n.startswith(k)]
need("1.5 to 2.0 times as fast", round(min(speed("network")), 1) == 1.5 and round(max(speed("network")), 1) == 2.0); need("2.5 to 5.3 times", round(min(speed("blocks")), 1) == 2.5 and round(max(speed("blocks")), 1) == 5.3)
f = np.array([[np.exp(x) for x in np.load(f"runs/blocks_{s}_100.npz")["theta"][-4:]] for s in range(21, 26)])
need("factors of 1.5 to 2.0", f[:, 0].min() > 1.45 and f[:, 0].max() < 2.05)
need("4.3 times the error of its sister", round(r("400 turns", "network on 25 turns", "network"), 1) == 4.3); need("4.3 and 2.5 times", round(r("400 turns", "blocks on 25 turns", "blocks"), 1) == 2.5)
need("14% of its trainings", round(R["over10"]["5 times louder"]["network"], 2) == .14); need("no training of any rule ended above 10", all(x == 0 for u, w in R["over10"].items() if u != "5 times louder" for x in w.values()))
need("about 2.4 times as long", round(np.mean(R["cpu"]["network"]) / np.mean(R["cpu"]["blocks"]), 1) == 2.4)
plain4 = [k for k in E["ReLU"] if "tuned at home" in k]; carried = lambda u: min(["network", "blocks", "schedule"] + plain4, key=E[u].get)
lead = [u for u in jobs if all(state(u, "network", k) == "ahead" for k in ["blocks", "schedule"] + plain4)]; print("     ahead of all carried rules:", lead)
need("ahead of all others on three of the seven jobs", lead == ["1000 turns", "two hidden layers", "ReLU"] and state("400 turns", "network", "blocks") == "ahead" and carried("400 turns") == "network")
ok("others travel better on three jobs", all(state(u, "network", k) == "behind" for u in ("25 turns", "48 hidden units") for k in ("blocks", "4 dials, tuned at home")) and state("5 times louder", "network", "schedule") == "behind")
need("0.0040, against 0.0109 for the 15 numbers and 0.0059", [round(E["1000 turns"][k], 4) for k in ("network", "blocks")] + [round(min(E["1000 turns"][k] for k in plain4), 4)] == [.0040, .0109, .0059]); need("with an error of 0.55", round(E["5 times louder"]["schedule"], 2) == .55)
need("ended worse (0.88) than eight tries (0.62)", [round(E["5 times louder"][k], 2) for k in ("3 dials", "2 dials, small list")] == [.88, .62])
best = {u: w["best"]["4 dials"] for u, w in R["tuning"].items()}; need("At home it was 8. With ReLU, ratios from 0.25 to 4 gave nearly the same error", best["home"][2] == 8 and max(E["ReLU"][f"ratio {q}"] for q in (.25, .5, 1, 2, 4)) / min(E["ReLU"][f"ratio {q}"] for q in (.25, .5, 1, 2, 4)) < 1.11); need("With 0.8, plain Adam caught up", best["ReLU"][3] == .8)
need("on the louder pianos ratios of 1 and 2 were best", all(E["5 times louder"][f"ratio {a}"] < E["5 times louder"][f"ratio {b}"] for a in (1, 2) for b in (.25, .5, 4)))
tried = {u: w["tried"]["4 dials"] for u, w in R["tuning"].items()}; need("300 to 420 settings (about 9,000 to 13,000)", 300 <= min(tried.values()) and max(tried.values()) < 425); need("'10,230'", tried["home"] * 30 == 10230)
need("114 after 10 turns and 834,207 after 50", (round(2.2 * 10 * 1.2 ** 9), round(2.2 * 50 * 1.2 ** 49)) == (114, 834207)); need("after 2,880 pianos", (19200 + 960) / 7 == 2880)
need("0.084 in place of 0.018", round(Q["fixed"]["20"][2], 3) == .084 and round(Q["fixed"]["200"][2], 3) == .018); need("score of 0.20 after these two turns, and 0.018 after five", round(Q["no noise"]["2"], 2) == .2 and round(Q["no noise"]["5"], 3) == .018)
need("Score 0.5 · 1.62² / 2 ≈ 0.656", round(.25 * 1.62 ** 2, 3) == .656); need("about 0.465", round(4.1 / 8.81, 3) == .465); need("≈ 923.1: from the 924th", round(12000 / 13, 1) == 923.1)

# 4. Saved outputs, also as printed on the page
for name in ("two_turns", "practice_rule"):
    saved = open(name + ".stdout.txt", encoding="utf8").read();     ok("output of " + name, subprocess.run([sys.executable, "-B", name + ".py"], capture_output=True, text=True, check=True).stdout.split() == saved.split() and saved.strip() in src)

# 5. Words, answers, links
body = re.sub(r"<details>.*?</details>", "", src, flags=re.S)
for word in ("next lesson", "in this module", "(planned)", "cannot generalize", "state of the art", "obviously", "simply "): ok("without: " + word, word not in src.lower())
for leak in ("0.656", "0.465", "923", "924"): ok("not in the body: " + leak, leak not in body)
if FOLDER:
    nav = open(os.path.join(ROOT, "src/learn/data/generated/navigation.js"), encoding="utf8").read(); text = open(os.path.join(FOLDER, "page.txt"), encoding="utf8").read(); links = json.load(open(os.path.join(FOLDER, "links.json")))
    for l in links:
        if l and l.startswith("/learn/topic/"): ok("link " + l, f'"id":"{l[13:]}"' in nav)
        elif l and l.startswith("/learn-code/"): ok("file " + l, os.path.exists(os.path.join(ROOT, "public" + l)))
    ok("no NaN or undefined", not re.search(r"NaN|undefined|Infinity", text))
print(len(bad), "faults", bad); sys.exit(bool(bad))
