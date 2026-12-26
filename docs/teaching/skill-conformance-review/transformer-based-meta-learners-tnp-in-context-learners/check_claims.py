"""python -B check_claims.py : numbers and comparisons in the page's prose against results.json, the saved scores and the exact programs. Changes nothing."""
import json, re, subprocess, sys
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
bound("at most 0.030 behind on step fields", "0.030", behind("step"))
bound("at most 0.007 on slope fields", "0.007", behind("slope"))
bound("network, mean of five runs (at most 0.007 apart)", "0.007", *(max(c) - min(c) for k in ("step", "slope") for c in zip(*m[k]["runs both"])), where=figures)
says("With 12 cut melons the lead over the Gaussian process is 0.027, with 40 it is 0.033", near(gap("net both - process", "step", 12)[0], .027), near(gap("net both - process", "step", 40)[0], .033))
for n, lo, hi in ((12, .021, .034), (40, .029, .038)):
    a, b = gap("net both - process", "step", n)
    says("0.021 to 0.034 for 12 melons and 0.029 to 0.038 for 40", near(a - b, lo), near(a + b, hi))
says("On step fields all five are ahead of every fitted method", all(min(v[i] for v in m["step"]["runs both"]) > max(m["step"][o][i] for o in ("process", "five", "near", "logistic", "share")) for i in range(5)))
says("the lead shrinks to 0.020 and 0.015", near(gap("net both - five", "step", 12)[0], .020), near(gap("net both - five", "step", 40)[0], .015))
says("On slope fields the lead is gone from twelve melons on", all(abs(gap("net both - process", "slope", n)[0]) < gap("net both - process", "slope", n)[1] for n in (12, 24, 40)), abs(gap("net both - logistic", "slope", 40)[0]) < gap("net both - logistic", "slope", 40)[1])
says("(by 0.023 and 0.015)", near(gap("net both - process", "slope", 3)[0], .023), near(gap("net both - process", "slope", 6)[0], .015))
says("the full one by 0.020 and 0.029, and even 1,000 random rules by 0.018 and 0.024", near(gap("net both - both", "step", 12)[0], -.020), near(gap("net both - both", "step", 40)[0], -.029), near(gap("net both - list 1000", "step", 12)[0], -.018), near(gap("net both - list 1000", "step", 40)[0], -.024))
says("On slopes the short list and the network are level", all(abs(a) < b for a, b in g["net both - list 1000"]["slope"]))
says("the list wins on step fields and is at least as good on slope fields", all(a + b < 0 for a, b in g["net both - both"]["step"]), all(a - b < 0 for a, b in g["net both - both"]["slope"]))
a, b = gap("net slopes - process", "step", 12), gap("net slopes - process", "step", 40)
says("behind by 0.003 with 12 melons (interval −0.011 to 0.004) and by 0.004 with 40 (−0.007 to 0.000)", near(a[0], -.003), near(b[0], -.004), near(a[0] - a[1], -.011), near(a[0] + a[1], .004), near(b[0] - b[1], -.007), near(b[0] + b[1], 0))
says("better on slopes, by 0.008 and 0.011", near(gap("net both - net slopes", "slope", 12)[0], -.008), near(gap("net both - net slopes", "slope", 40)[0], -.011))
says("With 3 and 6 cut melons it still has one, by 0.023 and 0.013", *(near(gap("net slopes - process", "step", n)[0], v) and gap("net slopes - process", "step", n)[0] > gap("net slopes - process", "step", n)[1] for n, v in ((3, .023), (6, .013))))
says("these networks are not ahead of the Gaussian process", all(gap("net slopes - process", "step", n)[0] < 0 for n in (12, 24, 40)))
says("the network without rings scores −0.554. The Gaussian process has −0.523 and near neighbours −0.489, and both are ahead from the smallest carts on", near(m["ring"]["net both"][4], -.554), near(m["ring"]["process"][4], -.523), near(m["ring"]["near"][4], -.489),
     all(v[0] + v[1] < 0 for o in ("process", "near") for v in g["net both - " + o]["ring"]))
says("(−0.580, a little worse even)", near(m["ring"]["both"][4], -.580))
says("the network reaches −0.429 and passes both", near(m["ring"]["net all"][4], -.429), all(v[0] - v[1] > 0 for o in ("process", "near") for v in g["net all - " + o]["ring"]))
says("from −0.580 to −0.357", near(m["ring"]["all"][4], -.357))
says("0.015 on steps and 0.013 on slopes with 12 cut melons. With 40 on steps, only 0.003 is left", near(gap("net both - net all", "step", 12)[0], .015), near(gap("net both - net all", "slope", 12)[0], .013), near(gap("net both - net all", "step", 40)[0], .003))
says("ahead of them by 0.009", near(gap("net all - process", "slope", 40)[0], -.009))
bound("within 0.03 of the best possible", "0.03", behind("step"), behind("slope"))
bound("for rings, among three kinds, within 0.08", "0.08", *(-v[0] for v in g["net all - all"]["ring"]))
says("0.072 behind with 40 melons", near(-gap("net all - all", "ring", 40)[0], .072))
says("near neighbours on fields that nobody made up", m["ring"]["near"][4] > m["ring"]["net both"][4])
bound("at most 0.021 apart in this table", "0.021", *(abs(x - y) for t in real.values() for n in ("6", "40") for x, y in zip(t[n]["both"], t[n]["net both"])))
says("On diabetes the list then improves in all three sets of cuts", all(y > x for x, y in zip(real["diabetes"]["6"]["both"], real["diabetes"]["6"]["nothing"])), all(y < x for x, y in zip(real["iris"]["6"]["both"], real["iris"]["6"]["nothing"])))
says("about −0.79 for the networks", near(np.mean(real["diabetes"]["6"]["net both"]), -.79, 2), max(real["diabetes"]["6"]["net both"]) < min(real["diabetes"]["6"]["share"]))
lead = [np.mean(t["40"]["process"]) - np.mean(t["40"]["net both"]) for t in real.values()]
says("a little ahead (by 0.002 to 0.013 on the average of the three sets)", near(min(lead), .002), near(max(lead), .013))
says("With 6 rows it does well on iris", all(x > max(y) for x, *y in zip(*(real["iris"]["6"][k] for k in ("net both", "process", "near", "logistic", "share")))))
says("a Gaussian process is as good from twelve melons on, and logistic regression from 24 on", all(abs(gap("net both - logistic", "slope", n)[0]) < gap("net both - logistic", "slope", n)[1] for n in (24, 40)), gap("net both - logistic", "slope", 12)[0] > gap("net both - logistic", "slope", 12)[1])
plain, blank = ([v for k, v in r["count"].items() if w in k] for w in (":plain:", ":blank:"))
says("each network gives one and the same answer", all(max(v[1:]) - min(v[1:]) < 1e-6 for v in plain))
says("all three rise with the evidence, though they stop short of the exact share at six", all(v[5] > v[1] + .05 and v[5] < r["count"]["exact"][5] for v in blank), sum(v[5] < v[4] for v in blank) == 1)
says("One of them even drops by 0.001 between four and six", near(max(v[4] - v[5] for v in blank), .001))
w = r["wrong"]["0.8"]
says("With four melons the list is a little ahead of a plain count", w["list"][0] > w["count"][0], all(a < b for a, b in zip(w["list"][1:], w["count"][1:])), all(np.diff(np.subtract(w["count"], w["list"])) > 0))
says("After 400 melons the list says 0.900", w["says"][3] == .9)
says("100,993 weights", np.load(CODE / "runs/weights-finals.npz")["flat"].shape[1] == 100_993)
says("468 different rules", len(C.rules("step")) == 468, len(C.rules("slope")) == 4032)
assert max(r["swap"].values()) < 1e-6
o = r["opening"]
rng = np.random.default_rng(1313)
table, share = C.rule_table({"step": 1.})
rng.uniform(-1, 1, (1, 40, 2))
rule = table[rng.choice(len(table), 1, p=share)]
says("melons with a patch above 0.4 are sweet 9 times in 10", abs(rule[0, 3] - .4) < 1e-9, rule[0, 4] == .9, abs(C.chance(rule, np.array([[o["asked"]]]))[0, 0] - .1) < 1e-9)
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
print(done, "sentences checked, all true")
