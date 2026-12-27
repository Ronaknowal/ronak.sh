"""Judges the twelve lines written down before e1_one_cell.py, e2_network.py and e3_ensemble.py
were run, from their saved results. Prints each line, its numbers and PASSED or FAILED."""
import glob, json, math, sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
T95 = {19: 2.093, 9: 2.262}                     # two-sided 95 % t quantiles
verdicts = []


def line(name, ok, text):
    verdicts.append((name, ok))
    print(f"{name}: {'PASSED' if ok else 'FAILED'} - {text}")


def wilson(k, n, z=1.96):
    if n == 0: return (float("nan"), float("nan"))
    p = k / n; d = 1 + z * z / n; c = (p + z * z / (2 * n)) / d; h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return c - h, c + h


# ---------------------------------------------------------------- E1
e1 = json.load(open("e1.json"))
rt = np.array(e1["r_true"]); R = lambda a, dt: np.array(e1["rates"][f"{a}|{dt}"])
dts = e1["dts"]
d1 = max(np.max(np.abs(R("exact-tick", dt) - R("rk4-tick", dt)) / rt) for dt in dts)
line("L1", d1 <= 1e-9, f"exact-tick and rk4-tick: largest relative difference over 150 currents and 8 steps {d1:.2e} (line: 1e-9)")
d2 = max(np.max(np.abs(R("exact-inside", dt) - rt) / rt) for dt in dts)
line("L2", d2 <= 1e-6, f"exact-inside against the formula: largest relative error {d2:.2e} (line: 1e-6)")
inside_bound = True
for dt in dts:
    if abs(5.0 / dt - round(5.0 / dt)) > 1e-9: continue
    rel = (R("exact-tick", dt) - rt) / rt
    lo = -dt * rt / 1000 / (1 + dt * rt / 1000)
    inside_bound &= bool(np.all(rel <= 1e-9) and np.all(rel > lo - 1e-9))
line("L3", inside_bound, "derivation check: exact-tick errors inside (-dt R/(1 + dt R), 0] at every step that divides 5 ms")


def halving(arm, dt, dth):
    true = R(arm, dt) - rt
    f = dt / dth
    est = (R(arm, dt) - R(arm, dth)) * f / (f - 1)
    passes = np.abs(R(arm, dt) - R(arm, dth)) < 0.005 * R(arm, dt)
    return true, est, passes


true, est, passes = halving("exact-tick", 1.0, 0.5)
bad = np.abs(true) / rt > 0.01
k, n = int(np.sum(passes & bad)), int(np.sum(bad))
lo, hi = wilson(k, n)
same = float(np.mean(R("exact-tick", 1.0) == R("exact-tick", 0.5)))
line("L4", n > 0 and k / n >= 0.20, f"1 ms against 0.5 ms: the halving check passed {k} of {n} currents whose error exceeds 1 % "
     f"({100*k/n:.1f} %, 95 % interval {100*lo:.1f} to {100*hi:.1f} %); identical rates at {100*same:.1f} % of all 150 currents (line: at least 20 %)")
t01, e01, p01 = halving("exact-tick", 0.1, 0.05)
b01 = np.abs(t01) / rt > 0.01
print(f"    printed: at 0.1 ms against 0.05 ms it passed {int(np.sum(p01 & b01))} of {int(np.sum(b01))} such currents")
for dt, dth in [(0.5, 0.25), (0.2, 0.1)]:
    if f"exact-tick|{dth}" in e1["rates"]:
        t_, e_, p_ = halving("exact-tick", dt, dth); b_ = np.abs(t_) / rt > 0.01
        print(f"    printed: at {dt} ms against {dth} ms it passed {int(np.sum(p_ & b_))} of {int(np.sum(b_))} such currents")
pairs = list(zip(dts[1:], dts[:-1]))[::-1]
worst = 1.0
for dt, dth in pairs:
    t_, e_, _ = halving("euler-interp", dt, dth)
    share = float(np.mean(np.abs(e_ - t_) <= 0.10 * np.abs(t_)))
    worst = min(worst, share)
    print(f"    euler-interp {dt} against {dth} ms: estimate within 10 % of the true error at {100*share:.1f} % of currents")
line("L5", worst >= 0.95, f"euler-interp: the lowest share over all step pairs is {100*worst:.1f} % (line: at least 95 %)")
ok6 = True
for dt, dth in [(1.0, 0.5), (0.1, 0.05)]:
    t_, e_, _ = halving("exact-tick", dt, dth)
    r = e_.mean() / t_.mean()
    ok6 &= abs(r - 1) <= 0.15
    print(f"    exact-tick {dt} against {dth} ms over all currents: mean true error {t_.mean():+.4f} Hz, mean estimate {e_.mean():+.4f} Hz (ratio {r:.3f})")
line("L6", ok6, "the halving estimate of the mean error is within 15 % of the true mean at 1 ms and at 0.1 ms")
for arm in ["euler-tick", "exact-tick", "euler-interp", "exact-inside"]:
    for dt in [0.1, 1.0]:
        rel = (R(arm, dt) - rt) / rt
        print(f"    printed: {arm} at {dt} ms: median |error| {100*np.median(np.abs(rel)):.3f} %, worst {100*np.abs(rel).max():.3f} %, mean {100*rel.mean():+.3f} %")

# ---------------------------------------------------------------- E2
seeds = []
for path in sorted(glob.glob("e2_11*_11*.json")):
    seeds += json.load(open(path))
seeds.sort(key=lambda r: r["seed"])
ns = len(seeds)
ref = np.array([s["exact|0.025"]["rate"] for s in seeds])
diff = np.array([s["exact|1.0"]["rate"] - s["exact|0.025"]["rate"] for s in seeds])
sd_ref = ref.std(ddof=1)
half = T95.get(ns - 1, 2.093) * diff.std(ddof=1) / math.sqrt(ns)
line("L7", abs(diff.mean()) < sd_ref, f"{ns} seeds: mean rate at 0.025 ms {ref.mean():.4f} Hz, SD over seeds {sd_ref:.4f} Hz; paired difference 1 ms - 0.025 ms "
     f"{diff.mean():+.4f} Hz, 95 % t interval {diff.mean()-half:+.4f} to {diff.mean()+half:+.4f} Hz ({'settled' if (diff.mean()-half)*(diff.mean()+half) > 0 else 'not settled'})")
for prog in ["exact|0.05", "exact|0.1", "exact|0.2", "exact|0.5", "euler|0.1", "euler|1.0"]:
    d = np.array([s[prog]["rate"] - s["exact|0.025"]["rate"] for s in seeds]); h = T95.get(ns - 1, 2.093) * d.std(ddof=1) / math.sqrt(ns)
    print(f"    printed: {prog} - exact|0.025: {d.mean():+.4f} Hz, 95 % t interval {d.mean()-h:+.4f} to {d.mean()+h:+.4f}")
for prog in ["exact|0.025", "exact|1.0", "euler|1.0"]:
    print(f"    printed: {prog}: mean CV {np.mean([s[prog]['cv'] for s in seeds]):.4f}, mean wobble {np.mean([s[prog]['wobble'] for s in seeds]):.4f} Hz")
print(f"    printed: the tick rule at the measured rate predicts at most {100*1.0*ref.mean()/1000/(1+ref.mean()/1000):.3f} % "
      f"({ref.mean()*1.0/1000/(1+ref.mean()/1000)*ref.mean():.4f} Hz) at 1 ms for a cell firing steadily at that rate")
same6 = sum(s["nudge|1e-06"]["identical"] for s in seeds)
changed = [s for s in seeds if not s["nudge|1"]["identical"]]
ok8 = same6 >= 18 and all(s["nudge|1"]["matched_900_1000"] < 0.05 for s in changed)
line("L8", ok8, f"a 1e-6 mV nudge left the list identical in {same6} of {ns} seeds; a 1 mV nudge changed a spike in {len(changed)} of {ns}, "
     f"and in those the matched share in 900-1000 ms was at most {max([s['nudge|1']['matched_900_1000'] for s in changed] or [float('nan')]):.3f} (line: below 0.05)")
late = max(max(s["step_pair_matched"][2:]) for s in seeds)
line("L9", late < 0.05, f"0.1 against 0.05 ms: the largest matched share in any 100 ms window after 200 ms, over {ns} seeds, {late:.4f} (line: below 0.05)")
try:
    sp = json.load(open("e2_spread.json"))
    rr = np.array([r["rate"] for r in sp["reruns"]])
    print(f"    printed: 20 reruns of seed {sp['seed']} with 1 mV on one cell: {sum(not r['identical'] for r in sp['reruns'])} changed the list; "
          f"SD of the rate over the 20 reruns {rr.std(ddof=1):.4f} Hz, against {sd_ref:.4f} Hz over seeds")
except FileNotFoundError:
    print("    e2_spread.json not found")

# ---------------------------------------------------------------- E3
e3 = {int(p.split("_")[1].split(".")[0]): json.load(open(p)) for p in glob.glob("e3_*.json")}
ok10 = ok11 = ok12 = True
for n in sorted(e3):
    runs = e3[n]["runs"]
    get = lambda k: np.array([r[k] for r in runs])
    r10 = np.max(np.abs(get("inside 1 ms") / get("rate read-out") - 1))
    r11 = get("tick 1 ms") / get("inside 1 ms")
    r12 = get("tick 1 ms, repaired weights") / get("inside 1 ms") - 1
    ok10 &= r10 <= 0.05
    if n >= 100: ok11 &= bool(np.all(r11 >= 2))
    ok12 &= bool(np.all(np.abs(r12) <= 0.20))
    print(f"    {n} cells, {len(runs)} seeds: RMSE median rate read-out {np.median(get('rate read-out')):.4f}, inside 1 ms {np.median(get('inside 1 ms')):.4f}, "
          f"tick 1 ms {np.median(get('tick 1 ms')):.4f}, tick 0.1 ms {np.median(get('tick 0.1 ms')):.4f}, repaired {np.median(get('tick 1 ms, repaired weights')):.4f}; "
          f"inside/read-out worst {r10:.4f}; tick/inside {r11.min():.2f} to {r11.max():.2f}; repaired/inside - 1 {r12.min():+.3f} to {r12.max():+.3f}")
print(f"    always guessing the average: {e3[min(e3)]['average_guess']:.4f}")
line("L10", ok10, "inside 1 ms within 5 % of the rate read-out at every size and seed")
line("L11", ok11, "tick 1 ms at least twice inside 1 ms at 100 cells and more, every seed")
line("L12", ok12, "repaired weights within 20 % of inside 1 ms (either direction) at every size and seed")
print(f"\n{sum(ok for _, ok in verdicts)} of {len(verdicts)} lines passed: " + ", ".join(n for n, ok in verdicts if not ok) + (" failed" if not all(ok for _, ok in verdicts) else ""))
