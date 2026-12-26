"""python -B check_claims.py : every number in the page's sentences against the raw final runs (runs/final-*.json),
the page's data file against a fresh copy made in a temporary folder, the small cases against the shipped programs.
Medians and intervals are computed here again, not taken from report.py. Changes nothing in the repository."""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
CODE = REPO / "public/learn-code/unsup-meta"
sys.path.insert(0, str(CODE))
page = (REPO / "src/learn/data/topics/unsup-meta.jsx").read_text(encoding="utf8")
flat = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", page)) + re.sub(r"\s+", " ", page)
runs = [json.load(open(CODE / f"runs/final-{g}.json")) for g in range(101, 113)]
settings = json.load(open(CODE / "settings.json"))
T, done, bounds = 2.200985160082949, 0, []
A, B, C = 0, 1, 2


def arm(name, key="one"):
    return np.array([r[name][key] for r in runs])


def med(name, e, key="one"):
    return float(np.median(arm(name, key)[:, e]))


def gap(a, b, e):
    """Paired difference over gardens: mean, low, high (95% t interval), gardens in which a is ahead."""
    d = (a - b)[:, e]; h = T * d.std(ddof=1) / np.sqrt(len(d))
    return float(d.mean()), float(d.mean() - h), float(d.mean() + h), int((d > 0).sum())


near = lambda v, printed, d=3: abs(v - printed) <= .5 * 10 ** -d + 1e-9


def says(text, *truth):
    """The sentence stands on the page, and every condition holds."""
    global done
    assert text in flat, "not on the page: " + text
    for i, t in enumerate(truth):
        assert t, f"not true (condition {i + 1}): " + text
    done += 1


def bound(text, ok, sentence):
    """A bound ("at least", "all twelve", "above", "below"): checked on unrounded values, registered with its sentence."""
    global done
    assert text in flat, "not on the page: " + text
    assert ok, "bound broken: " + sentence
    bounds.append(sentence); done += 1


def pair(name, a, b, key="one"):
    return near(med(name, A, key), a) and near(med(name, B, key), b)


def diff(n1, n2, e, m=None, lo=None, hi=None, sign=1):
    g = gap(arm(n1), arm(n2), e)
    return all(near(sign * v, w) for v, w in zip(g[:3] if sign == 1 else (g[0], g[2], g[1]), (m, lo, hi)) if w is not None)


# ---- the page's data file equals a fresh copy --------------------------------------------------------
with tempfile.TemporaryDirectory() as tmp:
    fresh = Path(tmp) / "results.js"
    subprocess.run([sys.executable, "-B", str(HERE / "make_results.py"), str(fresh)], check=True, capture_output=True)
    assert fresh.read_text(encoding="utf8") == (REPO / "src/learn/data/unsup-meta-results.js").read_text(encoding="utf8"), "data file of the page is stale"
res = json.loads((REPO / "src/learn/data/unsup-meta-results.js").read_text(encoding="utf8").split("export default ", 1)[1].rstrip().rstrip(";"))
for name, v in res["arms"].items():           # every table cell: median, lowest, highest garden, from the raw runs
    if name.startswith("no part effect: "):
        a = np.array([r["no part effect"][name[16:]] for r in runs])
    elif " | " in name:
        a = arm(*name.split(" | "))
    else:
        a = arm(name)
    assert np.allclose(np.median(a, 0), v["median"], atol=1e-12) and np.allclose(a.min(0), v["min"], atol=1e-12) and np.allclose(a.max(0), v["max"], atol=1e-12), name
    done += 1
for k, v in res["settings"].items():
    assert all(settings[k][a] == b for a, b in v.items()), k
curve = {s: np.array([r["6 groups as classes, constant rate .003, steps"][s] for r in runs]) for s in ("0", "50", "150", "500", "1500")}
for s, a in curve.items():
    assert np.allclose(np.median(a, 0), res["curve"][s]["median"], atol=1e-12)

# ---- section 5: practising badly ---------------------------------------------------------------------
cm = lambda s, e: float(np.median(curve[s][:, e]))
says("the whitened start has .569 in the pile’s patches and .517 in new ones. After 50 steps on the groups it has .444 and .441, after 150 steps .294 and .297, after 1,500 steps .227 and .227",
     near(cm("0", A), .569), near(cm("0", B), .517), near(cm("50", A), .444), near(cm("50", B), .441), near(cm("150", A), .294), near(cm("150", B), .297), near(cm("1500", A), .227), near(cm("1500", B), .227),
     all(cm(a, e) > cm(b, e) for e in (A, B) for a, b in zip(("0", "50", "150", "500"), ("50", "150", "500", "1500"))))
f1 = [gap(curve["1500"], curve["0"], e) for e in (A, B, C)]
says("The loss over 1,500 steps is .343 (interval .332 to .355) and .269 (.225 to .314)", near(-f1[0][0], .343), near(-f1[0][2], .332), near(-f1[0][1], .355), near(-f1[1][0], .269), near(-f1[1][2], .225), near(-f1[1][1], .314))
bound("it happened in all twelve gardens", f1[0][3] == 0 and f1[1][3] == 0 and f1[0][2] < -.10 and f1[1][2] < -.10, "F1: the fall happened in all twelve gardens, whole interval below -.10 on both exams")
says("lifts the patch question from .498 to .852", near(cm("0", C), .498), near(cm("1500", C), .852), f1[2][1] > .20)
pur = np.array([r["6 groups: same pot, same patch, same part"] for r in runs])
says("from the same pot in 0.3% of the pairs and from the same patch in 77% (between 52% and 99% over the gardens)", near(np.median(pur[:, 0]), .003), near(np.median(pur[:, 1]), .77, 2), near(pur[:, 1].min(), .52, 2), near(pur[:, 1].max(), .99, 2))
gp = settings["groups as classes, cards"]["pots"]
says("It chose 1,600 groups in the whitened readings and the smallest rate on its list", gp["k"] == 1600 and gp["space"] == "whitened" and gp["rate"] == .0003)
t = [gap(arm("groups as classes, cards (chosen for pots)"), arm("whitened start (10 directions)"), e) for e in (A, B)]
says(".038 below its own start in the pile’s patches (interval .028 to .047) and .010 below in new ones (.005 to .016)", near(-t[0][0], .038), near(-t[0][2], .028), near(-t[0][1], .047), near(-t[1][0], .010), near(-t[1][2], .005), near(-t[1][1], .016))
says("300 of them, cost more: .461 and .391", pair("random groups (300), cards", .461, .391))

# ---- section 6: what must match ------------------------------------------------------------------------
G6, GC, G30, CF, CC, DP = "6 groups as what to ignore", "groups as classes, cards (chosen for patches)", "groups as what to ignore", "copies (stain), formula", "copies (stain), cards", "directions of the pile, chosen for pots"
says("the same six groups as classes reach .854, the best row of the table that needs no patch name, .12 above the raw readings (.730)", near(med(GC, C), .854), near(med("raw readings", C), .730), near(med(GC, C) - med("raw readings", C), .12, 2),
     all(med(GC, C) > med(n, C) for n in ("raw readings", DP, "directions of the pile, chosen for patches", G6, G30, CC, CF, "groups as classes, formula")))
says("now give .247", near(med(CC, C), .247))
f2 = gap(arm(GC), arm(CC), C)
assert f2[1] > .30 and all(gap(arm(CC), arm(GC), e)[1] > .10 for e in (A, B)), "F2"
says("reaches .678 and .671 for pots (median), from the pile alone, where the same groups as classes reached .216 and .217. It lies .475 above them in the pile’s patches (interval .420 to .531) and .444 in new ones (.364 to .525)",
     pair(G6, .678, .671), pair(GC, .216, .217), diff(G6, GC, A, .475, .420, .531), diff(G6, GC, B, .444, .364, .525))
says(".678 and .671 for six groups, .718 and .710 for thirty, .687 and .687 for the copies’ formula", pair(G30, .718, .710), pair(CF, .687, .687))
says("they reach .90; where its groups mixed patches with other things they fall to .44 in new patches, and with thirty groups to .34", near(arm(G6)[:, A].max(), .90, 2), near(arm(G6)[:, B].max(), .90, 2) or arm(G6)[:, B].max() > .9, near(arm(G6)[:, B].min(), .44, 2), near(arm(G30)[:, B].min(), .34, 2))
says("Not settled either way. The medians are close", any(abs(x) > .03 for e in (A, B) for x in gap(arm(G6), arm(CF), e)[1:3]))
says("a little ahead of them in new patches; in the pile’s patches the difference is not settled", gap(arm(CC), arm(CF), B)[2] < 0, gap(arm(CC), arm(CF), A)[1] < 0 < gap(arm(CC), arm(CF), A)[2])
says("So for copies the two are not “the same” within .02; the formula leads by about .01 where the difference is settled, in new patches, and the cards are nowhere ahead", any(abs(x) > .02 for e in (A, B) for x in gap(arm(CC), arm(CF), e)[1:3]), all(gap(arm(CC), arm(CF), e)[0] < 0 for e in (A, B)))
says("(six groups: −.032 to +.064 and −.097 to +.054)", diff(G6, CF, A, None, -.032, .064), diff(G6, CF, B, None, -.097, .054))
bound("hold zero on both exams", all(gap(arm(n), arm(CF), e)[1] < 0 < gap(arm(n), arm(CF), e)[2] for n in (G6, G30) for e in (A, B)), "six and thirty groups ignored against the copies' formula: every interval holds zero")
PK = "patch of each piece known, ignored"
says("the difference is +.008 (−.005 to +.022) and −.005 (−.020 to +.010)", diff(PK, CF, A, .008, -.005, .022), diff(PK, CF, B, -.005, -.020, .010))
dk = np.abs((arm(PK) - arm(CF))[:, :2])
bound("In nine of the twelve gardens the two differ by less than .005 on both exams; the largest difference in any garden is .076", int((dk.max(1) < .005).sum()) == 9 and near(dk.max(), .076) and all(abs(x) <= .03 for e in (A, B) for x in gap(arm(PK), arm(CF), e)[1:3]),
      "patch known, ignored, against the copies' formula: whole interval within .03 on both exams; nine gardens under .005 apart on both exams; largest difference .076")
says("six groups ignored lie .088 (interval .032 to .143) and .160 (.101 to .220) above the directions of the pile", diff(G6, DP, A, .088, .032, .143), diff(G6, DP, B, .160, .101, .220))

# ---- section 7: without practice ---------------------------------------------------------------------
says("Practised copies lie .061 above the directions of the pile in the pile’s patches (interval .042 to .080) and .168 above in new patches (.141 to .195)", diff(CC, DP, A, .061, .042, .080), diff(CC, DP, B, .168, .141, .195),
     gap(arm(CC), arm(DP), A)[1] > .03, gap(arm(CC), arm(DP), B)[1] > .03)
fall = lambda n: float((arm(n)[:, B] - arm(n)[:, A]).mean())
dcc = arm(CC)[:, B] - arm(CC)[:, A]; hcc = T * dcc.std(ddof=1) / np.sqrt(12)
says("lose .105 on average when the patches are new, the copies show no loss that twelve gardens can detect (new patches minus the pile’s, +.002, interval −.009 to +.013)", near(-fall(DP), .105),
     near(dcc.mean(), .002), near(dcc.mean() - hcc, -.009), near(dcc.mean() + hcc, .013), dcc.mean() - hcc < 0 < dcc.mean() + hcc)
says("cards minus formula is −.011 (−.026 to +.004) in the pile’s patches and −.014 (−.026 to −.002) in new ones", diff(CC, CF, A, -.011, -.026, .004), diff(CC, CF, B, -.014, -.026, -.002))
long = [gap(arm("copies (stain), cards, 4,500 steps"), arm(CC), e) for e in (A, B)]
says("Three times as much practice made it slightly worse, by .012 and .011", near(-long[0][0], .012), near(-long[1][0], .011), long[0][2] < 0 and long[1][2] < 0)
lu = [gap(arm("copies (stain), line-up of 80"), arm(CC), e) for e in (A, B)]
says("it came out .005 above the cards (.001 to .009)", all(near(g[0], .005) and near(g[1], .001) and near(g[2], .009) for g in lu))
says("keep seven of ten directions, with a large dial", settings[CF]["setting"] == [3, 7])
WF, WC = "copies (stain told as .5), formula", "copies (stain told as .5), cards"
says("the formula reaches .546 and .522 and the cards .462 and .485", pair(WF, .546, .522), pair(WC, .462, .485))
says("by .073 for the formula (interval .050 to .097) and by .154 for the cards (.121 to .187)", diff(WF, DP, A, .073, .050, .097, sign=-1), diff(WC, DP, A, .154, .121, .187, sign=-1))
says("The stain told as .5: below the directions of the pile in the pile’s patches, level with them in new ones", gap(arm(WF), arm(DP), A)[2] < 0, gap(arm(WC), arm(DP), A)[2] < 0, gap(arm(WF), arm(DP), B)[1] < 0 < gap(arm(WF), arm(DP), B)[2], gap(arm(WC), arm(DP), B)[1] < 0 < gap(arm(WC), arm(DP), B)[2])
says("(formula +.029, interval −.009 to +.067; cards −.021, −.047 to +.005)", diff(WF, DP, B, .029, -.009, .067), diff(WC, DP, B, -.021, -.047, .005))

# ---- section 8: the change nobody imagined ----------------------------------------------------------
SPF, SPC, NF, NC = "copies (stain+part), formula", "copies (stain+part), cards", "300 named pots, formula", "300 named pots, cards"
says("the formula reaches .917 and .920. All 300 pots named and practised on reach .919 and .912", pair(SPF, .917, .920), pair(NC, .919, .912))
closed = (arm(SPF) - arm(CF)) / (arm(NC) - arm(CF))
says("the median share closed is 1.00 and 1.02", near(np.median(closed[:, A]), 1.00, 2), near(np.median(closed[:, B]), 1.02, 2))
bound("and at least .84 in every garden", closed[:, :2].min() >= .84, f"the part closes at least .84 of the gap in every garden and on both exams (lowest {closed[:, :2].min():.4f})")
ALLF, ALLC = "copies (stain+part+glaze), formula", "copies (stain+part+glaze), cards"
says("fall to .494 and .518 by formula and to .233 and .238 by cards, below the stain alone by .191 and .169, and by .438 and .436", pair(ALLF, .494, .518), pair(ALLC, .233, .238),
     diff(ALLF, CF, A, -.191), diff(ALLF, CF, B, -.169), diff(ALLC, CC, A, -.438), diff(ALLC, CC, B, -.436), all(gap(arm(ALLF), arm(CF), e)[2] < 0 for e in (A, B)))
says("the cards are .022 and .014 below the formula (intervals .015 to .028 and .011 to .017)", diff(SPC, SPF, A, .022, .015, .028, sign=-1), diff(SPC, SPF, B, .014, .011, .017, sign=-1))
says("cards minus formula is −.001 and −.002", diff(NC, NF, A, -.001), diff(NC, NF, B, -.002), all(abs(x) <= .02 for e in (A, B) for x in gap(arm(NC), arm(NF), e)[1:3]), settings[NF]["setting"] == [0, 5])
pilot = json.load(open(HERE / "pilot/pilot-4.json"))
says("(.913 against .932 and .868 against .932 in one of them)", near(pilot["300 named pots, formula, dial 0 keep 10 power 1"][0], .913), near(pilot["300 named pots, cards, rate .003"][0], .932),
     near(pilot["300 named pots, formula, dial 0 keep 10 power 1"][1], .868), near(pilot["300 named pots, cards, rate .003"][1], .932))
ctl = {k: np.array([r["no part effect"][k] for r in runs]) for k in runs[0]["no part effect"]}
cg = [gap(ctl["copies (stain), formula"], ctl["300 named pots, formula"], e) for e in (A, B)]
says("the stain copies reach .921 and .924 by formula and the 300 named pots .926 and .921. The difference is −.006 and +.001", near(np.median(ctl["copies (stain), formula"][:, A]), .921), near(np.median(ctl["copies (stain), formula"][:, B]), .924),
     near(np.median(ctl["300 named pots, formula"][:, A]), .926), near(np.median(ctl["300 named pots, formula"][:, B]), .921), near(cg[0][0], -.006), near(cg[1][0], .001), all(abs(x) <= .03 for g in cg for x in g[1:3]))

# ---- section 9: a few names -----------------------------------------------------------------------------
N = lambda n: f"{n} named pots, formula"
says("(.687 against .687) and worse in new ones (.631; the difference is −.063, interval −.107 to −.019)", near(med(N(1), A), .687), near(med(CF, A), .687), near(med(N(1), B), .631), diff(N(1), CF, B, -.063, -.107, -.019))
bound("Two named pots are already ahead on both exams", all(gap(arm(N(2)), arm(CF), e)[1] > 0 for e in (A, B)), "two named pots minus the copies' formula: whole interval above 0 on both exams")
says("Five named pots reach .878 and .844 and beat the stain copies by .197 (interval .182 to .212) and .160 (.137 to .184)", pair(N(5), .878, .844), diff(N(5), CF, A, .197, .182, .212), diff(N(5), CF, B, .160, .137, .184))
bound("in all twelve gardens and on both exams", all(gap(arm(N(5)), arm(CF), e)[3] == 12 and gap(arm(N(5)), arm(CF), e)[1] > .05 for e in (A, B)) and all(gap(arm(N(5)), arm(n), e)[3] == 12 for n in (CC, G30, PK) for e in (A, B)),
      "F6: five named pots ahead of copies (formula and cards), of thirty groups ignored and of the patches ignored in all twelve gardens on both exams; interval against the copies' formula above +.05")
d6 = (arm(N(5)) - arm(G6))[:, :2]
bound("they lead in eleven gardens; in the twelfth, where the groups reached .90, the two are level (.009 and .007 apart)", list((d6 > 0).sum(0)) == [11, 11] and near(-d6.min(0)[0], .009) and near(-d6.min(0)[1], .007) and int(d6[:, 0].argmin()) == int(d6[:, 1].argmin()) == int(arm(G6)[:, 0].argmax()),
      "five named pots against six groups ignored: ahead in eleven gardens on both exams, .009 and .007 behind in the garden where the groups are best")
says(".855 and .811 in the median garden, stays above the copies", pair(N(5), .855, .811, "worst"), med(N(5), A, "worst") > med(CF, A) and med(N(5), B, "worst") > med(CF, B))
d5 = arm(N(5))[:, B] - arm(N(5))[:, A]; h = T * d5.std(ddof=1) / np.sqrt(12)
says("Five named pots lose .031 on average when the patches are new (interval .012 to .051), and .091 in the worst garden", near(-d5.mean(), .031), near(-d5.mean() - h, .012), near(-d5.mean() + h, .051), near(-d5.min(), .091))
one, fiv = "1 named pots + stain copies", "5 named pots + stain copies"
b1 = [gap(arm(one), np.maximum(arm(N(1)), arm(CF)), e) for e in (A, B)]; b5 = [gap(arm(fiv), np.maximum(arm(N(5)), arm(CF)), e) for e in (A, B)]
says("One named pot with stain copies reaches .813 and .819, which is .108 and .129 above the better of the two alone (intervals .098 to .117 and .112 to .145)", pair(one, .813, .819),
     near(b1[0][0], .108), near(b1[0][1], .098), near(b1[0][2], .117), near(b1[1][0], .129), near(b1[1][1], .112), near(b1[1][2], .145))
d = arm(fiv)[:, B] - arm(fiv)[:, A]; h = T * d.std(ddof=1) / np.sqrt(12)
says("Five named pots with stain copies reach .898 and .904, and no fall in new patches is left that the gardens can detect (.000, interval −.008 to +.008)", pair(fiv, .898, .904), near(d.mean(), 0), near(d.mean() - h, -.008), near(d.mean() + h, .008))
says("the gain from adding the copies is small in the pile’s patches, .019, and .050 in new ones", near(b5[0][0], .019), near(b5[1][0], .050), all(g[1] > -.02 for g in b1 + b5))
says("The patches noted while digging do the same service as the copies", all(abs(med(f"{n} named pots + patches ignored", e) - med(f"{n} named pots + stain copies", e)) < .015 for n in (1, 5) for e in (A, B)))
says("with five named pots at .69 in new patches, level with the copies")      # the design reviewer's garden, recorded in research.md

# ---- sections 2, 12 and the ending ---------------------------------------------------------------------
says("took the whitened start from .569 and .517 down to .227", near(cm("1500", A), .227) and near(cm("1500", B), .227))
# "knows nothing": every description given only the card or the pile, without groups read as what to ignore (the next bullet gives those)
KNOW_NOTHING = ["raw readings", "card alone", "whitened start (10 directions)", "directions of the pile, chosen for pots", "directions of the pile, chosen for patches",
                "three strongest directions, unscaled", "strongest 2 directions dropped, next 8 whitened", "groups as classes, formula", "groups as classes, cards (chosen for patches)",
                "groups as classes, cards (chosen for pots)", "random groups (300), cards"]
best_nothing = [max(KNOW_NOTHING, key=lambda n: med(n, e)) for e in (A, B)]
says("reached .664 and .670, clearly above every description that knows nothing and does not use the pile’s groups (the best of them, the strongest two directions dropped and the next eight whitened, reached .638 and .536); the groups read as what to ignore are the exception, below",
     pair(CC, .664, .670), best_nothing == ["strongest 2 directions dropped, next 8 whitened"] * 2, pair("strongest 2 directions dropped, next 8 whitened", .638, .536),
     all(gap(arm(CC), arm(n), e)[1] > 0 for n in KNOW_NOTHING for e in (A, B)))
says("A formula told the same reached .687 and .687. The practised copies were .011 and .014 behind it, so for copies the formula led by about .01 (settled in new patches only)", pair(CF, .687, .687), diff(CC, CF, A, -.011), diff(CC, CF, B, -.014))
bound("practising was nowhere ahead", all(gap(arm(c), arm(f), e)[0] < 0 for c, f in ((CC, CF), (SPC, SPF), (NC, NF)) for e in (A, B)), "cards minus formula below 0 on both exams for stain copies, stain+part copies and 300 names")
says("only for 300 named pots were cards and formula the same (cards minus formula −.001 and −.002)", diff(NC, NF, A, -.001), diff(NC, NF, B, -.002),
     not all(abs(x) <= .02 for e in (A, B) for x in gap(arm(CC), arm(CF), e)[1:3]) or not all(abs(x) <= .02 for e in (A, B) for x in gap(arm(SPC), arm(SPF), e)[1:3]))
says("The same six groups, read as what to ignore, reached .678 and .671 in the median without any knowledge of soil, but whether they match the copies is not settled either way: gardens ranged from .44 to above .90, and the intervals of the difference are −.032 to +.064 and −.097 to +.054. They are level with the copies only when the patch of each piece is known (+.008 and −.005)",
     pair(G6, .678, .671), near(arm(G6)[:, B].min(), .44, 2), arm(G6)[:, :2].max() > .90, diff(G6, CF, A, None, -.032, .064), diff(G6, CF, B, None, -.097, .054),
     any(abs(x) > .03 for e in (A, B) for x in gap(arm(G6), arm(CF), e)[1:3]), diff(PK, CF, A, .008), diff(PK, CF, B, -.005))
says("Five named pots reached .878 and .844, above every invention from stain alone on both exams and in all twelve gardens. Five named pots together with the stain copies reached .898 and .904")
says("5 named pots .878 and .844; with stain copies .898 and .904; 1 named pot with stain copies .813 and .819")
says("copies .664 to .687; with the strength told as .5, .462 to .546")
says("6 groups ignored .678 and .671, lowest garden .437; patches noted while digging .691 and .686", near(arm(G6)[:, B].min(), .437), pair(PK, .691, .686))
says("which patch: groups as classes .854, raw readings .730")
says("directions of the pile .611 and .519 as chosen in the search; strongest two dropped, next eight whitened .638 and .536", pair(DP, .611, .519), pair("strongest 2 directions dropped, next 8 whitened", .638, .536), best_nothing == ["strongest 2 directions dropped, next 8 whitened"] * 2)
says("took the pot score from .57 to .23", near(cm("0", A), .57, 2), near(cm("1500", A), .23, 2))
says("2 strongest dropped, next 8 half-whitened", settings["directions of the pile"]["pots"] == [2, 10, .5])

# ---- the small cases, from the shipped programs ---------------------------------------------------
import hand
out = (CODE / "hand.stdout.txt").read_text(encoding="utf8")
again = subprocess.run([sys.executable, "-B", str(CODE / "hand.py")], capture_output=True, text=True, encoding="utf8", cwd=CODE).stdout
assert again == out, "hand.stdout.txt is not what hand.py prints"
shown = page.split('<Output file="hand.stdout.txt">{`', 1)[1].split("`}</Output>", 1)[0]
assert shown in out, "the output shown on the page is not in hand.stdout.txt"
assert (CODE / "library.stdout.txt").exists()
ad = hand.all_different
says("this is 0.971 for a card of 5 and 0.567 for a card of 20", near(ad(300, 8, 5), .971), near(ad(300, 8, 20), .567), ad(300, 8, 80) < .001)
says("only about 9 of its 3,160 pairs", near(80 * 79 / 2 * 7 / 2399, 9, 0), 80 * 79 // 2 == 3160)
says("99.21% for five of 1,200 classes with 20 examples, 85.23% for five of 64 classes with 600", near(ad(1200, 20, 5), .9921, 4), near(ad(64, 600, 5), .8523, 4))
says("40/40 · 390/399 · 380/398 · 370/397 = 0.870", near(ad(40, 10, 4), .870))
says("= 0.812. With 30 speakers of 10 messages each it falls (to 0.617)", near(ad(60, 5, 6), .812), near(ad(30, 10, 6), .617))
for lam, cells in ((0, "['0', '6.00', '4.0, 64.0', '1.00, 16.00', '4.00', '0.832']"), (3, "['3', '7.55', '12.6, 41.6', '3.15, 10.40', '4.60', '0.161']"), (100, "['100', '8.87', '23.7, 26.3', '5.92, 6.58', '6.06', '0.001']")):
    w = np.array([4.] * 8 + [14.] * 2); grid = np.linspace(0, 20, 20001)
    t = grid[int(np.argmin([((x - w) ** 2).mean() / 4 + lam * hand.theil((x - w) ** 2) for x in grid]))]; l = (t - w) ** 2
    mine = [str(lam), f"{t:.2f}", f"{l[0]:.1f}, {l[9]:.1f}", f"{l[0] / 4:.2f}, {l[9] / 4:.2f}", f"{l.mean() / 4:.2f}", f"{hand.theil(l):.3f}"]
    says(cells, str(mine) == cells)
says("has an index of 0.003", near(hand.theil((-100 - np.array([4.] * 8 + [14.] * 2)) ** 2), .003))
says("9 is better once more than 35% of the future tasks are crocks", abs((6.25 - 1) / 15 - .35) < 1e-12)
# practice 2 and 6
says("to X 2 · 16 + 0.125 · 1 = 32.1, to Y 2 · 0 + 0.125 · 16 = 2", near(2 * 16 + .125, 32.1, 1))
says("to X 0.056 · 16 + 2 · 1 = 2.9, to Y 0 + 2 · 16 = 32", near(16 / 18 + 2, 2.9, 1))
says("(6 · 2 + 3 · 8 + 20)/10 = 5.6", (12 + 24 + 20) / 10 == 5.6, near((8 - 5.6) ** 2 / 4, 1.44, 2), near((20 - 5.6) ** 2 / 4, 51.84, 2))

# ---- practice answers do not stand elsewhere -------------------------------------------------------
body = page.split('<H2>{"Practice"}</H2>')[0] + page.split('data-lesson-ending="further-learning"')[1]
shipped = "".join((CODE / f).read_text(encoding="utf8") for f in ("hand.stdout.txt", "library.stdout.txt"))
labs = (REPO / "src/learn/components/lesson-labs/unsup-meta-reading-flow/UnsmLabs.jsx").read_text(encoding="utf8") + (REPO / "src/learn/components/lesson-labs/unsup-meta-reading-flow/UnsmFigures.jsx").read_text(encoding="utf8")
for answer in ("0.812", "0.617", "32.1", "0.125", "5.6", "51.84", "1.44", "x[j]"):
    for where, text in (("page body", body), ("program outputs", shipped), ("labs and drawings", labs)):
        assert answer not in text, f"practice answer {answer} stands in the {where}"
done += 1
print(f"{done} checks passed; bounds registered:")
for b in bounds:
    print("  -", b)

# ---- the labs: the JavaScript model against hand.py, and the second lab against the table's data --------
js = json.loads(subprocess.run(["node", str(HERE / "check_model.mjs")], capture_output=True, text=True, check=True).stdout)
g, _ = hand.two_means(hand.pieces, 0, 3)
for naming, y in (("groups", g), ("pots", hand.pots)):
    sp = hand.spread_inside(hand.pieces, y)
    assert np.allclose(js[naming]["spread"], sp) and np.allclose([js[naming]["toD"], js[naming]["toE"]], hand.answer(1 / sp, (np.array([2., 8.]), np.array([8., 2.])), np.array([8., 7.])))
assert [js[k]["says"] for k in ("groups", "ignore", "copies", "pots")] == ["E", "D", "D", "D"] and near(js["ignore"]["toD"], 4.6, 1) and near(js["ignore"]["toE"], 50, 0) and near(js["copies"]["toD"], 6.2, 1)
assert [round(t["start"], 2) for t in js["taml"]] == [6.0, 7.55, 8.87] and near(js["taml"][1]["theil"], .161) and near(js["minus100"], .003)
assert near(js["different"][0], .971) and near(js["different"][1], .4)
for s, v in zip(("stain", "part", "glaze", "stain+part", "stain+glaze", "part+glaze", "stain+part+glaze"), js["subsets"]):
    assert np.allclose(np.median(arm(f"copies ({s}), formula"), 0), v, atol=1e-12)          # lab 2 shows the numbers of the table of section 8
G = js["gaps"]          # by extra stain 0..10, a letter each for groups, ignore, copies, pots
says("With an extra stain of 4 or more the two groups are the two patches, and reading them as what to ignore gives the right answer; with less, k-means splits the pieces in another way and that reading fails too. Groups as classes give the wrong answer at every setting, and the copies the right one. Set the slider to 0 and choose the true pots: now even real names fail",
     all(G[k][1] == ("D" if k >= 4 else "E") for k in range(11)), all(G[k][0] == "E" and G[k][2] == "D" for k in range(11)), G[0][3] == "E" and all(G[k][3] == "D" for k in range(1, 11)))
print("labs agree with the programs; answers of the first lab by extra stain 0..10 (groups, ignore, copies, pots):", js["gaps"])

# ---- corrections after the closing review ----------------------------------------------------------------
says("The same natural groups, read as what to forget instead of as the answer sheet, came near the copies without any knowledge of soil (.678 against .687 in the median), but swung from .44 to above .90 over the gardens, so which of the two is better is not settled; the pile’s own directions, rescaled with no knowledge at all, stayed clearly behind the copies",
     near(med(G6, A), .678), near(med(CF, A), .687), near(arm(G6)[:, B].min(), .44, 2), arm(G6)[:, :2].max() > .90,
     all(gap(arm(G6), arm(CF), e)[1] < 0 < gap(arm(G6), arm(CF), e)[2] for e in (A, B)),
     all(gap(arm(c), arm(n), e)[1] > 0 for c in (CC, CF) for n in ("directions of the pile, chosen for pots", "strongest 2 directions dropped, next 8 whitened", "whitened start (10 directions)") for e in (A, B)))
says("The copies, which know soil in general, show no such loss.", all(fall(n) > -.005 for n in (CC, CF)))
says("MAML with all names stays about 6 to 11 points ahead of both inventions in every column (5.90 to 11.40)")   # from UMTRA Table 4 as printed in section 10's table
says("judge a claim about invented tasks by the rivals and the two exams of this lesson")
print("corrections checked; total", done)
