"""N2 pilot 2: three ways to answer an engineer's two questions, scored on the same people.

Q1 PREDICT: will this person's touch-to-force loop finish inside a deadline?
Q2 DECIDE : which one of five segments, cut by 20%, saves the most milliseconds?

Arms
  NAMES   : the named-parts diagram. Correct topology, no numbers. Velocities and
            lengths drawn across the whole human range.
  MAP     : the sourced segment model (this lesson's map), population values.
  MEASURE : no map at all. One timed catch on a previous day.
  TRIALS  : no map, but allowed n timed catches per candidate cut (an intervention).

Everything about the NEURAL segments is published (see pilot_ladder.py SOURCES).
The DECISION term has no published value usable here: it is an ASSUMPTION of this
simulation, declared below, and every conclusion that leans on it says so.

Run:  python -I pilot_arms.py [seed]
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 0
rng = np.random.default_rng(SEED)
N = 4000

# ---- published pieces (ms) -------------------------------------------------
N20_M, N20_SD = 19.27, 1.08           # Dziadkowiak 2021 Table 3, n=50 controls
EMD_M, EMD_SD = 49.73, 6.99           # Begovic 2014, n=14, rectus femoris
CM = (4.707, 0.000, 0.009, -0.005, 0.873)   # Cantone 2023 Table 1, FDI CMCT
PM = (2.145, 0.794, 0.059, 0.028, 0.954)    # Cantone 2023 Table 1, FDI PMCT

# ---- declared assumption, NOT a published value ----------------------------
DEC_MEDIAN, DEC_GSD = 100.0, 1.25     # decision term: lognormal, median 100 ms
DAY_SD = 15.0                          # same person, another day
MEAS_SD = 10.0                         # reading a catch distance off a ruler

SEGS = ["afferent", "central motor", "peripheral motor", "muscle", "decision"]


def coef(c, h, a, male):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


def population(rng, n):
    h = np.clip(rng.normal(170, 10, n), 150, 195)
    a = rng.uniform(20, 60, n)
    male = rng.integers(0, 2, n)
    s = {
        "afferent": rng.normal(N20_M, N20_SD, n),
        "central motor": coef(CM, h, a, male) + rng.normal(0, CM[4], n),
        "peripheral motor": coef(PM, h, a, male) + rng.normal(0, PM[4], n),
        "muscle": rng.normal(EMD_M, EMD_SD, n),
        "decision": DEC_MEDIAN * np.exp(rng.normal(0, np.log(DEC_GSD), n)),
    }
    return h, a, male, s


h, a, male, seg = population(rng, N)
truth = sum(seg.values())
print(f"seed {SEED}, {N} simulated people")
print(f"true total: median {np.median(truth):.1f} ms, 5-95% "
      f"{np.percentile(truth,5):.1f}-{np.percentile(truth,95):.1f} ms")
DEADLINE = float(np.median(truth))
print(f"deadline T* = population median = {DEADLINE:.1f} ms\n")

# ---------------------------------------------------------------- Q1 PREDICT
pred = {}
# MAP: everything the sources give, at this person's height and age, plus the
# population median decision term (the map cannot know a person's decision time).
pred["MAP"] = (N20_M + coef(CM, h, a, male) + coef(PM, h, a, male) + EMD_M + DEC_MEDIAN)
# NAMES: right boxes, no numbers.
nseg = rng.uniform(3, 10, N)
pred["NAMES"] = (rng.uniform(0.3, 1.2, N) / rng.uniform(0.5, 120, N) * 1000.0
                 + nseg * rng.uniform(0.3, 2.0, N)
                 + rng.uniform(10, 500, N))
# MEASURE: one timed catch on a previous day.
pred["MEASURE"] = truth + rng.normal(0, DAY_SD, N) + rng.normal(0, MEAS_SD, N)

print("Q1 PREDICT  (will this person finish inside T*?)")
print(f"   {'arm':10s} {'correct':>8s}  {'mean |error| ms':>16s}")
for k in ["NAMES", "MAP", "MEASURE"]:
    acc = np.mean((pred[k] <= DEADLINE) == (truth <= DEADLINE))
    print(f"   {k:10s} {acc*100:7.1f}% {np.mean(np.abs(pred[k]-truth)):16.1f}")
print(f"   {'coin toss':10s} {50.0:7.1f}% {'-':>16s}")

# ----------------------------------------------------------------- Q2 DECIDE
# Cutting segment s by 20% saves 0.2 * seg[s].
saving = np.stack([0.2 * seg[s] for s in SEGS])        # (5, N)
best = np.argmax(saving, axis=0)
print("\nQ2 DECIDE  (which of five segments, cut by 20%, saves the most?)")
print("   true best segment, share of people:")
for i, s in enumerate(SEGS):
    print(f"      {s:18s} {np.mean(best==i)*100:5.1f}%")

# MAP ranks by its own population+person estimate of each segment.
map_est = np.stack([
    np.full(N, N20_M), coef(CM, h, a, male), coef(PM, h, a, male),
    np.full(N, EMD_M), np.full(N, DEC_MEDIAN)])
acc_map = np.mean(np.argmax(map_est, axis=0) == best)
acc_names = np.mean(rng.integers(0, 5, N) == best)
print(f"\n   {'arm':24s} {'correct':>8s}")
print(f"   {'NAMES (pick at random)':24s} {acc_names*100:7.1f}%")
print(f"   {'MAP':24s} {acc_map*100:7.1f}%")

# TRIALS: no map, but n timed catches per candidate cut, each read with noise.
print(f"   {'TRIALS (no map, n catches per candidate):':24s}")
noise = np.sqrt(DAY_SD**2 + MEAS_SD**2)
for n_tr in [1, 2, 4, 8, 16, 32, 64]:
    est = saving + rng.normal(0, noise / np.sqrt(n_tr), saving.shape)
    acc = np.mean(np.argmax(est, axis=0) == best)
    flag = "  <= matches MAP" if acc >= acc_map else ""
    print(f"      n={n_tr:3d}  ({5*n_tr:3d} catches in all)  {acc*100:7.1f}%{flag}")
