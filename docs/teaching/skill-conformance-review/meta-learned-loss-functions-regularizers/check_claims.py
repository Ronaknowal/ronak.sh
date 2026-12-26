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
CHECKED = []
def need(text, true=True): CHECKED.append(text); ok("on the page: " + text, text in plain and bool(true))
def g(x, d=2): return ("%.*f" % (d, x)).replace("0.", ".", 1)            # .03 as the page writes it
unsettled = lambda q: abs(q[0]) < q[1]                                     # the interval holds 0
ahead = lambda q: q[0] + q[1] < 0                                          # first minus second: the whole interval below 0
A = {l: S[300][l] for l in S[300]}; F = R["fixed"]; five = A["5 trips"]; mean = lambda x: float(np.mean(x)); share = (five["squared"].mean() - five["free loss"].mean()) / (five["squared"].mean() - F["5 trips"]["best possible"])
own = {n: {l: np.array([q["fixed"][l]["own 75% point"] for q in M[n].values()]) for l in M[n]["201"]["fixed"]} for n in M}
print("     share of the gap closed %.3f" % share); need("almost nine tenths of the gap", .86 < share < .9)
need("It also beats training on the judged score itself.", ahead(interval(five["free loss"] - five["judged"])))
# The sentence against the free loss, 300 past commuters: a tie, written as one.
sent = interval(five["extra + two caps"] - five["free loss"]); print("     sentence - free loss, 300 past: %+.4f ± %.4f" % sent)
need("That sentence, written as a formula with four dials, cannot be told apart from the free loss here: the difference is not settled.", unsettled(sent))
need("over the 8 past sets (<a href={intervals}>95% interval</a>). The interval holds 0, so the difference is not settled.", unsettled(sent))
need("a sentence with four dials could not be told apart from the free loss (not settled)", unsettled(sent))
few = S[30]["5 trips"]; sent30 = interval(few["extra + two caps"] - few["free loss"])
need("`with 300 past commuters not settled (${pm(data.against[300]['5 trips']['extra + two caps'])}), with 30 the sentence ahead`", unsettled(sent) and ahead(sent30))
# The judged score with 100 trips of one's own: ahead of every learned loss but its own lopsided form.
hundred = A["100 trips"]; learned = [a for a in hundred if a not in ("judged", "counted belief")]; lop = interval(hundred["judged"] - hundred["own level"])
c100 = all(ahead(interval(hundred["judged"] - hundred[a])) for a in learned if a != "own level") and unsettled(lop) and lop[0] < 0
need("With a hundred trips of one’s own, training on the judged score beats every learned loss except its own lopsided form, against which it is not settled.", c100)
need("At 100 trips the judged score is ahead of every learned loss except the judged score with its own lopsidedness (not settled, %s ± %s), by" % (g(-lop[0]), g(lop[1])), c100)
need("'ahead of every learned loss at 100 trips but its own lopsided form (not settled)'", c100)
need("with a hundred examples the judged score itself did better than every learned loss but its own lopsided form.", c100)
# 20 trips of one's own.
twenty = A["20 trips"]; j = lambda a: interval(twenty["judged"] - twenty[a]); js = j("extra + two caps"); o = interval(own[300]["20 trips"] - twenty["extra + two caps"])
need("At 20 trips the judged score is ahead of the sentence (by %s ± %s) and of the forms with an extra or one cap; against the free loss, the rounded corner and its own lopsided form it is not settled." % (g(-js[0], 3), g(js[1], 3)),
     ahead(js) and ahead(j("squared + extra")) and ahead(j("extra + cap above")) and all(unsettled(j(a)) for a in ("free loss", "rounded corner", "own level")))
need("Even the 75% point of one’s own trips, with no past at all, is ahead of the sentence.", ahead(o))
# 30 past commuters.
fj, sj, ss = interval(few["free loss"] - few["judged"]), interval(few["free, stopped early"] - few["judged"]), interval(few["extra + two caps"] - few["free, stopped early"])
c30 = unsettled(fj) and fj[0] < 0 and ahead(sj)
need("Against the judged score with one dial, the free loss is not settled (%s ± %s in its favour); stopped early, it is ahead of it (%s ± %s)." % (g(-fj[0]), g(fj[1]), g(-sj[0]), g(sj[1])), c30)
need("'free loss against the judged score not settled; stopped early, ahead of it'", c30)
need("Here the sentence beats the free loss:", ahead(sent30))
need("but the sentence stays ahead ({fixed(mean(data.sets[30]['5 trips']['free, stopped early']) - mean(data.sets[30]['5 trips']['extra + two caps']), 2)} ± %s)." % g(ss[1]), ahead(ss))
d = few["extra + two caps"] - few["free loss"]; far = np.delete(d, d.argmin()); need("in 15 of 16 sets", (d < 0).sum() == 15); need("without it the lead is %s ± %s" % (g(-interval(far)[0]), g(interval(far)[1])), ahead(interval(far)))
need("A part of this comes from one set in which the free loss went far astray", d.argmin() == np.argmax(few["free loss"]))
# Penalties: counted from all together against learned, from the raw runs.
raw_pen = json.load(open("runs/penalties.json"))["runs"]
cl = {c: interval([raw_pen[k]["seven counted, all together"]["miss"] - raw_pen[k]["seven learned"]["miss"] for k in sorted(raw_pen) if k.startswith(c + ",")]) for c in ("28 trips, 10 past", "28 trips, 30 past", "12 trips, 10 past", "12 trips, 30 past")}
for c, w in cl.items(): print("     counted from all - learned, %s: %+.4f ± %.4f" % ((c,) + w))
c6 = all(unsettled(cl[c]) for c in cl if c.startswith("28")) and all(ahead(cl[c]) for c in cl if c.startswith("12"))
need("With long records, counting and learning are not settled apart; with short ones counting is better, but only if done with care.", c6)
need("'against learned not settled with long records, better with short ones'", c6)
need("Seven strengths help a lot.", all(ahead(interval(np.subtract(pen_k["seven learned"], pen_k["one strength, towards the average"]))) for pen_k in R["penalties"]["miss"].values()))
# Section 5: the learned start against an extra with its own step.
st = json.load(open("runs/stairs.json")); shifted = np.array([w["shifted start, own step"]["scores"]["5"] for w in st.values()]); stepx = np.array([w["step extra"]["scores"]["5"] for w in st.values()])
need("After five steps it cannot be told apart from an extra with its own step ({fixed(mean(data.stairs['shifted start, own step'][5]), 3)} against {fixed(mean(data.stairs['step extra'][5]), 3)}, not settled)", unsettled(interval(shifted - stepx)))
# Section 8: the counted belief, every test.
nots = {(n, l, a) for n in S for l, q in S[n].items() for a in q if a != "counted belief" and not ahead(interval(q["counted belief"] - q[a]))}
print("     counted belief not settled ahead in:", sorted(nots))
need("this was best in every test above in which we ran it, settled everywhere but against the lopsided judged score at 100 trips.", nots == {(300, "100 trips", "own level")} and all(q["counted belief"].mean() < q[a].mean() for n in S for q in S[n].values() for a in q if a != "counted belief"))
need("With five trips, the free loss beats squared error and the judged score by a wide margin. It also beats the extra alone and the rounded corner.", all((lambda q: q[0] - q[1] > 0)(interval(five[a] - five["free loss"])) for a in ("squared + extra", "rounded corner", "squared", "judged")))
cs = interval(five["counted belief"] - five["extra + two caps"]); cf = interval(five["counted belief"] - five["free loss"])
need("can count that from the past and calculate, which is better still.", ahead(cs) and ahead(cf)); need("a belief counted from the past did better", ahead(cs) and ahead(cf))
need("So the free loss did not win", unsettled(sent))
need("Only the counted belief, told how trips arise, remains slightly better.", ahead(interval(hundred["counted belief"] - hundred["judged"])) and ahead(interval(hundred["counted belief"] - own[300]["100 trips"])))
fj5 = {l: interval(A[l]["free loss"] - A[l]["judged"]) for l in ("5 trips", "chance .4", "no hold-ups", "mean 20")}
need("The lead over the judged score shrinks where there are no hold-ups, because then nothing needs a cap.", all(ahead(w) for w in fj5.values()) and min(fj5, key=lambda l: -fj5[l][0]) == "no hold-ups")
need("The counted belief is better than every loss", all((five["counted belief"] < five[a]).all() for a in five if a != "counted belief"))
D = np.array(R["dials"]["extra + two caps"]); m = [D[:, 1].mean(), np.exp(D[:, 3]).mean(), np.exp(D[:, 2]).mean()]; print("     extra, cap above, cap below", np.round(m, 2)); need("The extra is about %.1f minutes; the caps lie near %.1f minutes above and %.1f below" % tuple(m), True)
need("rounded over about 5 minutes", 4.5 < m[1] + m[2] < 5.5); need("aim about two minutes later", round(m[0]) == 2); need("less lopsided than 3 : 1", all(np.exp(D[:, 3]) + D[:, 1] < 2.9 * (np.exp(D[:, 2]) - D[:, 1])))
f = R["formulas"]; need("In 7 of 8 searches", sum(q["cap"] and q["extra"] > .5 for q in f.values()) == 7); need("about 600 candidates", all(580 <= q["tried"] <= 645 for q in f.values())); need("The eighth found only the extra", sum(not q["cap"] and q["extra"] > .5 for q in f.values()) == 1)
T = {a: {j: np.array(x) for j, x in w.items()} for a, w in R["stairs"].items()}; s = lambda a: T[a]["5"]
need("41% at step .1, and about 90% at the step of .35 to .41", round(1 - .9 ** 5, 2) == .41 and round(min(R["step"]), 2) == .35 and round(max(R["step"]), 2) == .41 and .88 < 1 - (1 - min(R["step"])) ** 5 < 1 - (1 - max(R["step"])) ** 5 < .935)
need("Distance is the largest part either way, in all 8 past sets", ((s("plain") - s("step") > s("step") - s("step extra")) & (s("extra") - s("step extra") > s("plain") - s("extra"))).all())
e = [q["extra"]["dials"][1] for q in st.values()]; need("the extra grew to 6 or 7 minutes", 5.7 < min(e) and max(e) < 7.2)
need("a gain of 1.9 points", round(mean(s("plain") - s("free loss at step .1")), 1) == 1.9)
pen = R["penalties"]; need("Best possible: %.2f; past average alone: %.2f; own trips alone: %.2f" % tuple(pen[k] for k in ("best", "average_only", "own_trips")), True)
short = pen["miss"]["12 trips, 10 past"]; need("in one of eight sets it went badly wrong", sum(x > 3 for x in short["seven counted, one by one"]) == 1)
need("The lead over squared error stays everywhere", all(A[l][a].max() < A[l]["squared"].min() for l in ("chance .4", "no hold-ups", "mean 20") for a in ("free loss", "extra + two caps")))
pr = R["practice"]; q = lambda k: mean([w[k] for w in pr.values()]); need("from about 3.41 to 3.37", (round(q("even: squared"), 2), round(q("even: squared + extra"), 2)) == (3.41, 3.37)); need("brought 3.13", round(q("even: extra + cap above"), 2) == 3.13); need("gave 3.20", round(q("even: middle"), 2) == 3.2); need("it became -.4", round(mean([w["dials: squared + extra"][1] for w in pr.values()]), 1) == -.4)
a, c, dp, dq = step(1, 1, 30, (28, 29, 37), .3, 33); need("= 30.4. Cost 3 · 2.6 = 7.8", (round(a, 6), round(c, 6), round(dp, 6), round(dq, 6)) == (30.4, 7.8, -2.1, .9))
need("so φ = 34", min(30 - 34, 4) + min(31 - 34, 4) + min(45 - 34, 4) + 3 == 0); need("would rest at 32.5", min(30 - 32.5, 4) + min(31 - 32.5, 4) + 4 == 0)
# Section 3: the hand numbers, read from their sentences and computed with by_hand.step.
def read(pattern):
    hit = re.search(pattern, plain); ok("section 3 sentence found: " + pattern[:40], hit is not None); return [float(x) for x in hit.groups()] if hit else None
h1 = read(r"The advice starts at ([\d.]+)\. The trips took ([\d.]+) and ([\d.]+), so they pull with (-[\d.]+) and \+([\d.]+)\.")
h2 = read(r"The mean pull is ([\d.]+)\. With step ([\d.]+) the new advice is ([\d.]+)\.")
h3 = read(r"A later trip takes ([\d.]+) minutes\. We are ([\d.]+) minutes late, and that costs ([\d.]+)\.")
h4 = read(r"One more minute of advice would save ([\d.]+) points")
h5 = read(r"with step ([\d.]+) and two trips, the advice grows by ([\d.]+) · ([\d.]+) / ([\d.]+) = ([\d.]+) for each unit of <M>\{\"p\"\}</M>\. For <M>\{\"q\"\}</M> it falls by ([\d.]+) · ([\d.]+) / ([\d.]+) = ([\d.]+)\.")
h6 = read(r"An outer step of size ([\d.]+) gives <M>\{\"p = ([\d.]+)\"\}</M> and <M>\{\"q = ([\d.]+)\"\}</M>\. Repeat the training from ([\d.]+), and the advice is ([\d.]+)\. The cost has fallen from ([\d.]+) to ([\d.]+)\.")
if None not in (h1, h2, h3, h4, h5, h6):
    s0, y1, y2 = h1[:3]; rate, later = h2[1], h3[0]; trips = (y1, y2); adv, cost0, sp, sq = step(1, 1, s0, trips, rate, later)
    above, below = sum(max(y - s0, 0) for y in trips), sum(max(s0 - y, 0) for y in trips)
    p1, q1 = 1 - h6[0] * sp, 1 - h6[0] * sq; adv1, cost1 = step(p1, q1, s0, trips, rate, later)[:2]
    eq = lambda x, y: abs(x - y) < 1e-9
    ok("section 3: pulls, mean pull and new advice", all(map(eq, [h1[3], h1[4], h2[0], h2[2]], [y1 - s0, y2 - s0, (y1 + y2) / 2 - s0, adv])))
    ok("section 3: lateness, cost and the 3 points a minute", all(map(eq, [h3[1], h3[2], h4[0]], [later - adv, cost0, 3])))
    ok("section 3: how the advice answers to p and q", all(map(eq, h5, [rate, rate, above, len(trips), rate * above / len(trips), rate, below, len(trips), rate * below / len(trips)])) and eq(h5[4] * -3, sp) and eq(h5[8] * 3, sq))
    ok("section 3: one outer step and the training repeated", all(map(eq, h6[1:], [round(p1, 6), round(q1, 6), s0, adv1, cost0, cost1])))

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
# Every comparison word of the learner's text lies inside a sentence checked above, or in one of the sentences below, which compare nothing measured here or are checked by the table data.
PLAIN_OK = ["how to tell a better loss from a hidden step size.", "so that ordinary training steps end in a better place?", "Something between the two should do better.",
            "Two equal caps without an extra do little.", "Reports about learned losses often look much better than our table.",
            "At a badly chosen small step the lead over cross-entropy was, in their words, artificially large.", "<em>But</em> with a well-chosen step a lead remained in their test on small images",
            'A learned loss at step .01 beats squared error at step .01 after ten steps. After 5,000 steps both are equal.', "If its place of rest were better, it would stay ahead after 5,000 steps.",
            "The better way looks for the averages", "It needed 448 for a better result (99.51%).", "for every row alike.", "every learned loss was worse than cross-entropy.", "The search behind Baikal"]
region = (body[body.index("<LessonIntro"):body.index('data-lesson-ending="practice"')] + src[src.index('data-lesson-ending="next"'):]).replace("−", "-")
spans = [(m.start(), m.end()) for t in CHECKED + PLAIN_OK for m in re.finditer(re.escape(t), region)]
WORDS = r"\b(ahead|behind|beats?|better|worse|loses?|lost|wins?|won|alike|as well as|as good as|no better|settled|leads?|outperforms?|ties?|equal|same as|far astray)\b"
loose = [region[max(0, m.start() - 70):m.end() + 30].replace("\n", " ") for m in re.finditer(WORDS, region, flags=re.I) if not any(a <= m.start() < b for a, b in spans)]
ok("every comparison word lies in a checked sentence (%d outside)" % len(loose), not loose)
for x in loose: print("     outside:", x)
if FOLDER:
    nav = open(os.path.join(ROOT, "src/learn/data/generated/navigation.js"), encoding="utf8").read(); text = open(os.path.join(FOLDER, "page.txt"), encoding="utf8").read(); links = json.load(open(os.path.join(FOLDER, "links.json")))
    for l in links:
        if l and l.startswith("/learn/topic/"): ok("link " + l, f'"id":"{l[13:]}"' in nav)
        elif l and l.startswith("/learn-code/"): ok("file " + l, os.path.exists(os.path.join(ROOT, "public" + l)))
    ok("no NaN or undefined", not re.search(r"NaN|undefined|Infinity", text))
    flat = text.replace("−", "-"); f3 = lambda x: ("%.3f" % x).replace("-0.000", "0.000")
    ok("built page: section 5 prints %.3f against %.3f from the raw stairs" % (shifted.mean(), stepx.mean()), "(%.3f against %.3f, not settled)" % (shifted.mean(), stepx.mean()) in flat)
    ok("built page: closing table prints the 300-past interval", "with 300 past commuters not settled (%s ± %s), with 30 the sentence ahead" % (f3(sent[0]), f3(sent[1])) in flat)
print(len(bad), "faults", bad); sys.exit(bool(bad))
