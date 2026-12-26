"""N2 rework 4: the ribbon, compared fairly.

Geometry on a published distribution of thickness.  No device, procedure, person or
outcome is claimed.  The question: is a point at this depth below the surface inside
the middle third of the ribbon at this site?

[source] thickness 2.5 +/- 0.7 mm, >99 % between 1 and 4.5 mm; crowns 2.7 +/- 0.3,
fundi 2.2 +/- 0.3; repeat SD 0.25 mm, across scanners 0.31 mm, two methods apart by
0.6 mm (Fischl & Dale 2000; ONE reading of ours, not confirmed by the reviewer).
[choice] the 0.7 mm is treated as a spread over SITES; a placement error of SD 0.31 mm
(a size borrowed for illustration, no source); it is given to EVERY arm alike.

Arms:
  fixed 1.25     half the group's mean thickness, the same everywhere
  best fixed     the single common depth that scores best, searched on separate draws
                 under the same errors (the map's best one-number rule)
  half reading   thickness read at this site (error SD r, plus a shift b either way),
                 depth = half the reading
  half pulled    the reading first pulled towards 2.5 mm by var/(var + r^2), then halved

Run:  python -I rework_ribbon.py [seed]
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 0
N = 200000
LO, HI = 1.0, 4.5


def ribbon(rng, mean=2.5, sd=0.7, n=N):
    t = rng.normal(mean, sd, int(n * 1.2))
    t = t[(t > LO) & (t < HI)]
    return t[:n]


def mid(depth, t):
    return float(np.mean((depth > t / 3) & (depth < 2 * t / 3)) * 100)


def best_fixed(rng, place_sd, mean=2.5, sd=0.7):
    t = ribbon(rng, mean, sd)
    p = rng.normal(0, place_sd, t.size) if place_sd else 0.0
    grid = np.arange(0.80, 1.701, 0.01)
    sc = [mid(d + p, t) for d in grid]
    return float(grid[int(np.argmax(sc))])


def row(rng, read_sd, place_sd, bias):
    d_star = best_fixed(np.random.default_rng([SEED, 99]), place_sd)
    t = ribbon(rng)
    p = rng.normal(0, place_sd, t.size) if place_sd else 0.0
    sign = rng.choice([-1.0, 1.0], t.size)
    reading = t + rng.normal(0, read_sd, t.size) + bias * sign
    w = np.var(t) / (np.var(t) + read_sd**2)
    pulled = 2.5 + w * (reading - 2.5)
    return (mid(1.25 + p, t), d_star, mid(d_star + p, t),
            mid(reading / 2 + p, t), mid(pulled / 2 + p, t), w)


rng = np.random.default_rng(SEED)
print(f"seed {SEED}, {N} sites per row; entries: % of sites with the point in the middle third")
print(f"   {'reading SD':>10s} {'placement SD':>13s} {'shift':>6s} | {'fixed 1.25':>10s} "
      f"{'best fixed (depth)':>19s} {'half reading':>13s} {'half pulled':>12s} {'pull':>5s}")
for rs, ps, b in [(0.25, 0.0, 0.0), (0.31, 0.0, 0.0), (0.25, 0.31, 0.0), (0.31, 0.31, 0.0),
                  (0.31, 0.31, 0.3), (0.31, 0.31, 0.6), (0.31, 0.0, 0.6)]:
    f, ds, bf, hr, hp, w = row(rng, rs, ps, b)
    print(f"   {rs:7.2f} mm {ps:10.2f} mm {b:6.2f} | {f:10.1f} {bf:11.1f} ({ds:4.2f}) "
          f"{hr:13.1f} {hp:12.1f} {w:5.2f}")

print("\nwhere it turns round: reading SD 0.31, placement SD 0.31 for all, shift b either way")
print(f"   {'shift mm':>9s} {'best fixed':>11s} {'half reading':>13s} {'half pulled':>12s}")
for b in np.arange(0.0, 0.81, 0.1):
    f, ds, bf, hr, hp, w = row(rng, 0.31, 0.31, float(b))
    print(f"   {b:9.2f} {bf:11.1f} {hr:13.1f} {hp:12.1f}")

print("\ncrown (2.7 +/- 0.3) and fundus (2.2 +/- 0.3), one common depth, no errors")
print(f"   {'depth mm':>9s} {'crown':>7s} {'fundus':>7s} {'difference':>11s}")
tc, tf = ribbon(rng, 2.7, 0.3), ribbon(rng, 2.2, 0.3)
for d in (1.00, 1.10, 1.20, 1.25, 1.35):
    a, c = mid(d, tc), mid(d, tf)
    print(f"   {d:9.2f} {a:7.1f} {c:7.1f} {a-c:11.1f}")

print("\nthe room: half-width of the middle third, by thickness")
for t in (1.5, 2.2, 2.5, 2.7, 3.5):
    print(f"   ribbon {t:.1f} mm: a point aimed at the middle may be off by {t/6:.3f} mm; "
          f"a READING of the thickness may be off by {t/3:.3f} mm before half of it leaves")
