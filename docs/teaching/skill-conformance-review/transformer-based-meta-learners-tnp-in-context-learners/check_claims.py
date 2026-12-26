"""python -B check_claims.py : numbers and comparisons in the page's prose against results.json, the saved scores,
the programs' own output and settings, the exact small programs, and a stored copy of the one quoted paper table.
Changes nothing."""
import base64, json, math, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
REPO = Path(__file__).resolve().parents[4]
CODE = REPO / "public/learn-code/table-reader"
sys.path.insert(0, str(CODE))
import carts as C  # noqa: E402
page = (REPO / "src/learn/data/topics/table-reader.jsx").read_text(encoding="utf8")
flat = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", page)) + re.sub(r"\s+", " ", page)
r = json.load(open(CODE / "results.json"))
m, g, real, done = r["made"], r["gaps"], r["real"], 0
raw = np.load(CODE / "runs/scores-readers.npz")
rivals_raw = np.load(CODE / "runs/scores-rivals.npz")


def says(text, *truth):
    """The sentence stands on the page, and every condition holds."""
    global done
    assert text in flat, "not on the page: " + text
    for t in truth:
        assert t, "not true: " + text
    done += 1


bounds = set()
figures = (REPO / "src/learn/components/lesson-labs/table-reader-reading-flow/TrdFigures.jsx").read_text(encoding="utf8")


def bound(text, printed, *values, where=None):
    """"At most" and "within": the unrounded values must keep the printed bound. No tolerance."""
    global done
    assert text in (where or flat), "not on the page: " + text
    assert max(values) <= float(printed), f"bound broken: {text}: {max(values):.5f}"
    bounds.add((text.strip(), printed))
    done += 1


at = {3: 0, 6: 1, 12: 2, 24: 3, 40: 4}
near = lambda a, b, d=3: abs(a - b) <= .5 * 10 ** -d + 1e-6
gap = lambda name, kind, n: g[name][kind][at[n]]
behind = lambda kind: max(-v[0] for v in g["net both - both"][kind])

# ---- paired 95% intervals, recomputed from the raw per-cart scores (400 carts, t quantile for 399 degrees of freedom)
S = {str(k): v.astype(np.float64) for k, v in zip(raw["names"], raw["scores"])}
S.update({str(k): v.astype(np.float64) for k, v in zip(rivals_raw["names"], rivals_raw["scores"])})
for tag in ("both", "slopes", "all"):
    S["net " + tag] = np.mean([v for k, v in S.items() if k.startswith(tag + ":")], 0)
S["list 1000"] = np.mean([v for k, v in S.items() if k.startswith("list 1000 ")], 0)
KIND, T399 = {"step": 0, "slope": 1, "ring": 2}, 1.9659
# The scores are stored as float16. An interval end closer to zero than RES is not counted as clear of zero.
RES = 1e-4


def pair(x, y, kind, n):
    d = S[x][KIND[kind], at[n]] - S[y][KIND[kind], at[n]]
    return d.mean(), T399 * d.std(ddof=1) / math.sqrt(len(d))


for name in g:  # results.json holds the same intervals
    x, y = name.split(" - ")
    if y in ("list 100",):
        continue
    for kind in ("step", "slope", "ring"):
        for n in at:
            a, b = pair(x, y, kind, n)
            assert abs(a - gap(name, kind, n)[0]) < 2e-6 and abs(b - gap(name, kind, n)[1]) < 2e-6, (name, kind, n)
ahead = lambda x, y, kind, n: pair(x, y, kind, n)[0] - pair(x, y, kind, n)[1] > RES       # x leads, settled
lags = lambda x, y, kind, n: pair(x, y, kind, n)[0] + pair(x, y, kind, n)[1] < -RES       # x trails, settled
open_ = lambda x, y, kind, n: abs(pair(x, y, kind, n)[0]) < pair(x, y, kind, n)[1] + RES  # not settled
NB = "net both"

# ---- section 2: the small program, counted and by formula
table, share = C.tiny_table()
ring_ = np.array([[1., 0.]])
c_ring = C.chance(table, ring_)[:, 0]                                     # chance that a ringing melon is sweet, per kind


def tiny(sweet, unsweet=0):
    w = share * c_ring ** sweet * (1 - c_ring) ** unsweet
    return w, (w @ c_ring) / w.sum()


says("ringing ones are sweet', 'half of the time', '9 in 10', '1 in 10'", share[0] == .5, near(c_ring[0], .9), near(C.chance(table[:1], np.array([[-1., 0.]]))[0, 0], .1))
says("'dull ones are sweet', 'a quarter', '1 in 10', '9 in 10'", share[1] == .25, near(c_ring[1], .1))
says("'the sound says nothing', 'a quarter', '1 in 2', '1 in 2'", share[2] == .25, near(c_ring[2], .5))
w1, s1 = tiny(1)
for k, v in enumerate(("0.45", "0.025", "0.125")):
    says(f"\\\\tfrac1{2 if k == 0 else 4}\\\\cdot {('0.9', '0.1', '0.5')[k]} &= {v}", near(w1[k], float(v), 4))
says("Together 0.6.", near(w1.sum(), .6, 4))
says("(0.45 · 0.9 + 0.025 · 0.1 + 0.125 · 0.5) / 0.6 = 0.783", near(s1, .783))
says("After two sweet ones it is 0.843, after six 0.894", near(tiny(2)[1], .843), near(tiny(6)[1], .894))
counted = (CODE / "count_carts.stdout.txt").read_text(encoding="utf8")
made_up = int(re.search(r"carts made up: ([\d,]+)", counted).group(1).replace(",", ""))
first = int(re.search(r"First ringing melon sweet: (\d+)", counted).group(1))
second = float(re.search(r"the second is sweet too: ([\d.]+)", counted).group(1))
says("make up a million carts", made_up == 1_000_000)
says(f"In {first:,} carts the first ringing melon was sweet. In {100 * second:.1f}% of those, so was the second.")
says("In 600,320 carts", first == 600_320)
says("In 78.4% of those", round(100 * second, 1) == 78.4)
score = lambda q: s1 * math.log(q) + (1 - s1) * math.log(1 - q)
says("Saying 0.6 is too timid (−0.599), saying 0.9 too bold (−0.581); 0.783 gives −0.523.", near(score(.6), -.599), near(score(.9), -.581), near(score(s1), -.523), score(s1) > max(score(.6), score(.9)))
says('a share <M>{"p = 0.783"}</M> of them', near(s1, .783))
assert "The curve is highest exactly at .783, with −.523. Saying .6 scores −.599 and saying .9 scores −.581." in figures and near(score(s1), -.523) and near(score(.6), -.599) and near(score(.9), -.581)

# ---- section 4: attention by hand
attend = lambda fits, votes: sum(f * v for f, v in zip(fits, votes)) / sum(fits)
says("Melon A fits its question with strength 3 and says +1. Melon B fits with 1 and says −1. The shares of attention are 3/4 and 1/4, so the answer is 0.75 − 0.25 = 0.5.", attend([3, 1], [1, -1]) == .5, attend([1, 3], [-1, 1]) == .5)
says("A first: strengths 3 and 2, answer 0.2. B first: strengths 1 and 6, answer 0.714.", near(attend([3 * 1, 1 * 2], [1, -1]), .2), near(attend([1 * 1, 3 * 2], [-1, 1]), .714))
says("The exact share says 0.783 in the first case and 0.894 in the second", near(tiny(1)[1], .783), near(tiny(6)[1], .894))
says("One row that says +1 gives the average +1. Six such rows give the average +1.", attend([3], [1]) == 1, attend([3] * 6, [1] * 6) == 1)
with_blank = lambda n: attend([1] + [3] * n, [0] + [1] * n)
says("3/4 = 0.75 for one melon, 6/7 = 0.857 for two, 18/19 = 0.947 for six", with_blank(1) == .75, near(with_blank(2), .857), near(with_blank(6), .947), near(6 / 7, .857), near(18 / 19, .947))
small = (CODE / "small_reader.stdout.txt").read_text(encoding="utf8")
exact_column = re.findall(r"^\s+(\d+)\s+([\d.]+)\s+[\d.]+\r?$", small, re.M)
assert len(exact_column) == 4
for n, row in zip((0, 1, 2, 6), exact_column):
    assert int(row[0]) == n and near(tiny(n)[1], float(row[1])), ("small_reader exact column", row)

# ---- deeper part of section 5: three melons together
w1n = w1 / w1.sum()
together3, none3 = w1n @ c_ring ** 3, w1n @ (1 - c_ring) ** 3
says("each of the next three is sweet with chance 0.783", near(s1, .783))
says("0.783³ = 0.481. The exact share is 0.573.", near(s1 ** 3, .481), near(together3, .573))
says("that none of the three is sweet has chance 0.057, not 0.010", near(none3, .057), near((1 - s1) ** 3, .010))
out = (CODE / "together.stdout.txt").read_text(encoding="utf8")
chain = [tiny(k)[1] for k in (1, 2, 3)]
assert f"one after another: {chain[0]:.4f} x {chain[1]:.4f} x {chain[2]:.4f} = {np.prod(chain):.3f}" in out and near(np.prod(chain), together3, 6)
assert f"together {together3:.3f}   apart {s1 ** 3:.3f}" in out and f"together {none3:.3f}   apart {(1 - s1) ** 3:.3f}" in out

# ---- the quoted table: Nguyen & Grover (2022), Table 1 of arXiv 2207.04179v2 (HTML), read on a picture of the table.
# Mean log-likelihood over five seeds: RBF, Matern 5/2, periodic.
TABLE1 = {"CNP": (0.26, 0.04, -1.40), "CANP": (0.79, 0.62, -7.61), "NP": (0.27, 0.07, -1.15), "ANP": (0.81, 0.63, -5.02),
          "BNP": (0.38, 0.18, -0.96), "BANP": (0.82, 0.66, -3.09), "TNP-D": (1.39, 0.95, -3.53), "TNP-A": (1.63, 1.21, -2.26), "TNP-ND": (1.46, 1.02, -4.13)}
best = lambda names: tuple(max(TABLE1[n][i] for n in names) for i in range(3))
expect = {"TNP-D": TABLE1["TNP-D"], "TNP-ND": TABLE1["TNP-ND"], "TNP-A": TABLE1["TNP-A"], "a neural process without attention (CNP)": TABLE1["CNP"],
          "neural processes without attention: best of three (CNP, NP, BNP), column by column": best(("CNP", "NP", "BNP")),
          "neural processes with attention: best of three, column by column": best(("CANP", "ANP", "BANP"))}
quoted = page[page.index('caption="Three transformer neural processes'):]
quoted = quoted[:quoted.index("/>")]
rows = re.findall(r"\['([^']*)', '([^']*)', '([^']*)', '([^']*)', '([^']*)'\]", quoted)
assert "headings={['Variant'," in quoted and sorted(row[0] for row in rows) == sorted(expect), [row[0] for row in rows]
for row in rows:
    assert tuple(float(v.replace("−", "-")) for v in row[2:]) == expect[row[0]], ("quoted table", row)
tnp = ("TNP-D", "TNP-ND", "TNP-A")
says("every neural process without attention is ahead of all three, the best of them at −0.96", all(TABLE1[n][2] > max(TABLE1[t][2] for t in tnp) for n in ("CNP", "NP", "BNP")), best(("CNP", "NP", "BNP"))[2] == -0.96)
says("One after another scores best where the curves are like the training curves", all(TABLE1["TNP-A"][i] == max(v[i] for v in TABLE1.values()) for i in (0, 1)))

# ---- section 5: settings read from the programs and their logs
train = (CODE / "train.py").read_text(encoding="utf8")
log = (CODE / "runs/log-finals.txt").read_text(encoding="utf8")
per_step = int(re.search(r"x, y = carts\((\d+), n \+ 16, dice\)", train).group(1))
steps = max(int(s) for s in re.findall(r"^(\d+) [\d.]+ s \[", log, re.M))
low, high = map(int, re.search(r"sizes\.integers\((\d+), (\d+)\)", train).groups())
says(f"It practised on {per_step * steps:,} made-up carts with {low} to {high - 1} cut melons")
says("It practised on 320,000 made-up carts with 0 to 40 cut melons", per_step * steps == 320_000, (low, high) == (0, 41))
says("by the training loss of the last 500 steps", "line[-500:]" in train)
tuning = json.load(open(CODE / "runs/tuning-rivals.json"))
says("For each fitted method we tried 30 settings", all(len(v) == 30 for v in tuning.values()), sorted(tuning) == ["five", "logistic", "near", "process"])
says("We then drew 400 new carts", raw["scores"].shape[-1] == 400)
says("100,993 weights", np.load(CODE / "runs/weights-finals.npz")["flat"].shape[1] == 100_993)
says("468 different rules", len(C.rules("step")) == 468, len(C.rules("slope")) == 4032)

# ---- section 5: comparisons, each with its interval
bound("at most 0.030 behind on step fields", "0.030", behind("step"))
bound("at most 0.007 on slope fields", "0.007", behind("slope"))
bound("network, mean of five runs (at most 0.007 apart)", "0.007", *(max(c) - min(c) for k in ("step", "slope") for c in zip(*m[k]["runs both"])), where=figures)
says("With 12 cut melons the lead over the Gaussian process is 0.027, with 40 it is 0.033", near(gap("net both - process", "step", 12)[0], .027), near(gap("net both - process", "step", 40)[0], .033), ahead(NB, "process", "step", 12), ahead(NB, "process", "step", 40))
for n, lo, hi in ((12, .021, .034), (40, .029, .038)):
    a, b = gap("net both - process", "step", n)
    says("0.021 to 0.034 for 12 melons and 0.029 to 0.038 for 40", near(a - b, lo), near(a + b, hi))
says("On step fields all five are ahead of every fitted method", all(min(v[i] for v in m["step"]["runs both"]) > max(m["step"][o][i] for o in ("process", "five", "near", "logistic", "share")) for i in range(5)))
says("the lead shrinks to 0.020 and 0.015, but it stays", near(gap("net both - five", "step", 12)[0], .020), near(gap("net both - five", "step", 40)[0], .015), all(ahead(NB, "five", "step", n) for n in at))
says("On slope fields the lead is gone from twelve melons on", all(open_(NB, "process", "slope", n) for n in (12, 24, 40)))
says("There the race between a Gaussian process and the network is not settled, and from 24 melons on the same holds for logistic regression.",
     all(open_(NB, "process", "slope", n) for n in (12, 24, 40)), all(open_(NB, "logistic", "slope", n) for n in (24, 40)), ahead(NB, "logistic", "slope", 12))
says("Only with 3 or 6 cut melons is the network ahead of the Gaussian process (by 0.023 and 0.015)", near(gap("net both - process", "slope", 3)[0], .023), near(gap("net both - process", "slope", 6)[0], .015), ahead(NB, "process", "slope", 3), ahead(NB, "process", "slope", 6))
says("the full one by 0.020 and 0.029, and even 1,000 random rules by 0.018 and 0.024", near(gap("net both - both", "step", 12)[0], -.020), near(gap("net both - both", "step", 40)[0], -.029), near(gap("net both - list 1000", "step", 12)[0], -.018), near(gap("net both - list 1000", "step", 40)[0], -.024),
     all(lags(NB, o, "step", n) for o in ("both", "list 1000") for n in at))
says("On slopes the race between the short list and the network is not settled at any size; the full list is ahead with 24 and 40 melons (by 0.006 and 0.007).",
     all(open_(NB, "list 1000", "slope", n) for n in at), lags(NB, "both", "slope", 24), lags(NB, "both", "slope", 40), near(gap("net both - both", "slope", 24)[0], -.006), near(gap("net both - both", "slope", 40)[0], -.007))
list_slope = lambda: all(lags(NB, "both", "step", n) for n in at) and lags(NB, "both", "slope", 24) and lags(NB, "both", "slope", 40) and all(open_(NB, "both", "slope", n) for n in (3, 6, 12))
says("the list wins on step fields, and on slope fields it is ahead with 24 and 40 melons and not settled with fewer", list_slope())
says("once a dozen melons are cut, the race with an ordinary method is not settled, and a plain list of rules is ahead with 24 and 40 melons (not settled with fewer). On the other a plain list is better still.",
     all(open_(NB, "process", "slope", n) for n in (12, 24, 40)), list_slope())
says("there it is worse than simply looking at the nearest melons", all(lags(NB, "near", "ring", n) for n in at))
# the networks trained on slopes only
says("these networks are not ahead of the Gaussian process, and from 24 melons on they are behind it: by 0.003 with 12 melons (interval −0.011 to 0.004, not settled), and by 0.005 and 0.004 with 24 and 40 (intervals −0.010 to −0.0002 and −0.0069 to −0.0004)",
     open_("net slopes", "process", "step", 12), lags("net slopes", "process", "step", 24), lags("net slopes", "process", "step", 40),
     *(near(a, v, d) for a, v, d in ((gap("net slopes - process", "step", 12)[0], -.003, 3), (sum(gap("net slopes - process", "step", 12)) - 2 * gap("net slopes - process", "step", 12)[1], -.011, 3),
                                     (sum(gap("net slopes - process", "step", 12)), .004, 3), (gap("net slopes - process", "step", 24)[0], -.005, 3), (gap("net slopes - process", "step", 40)[0], -.004, 3),
                                     (gap("net slopes - process", "step", 24)[0] - gap("net slopes - process", "step", 24)[1], -.010, 3), (sum(gap("net slopes - process", "step", 24)), -.0002, 4),
                                     (gap("net slopes - process", "step", 40)[0] - gap("net slopes - process", "step", 40)[1], -.0069, 4), (sum(gap("net slopes - process", "step", 40)), -.0004, 4))))
says("In exchange they are better on slopes, by 0.008 and 0.011", near(gap("net both - net slopes", "slope", 12)[0], -.008), near(gap("net both - net slopes", "slope", 40)[0], -.011), lags(NB, "net slopes", "slope", 12), lags(NB, "net slopes", "slope", 40))
says("With 3 and 6 cut melons it still has one, by 0.023 and 0.013", *(near(gap("net slopes - process", "step", n)[0], v) and ahead("net slopes", "process", "step", n) for n, v in ((3, .023), (6, .013))))
says("The same network with other carts has no lead there", all(not ahead("net slopes", "process", "step", n) for n in (12, 24, 40)))
says("from 12 melons on, the lead on step fields appears with step fields among the made-up carts, and not without them", all(ahead(NB, "process", "step", n) and not ahead("net slopes", "process", "step", n) for n in (12, 24, 40)))

# ---- section 6
says("the network without rings scores −0.554. The Gaussian process has −0.523 and near neighbours −0.489, and both are ahead from the smallest carts on", near(m["ring"]["net both"][4], -.554), near(m["ring"]["process"][4], -.523), near(m["ring"]["near"][4], -.489),
     all(lags(NB, o, "ring", n) for o in ("process", "near") for n in at))
says("(−0.580, a little worse even)", near(m["ring"]["both"][4], -.580), lags("both", NB, "ring", 40))
says("the network reaches −0.429 and passes both", near(m["ring"]["net all"][4], -.429), all(ahead("net all", o, "ring", n) for o in ("process", "near") for n in at))
says("from −0.580 to −0.357", near(m["ring"]["all"][4], -.357), ahead("all", "both", "ring", 40))
says("0.015 on steps and 0.013 on slopes with 12 cut melons. With 40 on steps, only 0.003 is left", near(gap("net both - net all", "step", 12)[0], .015), near(gap("net both - net all", "slope", 12)[0], .013), near(gap("net both - net all", "step", 40)[0], .003),
     ahead(NB, "net all", "step", 12), ahead(NB, "net all", "slope", 12), ahead(NB, "net all", "step", 40))
says("ahead of them by 0.009", near(gap("net all - process", "slope", 40)[0], -.009), lags("net all", "process", "slope", 40))
bound("within 0.03 of the best possible", "0.03", behind("step"), behind("slope"))
bound("for rings, among three kinds, within 0.08", "0.08", *(-v[0] for v in g["net all - all"]["ring"]))
says("0.072 behind with 40 melons", near(-gap("net all - all", "ring", 40)[0], .072), lags("net all", "all", "ring", 40))
says("near neighbours on fields that nobody made up", all(lags(NB, "near", "ring", n) for n in at))
says("on rings both beat the network that had never seen one", all(lags(NB, o, "ring", n) for o in ("process", "near") for n in at))
says("sharp cuts: there our network was ahead", all(ahead(NB, "process", "step", n) for n in at))
bound("at most 0.021 apart in this table", "0.021", *(abs(x - y) for t in real.values() for n in ("6", "40") for x, y in zip(t[n]["both"], t[n]["net both"])))
says("On diabetes the list then improves in all three sets of cuts", all(y > x for x, y in zip(real["diabetes"]["6"]["both"], real["diabetes"]["6"]["nothing"])), all(y < x for x, y in zip(real["iris"]["6"]["both"], real["iris"]["6"]["nothing"])))
says("about −0.79 for the networks", near(np.mean(real["diabetes"]["6"]["net both"]), -.79, 2), max(real["diabetes"]["6"]["net both"]) < min(real["diabetes"]["6"]["share"]))
lead = [np.mean(t["40"]["process"]) - np.mean(t["40"]["net both"]) for t in real.values()]
says("the Gaussian process is a little ahead on the average of the three sets on all four tables (by 0.002 to 0.013); three sets are too few to settle it", min(lead) > 0, near(min(lead), .002), near(max(lead), .013), len(lead) == 4)
says("With 6 rows it does well on iris", all(x > max(y) for x, *y in zip(*(real["iris"]["6"][k] for k in ("net both", "process", "near", "logistic", "share")))))

# ---- answer, closing table and readiness
says("On smooth fields, from twelve melons on, the race with a Gaussian process is not settled, and from 24 on the race with logistic regression is not settled either.",
     all(open_(NB, "process", "slope", n) for n in (12, 24, 40)), all(open_(NB, "logistic", "slope", n) for n in (24, 40)), ahead(NB, "logistic", "slope", 12))
fitted = ("process", "five", "near", "logistic", "share")
says("It beats the fitted methods on step fields", all(ahead(NB, o, "step", n) for o in fitted for n in at))
says("it is better on steps, even with only 1,000 of the rules; on slopes the full list is ahead with 24 and 40 melons, and the 1,000-rule list is not settled against the network.",
     all(lags(NB, o, "step", n) for o in ("both", "list 1000") for n in at), lags(NB, "both", "slope", 24), lags(NB, "both", "slope", 40), all(open_(NB, "list 1000", "slope", n) for n in at))
says("ahead of them on some fields, not settled against them on others, behind on fields that nobody made up",
     all(ahead(NB, "process", "step", n) for n in at), open_(NB, "process", "slope", 40), all(lags(NB, o, "ring", n) for o in ("process", "near") for n in at))
says("here it beat the network on steps, and on slopes with 24 and 40 rows (fewer: not settled)", list_slope())
says("'a Gaussian process; from about 24 rows also logistic regression', 'against our network here not settled",
     all(open_(NB, "process", "slope", n) for n in (12, 24, 40)), all(open_(NB, "logistic", "slope", n) for n in (24, 40)))
says("ahead of the fitted methods on step fields; not settled against a Gaussian process and logistic regression on smooth fields with enough rows; behind the full list of rules on step fields, and on smooth fields with 24 and 40 rows; and behind near neighbours on fields that nobody made up",
     all(ahead(NB, o, "step", n) for o in fitted for n in at), all(open_(NB, o, "slope", n) for o in ("process", "logistic") for n in (24, 40)), list_slope(), all(lags(NB, "near", "ring", n) for n in at))

# ---- section 4 table and the ringing market
plain, blank = ([v for k, v in r["count"].items() if w in k] for w in (":plain:", ":blank:"))
says("each network gives one and the same answer", all(max(v[1:]) - min(v[1:]) < 1e-6 for v in plain))
says("all three rise with the evidence, though they stop short of the exact share at six", all(v[5] > v[1] + .05 and v[5] < r["count"]["exact"][5] for v in blank), sum(v[5] < v[4] for v in blank) == 1)
says("One of them even drops by 0.001 between four and six", near(max(v[4] - v[5] for v in blank), .001))
w = r["wrong"]["0.8"]
says("With four melons the list is a little ahead of a plain count", w["list"][0] > w["count"][0], all(a < b for a, b in zip(w["list"][1:], w["count"][1:])), all(np.diff(np.subtract(w["count"], w["list"])) > 0))
says("After 400 melons the list says 0.900", w["says"][3] == .9)
assert max(r["swap"].values()) < 1e-6
o = r["opening"]
rng = np.random.default_rng(1313)
table, share = C.rule_table({"step": 1.})
rng.uniform(-1, 1, (1, 40, 2))
rule = table[rng.choice(len(table), 1, p=share)]
says("melons with a patch above 0.4 are sweet 9 times in 10", abs(rule[0, 3] - .4) < 1e-9, rule[0, 4] == .9, abs(C.chance(rule, np.array([[o["asked"]]]))[0, 0] - .1) < 1e-9)


# ---- the network in the browser: its one-byte weights against the full ones, by a plain re-implementation of the page's readTable
def forward(w, known, asked, d=64, layers=3, heads=4):
    seen = 1 + len(known)
    start = np.zeros((seen + len(asked), 5))
    start[0, 4] = 1
    for i, (x, sweet) in enumerate(known):
        start[1 + i] = [x[0], x[1], 1 if sweet else -1, 1, 0]
    for i, x in enumerate(asked):
        start[seen + i, :2] = x
    lin = lambda x, name, a, b: x @ w[name + ".w"].reshape(a, b) + w[name + ".b"]
    norm = lambda x, name: (x - x.mean(1, keepdims=True)) / np.sqrt(x.var(1, keepdims=True) + 1e-5) * w[name + ".w"] + w[name + ".b"]
    erf = np.vectorize(math.erf)
    h, k = lin(start, "in", 5, d), d // heads
    for l in range(layers):
        q = lin(norm(h, f"{l}.norm1"), f"{l}.qkv", d, 3 * d)
        read = np.zeros_like(h)
        for e in range(heads):
            fit = q[:, e * k:(e + 1) * k] @ q[:seen, d + e * k:d + (e + 1) * k].T / math.sqrt(k)
            fit = np.exp(fit - fit.max(1, keepdims=True))
            read[:, e * k:(e + 1) * k] = (fit / fit.sum(1, keepdims=True)) @ q[:seen, 2 * d + e * k:2 * d + (e + 1) * k]
        h = h + lin(read, f"{l}.out", d, d)
        up = lin(norm(h, f"{l}.norm2"), f"{l}.up", d, 2 * d)
        h = h + lin(.5 * up * (1 + erf(up / math.sqrt(2))), f"{l}.down", 2 * d, d)
    last = norm(h, "last") @ w["answer.w"].reshape(d, 1) + w["answer.b"]
    return 1 / (1 + np.exp(-last[seen:, 0]))


shipped = json.loads(re.search(r"export default (\{.*\});?\s*$", (REPO / "src/learn/data/table-reader-network.js").read_text(encoding="utf8"), re.S).group(1))
codes = np.frombuffer(base64.b64decode(shipped["weights"]), dtype=np.int8).astype(np.float64)
saved = np.load(CODE / "runs/weights-finals.npz")
row = [str(x) for x in saved["groups"]].index("both:blank:.001:11")
full_flat, small_w, full_w, start_at = saved["flat"][row].astype(np.float64), {}, {}, 0
assert "both:blank:.001:11, rounded to one byte" in (REPO / "src/learn/data/table-reader-network.js").read_text(encoding="utf8")
for name, size, scale in shipped["parts"]:
    small_w[name] = codes[start_at:start_at + size] * scale
    full_w[name] = full_flat[start_at:start_at + size]
    assert np.abs(small_w[name] - full_w[name]).max() <= scale / 2 + 1e-7, name   # same layout as the saved weights
    start_at += size
assert start_at == len(full_flat) == len(codes)
dice, jobs = np.random.default_rng(77), []
for kind in ("step", "slope", "ring"):
    for n in (0, 1, 6, 12, 40):
        x, y = C.draw(dice, {kind: 1.}, 1, n + 30)
        jobs.append(([[p.tolist(), int(s)] for p, s in zip(x[0, :n], y[0, :n])], x[0, n:].tolist()))
browser = json.loads(subprocess.run(["node", str(Path(__file__).with_name("check_model.mjs"))], input=json.dumps([dict(known=k, asked=a) for k, a in jobs]),
                                    capture_output=True, text=True, check=True).stdout)["out"]
apart = []
for (known, asked), b in zip(jobs, browser):
    one_byte = forward(small_w, known, asked)
    assert np.abs(one_byte - b["net"]).max() < 1e-4, "re-implementation differs from the page's own network"
    apart.append(np.abs(one_byte - forward(full_w, known, asked)).max())
assert max(apart) < .007  # the 15 tables above, also used by check_model.py


def byte_gaps(seed, per_cell):
    """Largest forecast difference, one-byte against full weights, on fresh seeded tables of every kind and size."""
    dice, out = np.random.default_rng(seed), []
    for kind in ("step", "slope", "ring"):
        for n in (1, 6, 12, 24, 40):
            for _ in range(per_cell):
                x, y = C.draw(dice, {kind: 1.}, 1, n + 30)
                known = [[p.tolist(), int(s)] for p, s in zip(x[0, :n], y[0, :n])]
                out.append(np.abs(forward(small_w, known, x[0, n:].tolist()) - forward(full_w, known, x[0, n:].tolist())).max())
    return out


wide = byte_gaps(2027, 40)
says("on 600 test tables its forecasts differ from those of the network with full weights", len(wide) == 600)
bound("by at most 0.032, on most of them", "0.032", *wide)
says("on most of them by less than 0.007", np.mean(np.array(wide) < .007) > .5)
bounds.add(("on most of them by less than 0.007", "0.007"))  # a share, checked by the line above

# every "at most" or "within" with a decimal on the page or in a drawing must have gone through bound()
labs = "".join((REPO / "src/learn/components/lesson-labs/table-reader-reading-flow" / p).read_text(encoding="utf8") for p in ("TrdLabs.jsx", "TrdShared.jsx"))
WORDS = r"at most|within|less than|no more than|up to|never differs? by more than|stays below|no worse than|to within"
# every bound-like number anywhere the learner can see it must sit inside a sentence that bound() registered,
# so a registered number cannot be reused to carry a different, unchecked claim
loose = []
for where in (flat, figures, labs):
    for hit in re.finditer(rf"(?:{WORDS})(?: about)? (\d*\.\d+)", where):
        near_by = where[max(0, hit.start() - 160):hit.end() + 160]
        if not any(b == hit.group(1) and t in near_by for t, b in bounds):
            loose.append(where[max(0, hit.start() - 60):hit.end() + 40].strip())
assert not loose, f"bounds without a check of their own sentence: {loose}"
# results.json against the raw scores
names = [str(n) for n in raw["names"]]
five = [i for i, n in enumerate(names) if n.startswith("both:")]
assert np.allclose(raw["scores"][five].astype(float).mean((0, 3))[2], m["ring"]["net both"], atol=6e-5)
# printed outputs on the page are what the shipped programs print
for f in ("together.py", "practice.py", "count_carts.py", "swap_rows.py"):
    out = subprocess.run([sys.executable, "-B", f], cwd=CODE, capture_output=True, text=True, check=True).stdout.strip()
    assert out == (CODE / f.replace(".py", ".stdout.txt")).read_text(encoding="utf8").strip(), f
for f in ("together", "small_reader"):
    assert (CODE / f"{f}.stdout.txt").read_text(encoding="utf8").strip() in page, f
print(done, "sentences checked, all true; one-byte against full network: largest difference", f"{max(wide):.4f}", "on 600 tables,", f"{np.mean(np.array(wide) > .007):.1%}", "of them above 0.007")
