"""python -B check_claims.py : every measured number and every comparison of the page, worked out again from the raw scores
(measured.json, curves.json, tried_rivals.json, your_copy.stdout.txt, the pilot logs) and looked for in the sentence that prints it.
Also: the labs against the programs and against the raw scores, the drawing of the first lab against its frame, the notes on the
data, the links, the saved program outputs. The first thing that does not hold stops the run with exit code 1.
Needs numpy, pillow and node. Writes nothing into the repository (one file into a temporary folder).
Published numbers (papers) are not checked here; they are listed in review.md with the place where each was read."""
import json, math, os, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
os.environ.update(OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1", NUMEXPR_NUM_THREADS="1")
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
CODE = ROOT / "public/learn-code/self-distillation"
LABS = ROOT / "src/learn/components/lesson-labs/self-distill-reading-flow"
sys.path.insert(0, str(CODE)); sys.dont_write_bytecode = True
import two_numbers as two  # noqa: E402
import tables as shipped  # noqa: E402  (only to compare our own reading with the shipped one)
from ssl_eval import interval as shipped_interval  # noqa: E402

read = lambda p: Path(p).read_text(encoding="utf8")
page = read(ROOT / "src/learn/data/topics/self-distillation.jsx")
labs, figures, shared = (read(LABS / n) for n in ("SdstLabs.jsx", "SdstFigures.jsx", "SdstShared.jsx"))
squeeze = lambda s: re.sub(r"\s+", " ", s)
flat = squeeze(re.sub(r"<[^>]+>", "", page))
# three readings of the page: without tags, without tags and with the symbols as they are typed, and the source itself
plain = re.sub(r'\{"([^"]*)"\}', r"\1", flat)
flat = flat + " " + plain + " " + squeeze(page)
M, V, CHOSEN = (json.loads(read(CODE / n)) for n in ("measured.json", "curves.json", "chosen.json"))
TOWNS = range(11, 21)
done, bounds = 0, set()

# ---------------------------------------------------------------- the raw scores, read here and not through tables.py
slug = lambda arm: arm.replace(" ", "-").replace(",", "")
RIVALS = ("hand rule", "linear CCA", "labels alone, 1 photograph", "pixels", "untrained", "untrained, rescaled start")


def key(n, arm, steps):
    fixed = f"_rate{CHOSEN['fixed random copy']['rate']:g}_" if arm.startswith(("fixed", "round")) else ""
    found = [k for k in M if k.startswith(f"town{n}_{slug(arm)}_rate") and k.endswith(f"_n{steps}") and fixed in k]
    assert len(found) == 1, (n, arm, steps, found)
    return found[0]


def col(arm, what="few", steps=4800):
    return np.array([M[f"town{n}_{arm}"][what] if arm in RIVALS else M[key(n, arm, steps)][what] for n in TOWNS], float)


def ci(a, b=0):
    """Mean and 95% t interval of ten paired differences."""
    x = np.asarray(a, float) - np.asarray(b, float)
    assert len(x) == 10
    half = 2.2621571627409915 * x.std(ddof=1) / math.sqrt(10)          # t(0.975, 9)
    return x.mean(), x.mean() - half, x.mean() + half


def older(arm, step, steps=4800):
    """Spread of the older self's rows at one step of the log, ten towns (curves.json)."""
    out = []
    for n in TOWNS:
        at, spread = V[key(n, arm, steps)][:2]
        out.append(spread[at.index(step)])
    return np.array(out)


d = lambda x, k=2: f"{x:.{k}f}".replace("-", "−")
pct = lambda x: f"{100 * x.mean():.1f}%"
near = lambda a, b, k=3: abs(a - b) <= .5 * 10 ** -k + 1e-9


def says(text, *truth, where=None):
    """The sentence stands on the page (or in the named source), and every condition holds."""
    global done
    assert squeeze(text) in (where if where is not None else flat), "not on the page: " + text
    for i, t in enumerate(truth):
        assert t, f"not true (condition {i + 1}): {text}"
    done += 1


def bound(text, printed, *values, where=None):
    """"At most", "never pass": the unrounded values keep the printed bound. No tolerance."""
    global done
    assert squeeze(text) in (where if where is not None else flat), "not on the page: " + text
    assert max(values) <= float(printed), f"bound broken: {text}: {max(values):.5f}"
    bounds.add((squeeze(text), printed))
    done += 1


def gap(a, b, before="", after="", k=3):
    """A difference with its interval, printed as m (l to h)."""
    m, l, h = ci(a, b)
    says(f"{before}{d(m, k)} ({d(l, k)} to {d(h, k)}){after}")
    return m, l, h


# our reading equals the shipped one
for arm, what, steps in (("all parts", "few", 4800), ("fixed random copy", "all", 4800), ("round 2", "few", 2400), ("linear CCA", "all", 4800), ("sharp only", "every", 2400)):
    assert np.array_equal(col(arm, what, steps), shipped.column(arm, what, steps)), arm
assert np.allclose(ci(col("all parts"), col("hand rule")), shipped_interval(col("all parts") - col("hand rule"))[:3], atol=1e-12)

few, every = col, lambda arm, steps=4800: col(arm, "all", steps)
ap, al, cca, hand, pix, bare = few("all parts"), every("all parts"), few("linear CCA"), few("hand rule"), few("pixels"), few("untrained")

# ---------------------------------------------------------------- 1. the labs: model, data, frame
v = json.loads(subprocess.run(["node", str(HERE / "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
worst = 0
for c in v["cases"]:
    w, p = two.run(c["w"], c["p"], c["rho"], c["decay"], c["oneSided"], c["forecast"], c["slow"] or None, time=100, step=.02)
    worst = max(worst, abs(w - c["end"][0]), abs(p - c["end"][1]))
assert worst < 1e-9, f"the page's model and two_numbers.py differ by {worst}"
assert max(0 if r is None else max(abs(a - b) for a, b in zip(r, two.roots(rho, eta))) for rho, eta, r in v["roots"]) < 1e-12
assert max(abs(e - two.end(w, p, rho)) for w, p, rho, e in v["ends"]) < 1e-12
print(f"lab of section 3: the page's model equals two_numbers.py in {len(v['cases'])} settings (largest gap {worst:.1e})")
# the drawing holds every curve: nothing is cut at its top or bottom
f, LAB = v["frame"], v["LAB"]
assert f["wMax"] < LAB["top"] and f["pMax"] < LAB["top"] and f["wMin"] > LAB["bottom"] and f["pMin"] > LAB["bottom"], f
assert abs(v["gridMax"] - math.sqrt(2)) < 1e-12 and f["formulaMax"] <= v["gridMax"] < LAB["top"], (v["gridMax"], f["formulaMax"])
assert f["formulaGap"] < .02 and f["lostRise"] < 1e-9, (f["formulaGap"], f["lostRise"])       # kept starts end where the formula says; lost ones do not come back
assert "doomed = end === null ? labRun(s, { time: 6000, step: 0.05 }).at(-1)[1] < 0.02 : end < 0.02" in labs
assert "Math.min(LAB.top, q[1])" in labs and "Math.max(LAB.bottom, Math.min(LAB.top, q[2]))" in labs and "[1.5, 1, 0.5, 0].map" in labs and LAB["top"] == 1.5
assert "y = v => 104 - v * 64" in labs and 104 - LAB["top"] * 64 >= 6 and 104 - LAB["bottom"] * 64 <= 126     # inside the drawn axis, 6 to 126
print(f"lab of section 3: {f['states']} states drawn; strength {f['wMin']:.3f} to {f['wMax']:.3f}, trust {f['pMin']:.3f} to {f['pMax']:.3f}; frame {LAB['bottom']} to {LAB['top']}; largest end by the formula {f['formulaMax']:.4f}")
# the data of the labs are the raw scores
D = v["data"]
for name, a in D["ARMS"].items():
    assert np.abs(np.array(a["few"]) - few(name)).max() <= .0005 + 1e-9, name
    for n, curve in zip(TOWNS, a["curves"]):
        assert a["steps"] == V[key(n, name, 4800)][0] and curve == V[key(n, name, 4800)][1], (name, n)
for name, x in D["RIVALS"].items():
    assert near(x, few(name).mean()), name
for name, a in D["DRAWER_ARMS"].items():
    for mine, raw in (("own", "own"), ("every", "every")):
        assert np.abs(np.array([c[-1] for c in a[mine]]) - col(name, raw, 2400)).max() <= .0005 + 1e-9, (name, mine)
T = np.array([M[key(n, "centred and sharp", 2400)]["tells"] for n in TOWNS]) * 100 / math.log(2)
assert D["DRAWERS_TELL"] == [[round(x) for x in row] for row in T.tolist()]
with tempfile.TemporaryDirectory() as folder:                            # the data file is what make_results.py writes from the saved numbers
    out = Path(folder) / "results.js"
    subprocess.run([sys.executable, "-B", str(HERE / "make_results.py"), "--out", str(out)], capture_output=True, check=True, text=True)
    assert out.read_bytes() == (ROOT / "src/learn/data/self-distill-results.js").read_bytes(), "self-distill-results.js is not what make_results.py writes"
print("labs of sections 4 and 6: rings, curves, entropies and the table of the drawers equal the raw scores")

# ---------------------------------------------------------------- 2. the tables
ARMS = ["all parts", "no slow copy", "no forecast", "no forecast, faster copy", "both sides corrected", "neither part", "fixed random copy",
        "fixed random copy, same photograph", "all parts, plain start", "all parts, plain start, batch normalisation"]
SORTING = ["centred and sharp", "sharp only", "centred only", "neither push", "no slow copy"]
for a in ARMS:
    z = col(a, "z_spread"); k = 3 if z.max() < .01 else 2
    says(f"'{a}', '{d(z.mean(), k)} ({d(z.min(), k)} to {d(z.max(), k)})', '{(z < .05).sum()} of 10', '{'–' if z.max() < .05 else d(col(a, 'z_rank').mean(), 1)}', '{d(few(a).mean(), 3)}', '{d(every(a).mean(), 3)}'")
for a in SORTING:
    o, e = col(a, "own", 2400), col(a, "every", 2400); q = e - o
    says(f"'{a}', '{d(o.mean())}', '{d(e.mean())}', '{d(q.mean())} ({d(q.min())} to {d(q.max())})', '{d(col(a, 'z_spread', 2400).mean())}', '{d(few(a, 'few', 2400).mean(), 3)}'")
for a, made in (("linear CCA", "the pairs of photographs, no labels"), ("all parts, plain start, batch normalisation", "the pairs of photographs, no labels"), ("hand rule", "nine measurements chosen by a person"),
                ("all parts", "the pairs of photographs, no labels"), ("pixels", "nothing"), ("untrained", "nothing: first weights as drawn")):
    says(f"'{made}', '{d(few(a).mean(), 3)}', '{d(every(a).mean(), 3)}'")
says(f"'the 16 labels', '{d(few('labels alone, 1 photograph').mean(), 3)}', 'not run'")
order = [few(a).mean() for a in ("linear CCA", "all parts, plain start, batch normalisation", "hand rule", "all parts", "pixels", "labels alone, 1 photograph", "untrained")]
assert order == sorted(order, reverse=True), "the rows of 'Was a network needed' are not in the order of their scores"
for a, start, batch in (("all parts, plain start", "first weights as drawn", "no"), ("all parts", "rescaled once", "before training only"), ("all parts, plain start, batch normalisation", "as drawn, with batch normalisation", "in every step")):
    z = col(a, "z_spread")
    says(f"['{start}', '{batch}', '{d(z.mean())} ({d(z.min())} to {d(z.max())})', '{d(col(a, 'z_rank').mean(), 1)}', '{d(few(a).mean(), 3)}']")

# ---------------------------------------------------------------- 3. the sentences
# opening, section 1, answer, readiness: the simple rivals win with 16 labels
says(f"gets {pct(ap)} of the answers right, and two simple rivals beat it in every one of ten towns: nine measurements written by a person ({pct(hand)}) and a linear calculation on the same pairs of photographs ({pct(cca)})",
     (hand > ap).all(), (cca > ap).all())
z = col("neither part", "z_spread")
says("the spread fell to about 0.003 in all ten towns we tried", all(near(x, .003, 3) or near(x, .002, 3) for x in z), near(z.mean(), .003))
says(f"With the nine measurements {pct(hand)} of the answers are right")
says(f"It gets {pct(cca)}. The network of this lesson gets {pct(ap)}. With 1,500 labelled houses instead of 16 the network is ahead, but then even the raw pixels are close behind it",
     al.mean() > every("linear CCA").mean(), al.mean() > every("hand rule").mean(), 0 < al.mean() - every("pixels").mean() < .01)
says(f"the frozen features got {pct(ap)} right, nine hand-written measurements {pct(hand)}, and linear CCA {pct(cca)}")
says(f"with 16 labels, the network got {pct(ap)} right. Nine measurements written by a person got {pct(hand)}, and a linear calculation on the same pairs of photographs {pct(cca)}. "
     f"With 1,500 labels the network was ahead with {pct(al)} against {pct(every('hand rule'))} and {pct(every('linear CCA'))}, but the raw pixels had {pct(every('pixels'))}")
says("with 16 labels both beat our network", (hand > ap).all(), (cca > ap).all())
# section 4
z = col("no slow copy", "z_spread")
says("It is not empty in seven towns, though only three of these have a spread above 0.3", (z >= .05).sum() == 7, (z > .3).sum() == 3)
says("But three empty towns are three", (z < .05).sum() == 3)
says("Correct both sides, and the book is empty in all ten towns", (col("both sides corrected", "z_spread") < .05).all())
says("No forecast and no slow copy: empty in all ten", (col("neither part", "z_spread") < .05).all())
says("The rows fill 4.6 directions, not 16.1", near(col("no forecast", "z_rank").mean(), 4.6, 1), near(col("all parts", "z_rank").mean(), 16.1, 1), (col("no forecast", "z_spread") >= .05).all())
z = col("no forecast, faster copy", "z_spread")
says("and five of ten books are empty and the rest are thin", (z < .05).sum() == 5, z.max() < .5)
drop, later = older("no forecast", 0) - older("no forecast", 120), older("no forecast", 120) - older("no forecast", 4799)
says(f"fell by {d(drop.mean())} in the first 120 steps and by only {d(later.mean(), 3)} in all the steps after them", drop.min() > .1)
gap(older("no forecast", 4799), older("no forecast", 2400), "from step 2,400 to the last step it changed by ")
m, l, h = gap(older("no forecast", 4799), older("no forecast", 3600), "and over the last 1,200 steps by ")
assert l < 0 < h, "the interval of the last 1,200 steps does not hold 0"
open_ = z >= .05
says("the five books that were not empty were no longer falling either over the last 1,200 steps", open_.sum() == 5,
     ((older("no forecast, faster copy", 4799) - older("no forecast, faster copy", 3600))[open_] > -.005).all())
says("our runs do not show an end for", (col("no forecast", "z_spread") >= .05).all())
lab_last = np.array([c[-1] for c in D["ARMS"]["fixed random copy"]["curves"]])
says(f"For the fixed random copy the lab shows {d(lab_last.min())} to {d(lab_last.max())}, the rows of the network that is never trained, and the table {d(col('fixed random copy', 'z_spread').mean())}, those of its student")
says(f"and the student still gets {d(few('fixed random copy').mean(), 3)}")
says(f"and the score is {d(few('fixed random copy, same photograph').mean(), 3)}, against {d(bare.mean(), 3)} without any training")
gap(ap, few("fixed random copy"), "The slowly moving copy did better than the fixed one, by ", " with 16 labels")
r2 = few("round 2", "few", 2400)
says(f"This student has {d(r2.mean(), 3)}. One student who learns from chance for all 4,800 steps has {d(few('fixed random copy').mean(), 3)}; the difference is")
m, l, h = gap(r2, few("fixed random copy"), "the difference is ")
assert l > 0
m, l, h = gap(r2, ap, "the difference, ", ", leaves both signs open")
assert l < 0 < h
m, l, h = ci(every("round 2", 2400), al)
says("and behind it with 1,500", h < 0)
gap(cca, ap, "It is ahead of our network by ")
gap(hand, ap, "and the nine hand-written measurements by ")
gap(al, every("linear CCA"), "With 1,500 labels the network is ahead of both, by ")
gap(al, every("hand rule"), " and ")
gap(al, every("pixels"), "the network is only ", " ahead of them")
says("The same encoder trained on the 16 labels alone is no better than the raw pixels", few("labels alone, 1 photograph").mean() <= pix.mean())
tried, rivals = json.loads(read(CODE / "tried_rivals.json")), json.loads(read(CODE / "chosen_rivals.json"))
eight = rivals["labels photographs 8"]
r = tried[f"labels photographs 8 rate {eight[1]:g} steps {eight[2]:g}"]
o = [M[f"town{n}_all-parts-m-0.99_rate0.003_m0.99_n4800"]["few"] for n in (906, 907)]
says(f"{r[0]:.3f} and {r[1]:.3f} in the two towns in which we chose settings, where the full method had {o[0]:.3f} and {o[1]:.3f}")
# section 5
gap(few("all parts, plain start, batch normalisation"), ap, "the features with batch normalisation are better by ")
says("“Both sides corrected” had the same rescaled start and went empty", (col("both sides corrected", "z_spread") < .05).all())
pilot = [float(x) for n in ("p3.txt", "p4.txt", "p6.txt") for x in re.findall(r" z(?: spread)? (\d\.\d+)", read(CODE / "pilots" / n))]
says("As drawn: 0.15 (tried in the second town only). Each photograph scaled by its own units, which is layer normalisation: 0.23 and 0.13. Scales of head and predictor set once: 0.38 and 0.28. "
     "All hidden layers rescaled once: 0.38 and 0.40. All hidden layers and z rescaled once: 0.60 and 0.61, and we kept this one. Batch normalisation: 0.95 and 0.97",
     *(any(near(x, y, 2) for x in pilot) for y in (.15, .23, .13, .38, .28, .40, .60, .61, .95, .97)))
# section 6
share = lambda rows, tau: [two.softmax(x, tau) for x in rows]
s3 = lambda row: "(" + ", ".join(d(x) for x in row) + ")"
a, b = share([(2, 1, 0), (2, 0, 1)], .5)
says(f"the shares are {s3(a)} and {s3(b)}. Both choose drawer 1, and told is {two.told([a, b])[2]:.3f}")
a, b = share([(0, .5, -.5), (0, -.5, .5)], .5)
says(f"Now the shares are {s3(a)} and {s3(b)}. The photographs choose different drawers, and told is {two.told([a, b])[2]:.3f}")
says(f"the same centred scores give nearly even shares, and told is {two.told(share([(0, .5, -.5), (0, -.5, .5)], 5))[2]:.3f}")
says("so \\\\ln K is 4.16", near(math.log(64), 4.16, 2))
s = col("sharp only", "every", 2400)
says("Take away the centring, and in nine of ten towns all photographs lie in one drawer; in the tenth most of them do", (s < .1).sum() == 9, s.max() < 1)
says("in nine of ten towns all name the same drawer", (s < .1).sum() == 9, where=labs)
says("Take away the sharpening, and every photograph lies evenly in all drawers", (col("centred only", "own", 2400) > 4).all())
q = col("sharp only, rescaled start", "every", 2400) - col("sharp only, rescaled start", "own", 2400)
says(f"it had not ended in one drawer (told {d(q.min())} to {d(q.max())})")
co = few("centred only", "few", 2400)
says(f"a probe on h gets {d(co.mean(), 3)}, more than the untrained network", ci(co, bare)[1] > 0)
says(f"brick {T[:, 0].min():.0f} to {T[:, 0].max():.0f}% of what there is to know, the side of the door {T[:, 4].min():.0f} to {T[:, 4].max():.0f}%, the balcony {T[:, 3].min():.0f} to {T[:, 3].max():.0f}%")
bound("Gable, shutters and awning never pass 22%", "22", T[:, [1, 2, 5]].max())
cs = few("centred and sharp", "few", 2400)
says(f"sorting with both pushes gets {d(cs.mean(), 3)}; the hand rule with {d(hand.mean(), 3)} and linear CCA with {d(cca.mean(), 3)} are ahead here too, each in all ten towns", (hand > cs).all(), (cca > cs).all())
bound("0 if all rows are the same, and at most 1", "1", *(M[k]["z_spread"] for k in M if "z_spread" in M[k]))
# section 8 and readiness: the slow copy alone
m, l, h = ci(older("no forecast", 4799), older("no forecast", 3600))
says("In our towns the book with a slow copy and no forecast was narrow, 4.6 directions against 16.1, and not empty after 4,800 steps, and its spread was no longer falling; a longer run was not made",
     (col("no forecast", "z_spread") >= .05).all(), near(col("no forecast", "z_rank").mean(), 4.6, 1), near(col("all parts", "z_rank").mean(), 16.1, 1), l < 0 < h,
     ci(older("no forecast", 4799), older("no forecast", 2400))[0] > -.01)
says("In the small case of section 3 it only delays the end")
says("that the slow copy alone only delays the end in the small case, while in our towns its book was narrow and not empty after 4,800 steps and no longer run was made")
says("Without the slow copy, three of ten books were empty in spite of the other two parts", (col("no slow copy", "z_spread") < .05).sum() == 3)
says("she ends with an empty book: in all ten of our towns", (col("both sides corrected", "z_spread") < .05).all())
assert "it only makes the end come later" not in page and "which of them only delays" not in page
says("it falls along a cosine curve from its first value to 0 at the last step", "torch.cos(math.pi * (s / length).clamp(max=1))" in read(CODE / "networks.py"))
# the two limits under the table of section 4 stand outside the closed part
head = page[:page.index("How the settings were chosen, and what else we tried")]
assert "The rows with a part missing were not tuned for themselves" in head and "was chosen after we had seen results of first trials" in head

# ---------------------------------------------------------------- 4. section 3 and the practice
w1, p1 = two.run(.3, .1, .8, time=.1, step=.1)
says("gains 0.1 · 0.3 · 0.1 · 0.7 = 0.0021", near(w1 - .3, .0021, 4)); says("gains 0.1 · 0.09 · 0.7 = 0.0063", near(p1 - .1, .0063, 4))
says(f"&= {two.end(.3, .1, .8):.3f}", where=page)
lo, hi = two.roots(.9, .1)
says(f"the two resting places are {lo:.2f} and {hi:.2f}", near(two.run(.2, .2, .9, .1, time=3000)[0], hi), two.run(.1, .1, .9, .1, time=3000)[0] < 1e-6)
lost = lambda w, p, rho: rho * rho + w * w - p * p <= 0 or (p < 0 and abs(p) > w)
bound("is not above 0, or when p_0 is negative and larger in size than w_0", "0", *(-1. if lost(w, p, .8) == (two.run(w, p, .8, time=3000)[0] < 1e-3) else 1. for w, p in ((.5, 1.2), (.1, -.3), (.9, 1), (.4, -.2), (.3, .1), (.6, 0), (.2, 1), (.3, -.25))))
fc = v["flowcheck"]
says(f"without the slow copy the strength is below 0.02 after {fc[1][0]:g} units of time, with it after {fc[0][0]:g}, and it goes on falling", fc[0][2] < fc[0][1], fc[0][0] > fc[1][0])
says(f"0.62² = 0.3844, and 0.3844 + 0.04 − 0.01 = 0.4144, so w ends at {two.end(.2, .1, .62):.3f}", near(.62 ** 2 + .2 ** 2 - .1 ** 2, .4144, 4), near(two.run(.2, .1, .62, time=3000)[0], two.end(.2, .1, .62)))
says("For the second start 0.3844 + 0.01 − 0.49 is below 0", two.end(.1, -.7, .62) == 0, two.run(.1, -.7, .62, time=3000)[0] < 1e-6)
big, mid = two.roots(.92, .085), two.roots(.68, .085)
says(f"so 0.55 is lost. The larger solutions are {big[1]:.3f} for the first and {mid[1]:.3f} for the second, and a run of the two equations ends there. For the first question the smaller solution is {big[0]:.3f}",
     near(4 * .085, .34, 9), two.roots(.55, .085) is None, near(two.run(.2, .1, .92, .085, time=3000)[0], big[1]), near(two.run(.2, .1, .68, .085, time=3000)[0], mid[1]),
     .1 < big[0], two.run(.1, .1, .92, .085, time=3000)[0] < 1e-6, two.run(.2, .1, .55, .085, time=3000)[0] < 1e-6)
pr = v["practice"]
assert not pr["rho1"] and not pr["eta2"] and not pr["p1"], "the lab can be set to the values of practice 1 or 2"
for gone in ("0.624", "0.843", "0.530", "0.107", "--m 0.5", "0.5 0.999"):
    assert gone not in page, "still on the page: " + gone
for answer in (f"{two.end(.2, .1, .62):.3f}", f"{big[1]:.3f}", f"{mid[1]:.3f}", f"{big[0]:.3f}"):          # an answer stands once, in its solution, and in no lab or drawing
    assert page.count(answer) == 1 and answer not in labs + figures, answer
own, all_, told = two.told([[.25] * 4] * 3); says(f"Log A: {own:.3f} and {all_:.3f}, told 0", abs(told) < 1e-12)
own, all_, told = two.told([[.97, .01, .01, .01]] * 3); says(f"Log B: {own:.3f} and {all_:.3f}, told 0", abs(told) < 1e-12)
cosines = lambda angles: [math.cos(math.radians(a - b)) for a in angles for b in angles]
loss = lambda A, B: sum((x - y) ** 2 for x, y in zip(cosines(A), cosines(B)))
says("The loss is 2 · (0 + 1 + 0.25) = 2.5", near(loss((0, 60, 120), (0, 60, 60)), 2.5, 9), near(loss((0, 60, 120), (30, 90, 150)), 0, 9))
says("so the loss is 2 · (0.5² + 0.134²) = 0.536", near(loss((0, 60, 90), (0, 60, 60)), .536), near(loss((0, 60, 90), (40, 100, 130)), 0, 9))
says(f"ends at 0.36/16 + 0.004375 = 0.0269, so w = {two.end(.1, -.3, .6, 16):.3f}", two.end(.1, -.3, .6, 4) == 0, near(two.run(.1, -.3, .6, quick=16, time=3000)[0], two.end(.1, -.3, .6, 16)),
     two.run(.1, -.3, .6, quick=4, time=3000)[0] < 1e-6)
# practice 7: no values in the command, none in the program; the solution quotes the saved output
copy = read(CODE / "your_copy.py")
assert "python your_copy.py --m FIRST SECOND --towns 1 2 3" in page and "--m FIRST SECOND" in copy
assert 'add_argument("--m", type=float, nargs="+", required=True' in copy and "default=[.5" not in copy and "0.999" not in copy
rows = [re.match(r"town (\d+)\s+m (\S+)\s+spread of z (\S+)\s+directions\s+(\S+)\s+share right, 8 \+ 8 labels (\S+)", line).groups() for line in read(CODE / "your_copy.stdout.txt").strip().splitlines()]
fast, slow = (np.array([[float(x) for x in r[2:]] for r in rows if r[1] == m]) for m in ("0.5", "0.999"))
assert len(fast) == len(slow) == 3
span = lambda x, k=3: f"{x.min():.{k}f} to {x.max():.{k}f}"
says(f"left the book empty each time: spread {span(fast[:, 0])}, share right {span(fast[:, 2])}", (fast[:, 0] < .05).all())
says(f"it was open: spread {span(slow[:, 0])}, {span(slow[:, 1], 1)} directions, share right {span(slow[:, 2])}", (slow[:, 0] > .3).all())
says("needs about 1/(0.001 · 0.1) = 10,000 steps", near(1 / (.001 * .1), 10000, 6))

# ---------------------------------------------------------------- 5. the notes on the data
notes = squeeze(read(CODE / "data-provenance.md"))
p3 = lambda x: f"{x:+.3f}".replace("0.", ".", 1)
iv = lambda a, b: "{} ({} to {})".format(*(p3(x) if i == 0 else p3(x).lstrip("+") for i, x in enumerate(ci(a, b))))
note = lambda text, *truth: says(text, *truth, where=notes)
note("| all parts: spread of z above .3 in at least 9 of 10 towns | 10 of 10 |", (col("all parts", "z_spread") > .3).all())
note("| both sides corrected, and neither part: below .05 in at least 9 of 10 | 10 of 10 each |", (col("both sides corrected", "z_spread") < .05).all(), (col("neither part", "z_spread") < .05).all())
note(f"| all parts above untrained and above pixels, 8 + 8 labels | {iv(ap, bare)} over untrained, {iv(ap, pix)} over pixels |", ci(ap, bare)[1] > 0, ci(ap, pix)[1] > 0)
note(f"| rescaled minus plain start, spread of z: interval above .2 | {iv(col('all parts', 'z_spread'), col('all parts, plain start', 'z_spread'))} |", ci(col("all parts", "z_spread"), col("all parts, plain start", "z_spread"))[1] > .2)
note(f"| all parts against the fixed random copy: no expectation | {iv(ap, few('fixed random copy'))} with 8 + 8 labels, {iv(al, every('fixed random copy'))} with 1,500 |")
note(f"| a second round beats one round of the same total length, 8 + 8 labels | {iv(r2, few('fixed random copy'))} |", ci(r2, few("fixed random copy"))[1] > 0)
told_of = lambda a: col(a, "every", 2400) - col(a, "own", 2400)
note("| sorting with both pushes: told above 1 in at least 9 of 10 | 10 of 10 |", (told_of("centred and sharp") > 1).all())
low = [int((told_of(a) < .1).sum()) for a in SORTING[1:]]
note(f"| each of the four other sorting rows: told below .1 in at least 9 of 10 | {low[0]}, {low[1]}, {low[2]} and {low[3]} of 10 |")
i = int(np.argmax(s))
note(f"| sharp only: H_all below .1; centred only: H_own above 4 | {(s < .1).sum()} of 10 (town {TOWNS[i]}: {p3(s[i]).lstrip('+')}); {(col('centred only', 'own', 2400) > 4).sum()} of 10 |")
note(f"(told {q.min():.2f} to {q.max():.2f})".replace("0.", ".", 1))
assert "@" not in notes

# ---------------------------------------------------------------- 6. marks, symbols, links, saved outputs
shipped_files = [p for p in CODE.rglob("*") if p.is_file()] + [ROOT / "src/learn/data/topics/self-distillation.jsx", ROOT / "src/learn/data/self-distill-model.js", ROOT / "src/learn/data/self-distill-results.js"] + list(LABS.glob("*"))
for p in shipped_files:
    marks = re.findall(r"@[A-Za-z_][A-Za-z_0-9]*@", p.read_text(encoding="utf8", errors="replace"))
    assert not marks, f"unfilled mark {marks} in {p.name}"
for text, name in ((page, "page"), (labs, "labs"), (figures, "drawings")):
    assert not re.search(r"H_(?:own|all)", text), "raw H_own or H_all in the " + name
    assert not re.search(r"H_\{(?!\\\\text\{(?:own|all)\}\})", text), "H_ set in another way in the " + name
names = dict(re.findall(r"\b([A-Z]+) = '([a-z0-9-]+)'", page))
manifest = json.loads(read(ROOT / "src/learn/data/lesson-manifest.json"))
links = 0
for hit in re.finditer(r"<A to=(?:\{([A-Z]+)\}|\"([a-z0-9-]+)\")>.*?</A>( \(planned\))?", page):
    topic = names[hit.group(1)] if hit.group(1) else hit.group(2)
    assert (topic in manifest) != bool(hit.group(3)), f"link to {topic}: published {topic in manifest}, marked planned {bool(hit.group(3))}"
    links += 1
assert links >= 10 and "self-distillation-byol-dino-dinov2" in manifest
for program in ("two_numbers", "tables"):
    out = subprocess.run([sys.executable, "-B", f"{program}.py"], cwd=CODE, capture_output=True, text=True, check=True).stdout
    assert out.strip() == read(CODE / f"{program}.stdout.txt").strip(), f"{program}.py no longer prints {program}.stdout.txt"

# ---------------------------------------------------------------- 7. every "at most", "never pass" with a number has gone through bound()
WORDS = r"at most|within|less than|no more than|(?<!add )up to|never pass(?:es)?|never differs? by more than|stays? below|no worse than|not above|at least"
loose = []
for where in (plain, labs, figures):                                     # plain: the page as it reads, symbols as typed
    for hit in re.finditer(rf"(?:{WORDS})(?: about)? (\d+(?:\.\d+)?)", where):
        around = where[max(0, hit.start() - 160):hit.end() + 160]
        if not any(b == hit.group(1) and t in around for t, b in bounds):
            loose.append(where[max(0, hit.start() - 60):hit.end() + 40].strip())
assert not loose, f"bounds without a check of their own sentence: {loose}"
print(done, "sentences and table rows checked against the raw scores, all true;", len(bounds), "bounds checked unrounded;", links, "links;", len(shipped_files), "shipped files without an unfilled mark")
