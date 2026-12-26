"""N2 rework 3: question 1, predicting one person's total, with the two pulled arms
and the sweep over the assumed spread of the unaccounted part.

World [choices, declared; no source supplies them]:
  total = three nerve legs (drawn from the map: right BY CONSTRUCTION)
        + muscle leg  G(1 + 0.14 z), G = 30 ms
        + unaccounted part, lognormal, median M, geometric SD S   (swept)
  one catch = total + day-to-day N(0, 15 ms) + reading N(0, 10 ms)

Two groups of people, separate random streams:
  a PAST group, each timed twice: gives the group average, the pull strengths and
  the constant the map cannot time.  Nothing is fitted on the SCORED group.

Arms, and what each is told:
  average        the past group's average catch, for everybody (the dullest rule)
  map            the map's three legs at this person's height, age and sex, plus the
                 past group's average of everything the map does not time
  catch          one timed catch of this person, as read
  catch>average  the catch pulled towards the past average; strength = slope of the
                 past group's second catch on its first
  catch>map      the catch pulled towards the map's value; two strengths fitted on
                 the past group (second catch on first catch and map value)
Scores: share of people placed on the right side of a deadline (the group's median,
and its 90th percentile), and the mean absolute error in ms.

Run:  python -I rework_total.py [seed]
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 0
N = 4000
N20_M, N20_SD = 19.27, 1.08
CM = (4.707, 0.000, 0.009, -0.005, 0.873)
PM = (2.145, 0.794, 0.059, 0.028, 0.954)
G_MUS, CV = 30.0, 0.14
DAY_SD, READ_SD = 15.0, 10.0


def coef(c, h, a, male):
    return c[0] + c[1] * male + c[2] * h + c[3] * a


def people(rng, med, gsd):
    h = np.clip(rng.normal(170, 10, N), 150, 195)
    a = rng.uniform(20, 60, N)
    male = rng.integers(0, 2, N)
    map_legs = N20_M + coef(CM, h, a, male) + coef(PM, h, a, male)
    total = (map_legs + rng.normal(0, N20_SD, N) + rng.normal(0, CM[4], N)
             + rng.normal(0, PM[4], N)
             + G_MUS * (1 + CV * rng.normal(0, 1, N))
             + med * np.exp(rng.normal(0, np.log(gsd), N)))
    def catch():
        return total + rng.normal(0, DAY_SD, N) + rng.normal(0, READ_SD, N)
    return map_legs, total, catch(), catch()


def cell(med, gsd, seed):
    past = np.random.default_rng([seed, 1, int(med), int(gsd * 100)])
    scored = np.random.default_rng([seed, 2, int(med), int(gsd * 100)])
    pm_legs, _, pc1, pc2 = people(past, med, gsd)
    avg = float(np.mean(np.concatenate([pc1, pc2])))
    const = avg - float(np.mean(pm_legs))
    p_map = pm_legs + const
    b_avg = np.polyfit(pc1 - avg, pc2 - avg, 1)[0]
    X = np.stack([np.ones(N), pc1, p_map], axis=1)
    b_map = np.linalg.lstsq(X, pc2, rcond=None)[0]

    legs, total, c1, _ = people(scored, med, gsd)
    m = legs + const
    arms = {
        "average": np.full(N, avg),
        "map": m,
        "catch": c1,
        "catch>average": avg + b_avg * (c1 - avg),
        "catch>map": b_map[0] + b_map[1] * c1 + b_map[2] * m,
    }
    res = {}
    for k, p in arms.items():
        row = []
        for q in (50, 90):
            T = float(np.percentile(total, q))
            row.append(np.mean((p <= T) == (total <= T)) * 100)
        res[k] = (row[0], row[1], float(np.mean(np.abs(p - total))))
    return res, b_avg, float(np.std(total)), float(np.median(total))


ARMS = ["average", "map", "catch", "catch>average", "catch>map"]
print(f"seed {SEED}, {N} scored people and {N} past people per cell; "
      f"one catch wobbles by SD {np.hypot(DAY_SD, READ_SD):.1f} ms")
for label, col in [("right side of the MEDIAN deadline, %", 0),
                   ("right side of the 90th-PERCENTILE deadline, %", 1),
                   ("mean absolute error, ms", 2)]:
    print(f"\n{label}")
    print(f"   {'median M':>9s} {'geo SD S':>9s} {'SD between people':>18s} {'pull':>5s}  "
          + " ".join(f"{k:>14s}" for k in ARMS))
    for med in (60.0, 100.0, 150.0):
        for gsd in (1.1, 1.25, 1.5):
            res, b, sdt, _ = cell(med, gsd, SEED)
            print(f"   {med:6.0f} ms {gsd:9.2f} {sdt:15.1f} ms {b:5.2f}  "
                  + " ".join(f"{res[k][col]:14.1f}" for k in ARMS))
