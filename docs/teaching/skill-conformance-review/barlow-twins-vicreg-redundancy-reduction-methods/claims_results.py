# Executed by check_claims.py. Every number of sections 6 to 8, worked out from results.json and looked for on the page.
R = json.load(open("results.json"))
def m(k, what="few"): return float(np.mean(R[k][what]))
def f(x, n=3, sign=False):
    t = f"{abs(x):.{n}f}"
    return ("+" if x > 0 else "-") * int(bool(sign or x < 0)) + t
def diff(a, b): return [float(x) for x in interval(np.subtract(R[a]["few"], R[b]["few"]))]
def span(t, sign=False, flip=False):
    c, lo, hi = [-x for x in (t[0], t[2], t[1])] if flip else t
    return f(c, 3, sign), f"({f(lo, 3, sign)} to {f(hi, 3, sign)})"
flat = re.sub(r"\s+", " ", page)
def row(*cells):
    want = " ".join(cells)
    if want not in flat: bad.append("ROW " + want)
def said(text):
    if text not in flat: bad.append("SAID " + text)
r, l, w = "relu 1.5|", "leaky 1.5|", "relu 3|"
names = {"agreement": "agreement only", "agreement+covariance": "agreement, covariance", "agreement+variance": "agreement, variance", "variance+covariance": "variance, covariance",
         "vicreg": "VICReg: all three", "barlow": "Barlow Twins", "barlow-diagonal": "Barlow Twins, diagonal only", "barlow-rest": "Barlow Twins, without its diagonal", "infonce": "InfoNCE, from outside this lesson"}
row("untrained encoder", f(np.median(R[r + "untrained"]["z_std"])), f(m(r + "untrained", "z_rank"), 1), f(m(r + "untrained", "moving"), 1), f(m(r + "untrained")))
for k, n in names.items():
    spread, point = float(np.median(R[r + k]["z_std"])), max(R[r + k]["z_std"]) < 1e-3
    cells = [f"{spread:.5f}" if point else f(spread, 0) if spread > 10 else f(spread, 1) if spread > 1 else f(spread, 2), "a point" if point else f(m(r + k, "z_rank"), 1), f(m(r + k, "moving"), 1), f(m(r + k))]
    row(n, *cells, " ".join(span(diff(r + k, r + "untrained"), True)))
for k, n in (("untrained", "untrained encoder"), ("agreement", "agreement only"), ("agreement+variance", "agreement, variance"), ("vicreg", "VICReg: all three")):
    row(n, f(m(r + k, "moving"), 1), f(m(r + k)), f(m(l + k, "moving"), 0), f(m(l + k)))
each = lambda k: [float(x) for x in np.mean(R[k]["few_each"], 0)]                    # blue, tall, belt, strap, pocket, sticker
a, v = each(r + "agreement+variance"), each(r + "vicreg")
print("properties, agreement + variance", np.round(a, 3), "VICReg", np.round(v, 3))
said(f"the shape in {a[1]:.0%} of the photographs, but the strap in {a[3]:.0%} and the sticker in {a[5]:.0%}"); said(f"the strap comes to {v[3]:.0%} and the sticker to {v[5]:.0%}")
said("the score is %s lower %s" % span(diff(r + "variance+covariance", r + "vicreg"), flip=True))
said(f"distance of {f(m(r + 'vicreg') - m(r + 'infonce'))} from VICReg")
said("better than untrained, by %s %s" % span(diff(l + "agreement", l + "untrained")))
said(f"{f(m(l + 'agreement+variance'))} against {f(m(l + 'agreement'))}"); print("leaky: agreement+variance minus agreement", span(diff(l + "agreement+variance", l + "agreement")))
print("leaky spread", np.median(R[l + "agreement"]["z_std"]))
for k, n in (("measurements", "the six properties"), ("vicreg", "VICReg pairs of photographs"), ("barlow", "Barlow Twins pairs of photographs"), ("cca", "linear CCA pairs of photographs"), ("labels", "of each labelled case"), ("pca", "PCA single photographs"), ("pixels", "raw pixels nothing"), ("untrained", "untrained encoder nothing")):
    row(n, f(m(r + k)), f(m(w + k)))
print("CCA behind VICReg", span(diff(r + "cca", r + "vicreg"), flip=True)); said("falls behind VICReg by %s %s" % span(diff(w + "cca", w + "vicreg"), flip=True))
lost = lambda k: np.subtract(R[r + k]["few"], R[w + k]["few"])
said(f"CCA loses {f(lost('cca').mean())} and VICReg {f(lost('vicreg').mean())}"); said("loses more by %s %s" % span([float(x) for x in interval(lost("cca") - lost("vicreg"))])); print("measurements lose", lost("measurements").mean())
W = lambda d, k: m(f"width|{d}|{k}")
said("wider is better: " + ", ".join(f(W(d, "weight 0.005"), 2) for d in (8, 32, 512))); said("ruinous: %s, %s and then %s" % tuple(f(W(d, "weight 0.5"), 2) for d in (8, 32, 512)))
best = [max((.3, 1, 3, 10, 30), key=lambda s: W(d, f"strictness {s}")) for d in (8, 32, 512)]; print("best strictness", best, "weights", [b / (d - 1) for b, d in zip(best, (8, 32, 512))])
said("%s, which is %s lower %s" % (f(W(32, "strictness 255")), *span(diff("width|32|strictness 255", r + "untrained"), flip=True)))
said("lead of %s over 32 %s" % span(diff("width|512|strictness 3", "width|32|strictness 3"))); said("stay %s behind 32 %s" % span(diff("width|8|strictness 3", "width|32|strictness 3"), flip=True))
for (B, n), t in {(128, 800): "128 in a batch, 800 steps 102,400", (32, 800): "32 in a batch, 800 steps 25,600", (32, 3200): "32 in a batch, 3,200 steps 102,400"}.items():
    row(t, f(m(f"batch|32|{B}|{n}")), f(m(f"batch|512|{B}|{n}")))
for d in (32, 512): print("batch", d, "equal steps", span(diff(f"batch|{d}|32|800", f"batch|{d}|128|800")), "equal pictures", [round(x, 5) for x in diff(f"batch|{d}|32|3200", f"batch|{d}|128|800")])
said("answered %.0f%% of the questions" % (100 * m(r + "vicreg"))); print("best with two rules", max(m(r + k) for k in ("agreement+covariance", "agreement+variance", "variance+covariance")))
text = open("checks.stdout.txt", encoding="utf8").read()
got = {x[0].strip(): [float(y) for y in x[1].split()] for x in re.findall(r"^(.*?)\s+8\+8 labels ([\d. ]+?)\s{3}", text, re.M)}
for k, v in got.items(): print("choosing offices", k, round(float(np.mean(v)), 3))
for k, z in R.items():
    if k in (r + "agreement", r + "vicreg", l + "agreement"): print("offices with z spread < .001", k, sum(x < 1e-3 for x in z["z_std"]))
# closing review, round 1
one = lambda x: f"{100 * x:.0f}%"
said("%s below untrained with ReLU, %s above with leaky units" % (f(-diff(r + "agreement+covariance", r + "untrained")[0]), f(diff(l + "agreement+covariance", l + "untrained")[0])))
said("ended %s %s below untrained with leaky units, although all %.0f kept moving" % (*span(diff(l + "barlow-rest", l + "untrained"), flip=True), min(R[l + "barlow-rest"]["moving"])))
said("beside %s for VICReg, and ahead of Barlow Twins by %s %s" % (f(m(r + "vicreg")), *span(diff(r + "cca", r + "barlow"))))
said(f"reach {f(m(r + 'pixels'))}, and their main directions (PCA, below) {f(m(r + 'pca'))}"); said(f"at {f(m(r + 'barlow-diagonal'))} to {f(m(r + 'agreement+variance'))}")
said(f"which has {f(m(r + 'measurements'))} on the same questions. Linear CCA has {f(m(r + 'cca'))}")
said("The best row of the table is %s above it %s" % span(diff("batch|512|32|3200", r + "cca")))
said(f"comes to {one(m(r + 'cca'))}, and training on the 16 labelled cases alone to {one(m(r + 'labels'))}"); said(f"{one(m(w + 'vicreg'))} against {one(m(w + 'cca'))} and {one(m(w + 'labels'))}")
print("published strictness", .0051 * 8191, .0051 * 16383)
