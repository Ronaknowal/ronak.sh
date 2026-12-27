"""Reads runs/seed_2800.json ... seed_2809.json, prints every table of the page, judges the success lines fixed
before the final seeds were run, and writes the page's results module (when given its path).

    python judge.py [results-module.js] > judge.stdout.txt
"""
import glob, json, sys
import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
runs = [json.load(open(p, encoding="utf-8")) for p in sorted(glob.glob("runs/seed_28*.json"))]
seeds = [r["seed"] for r in runs]
assert seeds == list(range(2800, 2810)), seeds
n = len(runs)
tq = float(stats.t.ppf(0.975, n - 1))


def agg(values):
    """Mean over seeds, 95 % t interval half-width, and the means of the two halves of the seeds."""
    v = np.asarray(values, float)
    half = tq * v.std(ddof=1) / np.sqrt(len(v))
    return {"mean": float(v.mean()), "half": float(half), "first_half": float(v[:5].mean()), "second_half": float(v[5:].mean())}


def pooled(lists):
    v = np.asarray([x for l in lists for x in l if x is not None], float)
    return {"sd": float(v.std(ddof=1)), "q": [float(x) for x in np.percentile(v, [5, 25, 50, 75, 95])], "n": int(len(v))}


res = {"seeds": seeds, "t_975": tq, "seconds": float(sum(r["seconds"] for r in runs))}
lines = []


def judge(id_, ok, text, numbers):
    lines.append({"id": id_, "pass": bool(ok), "text": text, "numbers": numbers})


# ---------------------------------------------------------------- E1
ARMS1 = ("plug-in", "first-order", "relabelled", "extrapolated", "confusion", "accuracy bits", "accuracy")
E1 = []
for i, c0 in enumerate(runs[0]["E1"]):
    cell = {"world": c0["world"], "values": c0["values"], "exact": c0["exact"], "tries": []}
    for j, t0 in enumerate(c0["tries"]):
        row = {"n_tr": t0["n_tr"], "example": t0["example"], "arms": {}}
        for arm in ARMS1:
            per = [r["E1"][i]["tries"][j]["reps"][arm] for r in runs]
            if per[0][0] is None:
                continue
            row["arms"][arm] = {**agg([np.mean(p) for p in per]), **pooled(per)}
        cell["tries"].append(row)
    E1.append(cell)
res["E1"] = E1


def e1(world, values, n_tr):
    c = next(c for c in E1 if c["world"] == world and c["values"] == values)
    return c, next(t for t in c["tries"] if t["n_tr"] == n_tr)


print("E1. Mean minus the exact value, bits (95 % t half-width over ten seeds; SD over 500 repeats)")
for c in E1:
    print(f"\n{c['world']} world, {c['values']} count values, exact value {c['exact']:.4f} bits")
    print("tries  plug-in            first-order        relabelled         extrapolated       confusion MI       accuracy->bits     accuracy")
    for t in c["tries"]:
        cells = []
        for arm in ARMS1[:-1]:
            a = t["arms"].get(arm)
            cells.append("—".ljust(18) if a is None else f"{a['mean'] - c['exact']:+.3f}±{a['half']:.3f} ({a['sd']:.3f})")
        print(f"{t['n_tr']:5d}  " + " ".join(x.ljust(18) for x in cells) + f" {t['arms']['accuracy']['mean']:.3f}")

ex = lambda w, v, nt, arm: e1(w, v, nt)[1]["arms"][arm]["mean"] - e1(w, v, nt)[0]["exact"]
a = [ex(w, 21, nt, "plug-in") for w in ("informative", "null") for nt in (5, 10, 20)]
b = [ex(w, 21, 640, "plug-in") for w in ("informative", "null")]
judge("L1", min(a) >= 0.2 and max(b) <= 0.03, "plug-in excess at least +0.2 bits at 20 tries or fewer, at most +0.03 at 640 (21 values, both worlds)",
      f"smallest excess at <=20 tries {min(a):+.4f}; largest at 640 {max(b):+.4f}")
a = [abs(ex("null", 21, nt, "relabelled")) for nt in (10, 20, 40, 80, 160, 640)]
b = ex("informative", 21, 20, "relabelled")
judge("L2", max(a) <= 0.03 and b <= -0.1, "relabelled subtraction within 0.03 of 0 in the null world from 10 tries; at least 0.1 below the exact value at 20 tries (informative)",
      f"largest |null| {max(a):.4f}; informative at 20 tries {b:+.4f}")
a = [ex(w, 21, 20, "first-order") for w in ("informative", "null")]
b = [ex(w, 21, nt, "first-order") for w in ("informative", "null") for nt in (80, 160, 640)]
judge("L3", min(a) >= 0.1 and max(b) <= 0.05, "first-order correction leaves at least +0.1 at 20 tries and at most +0.05 from 80 (21 values, both worlds)",
      f"at 20 tries {a[0]:+.4f}, {a[1]:+.4f}; largest from 80 {max(b):+.4f}")
a = [ex(w, 21, nt, "extrapolated") for w in ("informative", "null") for nt in (20, 40, 80, 160, 640)]
judge("L4", max(abs(x) for x in a) <= 0.06, "extrapolation within 0.06 of the exact value from 20 tries (21 values, both worlds)",
      f"largest |error| {max(abs(x) for x in a):.4f}; SD over repeats at 20 tries {e1('informative', 21, 20)[1]['arms']['extrapolated']['sd']:.4f} (informative), {e1('null', 21, 20)[1]['arms']['extrapolated']['sd']:.4f} (null)")
a = ex("informative", 21, 640, "confusion")
b = [e1("null", 21, nt)[1]["arms"]["confusion"]["mean"] for nt in (5, 10, 20)]
judge("L5", a < 0 and min(b) > 0.1, "confusion-table MI below the exact value at 640 tries (informative) and above 0.1 bits in the null world at 20 tries or fewer",
      f"informative at 640 {a:+.4f}; smallest null value at <=20 tries {min(b):.4f}")
a = [ex("informative", 21, nt, "accuracy bits") for nt in (40, 80, 160, 640)]
judge("L6", max(a) <= -0.4, "accuracy turned into bits at least 0.4 bits below the exact value from 40 tries (informative)", f"closest {max(a):+.4f}")

# ---------------------------------------------------------------- E2
ARMS2 = ("plug-in", "first-order", "extrapolated", "relabelled", "decoder difference", "bin accuracy", "count accuracy")
E2 = []
for i, c0 in enumerate(runs[0]["E2"]):
    cell = {k: c0[k] for k in ("world", "exact_words", "exact_count", "exact_extra")}
    cell["tries"] = []
    for j, t0 in enumerate(c0["tries"]):
        row = {"n_tr": t0["n_tr"], "arms": {}}
        for arm in ARMS2:
            per = [r["E2"][i]["tries"][j]["reps"][arm] for r in runs]
            row["arms"][arm] = {**agg([np.mean(p) for p in per]), **pooled(per)}
        d = np.concatenate([r["E2"][i]["tries"][j]["reps"]["decoder difference"] for r in runs])
        row["share_above_0"] = float(np.mean(d > 0))
        row["share_seed"] = agg([np.mean(np.asarray(r["E2"][i]["tries"][j]["reps"]["decoder difference"]) > 0) for r in runs])
        cell["tries"].append(row)
    E2.append(cell)
res["E2"] = E2
print("\n\nE2. Timing extra (words minus count), bits; decoder comparison (bin model minus count decoder, held-out accuracy)")
for c in E2:
    print(f"\n{c['world']} world: exact MI of the word {c['exact_words']:.4f}, of the count {c['exact_count']:.4f}, timing extra {c['exact_extra']:.4f} bits")
    print("tries  plug-in   first-order  extrapolated  relabelled  decoder difference  share above 0")
    for t in c["tries"]:
        A = t["arms"]
        print(f"{t['n_tr']:5d}  {A['plug-in']['mean']:+.3f}    {A['first-order']['mean']:+.3f}       {A['extrapolated']['mean']:+.3f}        {A['relabelled']['mean']:+.3f}      {A['decoder difference']['mean']:+.4f}±{A['decoder difference']['half']:.4f}    {t['share_above_0']:.3f}")
e2 = lambda w, nt: next(t for t in next(c for c in E2 if c["world"] == w)["tries"] if t["n_tr"] == nt)
a = [e2("rate", nt)["arms"]["plug-in"]["mean"] for nt in (10, 20, 40, 80)]
b = [e2("rate", nt)["arms"]["extrapolated"]["mean"] for nt in (10, 20, 40, 80, 160)]
judge("L7", min(a) >= 0.5 and min(b) >= 0.2, "rate world: plug-in timing extra at least 0.5 bits up to 80 tries; extrapolated at least 0.2 up to 160",
      f"smallest plug-in {min(a):+.4f}; smallest extrapolated {min(b):+.4f}")
a = [e2("rate", nt)["arms"]["decoder difference"]["mean"] for nt in (10, 20, 40, 80, 160, 640)]
b = [e2("rate", nt)["share_above_0"] for nt in (10, 20, 40, 80, 160, 640)]
judge("L8", max(a) <= 0 and max(b) <= 0.45, "rate world: decoder difference at most 0 on average and above 0 in at most 45 % of repeats, every number of tries",
      f"largest mean {max(a):+.4f}; largest share {max(b):.3f}")
a = [e2("timing", nt)["share_above_0"] for nt in (20, 40, 80, 160, 640)]
judge("L9", min(a) >= 0.9, "timing world: decoder difference above 0 in at least 90 % of repeats from 20 tries", f"smallest share {min(a):.3f}; at 10 tries {e2('timing', 10)['share_above_0']:.3f}")
a = [e2("dead time", nt)["share_above_0"] for nt in (10, 20, 40, 80, 160, 640)]
judge("L9b", max(a) <= 0.45, "dead-time world (program checked once on pilot seeds before the finals): share above 0 at most 45 % at every number of tries",
      f"largest share {max(a):.3f}; exact timing extra {next(c for c in E2 if c['world'] == 'dead time')['exact_extra']:.4f} bits")

# ---------------------------------------------------------------- E3
E3 = []
for i, c0 in enumerate(runs[0]["E3"]):
    row = {k: c0[k] for k in ("errors", "n_rep", "t_sel", "selections_per_min")}
    if "confusion_counts" in c0:
        row["confusion_counts"] = c0["confusion_counts"]
    for k in ("p_acc", "p_back", "formula", "confusion", "walk", "walk_k2", "typed", "typed_k2", "progress_per_selection"):
        vals = [r["E3"][i].get(k) for r in runs]
        row[k] = None if any(v is None for v in vals) else agg(vals)
    E3.append(row)
res["E3"] = E3
print("\n\nE3. The speller (means over ten seeds; bits per minute)")
print("errors     reps  t_sel  p_acc   formula  confusion  walk    typed   walk k=2  typed k=2")
f = lambda x: "—" if x is None else f"{x['mean']:.2f}"
for r in E3:
    print(f"{r['errors']:9s}  {r['n_rep']:4d}  {r['t_sel']:5.1f}  {r['p_acc']['mean']:.4f}  {f(r['formula']):7s}  {f(r['confusion']):9s}  {f(r['walk']):6s}  {f(r['typed']):6s}  {f(r['walk_k2']):8s}  {f(r['typed_k2'])}")
ev = [r for r in E3 if r["errors"] == "even"]
nb = [r for r in E3 if r["errors"] == "neighbour"]
a = [abs(r["typed"]["mean"] / r["walk"]["mean"] - 1) for r in ev if r["p_acc"]["mean"] >= 0.6]
judge("L10", max(a) <= 0.03, "even errors: typed rate within 3 % of the walk formula wherever accuracy is at least 0.6", f"largest relative gap {max(a):.4f}")
best_f = max(ev, key=lambda r: r["formula"]["mean"])
typed_ok = [r for r in ev if r["typed"] is not None]
best_t = max(typed_ok, key=lambda r: r["typed"]["mean"])
idx_f, idx_t = E3.index(best_f), E3.index(best_t)
diff = [rr["E3"][idx_t]["typed"] - rr["E3"][idx_f]["typed"] for rr in runs]
dg = agg(diff)
judge("L11", best_f["n_rep"] < best_t["n_rep"] and dg["mean"] - dg["half"] > 0,
      "even errors: the formula's best setting has fewer repetitions than the typing best, and types more slowly (interval excludes 0)",
      f"formula best at {best_f['n_rep']} repetitions, typing best at {best_t['n_rep']}; typed difference {dg['mean']:+.3f} ± {dg['half']:.3f} bits/min")
res["L11"] = {"formula_best": best_f["n_rep"], "typed_best": best_t["n_rep"], "difference": dg}
r15 = next(r for r in ev if r["n_rep"] == 15)
judge("L12", r15["p_acc"]["mean"] >= 0.99 and r15["typed"]["mean"] < 0.6 * best_t["typed"]["mean"],
      "15 repetitions: accuracy at least 0.99 and typed rate below 0.6 of the best", f"accuracy {r15['p_acc']['mean']:.4f}; typed {r15['typed']['mean']:.3f} against best {best_t['typed']['mean']:.3f} (ratio {r15['typed']['mean'] / best_t['typed']['mean']:.3f})")
best_c = max(nb, key=lambda r: r["confusion"]["mean"])
a = all(r["formula"]["mean"] < r["confusion"]["mean"] for r in nb)
judge("L13", best_c["p_acc"]["mean"] < 0.5 and a, "neighbour errors: confusion-table MI per minute highest where accuracy is below 0.5; the formula below it at every setting",
      f"highest at {best_c['n_rep']} repetitions, accuracy {best_c['p_acc']['mean']:.4f}, {best_c['confusion']['mean']:.3f} bits/min; formula below everywhere: {a}")
res["L13"] = {"best_n_rep": best_c["n_rep"]}
# per run: where the neighbour-error confusion MI per minute peaks, and the paired difference of 3 against 4 repetitions
nb_idx = [i for i, r in enumerate(runs[0]["E3"]) if r["errors"] == "neighbour"]
peaks = [runs[0]["E3"][max(nb_idx, key=lambda i: rr["E3"][i]["confusion"])]["n_rep"] for rr in runs]
i3, i4 = [i for i in nb_idx if runs[0]["E3"][i]["n_rep"] in (3, 4)]
d34 = agg([rr["E3"][i3]["confusion"] - rr["E3"][i4]["confusion"] for rr in runs])
res["L13"]["peaks"] = {str(k): peaks.count(k) for k in sorted(set(peaks))}
res["L13"]["diff_3_minus_4"] = d34
print(f"  peak of the confusion MI per minute, run by run: " + ", ".join(f"{k} repetitions in {v} runs" for k, v in res["L13"]["peaks"].items())
      + f"; 3 minus 4 repetitions {d34['mean']:+.3f} ± {d34['half']:.3f} bits/min")
print("\nneighbour errors, typed against the walk formula (the formula assumes even errors):")
for r in nb:
    if r["typed"] is not None:
        print(f"  {r['n_rep']:2d} repetitions: typed {r['typed']['mean']:.3f}, walk {r['walk']['mean']:.3f}, ratio {r['typed']['mean'] / r['walk']['mean']:.4f}; backspace accuracy {r['p_back']['mean']:.4f} against {r['p_acc']['mean']:.4f}")
a = [abs(r["typed_k2"]["mean"] / r["walk_k2"]["mean"] - 1) for r in ev if r["typed_k2"] is not None and 1 - 3 * (1 - r["p_acc"]["mean"]) >= 0.2]
judge("L13c", max(a) <= 0.03, "correction cost 2 (program checked once on pilot seeds before the finals): typed within 3 % of 1 - 3(1 - p) per selection where that is at least 0.2",
      f"largest relative gap {max(a):.4f} over {len(a)} settings")

# ---------------------------------------------------------------- E4
E4 = []
for i, c0 in enumerate(runs[0]["E4"]):
    rates = np.concatenate([r["E4"][i]["rates"] for r in runs])
    true = next(r for r in ev if r["n_rep"] == c0["n_rep"])["formula"]["mean"]
    E4.append({"n_rep": c0["n_rep"], "true": true, "q": [float(x) for x in np.percentile(rates, [2.5, 25, 50, 75, 97.5])],
               "mean": float(rates.mean()), "hist": np.histogram(rates, bins=24, range=(0, 48))[0].tolist()})
r4 = np.concatenate([r["E4"][0]["rates"] for r in runs]); r6 = np.concatenate([r["E4"][1]["rates"] for r in runs])
res["E4"] = E4
res["E4_reversed"] = float(np.mean(r4 < r6)) if E4[0]["true"] > E4[1]["true"] else float(np.mean(r4 > r6))
print("\n\nE4. Formula's rate from blocks of 30 selections (20,000 blocks), bits/min")
for e in E4:
    print(f"  {e['n_rep']} repetitions: value at the true accuracy {e['true']:.3f}; block mean {e['mean']:.3f}; 2.5/25/50/75/97.5 percentiles " + ", ".join(f"{q:.2f}" for q in e["q"]))
print(f"  blocks whose order of 4 and 6 repetitions is the reverse of the true order: {res['E4_reversed']:.3f}")
e4 = E4[0]
judge("L14", (e4["q"][4] - e4["true"]) / e4["true"] > 0.15 and (e4["true"] - e4["q"][0]) / e4["true"] > 0.15,
      "blocks of 30 at 4 repetitions: the central 95 % of estimates reaches more than 15 % beyond the true value on both sides",
      f"{(e4['q'][0] / e4['true'] - 1) * 100:+.1f} % to {(e4['q'][4] / e4['true'] - 1) * 100:+.1f} %")

res["lines"] = lines
print("\n\nSuccess lines")
for l in lines:
    print(f"{l['id']:5s}{'YES' if l['pass'] else 'FAILED'}  {l['text']}\n      {l['numbers']}")
print(f"\n{sum(l['pass'] for l in lines)} of {len(lines)} lines hold. Processor time of the final runs: {res['seconds']:.0f} s.")
if len(sys.argv) > 1:
    with open(sys.argv[1], "w", encoding="utf-8") as f:
        f.write("// Written by judge.py from the final runs (seeds 2800-2809). Do not edit by hand.\n")
        f.write("export const results = " + json.dumps(res, separators=(",", ":")) + ";\n")
