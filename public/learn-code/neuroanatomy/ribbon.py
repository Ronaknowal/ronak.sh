"""Is a point at this depth inside the middle third of the ribbon?  (section 6)

Geometry on values from one paper.  No device, procedure, person or outcome is claimed.
  [source] Fischl & Dale 2000 (MRI, 30 adults): thickness 2.5 +/- 0.7 mm; over 99 % of
           measurements between 1 and 4.5 mm (one subject); gyri 2.7 +/- 0.3 mm, sulci
           2.2 +/- 0.3 mm
  [choice] using them as a ribbon whose 0.7 mm spread is one between sites, kept between
           1 and 4.5 mm; a thick site 2.7 +/- 0.3 mm and a thin site 2.2 +/- 0.3 mm
  [choice] a reading of the thickness at the site: error SD 0.31 mm, and a shift b of
           the same size at every site, upwards at half of them and downwards at half
  [choice] placement error SD 0.31 mm (or none), given to EVERY arm alike

Arms
  fixed_125     1.25 mm everywhere (half the average thickness)
  best_fixed    the single common depth that scores best, searched on separate draws
                under the same placement error: the best one-number rule
  half_reading  depth = half the thickness read at this site
  half_pulled   the reading first pulled towards 2.5 mm by var/(var + r^2), then halved

    python ribbon.py [seed ...]
"""
import sys

import numpy as np

MEAN, SD, LO, HI = 2.5, 0.7, 1.0, 4.5
READ_SD, PLACE_SDS = 0.31, [0.0, 0.31]
SHIFTS = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]
SITES = {"thick": (2.7, 0.3), "thin": (2.2, 0.3)}
DEPTHS = [1.00, 1.10, 1.20, 1.25, 1.35]
ARMS = ["fixed_125", "best_fixed", "half_reading", "half_pulled"]


def ribbon(rng, mean=MEAN, sd=SD, n=200000):
    t = rng.normal(mean, sd, int(n * 1.2))
    return t[(t > LO) & (t < HI)][:n]


def mid(depth, t):
    return float(np.mean((depth > t / 3) & (depth < 2 * t / 3)))


def best_fixed(seed, place_sd, n=200000):
    rng = np.random.default_rng([seed, 99, int(place_sd * 100), n])
    t = ribbon(rng, n=n)
    p = rng.normal(0, place_sd, t.size) if place_sd else 0.0
    grid = np.arange(0.80, 1.701, 0.01)
    return float(grid[int(np.argmax([mid(d + p, t) for d in grid]))])


def row(seed, place_sd, shift, read_sd=READ_SD, n=200000):
    rng = np.random.default_rng([seed, int(place_sd * 100), int(round(shift * 100)),
                                 int(read_sd * 100), n])
    d_star = best_fixed(seed, place_sd, n)
    t = ribbon(rng, n=n)
    p = rng.normal(0, place_sd, t.size) if place_sd else 0.0
    reading = t + rng.normal(0, read_sd, t.size) + shift * rng.choice([-1.0, 1.0], t.size)
    w = np.var(t) / (np.var(t) + read_sd ** 2)
    return {"fixed_125": mid(1.25 + p, t), "best_fixed": mid(d_star + p, t),
            "half_reading": mid(reading / 2 + p, t),
            "half_pulled": mid((MEAN + w * (reading - MEAN)) / 2 + p, t),
            "best_depth": d_star, "pull": float(w)}


def two_sites(seed, n=200000):
    rng = np.random.default_rng([seed, 77, n])
    t = {k: ribbon(rng, m, s, n) for k, (m, s) in SITES.items()}
    return {f"{d:.2f}": {k: mid(d, t[k]) for k in SITES} for d in DEPTHS}


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for seed in [int(s) for s in sys.argv[1:]] or [0]:
        print(f"seed {seed}: 200000 sites per row; % of sites with the point in the middle third")
        for ps in PLACE_SDS:
            print(f"\n  reading SD {READ_SD} mm, placement SD {ps} mm for every arm")
            print(f"  {'shift mm':>9s} " + " ".join(f"{k:>13s}" for k in ARMS) + f" {'best depth':>11s}")
            for b in SHIFTS:
                r = row(seed, ps, b)
                print(f"  {b:9.1f} " + " ".join(f"{100*r[k]:13.1f}" for k in ARMS)
                      + f" {r['best_depth']:8.2f} mm")
        print("\n  a thick site (2.7 +/- 0.3 mm) and a thin one (2.2 +/- 0.3 mm), one common depth, no errors")
        ts = two_sites(seed)
        for d in DEPTHS:
            v = ts[f"{d:.2f}"]
            print(f"  {d:6.2f} mm   thick {100*v['thick']:5.1f}   thin {100*v['thin']:5.1f}")
        print()
