"""Reads every final run, prints every table of the page and judges the success lines.

    python judge.py                 prints the tables and the lines
    python judge.py --json <path>   also writes the summary that the page reads
    python judge.py --collect       first merges the files runs/<name>.json that the final programs write
                                    into one file, runs.json, keyed by <name>; judge.py reads only runs.json

The success lines were fixed before the final seeds 2101 to 2120 were opened.
"""
import fnmatch, glob, json, math, os, sys
import numpy as np
from scipy import stats
from scipy.special import ive
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
RUNS_FILE = os.path.join(HERE, "runs.json")
SEEDS = list(range(2101, 2121))
WORLDS = ["base", "dim", "bright", "wide", "narrow", "n20", "n120", "nopressure"]
WORLD_NAMES = {"base": "base (60 gauges, peak 2, narrowness 4, pressure SD 0.3)", "dim": "dim gauges (peak 0.5)",
               "bright": "bright gauges (peak 8)", "wide": "wide jet (narrowness 1)", "narrow": "narrow jet (narrowness 16)",
               "n20": "20 gauges", "n120": "120 gauges", "nopressure": "no pressure changes"}
ARMS = ["80% rule", "90% rule", "largest gap", "library's choice", "shuffle line", "held-out gauges", "factor analysis",
        "shrink each axis", "send every gauge", "training mean", "smoothing alone", "smoothing + PCA", "best kept count"]


if "--collect" in sys.argv:
    merged = {}
    for p in sorted(glob.glob(os.path.join(RUNS, "*.json"))):
        with open(p, encoding="utf-8") as fh:
            merged[os.path.basename(p)[:-5]] = json.load(fh)
    with open(RUNS_FILE, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(merged, fh, separators=(",", ":"))
with open(RUNS_FILE, encoding="utf-8") as fh:
    ALL_RUNS = json.load(fh)


def load(pattern):
    """Runs whose name matches the pattern (for example "a_*"), in the order of their names."""
    return [ALL_RUNS[k] for k in sorted(ALL_RUNS) if fnmatch.fnmatch(k + ".json", pattern)]


def t_interval(x):
    x = np.asarray(x, float)
    m, se = x.mean(), x.std(ddof=1) / math.sqrt(len(x))
    h = stats.t.ppf(0.975, len(x) - 1) * se
    return [float(m), float(m - h), float(m + h)]


def cp(k, n):
    lo = 0.0 if k == 0 else float(stats.beta.ppf(0.025, k, n - k + 1))
    hi = 1.0 if k == n else float(stats.beta.ppf(0.975, k + 1, n - k))
    return [lo, hi]


summary = {"lines": []}
cpu = {"a": 0.0, "b": 0.0, "c": 0.0}

def line(id_, text, ok, numbers):
    summary["lines"].append({"id": id_, "text": text, "pass": bool(ok), "numbers": numbers})

# ------------------------------------------------------------------ experiment A
A = {}
for r in load("a_*.json"):
    A[(r["world"], r["seed"])] = r
    cpu["a"] += r["cpu_s"]
assert len(A) == 160, f"experiment A: {len(A)} of 160 runs"
summary["a"] = []
print("EXPERIMENT A: how many axes to keep (U = unexplained share, of the training mean's error, against the true rate)")
for tr in ("sqrt", "raw"):
    seeds = SEEDS if tr == "sqrt" else SEEDS[:10]
    for wname in WORLDS:
        runs = [A[(wname, s)]["transforms"][tr] for s in seeds]
        best = np.array([r["arms"]["best kept count"]["U"] for r in runs])
        row = {"world": wname, "transform": tr, "runs": len(runs), "arms": {}}
        for arm in ARMS:
            U = np.array([r["arms"][arm]["U"] for r in runs])
            q = [r["arms"][arm]["q"] for r in runs]
            ex = U - best
            row["arms"][arm] = {"U": U.tolist(), "q": q, "median_U": float(np.median(U)),
                                "median_q": None if q[0] is None else float(np.median(q)),
                                "median_excess": float(np.median(ex)), "within_05": int(np.sum(ex <= 0.05)),
                                "excess_interval": t_interval(ex) if np.any(ex != 0) else [0.0, 0.0, 0.0]}
        sm = np.array([r["arms"]["smoothing alone"]["U"] for r in runs])
        sp = np.array([r["arms"]["smoothing + PCA"]["U"] for r in runs])
        row["smooth_minus_best"] = t_interval(sm - best)
        row["smoothpca_minus_smooth"] = t_interval(sp - sm)
        row["smoothpca_minus_best"] = t_interval(sp - best)
        row["smooth_sd"] = [r["arms"]["smoothing alone"]["sd"] for r in runs]
        row["input_monotone"] = all(r["input_error_monotone"] for r in runs)
        summary["a"].append(row)
        print(f"\n{tr}, {WORLD_NAMES[wname]}, {len(runs)} runs: arm, median U, median kept count, median excess over the best kept count, runs within .05")
        for arm in ARMS:
            a = row["arms"][arm]
            mq = "" if a["median_q"] is None else f"{a['median_q']:5.1f}"
            print(f"  {arm:18s} {a['median_U']:7.3f} {mq:>6s} {a['median_excess']:+7.3f} {a['within_05']:3d}/{len(runs)}")
        print(f"  smoothing alone minus best kept count: {row['smooth_minus_best'][0]:+.3f} [{row['smooth_minus_best'][1]:+.3f}, {row['smooth_minus_best'][2]:+.3f}]")
        print(f"  smoothing + PCA minus smoothing alone: {row['smoothpca_minus_smooth'][0]:+.3f} [{row['smoothpca_minus_smooth'][1]:+.3f}, {row['smoothpca_minus_smooth'][2]:+.3f}]")
        print(f"  smoothing + PCA minus best kept count: {row['smoothpca_minus_best'][0]:+.3f} [{row['smoothpca_minus_best'][1]:+.3f}, {row['smoothpca_minus_best'][2]:+.3f}]")
        print(f"  kernel SDs chosen (bins): {sorted(set(row['smooth_sd']))}; held-out input error never rises: {row['input_monotone']}")

arow = {(r["world"], r["transform"]): r for r in summary["a"]}
e80 = {w: arow[(w, "raw")]["arms"]["80% rule"]["median_excess"] for w in ("base", "dim", "bright")}
line("A1", "raw counts: the 80% rule's median excess over the best kept count is at least .10 with peak 2 and peak 0.5, and at most .05 with peak 8",
     e80["base"] >= 0.10 and e80["dim"] >= 0.10 and e80["bright"] <= 0.05,
     f"peak 2 {e80['base']:+.3f}, peak 0.5 {e80['dim']:+.3f}, peak 8 {e80['bright']:+.3f}")
okw = {arm: [w for w in WORLDS if arow[(w, "sqrt")]["arms"][arm]["median_excess"] <= 0.05] for arm in ("shuffle line", "held-out gauges")}
line("A2", "square root: the shuffle line and held-out gauges each within .05 (median excess) of the best kept count in at least 6 of 8 worlds",
     all(len(v) >= 6 for v in okw.values()), f"shuffle line {len(okw['shuffle line'])} of 8, held-out gauges {len(okw['held-out gauges'])} of 8")
s20, s120 = arow[("n20", "sqrt")]["smooth_minus_best"], arow[("n120", "sqrt")]["smooth_minus_best"]
line("A3", "square root: smoothing alone is below the best kept count with 20 gauges and above it with 120 (intervals exclude 0)",
     s20[2] < 0 and s120[1] > 0, f"20 gauges {s20[0]:+.3f} [{s20[1]:+.3f}, {s20[2]:+.3f}]; 120 gauges {s120[0]:+.3f} [{s120[1]:+.3f}, {s120[2]:+.3f}]")
a4 = [w for w in WORLDS if arow[(w, "sqrt")]["smoothpca_minus_smooth"][2] < 0 and arow[(w, "sqrt")]["smoothpca_minus_best"][2] < 0]
line("A4", "square root: smoothing + PCA below both smoothing alone and the best kept count in every world (intervals exclude 0)",
     len(a4) == 8, f"{len(a4)} of 8 worlds" + ("" if len(a4) == 8 else "; not in: " + ", ".join(w for w in WORLDS if w not in a4)))
line("A5", "held-out input error never rises with the kept count, in every run", all(r["input_monotone"] for r in summary["a"]),
     f"{sum(len(SEEDS) if r['transform'] == 'sqrt' else 10 for r in summary['a'] if r['input_monotone'])} of 240 run-transforms")

# lab A: one run per brightness, both transforms
summary["lab_a"] = {}
for wname in ("dim", "base", "bright"):
    for tr in ("raw", "sqrt"):
        t = A[(wname, 2101)]["transforms"][tr]
        summary["lab_a"][f"{wname}/{tr}"] = {
            "variances": t["variances"][:30], "shuffle_line": t["shuffle_line"][:30], "U_curve": t["U_curve"][:31],
            "q": {k: v["q"] for k, v in t["arms"].items()}, "U": {k: v["U"] for k, v in t["arms"].items()},
            "trace": t["trace"], "cum80": R.q_share(np.array(t["variances"]), 0.8)}

# ------------------------------------------------------------------ experiment B
print("\n\nEXPERIMENT B: one hidden angle, many straight axes")
summary["b_exact"] = []
print("exact, even ring, jet direction uniform, equal gauges, no pressure:")
for nu in (1.0, 4.0, 16.0):
    In = ive(np.arange(1, 400), nu)
    v = np.repeat(In ** 2, 2); v = v / v.sum()
    c = np.cumsum(v)
    row = {"nu": nu, "PR": float(1 / np.sum(v ** 2)), "count80": int(np.searchsorted(c, 0.8 - 1e-12) + 1),
           "count90": int(np.searchsorted(c, 0.9 - 1e-12) + 1), "first_two": float(c[1])}
    summary["b_exact"].append(row)
    print(f"  narrowness {nu:4.0f}: PR {row['PR']:.2f}, 80% needs {row['count80']}, 90% needs {row['count90']}, first two keep {row['first_two']:.3f}")
sim = []
for nu in (1.0, 4.0, 16.0):
    w = F.make_field(np.random.default_rng(2101), n_bins=20000, N=120, nu=nu, sig_pres=0.0, even=True, speed_sd=0.0)
    var = R.pca_fit(w["R"])[2]
    sim.append({"nu": nu, "PR": float(var.sum() ** 2 / (var ** 2).sum()), "count80": R.q_share(var, 0.8)})
    print(f"  simulated, 120 even gauges of unequal size, 20,000 bins, seed 2101, narrowness {nu:4.0f}: PR {sim[-1]['PR']:.2f}, 80% needs {sim[-1]['count80']}")
summary["b_sim_check"] = sim
ok_b1 = all(abs(s["count80"] - e["count80"]) <= 1 and abs(s["PR"] / e["PR"] - 1) <= 0.05 for s, e in zip(sim, summary["b_exact"]))
line("B1", "the simulated 80% count equals the exact one within 1 and its PR is within 5% (narrowness 1, 4, 16)", ok_b1,
     "; ".join(f"narrowness {e['nu']:.0f}: count {s['count80']} vs {e['count80']}, PR {s['PR']:.2f} vs {e['PR']:.2f}" for s, e in zip(sim, summary["b_exact"])))

B = load("b_*.json")
cpu["b"] = sum(r["cpu_s"] for r in B)
assert len(B) == 20, f"experiment B: {len(B)} of 20 runs"
summary["b"] = []
for k, (nu, sp) in enumerate([(4.0, 0.0), (4.0, 0.3), (16.0, 0.0), (16.0, 0.3)]):
    rows = [r["settings"][k] for r in B]
    keys = list(rows[0]["error_deg"].keys())
    s = {"nu": nu, "sig_pres": sp, "runs": len(rows),
         "error_median": {key: float(np.median([r["error_deg"][key] for r in rows])) for key in keys},
         "error_range": {key: [float(min(r["error_deg"][key] for r in rows)), float(max(r["error_deg"][key] for r in rows))] for key in keys},
         "d_int_median": {key: float(np.median([r["d_int"][key] for r in rows])) for key in rows[0]["d_int"]},
         "d_int_range": {key: [float(min(r["d_int"][key] for r in rows)), float(max(r["d_int"][key] for r in rows))] for key in rows[0]["d_int"]},
         "d_int_clean_ok": int(sum(abs(r["d_int"]["clean rates"] - (1 if sp == 0 else 2)) <= 0.3 for r in rows)),
         "d_int_counts_min": float(min(r["d_int"]["counts"] for r in rows)),
         "PR_clean_median": float(np.median([r["PR clean"] for r in rows])),
         "count80_clean": sorted(set(r["80% clean"] for r in rows)),
         "smooth_sd": sorted(set(r["smooth_sd"] for r in rows))}
    summary["b"].append(s)
    print(f"\nnarrowness {nu:.0f}, pressure SD {sp}, {len(rows)} runs: mean |error| of the jet direction (degrees), median [min, max] over runs")
    for key in keys:
        print(f"  {key:30s} {s['error_median'][key]:6.1f} [{s['error_range'][key][0]:.1f}, {s['error_range'][key][1]:.1f}]")
    print("  two-nearest-neighbour estimate d_int, median [min, max]: " + "; ".join(f"{key} {s['d_int_median'][key]:.2f} [{s['d_int_range'][key][0]:.2f}, {s['d_int_range'][key][1]:.2f}]" for key in s["d_int_median"]))
    print(f"  clean rates: PR median {s['PR_clean_median']:.2f}, 80% counts {s['count80_clean']}; kernel SDs {s['smooth_sd']}")
bb = summary["b"]
line("B2", "d_int on clean rates within 0.3 of the true count (1 without pressure, 2 with) in at least 18 of 20 runs of every setting; on counts at least 10 in every run",
     all(s["d_int_clean_ok"] >= 18 for s in bb) and all(s["d_int_counts_min"] >= 10 for s in bb),
     "; ".join(f"narrowness {s['nu']:.0f} pressure {s['sig_pres']}: {s['d_int_clean_ok']}/20, counts min {s['d_int_counts_min']:.1f}" for s in bb))
b3n = [s for s in bb if s["nu"] == 16.0]; b3w = [s for s in bb if s["nu"] == 4.0]
ok_b3 = all(s["error_median"]["PC1-PC2, smoothed counts"] >= 2 * s["error_median"]["Isomap 10, smoothed counts"] for s in b3n) and \
        all(abs(s["error_median"]["PC1-PC2, smoothed counts"] - s["error_median"]["Isomap 10, smoothed counts"]) <= 2 for s in b3w)
line("B3", "smoothed counts: at narrowness 16 the PC1-PC2 picture's median error is at least twice Isomap's (10 neighbours); at narrowness 4 within 2 degrees of it (both pressure settings)",
     ok_b3, "; ".join(f"narrowness {s['nu']:.0f} pressure {s['sig_pres']}: PC1-PC2 {s['error_median']['PC1-PC2, smoothed counts']:.1f}, Isomap 10 {s['error_median']['Isomap 10, smoothed counts']:.1f}" for s in bb))

# ------------------------------------------------------------------ experiment C
print("\n\nEXPERIMENT C: structure with no shared cause (square-root counts)")
Cr = load("c_*.json")
cpu["c"] = sum(r["cpu_s"] for r in Cr)
assert len(Cr) == 20, f"experiment C: {len(Cr)} of 20 runs"
summary["c"] = {}
for wname in ("clogging only", "rain gun", "gun + clogging"):
    rows = [r["worlds"][wname] for r in Cr]
    above = sum(r["gain"] > max(r["slid gains"]) for r in rows)
    above_rev = sum(r["gain"] > max(r["reversed gains"]) for r in rows)
    s = {"runs": len(rows)}
    for key in ("PC1 share", "first two", "80% count", "PR", "clean 80% count", "clean PC1 share", "shuffle count", "factor analysis count", "gain"):
        vals = [r[key] for r in rows]
        s[key] = {"median": float(np.median(vals)), "min": float(min(vals)), "max": float(max(vals))}
    s["slid_max"] = {"median": float(np.median([max(r["slid gains"]) for r in rows])), "max": float(max(max(r["slid gains"]) for r in rows))}
    s["above_slid"] = int(above); s["above_slid_ci"] = cp(above, len(rows))
    s["above_reversed"] = int(above_rev)
    s["clean80_le4"] = int(sum(r["clean 80% count"] <= 4 for r in rows))
    s["shuffle_le1"] = int(sum(r["shuffle count"] <= 1 for r in rows)); s["shuffle_ge3"] = int(sum(r["shuffle count"] >= 3 for r in rows))
    summary["c"][wname] = s
    print(f"\n{wname}, {len(rows)} runs (median [min, max]):")
    for key in ("PC1 share", "first two", "80% count", "PR", "clean PC1 share", "clean 80% count", "shuffle count", "factor analysis count", "gain"):
        print(f"  {key:22s} {s[key]['median']:.3f} [{s[key]['min']:.3f}, {s[key]['max']:.3f}]")
    print(f"  largest of 19 slid gains: median {s['slid_max']['median']:.3f}, largest {s['slid_max']['max']:.3f}")
    print(f"  gain above all 19 slid copies in {above} of {len(rows)} runs (95% interval {s['above_slid_ci'][0]:.2f} to {s['above_slid_ci'][1]:.2f}); above all 9 reversed copies in {above_rev}")
cc = summary["c"]
line("C1", "clogging only, clean log rates: the 80% count is at most 4 in at least 16 of 20 runs", cc["clogging only"]["clean80_le4"] >= 16,
     f"{cc['clogging only']['clean80_le4']} of 20")
line("C2", "held-out gain above all 19 slid copies in at least 18 of 20 runs of the gun and of the gun with clogging, and in at most 2 of 20 clogging-only runs",
     cc["rain gun"]["above_slid"] >= 18 and cc["gun + clogging"]["above_slid"] >= 18 and cc["clogging only"]["above_slid"] <= 2,
     f"gun {cc['rain gun']['above_slid']}, gun + clogging {cc['gun + clogging']['above_slid']}, clogging only {cc['clogging only']['above_slid']} of 20")
line("C3", "shuffle-line count at most 1 in at least 18 of 20 clogging-only runs, and at least 3 in at least 18 of 20 gun runs",
     cc["clogging only"]["shuffle_le1"] >= 18 and cc["rain gun"]["shuffle_ge3"] >= 18,
     f"clogging only {cc['clogging only']['shuffle_le1']}, gun {cc['rain gun']['shuffle_ge3']} of 20")
c0 = [r for r in Cr if r["seed"] == 2101][0]
summary["lab_c"] = {w: {"scores": c0["worlds"][w]["scores_first_600"][::2], "variances": c0["worlds"][w]["variances"][:20],
                        "gain": c0["worlds"][w]["gain"], "slid": c0["worlds"][w]["slid gains"], "pc1": c0["worlds"][w]["PC1 share"]} for w in c0["worlds"]}

# ------------------------------------------------------------------ the reversal test
Rv = load("r_*.json")
assert len(Rv) == 20, f"reversal: {len(Rv)} of 20 runs"
summary["reversal"] = {k: {"median": float(np.median([r[k] for r in Rv])), "min": float(min(r[k] for r in Rv)), "max": float(max(r[k] for r in Rv))} for k in ("by angle", "by time")}
print("\n\nTHE REVERSAL TEST (built into the world, so it must pass): distance between forward and backward states over the mean distance of random pairs")
for k, v in summary["reversal"].items():
    print(f"  matched {k}: median {v['median']:.3f} [{v['min']:.3f}, {v['max']:.3f}]")

summary["cpu_minutes"] = {k: v / 60 for k, v in cpu.items()}
print(f"\nprocessor time of the final runs: A {cpu['a'] / 60:.1f} min, B {cpu['b'] / 60:.1f} min, C {cpu['c'] / 60:.1f} min")
print("\nSUCCESS LINES (fixed before the final seeds were opened)")
for l in summary["lines"]:
    print(f"{l['id']:3s} {'YES' if l['pass'] else 'FAILED'}  {l['text']}\n     {l['numbers']}")
print(f"\n{sum(l['pass'] for l in summary['lines'])} of {len(summary['lines'])} lines hold")

if "--json" in sys.argv:
    with open(sys.argv[sys.argv.index("--json") + 1], "w", encoding="utf-8", newline="\n") as fh:
        json.dump(summary, fh)
