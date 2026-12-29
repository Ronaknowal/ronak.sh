"""Which ONE leg should you read?  (Functional Neuroanatomy, section 5)

Question for each case: which of the four legs of the felt catch is the longest for
this person?  (The same as: suppose one leg were 20 % shorter, which would save most.)

What the map holds
  [source] three nerve legs: a group value and a spread between people, read at the
           person's height, age and sex (Dziadkowiak 2021; Cantone 2023).
  [choice] the muscle leg (muscle signal to force): NOT TIMED for a hand muscle by any
           source we read (a thigh muscle: 49.73 ms, Begovic 2014).  The map holds only a
           range for its group value, and the range is ours.

The world, all [choice]
  the muscle leg's group value G is drawn from the range (uniform; log-uniform as a
  second look); the person's own muscle leg is G(1 + 0.15 z); one reading of one leg
  has an error of SD e ms.
  The three nerve legs of the people ARE drawn from the map, so for them the map is
  right BY CONSTRUCTION.  `shift` makes it wrong instead: every true afferent leg is
  longer (or shorter) than the map says by that many ms.

Arms, named after what they compute
  names          boxes without sizes: picks at random
  order          the map's order, muscle at the middle of its range, no reading
  one_random     reads one leg chosen at random; map values for the other three
  one_afferent   reads the afferent leg, the longest leg the map knows WELL
  one_map_pick   reads the leg whose map value is least certain (the muscle)
  two            reads the least-known leg and its nearest contender (muscle, afferent)
  four_raw       reads all four and uses the readings as they are: needs no map
  four_blended   reads all four, each pulled towards its map value by
                 prior variance / (prior variance + e^2)
Ties are broken at random.  Score: share of cases in which the longest leg is named.

    python which_leg.py [seed ...]
"""
import math
import sys

import numpy as np

N20_M, N20_SD = 19.27, 1.08                       # [source] ms, stimulus to sensory cortex
CM = (4.707, 0.000, 0.009, -0.005, 0.873)         # [source] intercept, male, per cm, per year, SD
PM = (2.145, 0.794, 0.059, 0.028, 0.954)          # [source]
CV = 0.15                                         # [choice] spread of the muscle leg between people
RANGES = [(10.0, 120.0), (10.0, 60.0), (10.0, 30.0)]   # [choice] ms; the middle one is the main setting
ERRORS = [1.0, 2.0, 5.0]                          # [choice] ms; 2 is the main setting
SHIFTS = [-3.0, 0.0, 1.0, 2.0, 3.0, 6.0]          # [choice] ms
ARMS = ["names", "order", "one_random", "one_afferent", "one_map_pick", "two",
        "four_raw", "four_blended"]


def coef(c, h, a, male):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


def cell(seed, lo, hi, e, shift=0.0, n=4000, logu=False):
    """One cell: n cases.  Returns {arm: (share right, mean ms lost at a 20 % cut)}."""
    rng = np.random.default_rng([seed, int(lo * 10), int(hi * 10), int(e * 10),
                                 int(round((shift + 50) * 10)), int(logu), n])
    h = np.clip(rng.normal(170, 10, n), 150, 195)
    a = rng.uniform(20, 60, n)
    male = rng.integers(0, 2, n)
    cm_map, pm_map = coef(CM, h, a, male), coef(PM, h, a, male)
    if logu:
        g = np.exp(rng.uniform(math.log(lo), math.log(hi), n))
    else:
        g = rng.uniform(lo, hi, n)
    true = np.stack([
        rng.normal(N20_M + shift, N20_SD, n),
        cm_map + rng.normal(0, CM[4], n),
        pm_map + rng.normal(0, PM[4], n),
        np.maximum(g * (1 + CV * rng.normal(0, 1, n)), 0.5)])
    best = np.argmax(true, axis=0)
    mid = (lo + hi) / 2
    var_g = (hi - lo) ** 2 / 12
    sd_mus = math.sqrt(var_g + CV ** 2 * (var_g + mid ** 2))
    mapv = np.stack([np.full(n, N20_M), cm_map, pm_map, np.full(n, mid)])
    psd = np.array([N20_SD, CM[4], PM[4], sd_mus])
    read = true + rng.normal(0, e, true.shape)
    w = (psd ** 2 / (psd ** 2 + e ** 2))[:, None]
    idx = np.arange(n)

    def one(which):
        est = mapv.copy()
        est[which, idx] = read[which, idx]
        return est

    two = mapv.copy()
    two[0], two[3] = read[0], read[3]
    arms = {
        "names": rng.random((4, n)),
        "order": mapv,
        "one_random": one(rng.integers(0, 4, n)),
        "one_afferent": one(np.zeros(n, dtype=int)),
        "one_map_pick": one(np.full(n, int(np.argmax(psd)))),
        "two": two,
        "four_raw": read,
        "four_blended": mapv + w * (read - mapv),
    }
    out = {}
    for k in ARMS:
        p = np.argmax(arms[k] + rng.random((4, n)) * 1e-9, axis=0)   # ties at random
        out[k] = (float(np.mean(p == best)), float(np.mean(0.2 * (true[best, idx] - true[p, idx]))))
    return out


def closed_form_order(lo, hi):
    """'order' always names the muscle: mean over the range of
    Phi((G - 19.27) / sqrt(1.08^2 + (CV G)^2))."""
    g = np.linspace(lo, hi, 20001)
    z = (g - N20_M) / np.sqrt(N20_SD ** 2 + (CV * g) ** 2)
    return float(np.mean([0.5 * (1 + math.erf(v / math.sqrt(2))) for v in z]))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    seeds = [int(s) for s in sys.argv[1:]] or [0]
    for seed in seeds:
        print(f"seed {seed}, 4000 cases per cell; share of cases right, in %")
        for e in ERRORS:
            print(f"\n  reading error SD {e:.0f} ms")
            print("  " + f"{'range ms':>10s} " + " ".join(f"{k:>13s}" for k in ARMS))
            for lo, hi in RANGES:
                r = cell(seed, lo, hi, e)
                print("  " + f"{lo:4.0f}-{hi:4.0f}  " + " ".join(f"{100*r[k][0]:13.1f}" for k in ARMS))
        print("\n  the map made wrong: true afferent leg longer by (ms); range 10-60, error 2 ms")
        for sh in SHIFTS:
            r = cell(seed, 10.0, 60.0, 2.0, shift=sh)
            print("  " + f"{sh:+9.1f}  " + " ".join(f"{100*r[k][0]:13.1f}" for k in ARMS))
        print("\n  group value log-uniform in the range, error 2 ms")
        for lo, hi in RANGES:
            r = cell(seed, lo, hi, 2.0, logu=True)
            print("  " + f"{lo:4.0f}-{hi:4.0f}  " + " ".join(f"{100*r[k][0]:13.1f}" for k in ARMS))
        print()
    print("closed form for 'order':", ", ".join(f"{lo:.0f}-{hi:.0f}: {100*closed_form_order(lo, hi):.1f} %"
                                                for lo, hi in RANGES))
