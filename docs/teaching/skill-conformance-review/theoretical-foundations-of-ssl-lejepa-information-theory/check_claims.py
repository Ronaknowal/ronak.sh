"""python -B check_claims.py <page.txt> : labs against the Python programs; numbers of the page and of the practice against fresh computation."""
import json, math, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/ssl-theory"))
PAGE = os.path.abspath(sys.argv[1]); sys.path.insert(0, CODE)
import numpy as np
import archipelago as a, bell_test as b, two_rates as t
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
ties = 0
for pas, ferry, name, yes, k, dis, promise, tie, found, wrong, average, no_idea in v["promise"]:
    T = a.pair_table(ferry=ferry, closed=pas); y = np.where(yes, 1.0, -1.0); rates, phi = a.slow_questions(T)
    assert abs(dis - a.disagreement(T, y)) < 1e-9 and abs(average - (1 - y.mean() ** 2)) < 1e-9
    assert (promise is None) == (1 - rates[k] < 1e-9) and (promise is None or abs(promise - a.promise(T, y, k)) < 1e-6), (pas, ferry, name, k)
    assert tie == (abs(rates[k - 1] - rates[k]) < 1e-7), (pas, ferry, k)
    ties += tie
    if not tie:
        left, miss = a.left_over(phi[:, :k], y); assert abs(left - found) < 1e-6, (pas, ferry, name, k, left, found)
        if not no_idea and name != "other": fit = phi[:, :k] @ (phi[:, :k].T @ y) / 12; assert ((abs(fit) < 1e-7) | (np.sign(fit) != y)).sum() == wrong, (pas, ferry, name, k)
        if promise is not None: assert found <= promise + 1e-9
for kind, n, bits, right in v["cuts"]:
    assert sorted(n) == list(range(12)) and abs(bits - a.bits(a.pair_table())) < 1e-9
    isA = np.array([p in n[:4] for p in range(12)]); assert right == max(max((isA == (np.arange(12) < c)).sum(), (isA != (np.arange(12) < c)).sum()) for c in range(13))
    if kind != "all": assert right == 12
assert max(v["clouds"]["truth"]) < 1e-3 and max(v["clouds"]["fold"]) < 1.5e-3 and abs(np.mean(v["clouds"]["square"]) - .091) < .004 and v["clouds"]["square"][0] < 1e-4
for r1, r2, truth, square, fold in v["rates"]: assert abs(fold - t.fold(r1, r2)) < 1e-3 and abs(truth - r1 - r2) < 1e-12 and abs(square - r1 - r1 * r1) < 1e-12
print("labs agree:", len(v["promise"]), "promise states,", ties, "ties,", len(v["cuts"]), "numberings; cloud averages", {k: round(float(np.mean(x)), 4) for k, x in v["clouds"].items()})

page = re.sub(r"\s+", "", open(PAGE, encoding="utf8").read().replace("−", "-")); bad = []
def need(*texts):
    for x in texts:
        if re.sub(r"\s+", "", str(x)) not in page: bad.append(x)
T, P = a.pair_table(), a.pair_table(closed=.005); rates, phi = a.slow_questions(T); rc, pc = a.slow_questions(P); q = a.QUESTIONS
need("%.3f bits" % a.bits(T), "%.3f bits" % a.shared_bits(T, a.ISLAND), "%.2f bits" % (a.bits(T) + math.log2(365)), "%.3f" % rates[1], "%.2f" % rates[3], "%.3f" % rc[3], "%.3f" % math.log2(3))
need("%.1f%% of cases" % (100 * T[a.ISLAND[:, None] == a.ISLAND].sum() / 12), "%.1f%% of all pairs" % (100 * a.disagreement(T, q["island A?"])))
for name in ("island A?", "far side of C?", "every other place?"): need("%.4f" % a.disagreement(T, q[name]), "%.3f" % a.promise(T, q[name], 3), "%.3f" % a.left_over(phi[:, :3], q[name])[0], "%.3f" % (1 - q[name].mean() ** 2))
for k in (3, 4): need("%.3f" % a.promise(P, q["island C?"], k), "%.3f" % a.left_over(pc[:, :k], q["island C?"])[0])
need("%.3f" % a.circle_loss(range(12), T), "%.6f" % -(rates[:3] ** 2).sum(), "%.2f" % (1 / 1.9 + 1 / .1), "%.2f against 1" % (1 / 1.9), "%.3f" % b.value(np.cos), "%.3f" % b.value(lambda x: 1 + 0 * x))
rng = np.random.default_rng(2); few = ["%.2f" % a.few_days(d, 10_000, rng, T).mean() for d in (12, 25, 50, 100)]; need("Share of places wrong" + "".join(few)); print("few days", few)
F = np.c_[np.ones(12), a.POSITION]; left, miss = a.left_over(F, q["island B?"]); need("%.3f of" % left); assert miss == 3
need("%.3f" % t.fold(.9, .5), "%.3f" % t.fold(.9, .2), "%.2f" % t.crossing(.8), "%.2f" % t.crossing(.9), "%.2f" % t.crossing(.95)); assert t.crossing(.7) is None
out = open(os.path.join(CODE, "bell_test.stdout.txt")).read()
blocks = re.split(r"\n(?=\d+ outputs)", out)[1:]; table = {re.match(r"(\d+) outputs, batch (\d+)", x).groups(): [float(r) for r in re.findall(r"  (0\.\d{3}|1\.000)   average", x)][1:] for x in blocks}
for key in (("16", "128"), ("64", "128"), ("64", "1024")): print(key, table[key])
rows = list(zip(*[[f"{100 * r:.0f}%" for r in table[k]] for k in (("16", "128"), ("64", "128"), ("64", "1024"))])); need(*["".join(r) for r in rows])
need("= 0.95", "0.952"[:4]); assert "%.2f" % (2 * a.disagreement(T, q["island A?"]) / (1 - rates[1])) == "0.95"
# practice
A = np.kron(np.array([[.95, .05], [.05, .95]]), np.full((2, 2), .5)); y = np.array([1, 1, -1, -1.]); l, p = a.slow_questions(A)
assert np.allclose(l, [1, .9, 0, 0]) and abs(a.promise(A, y, 2) - .1) < 1e-9 and a.left_over(p[:, :2], y)[0] < 1e-9 and abs(a.promise(A, y, 1) - 1) < 1e-9 and abs(a.left_over(p[:, :1], y)[0] - 1) < 1e-9
M = np.full((5, 5), .01) + .95 * np.eye(5); y = np.array([1, -1, -1, -1, -1.]); l, p = a.slow_questions(M)
assert np.allclose(l, [1, .95, .95, .95, .95]) and abs(a.disagreement(M, y) - .016) < 1e-12 and abs(a.promise(M, y, 3) - .64) < 1e-9 and abs(1 - y.mean() ** 2 - .64) < 1e-9 and a.left_over(p[:, :3], y)[0] <= .64 + 1e-9
assert ["%.3f" % x for x in (math.exp(-.5), math.cos(1), (1 + 2 * math.cos(math.sqrt(1.5))) / 3)] == ["0.607", "0.540", "0.559"]
loss, equal = [[f"{a.one_label_each(f):.1f}" for f in fs] for fs in ([a.loss_features(P, k) for k in (3, 4, 7, 12)], [pc[:, :k] for k in (3, 4, 7, 12)])]
say = lambda v: ", ".join(v[:3]) + " and " + v[3]; need(say(loss) + " with the sizes of the loss", say(equal) + " with equal sizes")
assert round(a.one_label_each(a.loss_features(T, 12)), 9) == 12 and round(a.one_label_each(phi), 9) == 6
y, best = np.where(np.isin(np.arange(12), [0, 1, 2, 3, 10, 11]), 1., -1.), {}
for ferry in (0, .02, .05, .1): W = a.pair_table(ferry=ferry, closed=.005); best[ferry] = next(((k, "%.3f" % a.promise(W, y, k)) for k in range(3, 12) if a.promise(W, y, k) < .1), (None, "%.3f" % a.promise(W, y, 11)))
assert best == {0: (4, "0.010"), .02: (4, "0.051"), .05: (8, "0.094"), .1: (None, "0.120")}, best
print("practice agrees; numbers missing from the page:", bad)
