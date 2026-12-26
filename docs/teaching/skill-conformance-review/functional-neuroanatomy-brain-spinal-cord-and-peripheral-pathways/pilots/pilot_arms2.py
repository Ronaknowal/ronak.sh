"""N2 pilot 2b: how much map does each engineering question need?

CHANGED AFTER pilot_arms.py, and why (this goes on the page):
  (1) The cut set in Q2 included "decision". An engineer building a device cannot
      cut a person's decision time, and with it in the set the answer was "cut the
      decision" for 99.6% of people - a question no map is needed for. The cut set
      is now the four segments a device could act on.
  (2) Q1 used one deadline equal to the population median, where a population map
      predicts the same value for everybody and so scores a coin toss by
      construction. Both the median and the 90th percentile are now scored.
  Neither change touches a seed. pilot_arms.py and its output are kept.

Map precision levels, all on the SAME people:
  L0 NAMES  : boxes, no sizes            -> pick at random
  L1 ORDER  : the rank order only
  L2 OOM    : each segment to the nearest order of magnitude (1 / 10 / 100 ms)
  L3 FULL   : the sourced segment model at this person's height and age
  L4 PERSON : L3 plus this person's own measured segments
  TRIALS    : no map at all; n timed catches per candidate cut

Run:  python -I pilot_arms2.py [seed]
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 0
rng = np.random.default_rng(SEED)
N = 4000

N20_M, N20_SD = 19.27, 1.08
EMD_M, EMD_SD = 49.73, 6.99
CM = (4.707, 0.000, 0.009, -0.005, 0.873)
PM = (2.145, 0.794, 0.059, 0.028, 0.954)
DEC_MEDIAN, DEC_GSD = 100.0, 1.25      # ASSUMPTION, not a published value
DAY_SD, MEAS_SD = 15.0, 10.0

CUTS = ["afferent", "central motor", "peripheral motor", "muscle"]   # a device could act on these
ALL = CUTS + ["decision"]


def coef(c, h, a, male):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


h = np.clip(rng.normal(170, 10, N), 150, 195)
a = rng.uniform(20, 60, N)
male = rng.integers(0, 2, N)
seg = {
    "afferent": rng.normal(N20_M, N20_SD, N),
    "central motor": coef(CM, h, a, male) + rng.normal(0, CM[4], N),
    "peripheral motor": coef(PM, h, a, male) + rng.normal(0, PM[4], N),
    "muscle": rng.normal(EMD_M, EMD_SD, N),
    "decision": DEC_MEDIAN * np.exp(rng.normal(0, np.log(DEC_GSD), N)),
}
truth = sum(seg.values())
print(f"seed {SEED}, {N} people")
print(f"true total: median {np.median(truth):.1f} ms, 5-95% "
      f"{np.percentile(truth,5):.1f}-{np.percentile(truth,95):.1f} ms\n")

# ------------------------------------------------------------------ Q1
map_total = N20_M + coef(CM, h, a, male) + coef(PM, h, a, male) + EMD_M + DEC_MEDIAN
names_total = (rng.uniform(0.3, 1.2, N) / rng.uniform(0.5, 120, N) * 1000.0
               + rng.uniform(3, 10, N) * rng.uniform(0.3, 2.0, N)
               + rng.uniform(10, 500, N))
measure_total = truth + rng.normal(0, DAY_SD, N) + rng.normal(0, MEAS_SD, N)

print("Q1 PREDICT: will this person finish inside the deadline?")
print(f"   {'arm':10s} {'T*=median':>11s} {'T*=90th pct':>13s} {'mean |err| ms':>14s}")
for k, p in [("NAMES", names_total), ("MAP", map_total), ("MEASURE", measure_total)]:
    row = []
    for q in (50, 90):
        T = float(np.percentile(truth, q))
        row.append(np.mean((p <= T) == (truth <= T)) * 100)
    print(f"   {k:10s} {row[0]:10.1f}% {row[1]:12.1f}% {np.mean(np.abs(p-truth)):14.1f}")
base = [50.0, max(90.0, 10.0)]
print(f"   {'always-in':10s} {50.0:10.1f}% {90.0:12.1f}% {'-':>14s}   (the dullest rule)")

# ------------------------------------------------------------------ Q2
saving = np.stack([0.2 * seg[s] for s in CUTS])
best = np.argmax(saving, axis=0)
print("\nQ2 DECIDE: which of the four reachable segments, cut by 20%, saves the most?")
for i, s in enumerate(CUTS):
    print(f"      true best = {s:18s} {np.mean(best==i)*100:5.1f}% of people")

pop = {"afferent": N20_M, "central motor": float(np.mean(coef(CM, h, a, male))),
       "peripheral motor": float(np.mean(coef(PM, h, a, male))), "muscle": EMD_M}
order = {s: i for i, s in enumerate(sorted(pop, key=pop.get, reverse=True))}


def oom(x):
    return 10.0 ** np.round(np.log10(x))


est = {
    "L0 NAMES": rng.random((len(CUTS), N)),
    "L1 ORDER": np.stack([np.full(N, -order[s], dtype=float) for s in CUTS]),
    "L2 OOM": np.stack([np.full(N, oom(pop[s])) for s in CUTS]),
    "L3 FULL": np.stack([np.full(N, N20_M), coef(CM, h, a, male),
                         coef(PM, h, a, male), np.full(N, EMD_M)]),
    "L4 PERSON": np.stack([seg[s] for s in CUTS]),
}
print(f"\n   {'arm':12s} {'correct':>8s}  {'ms lost vs the best cut':>24s}")
accs = {}
for k, e in est.items():
    pick = np.argmax(e, axis=0)
    accs[k] = np.mean(pick == best)
    lost = saving[best, np.arange(N)] - saving[pick, np.arange(N)]
    print(f"   {k:12s} {accs[k]*100:7.1f}% {np.mean(lost):24.2f}")

noise = np.sqrt(DAY_SD**2 + MEAS_SD**2)
print(f"   TRIALS (no map, n catches per candidate; noise SD {noise:.1f} ms):")
for n_tr in [1, 4, 16, 64, 256]:
    e = saving + rng.normal(0, noise / np.sqrt(n_tr), saving.shape)
    pick = np.argmax(e, axis=0)
    acc = np.mean(pick == best)
    lost = saving[best, np.arange(N)] - saving[pick, np.arange(N)]
    flag = "  >= L2 OOM" if acc >= accs["L2 OOM"] else ""
    print(f"      n={n_tr:4d} ({4*n_tr:5d} catches) {acc*100:7.1f}% {np.mean(lost):24.2f}{flag}")
