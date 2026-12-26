"""N2 rework 2 (the new centre): the map tells you WHICH ONE leg to measure.

Question for each case: which of the four legs is the longest for this person?
(Equivalently: suppose one leg were 20 % shorter, which would save the most time.)

What the map holds  [source] for three legs: group value and spread, read at the
person's height, age and sex.  For the muscle leg it holds only a RANGE [choice of
range, taken from the 8.5 to 125 ms the source cites]: no hand-muscle value was found.

World [choices, declared]: the muscle leg's group value G is drawn from the range
(uniform; log-uniform as a second look), the person's own muscle leg is G(1 + 0.14 z),
a reading of one leg has an error of SD e (1, 2 or 5 ms).  The three nerve legs of the
people ARE drawn from the map, so for those the map is right BY CONSTRUCTION; the
last block makes the map wrong by a stated amount instead.

Arms (named after what they compute; what each is told is printed):
  names          boxes without sizes: picks at random
  order          the map's order with the muscle at the middle of its range, no reading
  one, random    reads one leg chosen at random, map values for the other three
  one, afferent  reads the afferent leg (the longest WELL-KNOWN leg): control for the reason
  one, map pick  reads the leg whose map value is least certain (the muscle)
  two            reads muscle and afferent
  four, raw      reads all four, uses the readings as they are: needs no map
  four, pulled   reads all four, each pulled towards its map value by
                 prior variance / (prior variance + e^2)
  (limit)        the true legs: a ceiling, not a rival

Run:  python -I rework_pick.py [seed]
"""
import sys
import math
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 0
N = 4000
N20_M, N20_SD = 19.27, 1.08
CM = (4.707, 0.000, 0.009, -0.005, 0.873)
PM = (2.145, 0.794, 0.059, 0.028, 0.954)
CV = 0.14
LEGS = ["afferent", "central motor", "peripheral motor", "muscle"]


def coef(c, h, a, male):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


def pick(est, rng):
    """argmax with ties broken at random (the tie rule is part of the arm)."""
    return np.argmax(est + rng.random(est.shape) * 1e-9, axis=0)


def run(lo, hi, e, rng, logu=False, aff_shift=0.0, show=True):
    h = np.clip(rng.normal(170, 10, N), 150, 195)
    a = rng.uniform(20, 60, N)
    male = rng.integers(0, 2, N)
    cm_map, pm_map = coef(CM, h, a, male), coef(PM, h, a, male)
    if logu:
        G = np.exp(rng.uniform(math.log(lo), math.log(hi), N))
    else:
        G = rng.uniform(lo, hi, N)
    true = np.stack([
        rng.normal(N20_M + aff_shift, N20_SD, N),
        cm_map + rng.normal(0, CM[4], N),
        pm_map + rng.normal(0, PM[4], N),
        np.maximum(G * (1 + CV * rng.normal(0, 1, N)), 0.5)])
    best = np.argmax(true, axis=0)
    # the map: value and prior SD of each leg (muscle: middle and spread of the range)
    mid = (lo + hi) / 2
    var_g = (hi - lo) ** 2 / 12
    sd_mus = math.sqrt(var_g + CV**2 * (var_g + mid**2))
    mapv = np.stack([np.full(N, N20_M), cm_map, pm_map, np.full(N, mid)])
    psd = np.array([N20_SD, CM[4], PM[4], sd_mus])
    read = true + rng.normal(0, e, true.shape)
    w = (psd**2 / (psd**2 + e**2))[:, None]
    pulled = mapv + w * (read - mapv)
    idx = np.arange(N)

    def one(which):                     # which: array of leg numbers, one per person
        est = mapv.copy()
        est[which, idx] = read[which, idx]
        return est

    two = mapv.copy(); two[0] = read[0]; two[3] = read[3]
    arms = {
        "names": rng.random((4, N)),
        "order": mapv,
        "one, random": one(rng.integers(0, 4, N)),
        "one, afferent": one(np.zeros(N, dtype=int)),
        "one, map pick": one(np.full(N, int(np.argmax(psd)))),
        "two": two,
        "four, raw": read,
        "four, pulled": pulled,
    }
    out = {}
    for k, est in arms.items():
        p = pick(est, rng)
        out[k] = (np.mean(p == best) * 100,
                  float(np.mean(0.2 * (true[best, idx] - true[p, idx]))))
    mix = "/".join(f"{np.mean(best == i)*100:.0f}" for i in range(4))
    return out, mix


def closed_form_order(lo, hi):
    """P(muscle longer than afferent) for G uniform: mean of Phi over the range."""
    g = np.linspace(lo, hi, 20001)
    z = (g - N20_M) / np.sqrt(N20_SD**2 + (CV * g) ** 2)
    phi = 0.5 * (1 + np.vectorize(math.erf)(z / math.sqrt(2)))
    return float(np.mean(phi)) * 100


rng = np.random.default_rng(SEED)
RANGES = [(8.5, 125.0), (10.0, 60.0), (10.0, 30.0)]
ARMS = ["names", "order", "one, random", "one, afferent", "one, map pick", "two",
        "four, raw", "four, pulled"]
print(f"seed {SEED}, {N} cases per cell; entries: % right (ms lost against the true longest)")
for e in (1.0, 2.0, 5.0):
    print(f"\nreading error SD {e:.0f} ms, muscle group value uniform in the range")
    print("   " + f"{'range ms':>12s} " + " ".join(f"{k:>14s}" for k in ARMS) + "   longest leg aff/cen/per/mus")
    for lo, hi in RANGES:
        out, mix = run(lo, hi, e, rng)
        print("   " + f"{lo:5.1f}-{hi:5.1f} " +
              " ".join(f"{out[k][0]:6.1f} ({out[k][1]:4.2f})" for k in ARMS) + f"   {mix}")

print("\nclosed form for 'order' (always the muscle): mean of Phi((G-19.27)/sqrt(1.08^2+(.14G)^2))")
for lo, hi in RANGES:
    print(f"   {lo:5.1f}-{hi:5.1f}: {closed_form_order(lo, hi):5.1f} %")

print("\nsecond look: group value LOG-uniform in the range, reading error 2 ms")
for lo, hi in RANGES:
    out, mix = run(lo, hi, 2.0, rng, logu=True)
    print("   " + f"{lo:5.1f}-{hi:5.1f} " +
          " ".join(f"{out[k][0]:6.1f} ({out[k][1]:4.2f})" for k in ARMS) + f"   {mix}")

print("\nthe map made WRONG: every true afferent leg longer than the map says "
      "(the stretch from fingertip to the first station is not timed by our sources); "
      "range 10-60, reading error 2 ms")
for sh in (0.0, 3.0, 6.0):
    out, mix = run(10.0, 60.0, 2.0, rng, aff_shift=sh)
    print("   " + f"+{sh:3.1f} ms    " +
          " ".join(f"{out[k][0]:6.1f} ({out[k][1]:4.2f})" for k in ARMS) + f"   {mix}")
