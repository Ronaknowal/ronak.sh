"""python -B check_claims.py [folder with page.txt and links.json] : lab model against Python, page data against raw scores, numbers in sentences, saved outputs, words, links. Writes nothing."""
import json, os, re, subprocess, sys
sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8"); os.environ["OMP_NUM_THREADS"] = "1"
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/learned-loss")
FOLDER = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None
sys.path.insert(0, CODE); os.chdir(CODE)
import losses as L, commuters as C, penalties as P
from by_hand import step
from scipy.stats import t as student
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True, encoding="utf8").stdout); page = v["data"]
R = json.load(open("results.json")); M = {n: json.load(open("runs/main_%d.json" % n)) for n in (300, 30)}; bad = []
def ok(name, fine): print(("ok   " if fine else "BAD  ") + name); fine or bad.append(name)
def interval(x): x = np.asarray(x, float); return float(x.mean()), float(student.ppf(.975, len(x) - 1) * x.std(ddof=1) / len(x) ** .5)

# 1. Lab model
z = np.array(page["lab"]["trips"][:40]); who = [np.array(c) for c in zip(*page["lab"]["who"])]
for k, d, a in v["rests"]:
    b = L.walk(np.array(d), z, .3, 400) if k == "free loss" else L.advice(k, np.array(d), z); ok("place of rest: %s (gap %.0e)" % (k, np.abs(b - a).max()), np.abs(b - a).max() < .02)
ok("expected cost", all(abs(c - C.expected_cost(3., w[1], w[2])) < 1e-5 for w, c in v["costs"]))
ok("step lab", all(np.allclose([r["advice"], r["cost"], r["slopeP"], r["slopeQ"]], step(p, q, later=t)) for (p, q, t), r in v["steps"]))
X, y = np.array(page["strengths"]["X"], float), np.array(page["strengths"]["y"])
ok("penalty lab", all(np.allclose(w, P.solve(X, y, np.array(r["strength"]), np.array(r["centre"]))[0], atol=1e-6) for _, _, r, w in v["ridges"]))
rng = np.random.default_rng(301); w0 = C.commuters(rng, 3000); z0 = C.trips(rng, w0, 5); ok("lab commuters are the first 600 of the exam", np.allclose(z0[:600], page["lab"]["trips"], atol=.0501) and np.allclose(np.array(w0).T[:600], page["lab"]["who"], atol=.00501))
raw = {(n, s): np.load("runs/main_%d_%s.npz" % (n, s)) for n in M for s in M[n]}
ok("lab averages against the exam scores", all(abs(a - raw[300, "201"][k][:600].mean()) < .01 for k, a in v["averages"]))

# 2. Results against raw scores, page data against results
ok("means of the exam files", all(abs(float(q[a].mean()) - M[n][s]["scores"]["5 trips"][a]) < 2e-5 for (n, s), q in raw.items() for a in M[n][s]["scores"]["5 trips"]))
close = lambda a, b: all(close(a[k], b[k]) for k in a) if isinstance(a, dict) else all(map(close, a, b)) if isinstance(a, list) else a == b if isinstance(a, (str, bool)) or a is None else abs(a - b) <= 1e-4 * abs(b) + 1e-9
ok("page data equals results", all(close(page[k], R[k]) for k in ("mean", "against", "fixed", "stairs", "elsewhere", "practice", "dials")) and close(page["penalties"]["miss"], R["penalties"]["miss"]))
S = {n: {l: {a: np.array([q["scores"][l][a] for q in M[n].values()]) for a in M[n]["201"]["scores"][l]} for l in M[n]["201"]["scores"]} for n in M}
ok("means and intervals", all(abs(S[n][l][a].mean() - R["mean"][str(n)][l][a]) < 1e-9 and (a == "free loss" or np.allclose(interval(S[n][l][a] - S[n][l]["free loss"]), R["against"][str(n)][l][a])) for n in S for l in S[n] for a in S[n][l]))
ok("repaired search never worse on the past commuters", all(min(x) <= x[0] for n in M for q in M[n].values() for x in q["past"].values()))
for name, saved in (("stairs", "stairs"), ("elsewhere", "elsewhere")):
    q = json.load(open("runs/%s.json" % saved)); ok("raw file " + name, all(np.allclose([w[a]["scores"]["5"] for w in q.values()], R["stairs"][a]["5"]) for a in R["stairs"]) if name == "stairs" else all(np.allclose([w[a] for w in q.values()], R["elsewhere"][a]) for a in R["elsewhere"]))

# 3. Numbers written into sentences
src = open(os.path.join(ROOT, "src/learn/data/topics/learned-loss.jsx"), encoding="utf8").read(); plain = src.replace("−", "-")
def need(text, true=True): ok("on the page: " + text, text in plain and bool(true))
A = {l: S[300][l] for l in S[300]}; F = R["fixed"]; five = A["5 trips"]; mean = lambda x: float(np.mean(x)); share = (five["squared"].mean() - five["free loss"].mean()) / (five["squared"].mean() - F["5 trips"]["best possible"])
print("     share of the gap closed %.3f" % share); need("almost nine tenths of the gap", .86 < share < .9)
gap = interval(five["extra + two caps"] - five["free loss"]); need("does as well", abs(gap[0]) + gap[1] < .04)
need("beats the extra alone and the rounded corner", all((lambda q: q[0] - q[1] > 0)(interval(five[a] - five["free loss"])) for a in ("squared + extra", "rounded corner", "squared", "judged")))
need("The counted belief is better than every loss", all((five["counted belief"] < five[a]).all() for a in five if a != "counted belief"))
need("wins against every learned loss", all(A["100 trips"]["judged"].mean() < A["100 trips"][a].mean() for a in ("free loss", "extra + two caps", "extra + cap above", "rounded corner", "squared + extra")))
twenty = A["20 trips"]; need("have lost their lead over the judged score", twenty["judged"].mean() < min(twenty["free loss"].mean(), twenty["extra + two caps"].mean()))
D = np.array(R["dials"]["extra + two caps"]); m = [D[:, 1].mean(), np.exp(D[:, 3]).mean(), np.exp(D[:, 2]).mean()]; print("     extra, cap above, cap below", np.round(m, 2)); need("The extra is about 1.8 minutes; the caps lie near 1.3 minutes above and 3.8 below", np.round(m, 1).tolist() == [1.8, 1.3, 3.8])
need("rounded over about 5 minutes", 4.5 < m[1] + m[2] < 5.5); need("less lopsided than 3 : 1", all(np.exp(D[:, 3]) + D[:, 1] < 2.9 * (np.exp(D[:, 2]) - D[:, 1])))
f = R["formulas"]; need("In 7 of 8 searches", sum(q["cap"] and q["extra"] > .5 for q in f.values()) == 7); need("about 600 candidates", all(580 <= q["tried"] <= 645 for q in f.values())); need("The eighth found only the extra", sum(not q["cap"] and q["extra"] > .5 for q in f.values()) == 1)
T = {a: {j: np.array(x) for j, x in w.items()} for a, w in R["stairs"].items()}; s = lambda a: T[a]["5"]
need("41% at step .1, and about 90% at the step of .35 to .41", round(1 - .9 ** 5, 2) == .41 and round(min(R["step"]), 2) == .35 and round(max(R["step"]), 2) == .41 and .88 < 1 - (1 - min(R["step"])) ** 5 < 1 - (1 - max(R["step"])) ** 5 < .935)
need("Distance is the largest part either way, in all 8 past sets", ((s("plain") - s("step") > s("step") - s("step extra")) & (s("extra") - s("step extra") > s("plain") - s("extra"))).all())
e = [q["extra"]["dials"][1] for q in json.load(open("runs/stairs.json")).values()]; need("the extra grew to 6 or 7 minutes", 5.7 < min(e) and max(e) < 7.2)
need("a gain of 1.9 points", round(mean(s("plain") - s("free loss at step .1")), 1) == 1.9)
pen = R["penalties"]; need("Best possible: 1.74; past average alone: 5.72; own trips alone: 6.09", [round(pen[k], 2) for k in ("best", "average_only", "own_trips")] == [1.74, 5.72, 6.09])
short = pen["miss"]["12 trips, 10 past"]; need("in one of eight sets it went badly wrong", sum(x > 3 for x in short["seven counted, one by one"]) == 1)
need("better with short ones", all((lambda q: q[0] - q[1] > 0)(interval(np.subtract(pen["miss"][k]["seven learned"], pen["miss"][k]["seven counted, all together"]))) for k in ("12 trips, 10 past", "12 trips, 30 past")))
few = S[30]["5 trips"]; d = few["extra + two caps"] - few["free loss"]; far = np.delete(d, d.argmin()); need("in 15 of 16 sets", (d < 0).sum() == 15); need("without it the lead is .09 ± .06", [round(x, 2) for x in interval(far)] == [-.09, .06]); need("± .05)", round(interval(few["extra + two caps"] - few["free, stopped early"])[1], 2) == .05)
need("free loss is now no better than the judged score", abs(interval(few["judged"] - few["free loss"])[0]) < interval(few["judged"] - few["free loss"])[1])
need("The lead over squared error stays everywhere", all(A[l][a].max() < A[l]["squared"].min() for l in ("chance .4", "no hold-ups", "mean 20") for a in ("free loss", "extra + two caps")))
need("this was best in every test above in which we ran it", all(q["counted belief"].mean() < min(q[a].mean() for a in q if a != "counted belief") for n in S for q in S[n].values()))
pr = R["practice"]; q = lambda k: mean([w[k] for w in pr.values()]); need("from about 3.41 to 3.37", (round(q("even: squared"), 2), round(q("even: squared + extra"), 2)) == (3.41, 3.37)); need("brought 3.13", round(q("even: extra + cap above"), 2) == 3.13); need("gave 3.20", round(q("even: middle"), 2) == 3.2); need("it became -.4", round(mean([w["dials: squared + extra"][1] for w in pr.values()]), 1) == -.4)
a, c, dp, dq = step(1, 1, 30, (28, 29, 37), .3, 33); need("= 30.4. Cost 3 · 2.6 = 7.8", (round(a, 6), round(c, 6), round(dp, 6), round(dq, 6)) == (30.4, 7.8, -2.1, .9))
need("so φ = 34", min(30 - 34, 4) + min(31 - 34, 4) + min(45 - 34, 4) + 3 == 0); need("would rest at 32.5", min(30 - 32.5, 4) + min(31 - 32.5, 4) + 4 == 0)

raw_pen = json.load(open("runs/penalties.json"))["runs"]; ok("penalty lab: set 201 of the table's 12-trip columns", all(np.allclose(q["miss"], raw_pen["12 trips, %s past, set 201" % n][k]["miss"], atol=1e-3) and min(pen["miss"]["12 trips, %s past" % n][k]) - 1e-3 <= q["miss"] <= max(pen["miss"]["12 trips, %s past" % n][k]) + 1e-3 for n, rules in page["strengths"]["rules"].items() for k, q in rules.items()))
first = json.load(open("runs/first/stairs.json")); caps = lambda w: ("%.3f" % np.mean([x["step extra"]["scores"]["5"] - x["step extra caps"]["scores"]["5"] for x in w.values()]))[1:]
ok("provenance: caps before and after the repair", "the caps now earn %s in place of %s" % (caps(json.load(open("runs/stairs.json"))), caps(first)) in open("data-provenance.md", encoding="utf8").read())
fade = [w["with fade"] - w["two caps"] for w in pr.values()]; need("a hair better in two sets and worse in one", sum(x < 0 for x in fade) == 2 and max(map(abs, fade)) < .005)
need("5.56 hours for their method <strong>AdaLFL</strong>, against 1.50 for the plain loss and 1.85 for a loss learned beforehand with ML3")

# 4. Saved output, also as printed on the page
saved = open("by_hand.stdout.txt", encoding="utf8").read(); ok("output of by_hand", subprocess.run([sys.executable, "-B", "by_hand.py"], capture_output=True, text=True, check=True).stdout.split() == saved.split() and saved.strip() in src)

# 5. Words, answers, links
body = re.sub(r"<details>.*?</details>", "", src, flags=re.S)
for word in ("next lesson", "in this module", "(planned)", "state of the art", "obviously", "simply works"): ok("without: " + word, word not in src.lower())
for leak in ("30.4", "7.8", "35.33", "φ = 34", "3.41"): ok("not in the body: " + leak, leak not in body)
words = len(re.sub(r"<[^>]+>|\{[^}]*\}", " ", body[body.index("<LessonIntro"):body.index('data-lesson-ending="practice"')]).split()); print("     words in the body, about", words); ok("body at most 4,800 words", words <= 4800)
if FOLDER:
    nav = open(os.path.join(ROOT, "src/learn/data/generated/navigation.js"), encoding="utf8").read(); text = open(os.path.join(FOLDER, "page.txt"), encoding="utf8").read(); links = json.load(open(os.path.join(FOLDER, "links.json")))
    for l in links:
        if l and l.startswith("/learn/topic/"): ok("link " + l, f'"id":"{l[13:]}"' in nav)
        elif l and l.startswith("/learn-code/"): ok("file " + l, os.path.exists(os.path.join(ROOT, "public" + l)))
    ok("no NaN or undefined", not re.search(r"NaN|undefined|Infinity", text))
print(len(bad), "faults", bad); sys.exit(bool(bad))
