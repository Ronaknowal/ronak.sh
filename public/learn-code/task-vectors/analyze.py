"""python -B analyze.py : turns the saved fares of the trained networks into every table of the page.

Reads the raw fares (one number per network, saved point and exam prompt; folder TAXI_RAW, default runs/),
runs/measured_*.json, runs/rivals.json, runs/one_layer.json, runs/exact.json. NumPy, half a minute.
Writes results.json: every seed, medians, and paired 95% t intervals over the five network seeds.
"""
import glob, json, os, re, sys
import numpy as np
import taxi
from rivals import guesses, EXAM_K

sys.stdout.reconfigure(encoding="utf-8")
RAW = os.environ.get("TAXI_RAW", "runs")
T4 = 2.7764451051977987                       # 97.5% point of Student's t with 4 degrees of freedom


def interval(diffs):
    """Mean of five paired differences and its 95% t interval."""
    d = np.asarray(diffs, float); half = T4 * d.std(ddof=1) / np.sqrt(len(d))
    return dict(mean=float(d.mean()), low=float(d.mean() - half), high=float(d.mean() + half), each=d.tolist())


def summary(values):
    v = np.asarray(values, float)
    return dict(median=float(np.median(v)), low=float(v.min()), high=float(v.max()), each=v.tolist())


def verdict(iv, margin=0.0):
    return "lower" if iv["high"] < -margin else "higher" if iv["low"] > margin else "not separated"


settings = json.load(open("runs/rivals.json"))["settings"]
measured = json.load(open(sorted(glob.glob("runs/measured_N*.json"))[0]))
N = max(measured["points"]); points = measured["points"]; arms = measured["arms"]
free = [i for i, a in enumerate(arms[:10]) if a[0] == "free"]; first = [i for i, a in enumerate(arms[:10]) if a[0] == "read-first"]
seeds = [arms[i][1] for i in free]
raw = {p: np.load(os.path.join(RAW, f"guesses_N{N}_step{p}.npz")) for p in points}
out = dict(N=N, points=points, seeds=seeds, rate=arms[0][2], exam_K=list(EXAM_K), share={}, median_share={}, rivals={}, rivals_median={}, against={}, read_first_minus_free={})

# ---------------------------------------------------------------- share missing, networks and rivals, same prompts
rival_fares8 = None
for K in EXAM_K:
    X, y, xq, fare, _ = taxi.draw(30000 + K, 20000, K)
    g = guesses(X, y, xq, K, settings)
    out["rivals"][K] = {m: taxi.missing(v, fare) for m, v in g.items()}; out["rivals_median"][K] = {m: taxi.missing_median(v, fare) for m, v in g.items()}
    out["share"][K] = {p: [taxi.missing(raw[p][f"K{K}"][i], fare) for i in range(len(arms))] for p in points}
    out["median_share"][K] = {p: [taxi.missing_median(raw[p][f"K{K}"][i], fare) for i in range(len(arms))] for p in points}
    end = np.array(out["share"][K][N])
    out["against"][K] = {m: interval(end[free] - out["rivals"][K][m]) for m in g}
    for m in g: out["against"][K][m]["verdict"] = verdict(out["against"][K][m])
    out["read_first_minus_free"][K] = interval(end[first] - end[free])
    if len(arms) > 10:        # a kind measured at its own best step size as well, printed beside
        own = list(range(10, len(arms)))
        out.setdefault("own_rate", dict(kind=arms[10][0], rate=arms[10][2], share={}, minus_free={}, minus_common={}))
        out["own_rate"]["share"][K] = end[own].tolist(); out["own_rate"]["minus_free"][K] = interval(end[own] - end[free]); out["own_rate"]["minus_common"][K] = interval(end[own] - end[first])
    if K == 8: rival_fares8, fare8 = g, fare; var8 = float((fare ** 2).mean())

# ---------------------------------------------------------------- direction of the departure from ridge, 8 receipts
ridge8 = rival_fares8["ridge, known noise (the limit)"]
directions = {"one step": rival_fares8["one step"], "four steps of one size": rival_fares8["four steps of one size"],
              "four steps, each its own size": rival_fares8["four steps, each its own size"],
              "four steps, one set of sizes for every K": rival_fares8["four steps, one set of sizes for every K"],
              "ridge made smaller": 0.5 * ridge8, "least squares": rival_fares8["least squares"], "nearest receipt": rival_fares8["nearest receipt"]}
cosine = lambda a, b: float((a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum() + 1e-300))
noise = np.random.default_rng(29400).standard_normal(len(fare8))
out["departure"] = {}
for p in points:
    rows = []
    for i in range(10):
        dep = raw[p]["K8"][i].astype(float) - ridge8
        made_up = np.sqrt((dep ** 2).mean()) * noise
        rows.append(dict(size=float((dep ** 2).mean() / var8), **{m: cosine(dep, v - ridge8) for m, v in directions.items()},
                         **{"made-up: ridge plus independent error": cosine(made_up, directions["one step"] - ridge8)}))
    out["departure"][p] = dict(free=[rows[i] for i in free], read_first=[rows[i] for i in first])
out["departure_of_rivals_to_one_step"] = {m: cosine(v - ridge8, directions["one step"] - ridge8) for m, v in directions.items()}
sq = lambda p: np.array([r["one step"] ** 2 for r in out["departure"][p]["free"]])
out["step_share_early_minus_late"] = interval(sq(points[1]) - sq(N))
out["distance_equals_extra_error"] = [dict(distance_to_ridge=float(((raw[N]["K8"][i] - ridge8) ** 2).mean() / var8), extra_error=out["share"][8][N][i] - out["rivals"][8]["ridge, known noise (the limit)"]) for i in free]

# ---------------------------------------------------------------- order of the receipts
out["order"] = {p: [float(((raw[p]["K8"][i].astype(float) - raw[p]["K8_shuffled"][i]) ** 2).mean() / var8) for i in range(10)] for p in (0, N)}
X, y, xq, fare, _ = taxi.draw(30008, 20000, 8); perm = np.random.default_rng(29300).permutation(8)
out["order_of_one_step"] = float(np.abs(taxi.steps(X, y, xq, 0.65) - taxi.steps(X[:, perm], y[:, perm], xq, 0.65)).max())

# ---------------------------------------------------------------- swaps
def swap_table(rows, nets):
    """rows of one set (choose or score) -> {what|into: {block: {candidate: summary over nets}}}"""
    table = {}
    for r in rows:
        if r["net"] in nets: table.setdefault(f"{r['what']} | {r['into']}", {}).setdefault(r["block"], []).append(r)
    return {key: {b: {c: summary([r[c] for r in rs]) for c in ("tariff", "nothing", "fare", "other", "r2", "size") if c in rs[0]} for b, rs in blocks.items()} for key, blocks in table.items()}

out["swap"] = {}
for step, sets in measured["swaps"].items():
    block = {}
    for name, nets in (("free", free), ("read_first", first)):
        res = dict(score=swap_table(sets["score"], nets), chosen={})
        for key in ("arrow | no receipts", "arrow | town B"):
            per_net = []
            for i in nets:
                pick = max((r for r in sets["choose"] if r["net"] == i and f"{r['what']} | {r['into']}" == key), key=lambda r: r["tariff"])
                got = next(r for r in sets["score"] if r["net"] == i and f"{r['what']} | {r['into']}" == key and r["block"] == pick["block"])
                per_net.append(dict(block=pick["block"], tariff=got["tariff"], r2=got["r2"], size=got["size"]))
            res["chosen"][key] = dict(each=per_net, tariff=summary([r["tariff"] for r in per_net]))
        block[name] = res
    out["swap"][step] = block
out["machines"] = json.load(open("runs/exact.json"))["swap"]

# ---------------------------------------------------------------- price notes of the read-first networks (and of the free ones, same test)
out["notes"] = {p: dict(free=[measured["notes"][str(p)][i] for i in free], read_first=[measured["notes"][str(p)][i] for i in first]) for p in points}
A = taxi.draw(33000, 4000, 8); half = 2000
def read_out(source, target):
    C1 = np.c_[source, np.ones(len(source))]; coef = np.linalg.lstsq(C1[:half], target[:half], rcond=None)[0]; pred = C1[half:] @ coef
    return float(1 - ((pred - target[half:]) ** 2).sum() / ((target[half:] - target[half:].mean(0)) ** 2).sum())
out["readout_reference"] = dict(ridge_tariff_from_one_step_prices=read_out(taxi.moments(A[0], A[1])[1], taxi.ridge_prices(A[0], A[1])),
                                true_tariff_from_ridge_tariff=read_out(taxi.ridge_prices(A[0], A[1]), A[4]))
end = out["notes"][N]["read_first"]
out["note_summary"] = dict(readout_ridge=summary([r["readout_ridge_tariff"] for r in end]), readout_true=summary([r["readout_true_tariff"] for r in end]),
                           readout_ridge_untrained=summary([r["readout_ridge_tariff"] for r in out["notes"][0]["read_first"]]),
                           one_minus_average=interval([r["one_note"] - r["two_notes_averaged"] for r in end]),
                           one_note=summary([r["one_note"] for r in end]), averaged=summary([r["two_notes_averaged"] for r in end]), sixteen=summary([r["network_on_16_receipts"] for r in end]),
                           doubled_slope=summary([r["doubled_slope"] for r in end]), one_note_slope=summary([r["one_note_slope"] for r in end]),
                           added=summary([r["added"] for r in end]), one_against_sum=summary([r["one_note_against_the_sum"] for r in end]), half_each=summary([r["half_each"] for r in end]),
                           spread_in_3=summary([r["spread_in_3"] for r in end]), spread_in_6=summary([r["spread_in_6"] for r in end]))

# ---------------------------------------------------------------- the pair that trained longer
longer = sorted(glob.glob("runs/measured_seed41_N*.json"))
if longer:
    m2 = json.load(open(longer[0])); M = max(m2["points"]); r2 = np.load(os.path.join(RAW, f"guesses_seed41_N{M}_step{M}.npz"))
    lp = dict(steps=M, share={}, swap={}, notes=m2["notes"][str(M)])
    for K in EXAM_K:
        fare = taxi.draw(30000 + K, 20000, K)[3]; lp["share"][K] = [taxi.missing(r2[f"K{K}"][i], fare) for i in range(2)]
    dep = r2["K8"][0].astype(float) - ridge8; lp["departure_free"] = dict(size=float((dep ** 2).mean() / var8), **{m: cosine(dep, v - ridge8) for m, v in directions.items()})
    sets = m2["swaps"][str(M)]
    for key in ("arrow | no receipts", "arrow | town B"):
        pick = max((r for r in sets["choose"] if r["net"] == 0 and f"{r['what']} | {r['into']}" == key), key=lambda r: r["tariff"])
        got = next(r for r in sets["score"] if r["net"] == 0 and f"{r['what']} | {r['into']}" == key and r["block"] == pick["block"])
        lp["swap"][key] = dict(block=pick["block"], tariff=got["tariff"], r2=got["r2"])
    lp["swap_table_free"] = swap_table(sets["score"], [0])
    out["longer"] = lp

# ---------------------------------------------------------------- one layer without softmax
one = json.load(open("runs/one_layer.json")); out["one_layer"] = {}
for towns, target in (("plain", "one_step"), ("traffic", "matrix_step")):
    rows = [r for r in one["rows"] if r["towns"] == towns]
    out["one_layer"][towns] = dict(rows=rows, distance=summary([r["distance_to_step" if towns == "plain" else "distance_to_matrix_step"] for r in rows]),
                                   layer_minus_step=interval([r["layer"] - r[target] for r in rows]), layer_minus_plain_step=interval([r["layer"] - r["one_step"] for r in rows]),
                                   went_on_to_9000=[r["seed"] for r in one["plateau_at_3000"] if r["towns"] == towns])
out["search"] = json.load(open("runs/search.json"))
out["law"] = json.load(open("runs/rivals.json"))["law"]; out["least_squares_batches"] = json.load(open("runs/rivals.json"))["least_squares_batches"]
out["stack"] = json.load(open("runs/exact.json"))["stack"]; out["hand"] = json.load(open("runs/exact.json"))["hand"]; out["traffic"] = json.load(open("runs/rivals.json"))["traffic"]
json.dump(out, open("results.json", "w", encoding="utf8"), indent=1)

# ---------------------------------------------------------------- what the page shows
f = lambda v: f"{v:.3f}"
print(f"Free and read-first networks, seeds {seeds}, {N} steps at step size {out['rate']}; 20,000 exam prompts for each number of receipts")
print("\nShare of the fare difference still missing (mean over prompts); networks: median over the five seeds [lowest to highest]")
print(f"{'receipts K':42s}" + "".join(f"{K:>9}" for K in EXAM_K))
for m in out["rivals"][8]: print(f"{m:42s}" + "".join(f"{out['rivals'][K][m]:9.3f}" if out["rivals"][K][m] < 1000 else f"{out['rivals'][K][m]:9.0f}" for K in EXAM_K))
for name, idx in (("free network", free), ("read-first network", first)):
    print(f"{name + ', median of 5':42s}" + "".join(f"{np.median(np.array(out['share'][K][N])[idx]):9.3f}" for K in EXAM_K))
    print(f"{'   lowest':42s}" + "".join(f"{np.array(out['share'][K][N])[idx].min():9.3f}" for K in EXAM_K))
    print(f"{'   highest':42s}" + "".join(f"{np.array(out['share'][K][N])[idx].max():9.3f}" for K in EXAM_K))
print("\nFree network minus each method, 8 receipts: mean of five paired differences, 95% t interval, verdict for the network")
for m, iv in out["against"][8].items(): print(f"  {m:42s} {iv['mean']:+.3f}  [{iv['low']:+.3f}, {iv['high']:+.3f}]  {iv['verdict']}")
print("\nRead-first minus free, paired:")
for K in EXAM_K: iv = out["read_first_minus_free"][K]; print(f"  K = {K:2d}: {iv['mean']:+.4f}  [{iv['low']:+.4f}, {iv['high']:+.4f}]")
if "own_rate" in out:
    o = out["own_rate"]; print(f"\nThe {o['kind']} network at its own best step size {o['rate']} (seed 40 chose it; it is the smallest size tried): median share, and paired difference to the free network")
    for K in EXAM_K: iv = o["minus_free"][K]; print(f"  K = {K:2d}: {np.median(o['share'][K]):.3f}   minus free {iv['mean']:+.4f}  [{iv['low']:+.4f}, {iv['high']:+.4f}]")
print("\nFree network along its own training, 8 receipts: share missing, and the cosine of its departure from ridge with each method's departure (median of 5)")
print(f"{'step':>6} {'missing':>8}  " + "  ".join(f"{m[:22]:>22}" for m in list(directions) + ["made-up"]))
for p in points:
    rows = out["departure"][p]["free"]
    print(f"{p:>6} {np.median(np.array(out['share'][8][p])[free]):8.3f}  " + "  ".join(f"{np.median([r[m] for r in rows]):22.2f}" for m in list(directions) + ["made-up: ridge plus independent error"]))
iv = out["step_share_early_minus_late"]; print(f"squared cosine with one step, step {points[1]} minus step {N}: {iv['mean']:+.3f} [{iv['low']:+.3f}, {iv['high']:+.3f}]")
print("\nOrder of the receipts changed: change of the fares as a share of the fare variance")
for p in (0, N): print(f"  step {p}: free {summary(np.array(out['order'][p])[free])['median']:.4f}  read-first {summary(np.array(out['order'][p])[first])['median']:.4f}")
print("\nSwap tests at step", N, "(2,000 pairs; median over five networks [range]); block 0 = after the embedding")
for name in ("free", "read_first"):
    sw = out["swap"][str(N)][name]
    for key, blocks in sw["score"].items():
        print(f"  {name}: {key}")
        for b, c in sorted(blocks.items(), key=lambda t: int(t[0])):
            print(f"     after block {b}: " + "  ".join(f"{k} {v['median']:.2f} [{v['low']:.2f}, {v['high']:.2f}]" for k, v in c.items()))
    for key, c in sw["chosen"].items(): print(f"  {name}: largest tariff weight, block chosen on other pairs, {key}: median {c['tariff']['median']:.3f} [{c['tariff']['low']:.3f}, {c['tariff']['high']:.3f}]  blocks {[r['block'] for r in c['each']]}  R2 {[round(r['r2'], 2) for r in c['each']]}")
print("\nPrice notes of the read-first networks at step", N)
for k, v in out["note_summary"].items(): print(f"  {k:26s} " + (f"median {v['median']:.3f} [{v['low']:.3f}, {v['high']:.3f}]" if "median" in v else f"mean {v['mean']:+.3f} [{v['low']:+.3f}, {v['high']:+.3f}]"))
print("  reference lines:", {k: round(v, 3) for k, v in out["readout_reference"].items()})
if longer:
    print(f"\nThe pair of seed 41 at {out['longer']['steps']} steps: share missing free / read-first")
    for K in EXAM_K: print(f"  K = {K:2d}: {out['longer']['share'][K][0]:.3f} / {out['longer']['share'][K][1]:.3f}")
    print("  swap, free:", out["longer"]["swap"]); print("  departure, free:", {k: round(v, 2) for k, v in out["longer"]["departure_free"].items()})
print("\nOne layer without softmax")
for towns, r in out["one_layer"].items(): print(f"  {towns}: distance median {r['distance']['median']:.4f} [{r['distance']['low']:.4f}, {r['distance']['high']:.4f}]; layer minus its step {r['layer_minus_step']['mean']:+.4f} [{r['layer_minus_step']['low']:+.4f}, {r['layer_minus_step']['high']:+.4f}]; went on to 9,000: {r['went_on_to_9000']}")
