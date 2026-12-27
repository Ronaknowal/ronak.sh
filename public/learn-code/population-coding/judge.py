"""Reads runs/seed_1900.json ... seed_1909.json, prints every table of the page, judges the success
lines fixed before the final seeds were run, and writes the page's results module.

    python judge.py > judge.stdout.txt
"""
import glob, json, os, sys
import numpy as np
from scipy import stats

sys.stdout.reconfigure(encoding="utf-8")
runs = [json.load(open(p, encoding="utf-8")) for p in sorted(glob.glob("runs/seed_19*.json"))]
seeds = [r["seed"] for r in runs]
assert seeds == list(range(1900, 1910)), seeds
n = len(runs)
tq = float(stats.t.ppf(0.975, n - 1))


def agg(values):
    v = np.asarray(values, float)
    half = tq * v.std(ddof=1) / np.sqrt(len(v))
    a, b = v[: len(v) // 2].mean(), v[len(v) // 2:].mean()
    return {"mean": float(v.mean()), "half": float(half), "lo": float(v.mean() - half), "hi": float(v.mean() + half),
            "first_half": float(a), "second_half": float(b), "values": [float(x) for x in v]}


res = {"seeds": seeds, "t_975": tq, "seconds": float(sum(r["seconds"] for r in runs))}

# ---------------------------------------------------------------- E1
E1 = []
for i, row in enumerate(runs[0]["E1"]):
    cell = {"N": row["N"], "bound": row["bound"], "arms": {}}
    cell["bound_mean"] = float(np.mean([r["E1"][i]["bound"] for r in runs]))
    for arm in row["arms"]:
        cell["arms"][arm] = {k: agg([r["E1"][i]["arms"][arm][k] for r in runs]) for k in ("rms", "median", "big")}
    cell["ridges_2000"] = [r["E1"][i]["ridge_2000"] for r in runs]
    cell["ridges_200"] = [r["E1"][i]["ridge_200"] for r in runs]
    E1.append(cell)
res["E1"] = E1

# ---------------------------------------------------------------- E1h
E1h = []
for i, row in enumerate(runs[0]["E1h"]):
    worlds = [r["E1h"][i] for r in runs]
    rms = lambda w, a: w["arms"][a]["rms"]
    ratio = [rms(w, "vector sum") / rms(w, "likelihood readout") for w in worlds]
    ratio_peak = [rms(w, "vector sum on counts divided by own peak") / rms(w, "likelihood readout") for w in worlds]
    E1h.append({"N": row["N"], "worlds": [{"seed": r["seed"], "peaks_min": w["peaks_min"], "peaks_max": w["peaks_max"],
                                          "bound": w["bound"], "worst_bias": w["vector_sum_worst_bias"],
                                          "rms": {a: rms(w, a) for a in w["arms"]}} for r, w in zip(runs, worlds)],
                "ratio": ratio, "ratio_peak": ratio_peak,
                "ratio_median": float(np.median(ratio)), "ratio_peak_median": float(np.median(ratio_peak)),
                "share_below_1_2": float(np.mean(np.array(ratio) < 1.2)),
                "arms": {a: agg([rms(w, a) for w in worlds]) for a in row["arms"]},
                "ridges": [w["ridge"] for w in worlds]})
res["E1h"] = E1h

# ---------------------------------------------------------------- E2
E2 = []
for i, row in enumerate(runs[0]["E2"]):
    cell = {"unevenness": row["unevenness"], "uniform": {}, "bias": {}, "ridges": [r["E2"][i]["ridge"] for r in runs]}
    for arm in row["uniform"]:
        cell["uniform"][arm] = agg([r["E2"][i]["uniform"][arm]["rms"] for r in runs])
        cell["bias"][arm] = [agg([r["E2"][i]["bias"][arm][d] for r in runs]) for d in range(8)]
    E2.append(cell)
res["E2"] = E2
res["E2_directions"] = [-135, -90, -45, 0, 45, 90, 135, 180]

# ---------------------------------------------------------------- E3
E3 = []
for i, row in enumerate(runs[0]["E3"]):
    E3.append({"N": row["N"], "dt": row["dt"], "nu": row["nu"],
               "bound": float(np.mean([r["E3"][i]["bound"] for r in runs])),
               "rms": agg([r["E3"][i]["rms"] for r in runs]), "big": agg([r["E3"][i]["big"] for r in runs])})
res["E3"] = E3

# ---------------------------------------------------------------- E4
E4 = []
for i, row in enumerate(runs[0]["E4"]):
    g = lambda key: agg([r["E4"][i][key] for r in runs])
    E4.append({"noise": row["noise"], "N": row["N"],
               "arms": {a: agg([r["E4"][i]["arms"][a]["rms"] for r in runs]) for a in row["arms"]},
               "corr_mean": g("corr_mean"), "corr_abs_mean": g("corr_abs_mean"), "corr_max": g("corr_max"),
               "corr_abs_model": row["corr_abs_model"], "corr_abs_sampling": row["corr_abs_sampling"],
               "at0_real": agg([r["E4"][i]["at0_real"]["rms"] for r in runs]),
               "at0_shuffled": agg([r["E4"][i]["at0_shuffled"]["rms"] for r in runs]),
               "ridges": [r["E4"][i]["ridge"] for r in runs]})
res["E4"] = E4

# ---------------------------------------------------------------- E5, E6
res["E5"] = [{"noise": row["noise"], "arms": {a: agg([r["E5"][i]["arms"][a]["rms"] for r in runs]) for a in row["arms"]},
              "ridges": [r["E5"][i]["ridge"] for r in runs]} for i, row in enumerate(runs[0]["E5"])]
res["E6"] = [{"turn": row["turn"], "predicted": row["predicted"], "simulated": agg([r["E6"][i]["simulated"] for r in runs])}
             for i, row in enumerate(runs[0]["E6"])]
res["J_at_0_N32"] = runs[0]["J_at_0_N32"]

# ---------------------------------------------------------------- tables
def e1(N, arm, k="rms"):
    return next(c for c in E1 if c["N"] == N)["arms"][arm][k]["mean"]


print(f"Final runs: seeds {seeds[0]} to {seeds[-1]}, {res['seconds'] / 60:.1f} processor minutes in all.")
print("Every value: mean over the ten seeds; ± is the half-width of the 95% t interval over seeds.\n")
print("E1  error (RMS, degrees) against the number of meters; even ring, nu 1, window 0.25 s, own noise")
arms1 = list(E1[0]["arms"])
for c in E1:
    print(f"  N {c['N']:4d}  bound 1/sqrt(J) {c['bound_mean']:6.2f}   " + "  ".join(f"{a}: {c['arms'][a]['rms']['mean']:.2f}±{c['arms'][a]['rms']['half']:.2f}" for a in arms1))
print("\nE1h  unequal peak rates (lognormal, SD of log 0.5): RMS per world (seed), degrees")
for c in E1h:
    for w in c["worlds"]:
        print(f"  N {c['N']:4d} seed {w['seed']}: " + "  ".join(f"{a}: {v:.2f}" for a, v in w["rms"].items()) + f"   vector sum's worst bias {w['worst_bias']:.1f}")
    print(f"  N {c['N']:4d} median ratio vector sum / likelihood {c['ratio_median']:.3f} (share of worlds below 1.2: {c['share_below_1_2']:.1f}); own-peak / likelihood {c['ratio_peak_median']:.3f}")
print("\nE2  coverage, N 32: RMS (uniform lantern) and signed bias at -135 ... 180 degrees")
for c in E2:
    print(f"  unevenness {c['unevenness']}")
    for a in c["uniform"]:
        print(f"    {a:34s} RMS {c['uniform'][a]['mean']:6.2f}   bias " + " ".join(f"{b['mean']:+6.1f}" for b in c["bias"][a]))
print("\nE3  likelihood readout against the bound, by width nu and window: RMS / share over 45 deg / 1/sqrt(J)")
for c in E3:
    print(f"  N {c['N']:3d} window {c['dt']:.2f} s  nu {c['nu']:4g}: {c['rms']['mean']:6.2f}  {c['big']['mean']:.3f}  {c['bound']:6.2f}")
print("\nE4  shared noise, even ring: RMS (degrees); correlations at 0 deg over 3000 repeats")
for c in E4:
    print(f"  {c['noise']:4s} N {c['N']:5d}: " + "  ".join(f"{a}: {v['mean']:.2f}" for a, v in c["arms"].items())
          + f" | corr mean {c['corr_mean']['mean']:+.4f}, mean |corr| {c['corr_abs_mean']['mean']:.4f} (model {c['corr_abs_model']:.4f}, counting noise alone {c['corr_abs_sampling']:.4f}), largest {c['corr_max']['mean']:.3f}"
          + f" | at 0 deg real {c['at0_real']['mean']:.2f}, shuffled {c['at0_shuffled']['mean']:.2f}")
print("\nE5  mist on an uneven ring (0.8), N 32: RMS (degrees)")
for c in res["E5"]:
    print(f"  {c['noise']:4s}: " + "  ".join(f"{a}: {v['mean']:.2f}±{v['half']:.2f}" for a, v in c["arms"].items()))
print("\nE6  d' of the likelihood-ratio readout against turn x sqrt(J), N 32")
for c in res["E6"]:
    print(f"  turn {c['turn']:2d} deg: simulated {c['simulated']['mean']:.3f}±{c['simulated']['half']:.3f}, turn x sqrt(J) {c['predicted']:.3f}")

# ridge list ends
from world import RIDGES
picked = [x for c in E1 for x in c["ridges_2000"] + c["ridges_200"]] + [x for c in E1h for x in c["ridges"]] + \
         [x for c in E2 for x in c["ridges"]] + [x for c in E4 for x in c["ridges"]] + [x for c in res["E5"] for x in c["ridges"]]
top = sum(1 for x in picked if x == RIDGES[-1])
bottom = [(c["N"]) for c in E1 for x in c["ridges_2000"] + c["ridges_200"] if x == RIDGES[0]]
print(f"\nFitted line: ridge strengths picked from {RIDGES[0]:g} to {RIDGES[-1]:g}; picks at the top end: {top} of {len(picked)}; at the bottom end: {len(bottom)} (all at N = {sorted(set(bottom))}).")
res["ridge_top_picks"], res["ridge_bottom_picks"], res["ridge_picks"] = top, len(bottom), len(picked)
res["ridge_bottom_N"] = sorted(set(bottom))

# ---------------------------------------------------------------- lines
L = []


def line(id_, ok, text, numbers):
    L.append({"id": id_, "pass": bool(ok), "text": text, "numbers": numbers})


r = [(N, e1(N, "likelihood readout") / next(c for c in E1 if c["N"] == N)["bound_mean"]) for N in (16, 32, 64, 128, 256)]
line("L1", all(x <= 1.05 for _, x in r), "likelihood RMS within 5% of 1/sqrt(J) at every N >= 16",
     ", ".join(f"N {N}: {x:.4f}" for N, x in r))
r = [(c["N"], e1(c["N"], "vector sum") / e1(c["N"], "likelihood readout")) for c in E1]
line("L2", all(abs(x - 1) <= 0.03 for _, x in r), "vector sum RMS within 3% of the likelihood readout at every N",
     ", ".join(f"N {N}: {x:.4f}" for N, x in r))
r = [(N, e1(N, "brightest meter") / e1(N, "likelihood readout")) for N in (16, 32, 64, 128, 256)]
line("L3", all(x >= 2 for _, x in r), "brightest meter RMS at least twice the likelihood readout's at every N >= 16",
     ", ".join(f"N {N}: {x:.3f}" for N, x in r))
x = e1(256, "likelihood readout") / e1(16, "likelihood readout")
line("L4", 0.23 <= x <= 0.27, "likelihood RMS at 256 over RMS at 16 between 0.23 and 0.27", f"{x:.4f}")
c8 = next(c for c in E2 if c["unevenness"] == 0.8)
vs = c8["bias"]["vector sum"]; lk = c8["bias"]["likelihood readout"]
ok = abs(vs[0]["mean"]) > 30 and abs(vs[6]["mean"]) > 30 and all(abs(b["mean"]) < 1 and max(abs(b["lo"]), abs(b["hi"])) < 1.5 for b in lk)
line("L5", ok, "unevenness 0.8: vector-sum |bias| at -135 and +135 deg above 30; likelihood |bias| under 1 everywhere, intervals inside 1.5",
     f"vector sum {vs[0]['mean']:+.2f}, {vs[6]['mean']:+.2f}; likelihood largest |bias| {max(abs(b['mean']) for b in lk):.3f}, largest interval end {max(max(abs(b['lo']), abs(b['hi'])) for b in lk):.3f}")
x = c8["uniform"]["vector sum with crowding weights"]["mean"] / c8["uniform"]["likelihood readout"]["mean"]
line("L6", x <= 1.5, "unevenness 0.8: crowding-weighted vector sum RMS at most 1.5 x the likelihood readout's", f"{x:.4f}")
cells = [c for c in E3 if c["N"] == 16 and c["dt"] == 0.05]
best = min(cells, key=lambda c: c["rms"]["mean"]); bmin = min(cells, key=lambda c: c["bound"]); c32 = next(c for c in cells if c["nu"] == 32)
line("L7", best["nu"] <= 8 and bmin["nu"] == 64 and c32["rms"]["mean"] > 3 * c32["bound"],
     "16 meters, window 0.05 s: lowest RMS at nu <= 8, lowest bound at nu = 64, RMS at nu 32 above 3 x bound",
     f"lowest RMS at nu {best['nu']:g} ({best['rms']['mean']:.2f}); lowest bound at nu {bmin['nu']:g}; nu 32: {c32['rms']['mean']:.2f} against 3 x {c32['bound']:.2f}")
cells = [c for c in E3 if c["N"] == 64 and c["dt"] == 0.25]
r = [(c["nu"], c["rms"]["mean"] / c["bound"]) for c in cells]
line("L8", all(x <= 1.10 for _, x in r), "64 meters, window 0.25 s: RMS within 10% of 1/sqrt(J) at every nu", ", ".join(f"nu {a:g}: {x:.4f}" for a, x in r))
e4 = lambda noise, N: next(c for c in E4 if c["noise"] == noise and c["N"] == N)
s1, o1 = e4("sway", 1024), e4("own", 1024)
line("L9", s1["arms"]["likelihood readout"]["mean"] >= 2.9 and o1["arms"]["likelihood readout"]["mean"] <= 1.5 and s1["corr_abs_mean"]["mean"] < 0.03,
     "1024 meters: sway RMS >= 2.9 while own-noise RMS <= 1.5; sway mean |corr| < 0.03",
     f"sway {s1['arms']['likelihood readout']['mean']:.3f}, own {o1['arms']['likelihood readout']['mean']:.3f}, sway mean |corr| {s1['corr_abs_mean']['mean']:.4f}")
m2, o2 = e4("mist", 256), e4("own", 256)
x = m2["arms"]["likelihood readout"]["mean"] / o2["arms"]["likelihood readout"]["mean"]
line("L10", m2["corr_mean"]["mean"] > 0.2 and x <= 1.10, "256 meters, even ring: mist mean corr > 0.2 and likelihood RMS within 10% of own noise",
     f"mean corr {m2['corr_mean']['mean']:.4f}, RMS ratio {x:.4f}")
x = s1["at0_shuffled"]["mean"] / s1["at0_real"]["mean"]
line("L11", x < 0.5, "1024 meters, sway: shuffled RMS below 0.5 x real RMS", f"{x:.4f}")
o = [e4("own", N) for N in (16, 64, 256, 1024)]
ok = all(c["corr_abs_mean"]["mean"] < 0.01 and abs(c["at0_shuffled"]["mean"] / c["at0_real"]["mean"] - 1) <= 0.05 for c in o)
line("L12", ok, "control, own noise: mean |corr| below 0.01 and shuffled within 5% of real",
     ", ".join(f"N {c['N']}: |corr| {c['corr_abs_mean']['mean']:.4f}, shuffled/real {c['at0_shuffled']['mean'] / c['at0_real']['mean']:.4f}" for c in o))
sw = [e4("sway", N) for N in (16, 64, 256, 1024)]
ok = all(abs(c["corr_abs_mean"]["mean"] / c["corr_abs_sampling"] - 1) <= 0.10 for c in o) and all(c["corr_abs_model"] < c["corr_abs_sampling"] for c in sw)
line("L12b", ok, "(added after a trial run on a development seed, before the finals) own noise: mean |corr| within 10% of what counting 3000 repeats gives alone; sway: the model's mean |corr| below that level",
     f"counting alone {o[0]['corr_abs_sampling']:.4f}; own " + ", ".join(f"{c['corr_abs_mean']['mean']:.4f}" for c in o) + "; sway model " + ", ".join(f"{c['corr_abs_model']:.4f}" for c in sw))
e5 = {c["noise"]: c["arms"] for c in res["E5"]}
a, b, own = e5["mist"]["likelihood readout, gain 1"]["mean"], e5["mist"]["likelihood readout, gain fitted"]["mean"], e5["own"]["likelihood readout, gain 1"]["mean"]
line("L13", a >= 1.5 * b and b <= 1.25 * own, "mist, unevenness 0.8: gain-1 RMS >= 1.5 x gain-fitted, gain-fitted within 25% of the own-noise likelihood",
     f"gain 1 {a:.3f}, gain fitted {b:.3f}, own-noise likelihood {own:.3f}")
r = [(c["turn"], c["simulated"]["mean"] / c["predicted"]) for c in res["E6"]]
line("L14", all(abs(x - 1) <= 0.05 for t, x in r if t <= 10), "d' within 5% of turn x sqrt(J) for turns <= 10 deg", ", ".join(f"{t} deg: {x:.4f}" for t, x in r))
h = {c["N"]: c for c in E1h}
line("L15", h[128]["ratio_median"] >= 1.2 and h[32]["ratio_median"] >= 1.4,
     "unequal peaks: median (vector sum / likelihood) at least 1.2 at N 128 and 1.4 at N 32",
     f"N 128: {h[128]['ratio_median']:.4f} (share of worlds below 1.2: {h[128]['share_below_1_2']:.1f}); N 32: {h[32]['ratio_median']:.4f}")
line("L16", h[128]["ratio_peak_median"] <= 1.3 and h[32]["ratio_peak_median"] <= 1.3,
     "unequal peaks: median (own-peak vector sum / likelihood) at most 1.3 at both N",
     f"N 32: {h[32]['ratio_peak_median']:.4f}; N 128: {h[128]['ratio_peak_median']:.4f}")
res["lines"] = L
print("\nSuccess lines (fixed before the final seeds were run)")
for l in L:
    print(f"  {l['id']:5s}{'YES' if l['pass'] else 'FAILED':7s}{l['text']}\n         {l['numbers']}")
print(f"\n{sum(l['pass'] for l in L)} of {len(L)} lines hold")

out = os.path.join("..", "..", "..", "src", "learn", "data", "population-coding-results.js")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write("// Written by public/learn-code/population-coding/judge.py from the final runs. Do not edit.\n")
    f.write("export const results = " + json.dumps(res, indent=1) + ";\n")
