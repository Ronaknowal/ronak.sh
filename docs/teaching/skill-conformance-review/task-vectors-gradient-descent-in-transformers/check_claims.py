"""python -B check_claims.py [--selftest] : every number on the page against the saved results, the printed outputs against the stdout files,
and the bounds of the page against the unrounded values. Reads only repository files; writes nothing. Exit code 1 if anything is wrong.
--selftest changes one result and expects the checks to fail."""
import json, os, re, sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/task-vectors"); sys.path.insert(0, CODE)
page = open(os.path.join(ROOT, "src/learn/data/topics/task-vectors.jsx"), encoding="utf8").read()
r = json.load(open(os.path.join(CODE, "results.json"), encoding="utf8"))
if "--selftest" in sys.argv: r["rivals"]["8"]["one step"] += 0.01; r["note_summary"]["readout_ridge"]["median"] -= 0.02
N = str(r["N"]); bad = done = 0
med = lambda v: float(np.median(v))
f = lambda v, n=3: f"{v:.{n}f}".replace("-", "−")
z = lambda v, n=2: ("0." + "0" * n) if abs(v) < 0.5 * 10 ** -n else f(v, n)          # never "−0.00"
sg = lambda v, n=3: ("+" if v >= 0 else "−") + f"{abs(v):.{n}f}"

def has(*parts):
    global bad, done
    for text in parts:
        done += 1
        if text not in page: bad += 1; print("NOT ON THE PAGE:", text)

def true(claim, value):
    global bad, done
    done += 1
    if not value: bad += 1; print("FALSE:", claim)

def bound(sentence, ok):
    """A sentence with 'at most', 'up to', 'below', 'from ... on', 'every': it must stand on the page and hold for the unrounded values."""
    has(sentence); true("bound: " + sentence, ok)

R8, S8 = r["rivals"]["8"], r["share"]["8"][N]; free, first = S8[:5], S8[5:10]
ridge = "ridge, known noise (the limit)"; own = "four steps, each its own size"; oneset = "four steps, one set of sizes for every K"

# opening and law
has(f"it leaves {f(R8[ridge])} of the fare difference unexplained. Our trained networks leave {f(med(free))}. Four gradient steps, each with a step size of its own, leave {f(R8[own])}")
L = r["law"]
has(f"For 8 receipts the best step size is {f(L['8']['law_size'])} and the step leaves {f(L['8']['law_share'])}. On 200,000 drawn prompts we found {f(L['8']['drawn_share'])}, and {f(L['2']['drawn_share'])}, {f(L['4']['drawn_share'])} and {f(L['16']['drawn_share'])} for 2, 4 and 16 receipts, where the law says {f(L['2']['law_share'])}, {f(L['4']['law_share'])} and {f(L['16']['law_share'])}")
true("law formula", all(abs(L[k]["law_share"] - (1 - int(k) / (int(k) + 4.25))) < 1e-12 for k in L))
# hand example
h = r["hand"]
true("hand example", h["prices_after_one_step"] == [1.0, -0.5] and h["fare_one_step"] == 0.5 and h["slots_after_layer_1"] == [1.0, -0.5, -0.5] and h["slots_after_layer_2"] == [0.5, -0.25, -0.75] and h["fare_two_steps"] == 0.75)
has("The new prices are (1, −0.5)", "from (1, −0.5, −0.5) to (0.5, −0.25, −0.75), and 0.75 is what two steps gave")
st = r["stack"]
bound("the largest difference is 0.000000000000002", st["only receipts are looked at, every receipt sees every receipt"][0]["largest"] < 2.5e-15)
bound("There, two layers differ from two steps on 95% of the prompts", abs(st["receipts see only themselves and earlier receipts"][1]["share_above"] - 0.95) < 0.005)
out = open(os.path.join(CODE, "exact_checks.stdout.txt"), encoding="utf8").read()
block = out[out.index("2. J layers against"):out.index("\n\n3. Three machines")]
true("printed output of exact_checks.py, part 2, is on the page verbatim", block in page)
true("stacking is exact with receipts only", all(x["largest"] < 1e-12 for x in st["only receipts are looked at, every receipt sees every receipt"]))
# machines
mc = r["machines"]; row = lambda rows, what, after: next(x for x in rows if x["what"] == what and x["after"] == after)
for name, b, cells in (("in-place build", 1, (0, 1, 0)), ("in-place build", 2, (0, 0, 1)), ("note build", 1, (1, 0, 0)), ("note build", 2, (0, 0, 1))):
    x = row(mc[name], "arrow, into town B's prompt", b)
    true(f"machine table {name} {b}", all(abs(x[k] - c) < 1e-9 for k, c in zip(("tariff", "nothing", "fare"), cells)) and abs(x["r2"] - 1) < 1e-9)
    has(f"['{name}', '{b}', '{cells[0]}.00', '{cells[1]}.00', '{cells[2]}.00']")
third = mc["note at the asked ride"]
true("third machine: arrow nothing, nothing, fare", [round(row(third, "arrow, into town B's prompt", b)[k]) for b, k in ((1, "nothing"), (2, "nothing"), (3, "fare"))] == [1, 1, 1])
true("third machine: whole asked-ride token says fare, note slots say tariff", abs(row(third, "asked-ride token, into town B's prompt", 1)["fare"] - 1) < 1e-9 and abs(row(third, "only the 3 note slots of the asked ride", 1)["tariff"] - 1) < 1e-9)
has("does the tariff move, with weight 1.00")
# one layer
ol = r["one_layer"]
for x in ol["plain"]["rows"]: has(f"['{x['seed']}', '{f(x['layer'])}', '{f(x['one_step'])}', '{f(x['distance_to_step'])}']")
lay = [x["layer"] for x in ol["plain"]["rows"]]; iv = ol["plain"]["layer_minus_step"]
has(f"The trained layers leave {f(min(lay))} to {f(max(lay))}, the step with its best size {f(ol['plain']['rows'][0]['one_step'])}", f"for layer minus step it is {sg(iv['low'])} to {sg(iv['high'])}")
true("line 2: interval inside ±0.02 and median distance at most 0.02", -0.02 < iv["low"] and iv["high"] < 0.02 and ol["plain"]["distance"]["median"] <= 0.02 and not ol["plain"]["went_on_to_9000"])
m = np.array(ol["plain"]["rows"][0]["learned_matrix"]); d = np.diag(m)
has(f"has {f(d[0], 2)}, {f(d[1], 2)} and {f(d[2], 2)} on its diagonal and less than 0.03 beside it")
true("bound: less than 0.03 beside the diagonal (unrounded)", np.abs(m - np.diag(d)).max() < 0.03)
has("Some of its other weights are not zero (the largest is 0.21)"); true("the largest other weight rounds to 0.21", f(max(x["other_weights_largest"] for x in ol["plain"]["rows"]), 2) == "0.21")
tr = ol["traffic"]; tl = [x["layer"] for x in tr["rows"]]
has(f"A plain step of the best size leaves {f(tr['rows'][0]['one_step'])}. The trained layers leave {f(min(tl))} to {f(max(tl))}, which is what a step with the best 3 × 3 matrix in front reaches ({f(tr['rows'][0]['matrix_step'])}); the distance between their fares is {f(tr['distance']['median'])} in the middle ({f(tr['distance']['low'])} to {f(tr['distance']['high'])})")
lam = np.array([1.8, 0.2, 1.0]); a = 1 / (9 / 8 * lam + lam.sum() / 8)          # Ahn et al., Theorem 1, n = 8, eigenvalues of the traffic covariance
has(f"gives {f((a[0] + a[1]) / 2)} and {f((a[0] - a[1]) / 2)} for these four entries and {f(a[2])} for bags")
bound("The gain is small here: 0.03", abs((tr["rows"][0]["one_step"] - tr["rows"][0]["matrix_step"]) - 0.03) < 0.005)
true("traffic: interval of layer minus matrix step inside ±0.02", -0.02 < tr["layer_minus_step"]["low"] and tr["layer_minus_step"]["high"] < 0.02)
# main table
names = [("say 0", "say 0"), ("nearest receipt", "nearest receipt"), ("one step", "one step"), ("four steps of one size", "four steps of one size"), (oneset, oneset), (own, own), ("conjugate gradient, 2 steps", "conjugate gradient, 2 steps"), ("least squares", "least squares"), (ridge, "ridge (the limit)")]
for key, name in names:
    has("['" + name + "', " + ", ".join(f"'{f(r['rivals'][str(K)][key])}'" for K in (2, 4, 8, 16)) + f", '{f(r['rivals_median']['8'][key])}']")
for name, ix in (("free network, median of 5", slice(0, 5)), ("read-first network (section 7), median of 5", slice(5, 10))):
    has("['" + name + "', " + ", ".join(f"'{f(med(r['share'][str(K)][N][ix]))}'" for K in (2, 4, 8, 16)) + f", '{f(med(r['median_share']['8'][N][ix]))}']")
has(f"with 3 receipts its mean was {r['rivals']['3']['least squares']:,.0f} while its median stayed at {f(r['rivals_median']['3']['least squares'])}")
ag = r["against"]["8"]
for key, name, word in (("one step", "one step", "better"), (oneset, oneset, "better"), ("four steps of one size", "four steps of one size", "not separated"), (own, own, "worse"), ("conjugate gradient, 2 steps", "conjugate gradient, 2 steps", "worse"), (ridge, "ridge (the limit)", "worse")):
    v = ag[key]; has(f"['{name}', '{sg(v['mean'])}', '{sg(v['low'])} to {sg(v['high'])}', '{word}']")
    true(f"verdict {name}", {"lower": "better", "higher": "worse", "not separated": "not separated"}[v["verdict"]] == word)
bound("to two steps of conjugate gradient, and to ridge</strong>, at every number of receipts we tried", all(r["against"][str(K)][k]["low"] > 0 for K in r["exam_K"] for k in (own, "conjugate gradient, 2 steps", ridge)))
bound("With 12 and 16 receipts they also lose to four equal steps", all(r["against"][K]["four steps of one size"]["low"] > 0 for K in ("12", "16")))
lg = r["longer"]
has(f"trained on to 8,000, went from {f(S8[0])} to {f(lg['share']['8'][0])}"); true("longer pair is seed 41 at 8,000", lg["steps"] == 8000 and r["seeds"][0] == 41)
# direction
de = r["distance_equals_extra_error"]; dr = [x["distance_to_ridge"] for x in de]; ee = [x["extra_error"] for x in de]
has(f"the distance to ridge is {f(min(dr))} to {f(max(dr))}, and their share missing minus ridge’s is {f(min(ee))} to {f(max(ee))} too")
dep = r["departure"]
for p in r["points"]:
    rows = dep[str(p)]["free"]; c = lambda k: z(med([x[k] for x in rows]))
    has(f"['{p:,}', '{f(med(r['share']['8'][str(p)][:5]))}', '{c('one step')}', '{c('four steps of one size')}', '{c(own)}', '{c('ridge made smaller')}', '{c('least squares')}']")
mu = [abs(x["made-up: ridge plus independent error"]) for p in r["points"] for x in dep[str(p)]["free"]]
bound("a made-up “ridge plus random error” has cosine 0.02 with everything", max(mu) < 0.025)
has(f"That alone has cosine {f(r['departure_of_rivals_to_one_step']['ridge made smaller'], 2)} with one step")
el = r["step_share_early_minus_late"]; has(f"falls by {f(el['mean'])} between step 250 and step 4,000 (interval {f(el['low'])} to {f(el['high'])})"); true("early minus late excludes 0", el["low"] > 0)
e4 = dep[N]["free"]; has(f"leans towards the side of the steps ({f(med([x['one step'] for x in e4]), 2)} to {f(med([x['four steps of one size'] for x in e4]), 2)}) and away from least squares ({f(med([x['least squares'] for x in e4]), 2)})")
o = r["order"][N]; has(f"their fares change by {f(med(o[:5]))} of the fare’s mean square ({f(min(o[:5]))} to {f(max(o[:5]))} over the five)", f"Shuffling the receipts changes the read-first networks’ fares by {f(med(o[5:10]))}")
true("a step does not depend on order", r["order_of_one_step"] < 1e-12)
# swaps
sw = r["swap"][N]["free"]; t = sw["score"]; nr = t["arrow | no receipts"]; tb = t["arrow | town B"]
rng = lambda v: f"{z(v['median'])} ({z(v['low'])} to {z(v['high'])})"
has(f"['1', '{rng(nr['1']['tariff'])}', '{rng(nr['1']['fare'])}', 'below 0']"); true("R² below 0 after block 1", nr["1"]["r2"]["high"] < 0)
for b in ("2", "3"): has(f"['{b}', '{rng(nr[b]['tariff'])}', '{rng(nr[b]['fare'])}', '{rng(nr[b]['r2'])}']")
has(f"['4', '{rng(nr['4']['tariff'])}', '1.00', '1.00']"); true("block 4 is the fare", nr["4"]["fare"]["low"] > 0.995 and nr["4"]["r2"]["low"] > 0.995)
ch = sw["chosen"]
bound("the largest tariff weight among the five networks is 0.010", ch["arrow | no receipts"]["tariff"]["high"] <= 0.0105 and ch["arrow | no receipts"]["tariff"]["high"] <= 0.1)
r2s = lambda key: [e["r2"] for e in ch[key]["each"]]; rr = lambda v: "below 0" if v < 0 else f(v, 2)
lgmax = max(lg["swap"].values(), key=lambda v: v["tariff"])
bound(f"(largest 0.001, R² {rr(min(r2s('arrow | town B')))} to {rr(max(r2s('arrow | town B')))})", ch["arrow | town B"]["tariff"]["high"] <= 0.0015)
has(f"is 0.010 (R² of those fits from {rr(min(r2s('arrow | no receipts')))} to {rr(max(r2s('arrow | no receipts')))})")
bound(f"and in the network that was trained to 8,000 steps (0.005, R² {f(lgmax['r2'], 2)})", lgmax["tariff"] <= 0.0055)
true("line 5: all five at most 0.1 and the machines say 1, 0, 0", ch["arrow | no receipts"]["tariff"]["high"] <= 0.1 and ch["arrow | town B"]["tariff"]["high"] <= 0.1 and abs(row(mc["note build"], "arrow, into a prompt without receipts", 1)["tariff"] - 1) < 1e-9 and abs(row(mc["in-place build"], "arrow, into town B's prompt", 1)["tariff"]) < 1e-9 and abs(row(third, "arrow, into town B's prompt", 1)["tariff"]) < 1e-9)
x = tb["1"]; has(f"of “nothing” (weight {z(x['nothing']['median'])}, from {z(x['nothing']['low'])} to {z(x['nothing']['high'])} over the five networks) and of B’s prices applied to <em>A’s ride</em> ({z(x['other']['median'])}, from {z(x['other']['low'])} to {z(x['other']['high'])}), with R² {z(x['r2']['median'])}")
c3, cr = t["control: third town | town B"]["2"], t["control: random numbers | town B"]["2"]
bound(f"(medians at most 0.03 after block 2, single networks up to 0.06 in size; R² {z(c3['r2']['median'])} and {z(cr['r2']['median'])})", max(abs(c[k]["median"]) for c in (c3, cr) for k in ("tariff", "fare")) <= 0.03 and max(max(abs(c[k]["low"]), abs(c[k]["high"])) for c in (c3, cr) for k in ("tariff", "fare")) <= 0.06)
true("own state back changes nothing", all(abs(t["control: own state back | town B"][b]["nothing"]["low"] - 1) < 1e-6 for b in "01234"))
# read-first
rf = r["swap"][N]["read_first"]; true("read-first after block 2: tariff 1, R² 1, also untrained", all(abs(blk["score"][k]["2"][c]["low"] - 1) < 1e-6 for blk in (rf, r["swap"]["0"]["read_first"]) for k in ("arrow | no receipts", "arrow | town B") for c in ("tariff", "r2")))
cf = r["read_first_minus_free"]; has(f"the read-first networks leave {f(med(first))} where the free ones leave {f(med(free))}. Paired by starting weights, the difference is {f(cf['8']['mean'])} (interval {f(cf['8']['low'])} to {f(cf['8']['high'])})")
bound("and it is there from 3 receipts on", all(cf[str(K)]["low"] > 0 for K in r["exam_K"] if K >= 3) and cf["2"]["low"] <= 0)
ow = r["own_rate"]; true("own rate is read-first at 0.0003 and common rate 0.001", ow["kind"] == "read-first" and ow["rate"] == 0.0003 and r["rate"] == 0.001 and r["search"]["own"]["read-first"] == 0.0003 and r["search"]["common"] == 0.001)
true("own rate is not better than common beyond noise", ow["minus_common"]["8"]["low"] < 0 < ow["minus_common"]["8"]["high"])
ns = r["note_summary"]; mr = lambda v: f"{f(v['median'])} ({f(v['low'])} to {f(v['high'])})"
has(f"'{mr(ns['readout_ridge'])}'", f"'{mr(ns['readout_ridge_untrained'])}'", f"'{f(r['readout_reference']['ridge_tariff_from_one_step_prices'])}'", f"'{f(r['readout_reference']['true_tariff_from_ridge_tariff'])}'")
true("line 7: read-out at least 0.8", ns["readout_ridge"]["median"] >= 0.8)
has(f"three directions hold {f(ns['spread_in_3']['median'], 2)} of its spread and six hold {f(ns['spread_in_6']['median'], 2)}")
has(f"'{f(ns['averaged']['median'])} missing ({f(ns['averaged']['low'])} to {f(ns['averaged']['high'])})', 'one note {f(ns['one_note']['median'])}; the network itself on all 16 receipts {f(ns['sixteen']['median'])}'")
has(f"'fares grow by a factor of {f(ns['doubled_slope']['median'], 2)} over the true fares ({f(ns['doubled_slope']['low'], 2)} to {f(ns['doubled_slope']['high'], 2)})', 'one note gives {f(ns['one_note_slope']['median'], 2)}; doubling should give twice that'")
has(f"'{f(ns['added']['median'])} missing of the sum of their fares ({f(ns['added']['low'])} to {f(ns['added']['high'])})', 'one town’s note against the sum: {f(ns['one_against_sum']['median'])}'")
av = ns["one_minus_average"]; has(f"(one note minus the average: {f(av['mean'])}, interval {f(av['low'])} to {f(av['high'])})"); true("averaging interval above 0", av["low"] > 0)
bound("costs about 0.04", abs(cf["8"]["mean"] - 0.04) < 0.005)
# practice numbers
import taxi
X, y, xq, fare, _ = taxi.draw(30008, 20000, 8); c = lambda a, b: float(np.corrcoef(a, b)[0, 1]); rd = taxi.ridge(X, y, xq)
has(f"the fares of one step correlate {f(c(taxi.steps(X, y, xq, 0.65), rd), 2)} with those of ridge, although one leaves {f(R8['one step'])} and the other {f(R8[ridge])}, and even the nearest receipt correlates {f(c(taxi.nearest(X, y, xq), rd), 2)} with ridge")
Rb = np.array([[1, 0, 3], [0, 1, 1], [1, 1, 5.]]); Xp, yp, q = Rb[None, :, :2], Rb[None, :, 2], np.array([[2., 1]])
pad = lambda a: np.concatenate([a, np.zeros(a.shape[:-1] + (1,))], -1)
g = lambda size, J=1: float(taxi.steps(pad(Xp), yp, pad(q), size, J)[0])
has(f"prediction {f(g(1.0), 2)}. Size ½: (1.33, 1), prediction {f(g(0.5), 2)}", f"prediction {f(g(1.0, 2), 2)}. The best-fitting prices are (3.33, 1.33), which say {float(taxi.least_squares(pad(Xp), yp, pad(q))[0]):.0f}")
sz, sh = taxi.law_one_step(5, 4, 1.0); has("step size 5/11, about 0.45, and 6/11, about 0.55"); true("practice 3", abs(sz - 5 / 11) < 1e-12 and taxi.law_one_step(18, 4, 1.0)[1] == 0.25 and taxi.law_one_step(19, 4, 1.0)[1] < 0.25)
X2 = np.array([[[2., 0, 0], [0, 1, 0]]]); y2 = np.array([[4., 1]]); q2 = np.array([[1., 1, 0]]); Z = taxi.tokens(X2, y2, q2, arrow=False); look = np.zeros((3, 3)); look[:2] = 1
Z1 = taxi.layer(Z, *taxi.step_layer(1.0, 2), look); Zs = Z.copy(); Zs[0, 2, taxi.Y_] = 3
true("practice 2", Z1[0, :, taxi.Y_].tolist() == [-4.0, 0.5, -4.5] and taxi.layer(Zs, *taxi.step_layer(1.0, 2), look)[0, 2, taxi.Y_] == -1.5)
# leaks: answers of the practice must not stand in the body
body = page[:page.index('data-lesson-ending="practice"')]
for answer in ("7.33", "3.67", "7.56", "2.89", "5/11", "6/11", "19 ", "−4.5", "−1.5", "0.84", "0.67 with"):
    true(f"practice answer {answer!r} is not in the body", answer not in body)
# simple rivals named in the opening, sections 6, 7 and 10, and Readiness (paired 95% t intervals over the five seeds)
from scipy import stats
def paired(shares, rival):
    d = np.asarray(shares) - rival; h = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / np.sqrt(len(d)); return d.mean() - h, d.mean() + h
verdict = lambda lo, hi: "worse" if lo > 0 else "better" if hi < 0 else "level"
has(f"so do two steps of conjugate gradient ({f(R8['conjugate gradient, 2 steps'])})", f"they beat one step ({f(R8['one step'])}) and four steps whose sizes are fixed once for every number of receipts ({f(R8[oneset])})")
true("opening: free network verdicts", [verdict(*paired(free, R8[k])) for k in (own, "conjugate gradient, 2 steps", "four steps of one size", "one step", oneset)] == ["worse", "worse", "level", "better", "better"])
has(f"their {f(med(first))} is worse than four equal steps ({f(R8['four steps of one size'])}), than four steps each with its own size ({f(R8[own])}), than two steps of conjugate gradient ({f(R8['conjugate gradient, 2 steps'])}) and than ridge ({f(R8[ridge])}); it is level with four steps with one set of sizes for every number of receipts ({f(R8[oneset])}), and better only than one step ({f(R8['one step'])})")
true("section 7: read-first network verdicts", [verdict(*paired(first, R8[k])) for k in ("four steps of one size", own, "conjugate gradient, 2 steps", ridge, oneset, "one step")] == ["worse"] * 4 + ["level", "better"])
has(f"worse than four steps each with its own size (by {f(ag[own]['mean'])}, interval {f(ag[own]['low'])} to {f(ag[own]['high'])})", "the network made to write a note cost a further 0.04")
has(f"they leave {f(med(ow['share']['8']))} at 8 receipts against {f(med(first))} at 0.001, no better", "the smallest size on the list, at its end")
rates = sorted({x["rate"] for x in r["search"]["rows"]}); true("search list is 0.0003, 0.001, 0.003, 0.01", rates == [0.0003, 0.001, 0.003, 0.01])
loss = {(x["kind"], x["rate"]): x["loss_last_tenth"] for x in r["search"]["rows"]}
true("common size 0.001 has the lowest summed loss; read-first alone prefers 0.0003, the end of the list", min(rates, key=lambda a: loss[("free", a)] + loss[("read-first", a)]) == 0.001 and min(rates, key=lambda a: loss[("read-first", a)]) == 0.0003 == rates[0])
print(f"{done} checks, {bad} wrong"); sys.exit(1 if bad else 0)
