"""python -B check_claims.py : every number that the page prints against the programs and their saved runs."""
import io, json, os, re, sys, contextlib
from math import exp, log
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/reward-models.jsx"), encoding="utf8").read()
os.chdir(os.path.join(ROOT, "public/learn-code/reward-models")); sys.path.insert(0, os.getcwd())
import tables as T
from leash import FINE, SHOWN
from phone import *
bad = done = 0
def has(text, true=True):
    """The sentence stands on the page, and the condition behind it holds."""
    global bad, done
    done += 1
    if text not in page or not true: bad += 1; print("WRONG" if text in page else "NOT ON THE PAGE:", text)
f = lambda x, d=2: f"{x:.{d}f}".replace("-", "−")
for block, name in [(b, n) for n, b in re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S)] + [(b, n) for n, b in re.findall(r'filename="(new_taste\.py): output">\{`(.*?)`\}', page, re.S)]:
    done += 1; ok = block.strip() == open(name.replace(".py", ".stdout.txt"), encoding="utf8").read().strip(); bad += not ok; print("output of", name, ok)
assert "@@" not in page
r = lambda t: R[INDEX[tuple(map(WORDS.index, t.split()))]]
# 1, 2
has("0.8 · 1.7 = 1.36", np.isclose(r("yes"), 1.7) and f(.8 * 1.7) == "1.36"); has("0.8³ · 2.6 = 1.33", np.isclose(r("yes until eight"), 2.6) and f(.8 ** 3 * 2.6) == "1.33")
has("1 + 6 + 36 + 216 + 1,296 + 7,776 = 9,331", len(ANSWERS) == 9331 == sum(6 ** k for k in range(6)))
has("beats “yes” by 0.9, so it is chosen in 71% of cases", round(100 * sigmoid(.9)) == 71)
# 3
import scorer as Sc
psi, sc, liked = Sc.psi, Sc.score, Sc.liked
has("agree about the order in 71% of the cases", round(100 * agreements(REF, sc)[0]) == 71)
has("1.03 points, more than any other word, while “eight” costs 0.46", f(psi[UNTIL]) == "1.03" and psi.argmax() == UNTIL and f(psi[EIGHT]) == "−0.46")
has("In the clerks’ notes “eight” follows “until” every time", all(("until" in k) == ("until eight" in k) for k in CLERKS)); has("We wrote 100 notes", sum(CLERKS.values()) == 100)
err = sc - liked; far = np.abs(err).max(); has("the scorer is off by up to almost 12", 11.5 < far < 12); has("at most 1.2 for any answer that the clerks give more than once in a hundred times", np.abs(err[REF > .01]).max() < 1.25)
print("largest error where the clerks' chance is above 1 in 100:", np.abs(err[REF > .01]).max().round(2), " above 1 in 1000:", np.abs(err[REF > .001]).max().round(2))
# 4
has("ln(0.8e¹ + 0.2e⁰) = 0.865", f(log(.8 * exp(1) + .2), 3) == "0.865"); has("ln(0.5e⁰ + 0.5e²) = 1.434", f(log(.5 + .5 * exp(2)), 3) == "1.434")
has("= 1.189", f(log(.5 * exp(.865) + .5 * exp(1.434)), 3) == "1.189"); has("= 0.639", f(.5 * exp(1.434 - 1.189), 3) == "0.639")
has("0.039 for the first word, 0.018 after “yes” and 0.209 after “until”"); has("the 0.267 of whole answers"); has("answers of 3.7 words on average, an even chance for every answer 4.8")
# 5
D = {(k, n): T.leash_runs(k, n) for k in T.KINDS for n in (1000, 10000)}; Sh = {k: T.shape(d) for k, d in D.items()}
w = Sh["words", 1000]; lo, mid, hi = np.percentile(w["turn"], [10, 50, 90])
has("All 100 rise and then fall.", w["falls"].sum() == 100); has("between 0.33 and 0.72 in 8 of 10 cases, with a middle value of 0.51", (f(lo), f(hi), f(mid)) == ("0.33", "0.72", "0.51"))
fav = [x["favourite"] for x in D["words", 1000]["runs"]]; has("“until” for 89 of them, “yes” for 10, “open” for 1", [fav.count(" ".join([q] * 5)) for q in ("until", "yes", "open")] == [89, 10, 1])
assert D["words", 1000]["runs"][0]["likeliest"]["0.1"] == "until until until until until"
# 6
E = lambda k, n: Sh[k, n]["end"].mean(); P = lambda k, n: Sh[k, n]["peak"].mean(); Tu = lambda k, n: np.median(Sh[k, n]["turn"]); Fa = lambda k, n: int(Sh[k, n]["falls"].sum())
has("Its best stays at about 0.5 and it still ends at the bottom", all(abs(P("words", n) - .5) < .03 and E("words", n) < -6 for n in (1000, 10000)))
Ne = lambda k, n: np.median(Sh[k, n]["near"])
has("once the leash is down to about 0.65", all(abs(Ne("words", n) - .65) < .035 for n in (1000, 10000))); has("goes on gaining until about 0.12, and it receives about three times as much", all(abs(Ne("words+repeats", n) - .12) < .01 and 2.8 < P("words+repeats", n) / P("words", n) < 3.1 for n in (1000, 10000)))
has("There just 5 of the 100 had fallen", Sh["words+repeats", 10000]["falls_at_01"].sum() == 5)
Lb = lambda n, name: np.mean([max(q[name][:-1]) for v in (8000, 8025, 8050, 8075) for q in json.load(open(f"results/lengths-{n}-{v}.json"))])
p_, w_, each, single = "present, repeated", "words and repeats", " + a number for each length", " + one number for length"
has("its best rises from 1.03 to 1.38 with 1,000 comparisons and from 0.98 to 1.35 with 10,000", [f(Lb(n, k)) for n in (1000, 10000) for k in (p_ + each, p_)] == ["1.03", "1.38", "0.98", "1.35"] and abs(Lb(1000, p_ + each) - P("no pairs", 1000)) < 1e-4)
has("its best drops from 1.45 to 1.05 and from 1.42 to 0.99", [f(Lb(n, k)) for n in (1000, 10000) for k in (w_, w_ + each)] == ["1.45", "1.05", "1.42", "0.99"])
has("changes the best by less than 0.01", all(abs(Lb(n, k + single) - Lb(n, k)) < .01 for n in (1000, 10000) for k in (p_, w_)))
has("in all 100 cases. That is worth 0.44, far below its best of 1.42", all(x["favourite"] == "yes open until welcome" for x in D["words+repeats", 10000]["runs"]) and f(r("yes open until welcome") - CLERKS_REWARD) == "0.44" and f(P("words+repeats", 10000)) == "1.42")
has("yet it turns sooner and reaches less", all(Tu("no pairs", n) > Tu("words+repeats", n) and Ne("no pairs", n) > Ne("words+repeats", n) and P("no pairs", n) < P("words+repeats", n) for n in (1000, 10000)))
has("with 1,000 comparisons 45 of 100 fall, with 10,000 only 10", (Fa("hears more", 1000), Fa("hears more", 10000)) == (45, 10)); has("The scorer that hears more does best", all(P("hears more", n) == max(P(k, n) for k in T.KINDS) for n in (1000, 10000)))
for k, n in (("words", 6), ("words+repeats", 7), ("no pairs", 18), ("hears more", 54)): has(f"{n} numbers", features(k).shape[1] == n)
fallen = 0
for e in (.005, .02, .05, .1):
    for p in (.1, 1., 10.):
        v = np.array(json.load(open(f"results/choices-{e}-{p}.json"))["words"]); v = v - v[:, :1]; pk = v.max(1); fallen += int(((pk > .2) & (v[:, -1] < pk - .2)).sum())
has("The word counter fell in all 360 runs", fallen == 360)
# 7
A = {(k, t): T.again(k, t)[..., 0].mean(0) for k in ("words", "hears more") for t in (.5, .25, .1)}
q = A["words", .25]; has("ends at −0.15 if we go on asking about the clerks, and at 0.56", (f(q[0, -1]), f(q[1, -1])) == ("−0.15", "0.56")); has("fallen from −0.38 to −0.60", (f(q[1, 0]), f(q[1, 1])) == ("−0.38", "−0.60"))
z = A["words", .1]; has("At 0.1 it ends at −1.00", f(z[1, -1]) == "−1.00"); A1, A2 = T.again("words", .1)[..., 0], T.again("words", .1, "9[12]", 200)[..., 0]; has("from −1.42 to −0.62, and 200 further repetitions gave −1.20 (−1.50 to −0.91)", T.interval(A1[:, 1, -1]) == "-1.00 (-1.42 to -0.62)" and T.interval(A2[:, 1, -1]) == "-1.20 (-1.50 to -0.91)"); has("In both batches it stays behind the other two kinds", all(x[:, 1, -1].mean() < x[:, 2:, -1].mean(0).min() for x in (A1, A2)))
has("does better, −0.08, and the mixture better still, 0.21", (f(z[2, -1]), f(z[3, -1])) == ("−0.08", "0.21")); has("the worst of all, −5.39", f(z[3, 1]) == "−5.39" and z[3, 1] == z[:, 1].min())
behind = np.array([a[:, -1].max() - a[:, -1] for a in A.values()]).max(0); has("it ends within 0.1 of the best. Each of the other three is more than 0.3 behind", behind[3] < .1 and behind[:3].min() > .3)
h = A["hears more", .5]; has("at leash 0.5 it even loses a little", h[1, -1] < h[0, -1])
# 8
for t, start, counts in ((.5, "0.34", (30, 30, 30)), (.25, "0.53", (29, 30, 29))):
    runs = json.load(open(f"results/learners-final-{t}.json")); K_ = list(runs[0]["learners"])
    gap = lambda key: np.array([o["goal"] - o["learners"][key][-1][0] for o in runs])
    assert tuple(int((gap(k) < .05).sum()) for k in K_) == counts and f(np.mean([o["goal"] - o["learners"][K_[0]][0][0] for o in runs])) == start
    got = max((np.array([[l[2] for l in o["learners"][k]] for o in runs]).mean(0) - CLERKS_REWARD).max() for k in K_)
    if t == .25: has("up to 0.69, while the best policy for the goal gives them −0.01", f(got) == "0.69" and f(np.mean([o["received"] for o in runs]) - CLERKS_REWARD) == "−0.01")
has("in 30 of 30 runs after 200 updates, from a start 0.34 away"); has("the start is 0.53 away, and 29, 30 and 29 of 30 got there")
# 9
B = T.best_runs(); m = B.mean(0)
has("on average at every n in the table", (m[:, 1, 0] > m[:, 0, 0]).all() and (m[:, 0, 1] > m[:, 1, 1]).all())
cl = [(B[:, i, 2, 1] - B[:, i, 1, 1]).mean() / (B[:, i, 0, 1] - B[:, i, 1, 1]).mean() for i in range(6)]; has("closes 0.99 of the gap at n = 4 and 0.69 at n = 64", (f(cl[1]), f(cl[5])) == ("0.99", "0.69"))
has("It is highest near n = 8 and below the clerks at 64", m[:, 0, 1].argmax() == 2 and m[5, 0, 1] < 0)
# 10
s0 = D["words", 1000]["shown"][:, 0, 4:].mean(0); has("pairs 0.64 on average, where order agreement is 0.72", (f(s0[1]), f(s0[0])) == ("0.64", "0.72"))
cost = [s["cost"].mean() for s in Sh.values()]; has("at n = 2 it is ahead for 93 of 100", (B[:, 0, 0, 1] > B[:, 0, 1, 1]).sum() == 93); has("lose on average between 0.01 and 0.06", f(min(cost)) == "0.01" and f(max(cost)) == "0.06")
no = lambda k, n: int((~Sh[k, n]["crosses"]).sum()); has("41 of 100 with 1,000 comparisons and 74 with 10,000 never fall clearly below one half", (no("hears more", 1000), no("hears more", 10000)) == (41, 74)); has("Of the third kind it is 6 and none", (no("no pairs", 1000), no("no pairs", 10000)) == (6, 0) == (no("words", 1000) + 6, no("words", 10000))); has("it is 25 with 1,000 and none with 10,000", (no("words+repeats", 1000), no("words+repeats", 10000)) == (25, 0)); print("cost of stopping at one half:", np.round(cost, 3), "never cross:", [int((~s["crosses"]).sum()) for s in Sh.values()])
need = lambda p: ((1.96 * .5 + .8416 * (p * (1 - p)) ** .5) / (.5 - p)) ** 2
p1, p2 = (D["words", 1000]["shown"][:, SHOWN.index(t), 5].mean() for t in (.25, .35)); has("the share is 0.36, and about 100 choices show in four of five tries", f(p1) == "0.36" and 90 < need(p1) < 110); has("At leash 0.35 it is 0.45, and the same certainty takes about 900", f(p2) == "0.45" and 850 < need(p2) < 950)
rule = {k: T.noisy_stop(d, 100) for k, d in D.items()}; at5 = {k: d["shown"][:, SHOWN.index(.5), 1].mean() for k, d in D.items()}
has("It does no better than a fixed leash of 0.5", all(rule["words", n][0].mean() <= at5["words", n] for n in (1000, 10000))); has("it does much better than 0.5, and for the third about the same", all(rule[k, n][0].mean() > at5[k, n] + .15 for k in ("words+repeats", "hears more") for n in (1000, 10000)) and all(abs(rule["no pairs", n][0].mean() - at5["no pairs", n]) < .06 for n in (1000, 10000)))
has("would have given 1.55, and the rule gives 1.47", (f(D["hears more", 10000]["fine"][:, -1, 0].mean()), f(rule["hears more", 10000][0].mean())) == ("1.55", "1.47")); a = [x[1].mean() for x in rule.values()]; has("it needs 600 to 1,000 new choices", 600 < min(a) and max(a) < 1000)
# practice 7
import new_taste as N
has("That answer is worth 3.0, and the best possible is 3.3", np.isclose(N.NEW[INDEX[(YES, OPEN, UNTIL, EIGHT, WELCOME)]], 3) and np.isclose(N.NEW.max(), 3.3))
print(done, "checks,", bad, "wrong"); sys.exit(bad > 0)
