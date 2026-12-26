"""N2 pilot 3: (a) when does rank order stop being enough? (b) where millimetres do decide.

(a) Q2 of pilot_arms2 was won by rank order alone because one segment is far the
    largest. Shrink it until the ordering is contested and see where each level of
    map precision starts to earn its keep. A reason for a result is a claim too.

(b) Timing is set by centimetres of body height. Reach is set by millimetres of
    tissue. Cortical thickness, from Fischl & Dale 2000 PNAS 97:11050, Table 1 and
    text (checked on the page image):
      overall automated mean 2.5 +/- 0.7 mm over 30 subjects (at gyral crowns)
      gyri 2.7 +/- 0.3 mm, sulci 2.2 +/- 0.3 mm
      >99% of measurements inside the known bounds 1 and 4.5 mm
      within-subject test-retest SD 0.25 mm; across scanners 0.31 mm
      automated vs postmortem, lateral cortex: 2.9 vs 3.5 mm, a 0.6 mm disagreement
    Question: a recording site at a FIXED depth below the pial surface. What share
    of locations put it inside the middle third of the ribbon? This is a geometry
    calculation on published distributions. It is not a claim about any device,
    procedure, person or outcome.

Run:  python -I pilot_mm.py [seed]
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 0
rng = np.random.default_rng(SEED)
N = 200000

# ------------------------------------------------------------------ part (a)
print("(a) WHEN IS RANK ORDER NO LONGER ENOUGH?")
N20_M, N20_SD = 19.27, 1.08
EMD_M, EMD_SD = 49.73, 6.99
CM = (4.707, 0.0, 0.009, -0.005, 0.873)
PM = (2.145, 0.794, 0.059, 0.028, 0.954)
M = 4000
h = np.clip(rng.normal(170, 10, M), 150, 195)
a = rng.uniform(20, 60, M)
male = rng.integers(0, 2, M)
cm_t = CM[0] + CM[2] * h + CM[3] * a
pm_t = PM[0] + PM[1] * male + PM[2] * h + PM[3] * a
print(f"   {'muscle term':>12s} {'L0 NAMES':>9s} {'L1 ORDER':>9s} {'L2 OOM':>8s} "
      f"{'L3 FULL':>8s} {'L4 PERSON':>10s}   true-best segment mix")
for scale in [1.0, 0.6, 0.45, 0.4, 0.35, 0.25, 0.15]:
    em = EMD_M * scale
    seg = np.stack([
        rng.normal(N20_M, N20_SD, M),
        cm_t + rng.normal(0, CM[4], M),
        pm_t + rng.normal(0, PM[4], M),
        rng.normal(em, EMD_SD * scale, M)])
    best = np.argmax(seg, axis=0)
    pop = np.array([N20_M, cm_t.mean(), pm_t.mean(), em])
    ests = {
        "L0": rng.random((4, M)),
        "L1": np.tile((-np.argsort(np.argsort(-pop))).astype(float)[:, None], (1, M)),
        "L2": np.tile((10.0 ** np.round(np.log10(pop)))[:, None], (1, M)),
        "L3": np.stack([np.full(M, N20_M), cm_t, pm_t, np.full(M, em)]),
        "L4": seg,
    }
    # TIE RULE, scored as part of the arm: argmax would silently hand every tie to
    # the first row, so ties are broken at random instead (a tiny jitter, 1e-9 of
    # the value's own size, added before the argmax).
    accs = [np.mean(np.argmax(e + rng.random(e.shape) * 1e-9 * (np.abs(e) + 1),
                              axis=0) == best) * 100 for e in ests.values()]
    mix = "/".join(f"{np.mean(best == i)*100:.0f}" for i in range(4))
    print(f"   {em:9.1f} ms {accs[0]:8.1f}% {accs[1]:8.1f}% {accs[2]:7.1f}% "
          f"{accs[3]:7.1f}% {accs[4]:9.1f}%   {mix}  (aff/cen/per/mus)")

# ------------------------------------------------------------------ part (b)
print("\n(b) MILLIMETRES: a fixed depth into a ribbon whose thickness varies")
BOUNDS = (1.0, 4.5)


def ribbon(mean, sd, n):
    t = rng.normal(mean, sd, n)
    return t[(t > BOUNDS[0]) & (t < BOUNDS[1])]


def hit(depth, t, place_sd=0.0, bias=0.0):
    d = depth + bias + (rng.normal(0, place_sd, t.size) if place_sd else 0.0)
    inside = (d > 0) & (d < t)
    mid = (d > t / 3) & (d < 2 * t / 3)
    return inside.mean() * 100, mid.mean() * 100


print("   population ribbon: mean 2.5 mm, SD 0.7 mm, truncated to 1.0-4.5 mm")
t_pop = ribbon(2.5, 0.7, N)
print(f"   {'depth mm':>9s} {'in the ribbon':>14s} {'in the middle third':>20s}")
for d in [0.8, 1.25, 1.5, 2.0, 2.5]:
    i, m = hit(d, t_pop)
    print(f"   {d:8.2f}  {i:13.1f}% {m:19.1f}%")

print("\n   depth 1.25 mm (half the mean), with error added:")
rows = [("no error", 0.0, 0.0),
        ("test-retest SD 0.25 mm", 0.25, 0.0),
        ("across scanners SD 0.31 mm", 0.31, 0.0),
        ("+ 0.6 mm method disagreement", 0.31, 0.6)]
for label, ps, bias in rows:
    i, m = hit(1.25, t_pop, ps, bias)
    print(f"      {label:30s} in ribbon {i:5.1f}%   middle third {m:5.1f}%")

print("\n   gyral crown vs sulcal fundus (2.7 +/- 0.3 vs 2.2 +/- 0.3 mm):")
for label, mean, sd in [("gyral crown", 2.7, 0.3), ("sulcal fundus", 2.2, 0.3)]:
    t = ribbon(mean, sd, N)
    i, m = hit(1.25, t)
    print(f"      {label:14s} in ribbon {i:5.1f}%   middle third {m:5.1f}%")
print("   The same 0.5 mm, on the two axes:")
print("      as thickness, it moves the middle-third hit rate by the points above;")
dt = 0.068 * 0.05        # ms per cm of height, times 0.05 cm
print(f"      as body height, it moves the hand loop by {dt*1000:.1f} us, which is")
print(f"      1/{0.873/dt:.0f} of the 0.873 ms residual SD of the Cantone CMCT model.")

print("\n   knowing THIS person's ribbon instead of the population's:")
t_one = ribbon(2.5, 0.25, N)     # one person measured, spread = the test-retest SD
i, m = hit(1.25, t_one)
print(f"      per-person measurement  in ribbon {i:5.1f}%   middle third {m:5.1f}%")
print("      (the rival that measures first wins here, and the page says so)")
