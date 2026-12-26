"""How long will this person's loop take?  (Functional Neuroanatomy, section 4)

The world, all [choice]; no source supplies any of it
  total = three nerve legs (drawn from the map: right BY CONSTRUCTION)
        + muscle leg G(1 + 0.15 z), G = 30 ms
        + unaccounted part, log-normal, median M, geometric SD S
  one catch = total + day-to-day N(0, 15 ms) + reading N(0, 10 ms)

Two groups of people on separate random streams.  A PAST group, each timed twice,
gives the average, the pull strengths and the constant the map cannot time.  Nothing
is fitted on the SCORED group.

Arms, and what each is told
  average        the past group's average catch, for everybody (the dullest rule)
  map            the map's three legs at this person's height, age and sex, plus the
                 past group's average of everything the map does not time
  catch          one timed catch of this person, as read
  catch_to_avg   the catch pulled towards the past average; strength = slope of the
                 past group's second catch on its first
  catch_to_map   the catch pulled towards the map's value; strengths fitted on the
                 past group (second catch on first catch and map value)
Scores: mean absolute error in ms, and the share of people put on the right side of a
deadline (the scored group's own median and 90th percentile).  A rule that gives
everybody one number scores 50 % and 90 % there by how the deadlines are defined.

    python total.py [seed ...]
"""
import sys

import numpy as np

N20_M, N20_SD = 19.27, 1.08
CM = (4.707, 0.000, 0.009, -0.005, 0.873)
PM = (2.145, 0.794, 0.059, 0.028, 0.954)
G_MUS, CV = 30.0, 0.15
DAY_SD, READ_SD = 15.0, 10.0
MEDIANS, GSDS = [60.0, 100.0, 150.0], [1.1, 1.25, 1.5]      # main setting: 100 ms, 1.25
ARMS = ["average", "map", "catch", "catch_to_avg", "catch_to_map"]


def coef(c, h, a, male):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


def people(rng, med, gsd, n):
    h = np.clip(rng.normal(170, 10, n), 150, 195)
    a = rng.uniform(20, 60, n)
    male = rng.integers(0, 2, n)
    map_legs = N20_M + coef(CM, h, a, male) + coef(PM, h, a, male)
    total = (map_legs + rng.normal(0, N20_SD, n) + rng.normal(0, CM[4], n)
             + rng.normal(0, PM[4], n) + G_MUS * (1 + CV * rng.normal(0, 1, n))
             + med * np.exp(rng.normal(0, np.log(gsd), n)))
    catch = lambda: total + rng.normal(0, DAY_SD, n) + rng.normal(0, READ_SD, n)
    return map_legs, total, catch(), catch()


def cell(seed, med, gsd, n=4000):
    """Returns {arm: (right at median deadline, right at 90th percentile, error ms)},
    plus the pull strength and the SD between people."""
    past = np.random.default_rng([seed, 1, int(med), int(gsd * 100), n])
    scored = np.random.default_rng([seed, 2, int(med), int(gsd * 100), n])
    p_legs, _, c1, c2 = people(past, med, gsd, n)
    avg = float(np.mean(np.concatenate([c1, c2])))
    const = avg - float(np.mean(p_legs))
    pull = float(np.polyfit(c1 - avg, c2 - avg, 1)[0])
    b = np.linalg.lstsq(np.stack([np.ones(n), c1, p_legs + const], axis=1), c2, rcond=None)[0]
    legs, total, catch, _ = people(scored, med, gsd, n)
    m = legs + const
    arms = {"average": np.full(n, avg), "map": m, "catch": catch,
            "catch_to_avg": avg + pull * (catch - avg),
            "catch_to_map": b[0] + b[1] * catch + b[2] * m}
    out = {}
    for k in ARMS:
        row = []
        for q in (50, 90):
            t = float(np.percentile(total, q))
            row.append(float(np.mean((arms[k] <= t) == (total <= t))))
        out[k] = (row[0], row[1], float(np.mean(np.abs(arms[k] - total))))
    return out, pull, float(np.std(total))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for seed in [int(s) for s in sys.argv[1:]] or [0]:
        print(f"seed {seed}: 4000 scored and 4000 past people per row; one catch wobbles by SD "
              f"{np.hypot(DAY_SD, READ_SD):.1f} ms")
        for title, col, scale in [("mean absolute error, ms", 2, 1.0),
                                  ("right side of the 90th-percentile deadline, %", 1, 100.0),
                                  ("right side of the median deadline, %", 0, 100.0)]:
            print(f"\n  {title}")
            print(f"  {'median':>7s} {'geo SD':>7s} {'SD between':>11s} {'pull':>5s} "
                  + " ".join(f"{k:>13s}" for k in ARMS))
            for med in MEDIANS:
                for gsd in GSDS:
                    r, pull, sd = cell(seed, med, gsd)
                    print(f"  {med:4.0f} ms {gsd:7.2f} {sd:8.1f} ms {pull:5.2f} "
                          + " ".join(f"{scale*r[k][col]:13.1f}" for k in ARMS))
        print()
