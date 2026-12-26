"""Runs every table of the lesson on the given seeds and judges the success lines.

    python finals.py 100 101 102            (the final run; writes results.json)
    python finals.py --pilot 0 1            (the settings run; writes pilot.json)

Full digits are kept in the file; the page rounds once.
"""
import json
import math
import os
import sys

import numpy as np

import ribbon
import total
import which_leg

HERE = os.path.dirname(os.path.abspath(__file__))
T2 = 4.302653                                   # 97.5 % point of t with 2 degrees of freedom
BIG = 400000
CURVE = [-3.0, -2.0, -1.0, 0.0, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 6.0]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    pilot = "--pilot" in args
    seeds = [int(a) for a in args if not a.startswith("--")]
    res = {"seeds": seeds, "cases": 4000, "sites": 200000, "big": BIG, "cv": which_leg.CV,
           "arms": which_leg.ARMS, "leg": {}, "legLog": {}, "curve": {}, "total": {}, "ribbon": {},
           "sites2": {}, "closedForm": {}}
    key = lambda *v: "|".join(f"{x:g}" for x in v)
    for lo, hi in which_leg.RANGES:
        res["closedForm"][key(lo, hi)] = which_leg.closed_form_order(lo, hi)
        res["legLog"][key(lo, hi)] = [which_leg.cell(s, lo, hi, 2.0, logu=True) for s in seeds]
        for e in which_leg.ERRORS:
            for sh in which_leg.SHIFTS:
                res["leg"][key(lo, hi, e, sh)] = [which_leg.cell(s, lo, hi, e, shift=sh) for s in seeds]
    # one large sample per shift: where does the single reading stop leading?
    for sh in CURVE:
        res["curve"][key(sh)] = which_leg.cell(seeds[0], 10.0, 60.0, 2.0, shift=sh, n=BIG)
    res["bigWide"] = which_leg.cell(seeds[0], 10.0, 120.0, 2.0, n=BIG)
    for med in total.MEDIANS:
        for gsd in total.GSDS:
            rows = [total.cell(s, med, gsd) for s in seeds]
            res["total"][key(med, gsd)] = {"arms": [r[0] for r in rows], "pull": [r[1] for r in rows],
                                           "sdBetween": [r[2] for r in rows]}
    for ps in ribbon.PLACE_SDS:
        for b in ribbon.SHIFTS:
            res["ribbon"][key(ps, b)] = [ribbon.row(s, ps, b) for s in seeds]
    res["sites2"] = [ribbon.two_sites(s) for s in seeds]

    out = os.path.join(HERE, "pilot.json" if pilot else "results.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        json.dump(res, f, indent=1)
    print(f"{'SETTINGS RUN' if pilot else 'FINAL RUN'}, seeds {seeds}; written to {os.path.basename(out)}\n")

    pts = lambda v: 100 * v
    print("SUCCESS LINES, fixed before the final seeds were opened")
    ok = []
    # 1
    m = [[pts(c["one_map_pick"][0] - c["one_random"][0]) for c in res["leg"][key(lo, hi, 2.0, 0.0)]]
         for lo, hi in which_leg.RANGES]
    ok.append(min(min(r) for r in m) >= 5)
    print("  1. reading the leg the map picks beats a random leg by at least 5 points, every range and seed (error 2 ms)")
    for (lo, hi), r in zip(which_leg.RANGES, m):
        print(f"     {lo:.0f} to {hi:.0f} ms: " + ", ".join(f"{v:+.1f}" for v in r))
    print(f"     -> {'YES' if ok[-1] else 'NO'}")
    # 2
    m = [pts(c["one_map_pick"][0] - c["four_blended"][0])
         for lo, hi in which_leg.RANGES for e in which_leg.ERRORS for c in res["leg"][key(lo, hi, e, 0.0)]]
    ok.append(min(m) >= -3)
    print(f"  2. it is within 3 points of four readings blended with the map: lowest {min(m):+.1f}, "
          f"highest {max(m):+.1f} over {len(m)} cells  -> {'YES' if ok[-1] else 'NO'}")
    # 3
    main_total = res["total"][key(100.0, 1.25)]["arms"]
    for name, col in (("median deadline", 0), ("90th-percentile deadline", 1)):
        d = [pts(r["catch_to_map"][col] - r["catch_to_avg"][col]) for r in main_total]
        half = T2 * np.std(d, ddof=1) / math.sqrt(len(d)) if len(d) > 1 else float("nan")
        good = abs(np.mean(d)) <= 1
        ok.append(good)
        print(f"  3. main setting, {name}: catch pulled to the map minus catch pulled to the average "
              f"{np.mean(d):+.2f} points, 95 % t interval +/- {half:.2f}; per seed "
              + ", ".join(f"{v:+.2f}" for v in d) + f"  -> within 1 point: {'YES' if good else 'NO'}")
    # 4
    r0 = res["ribbon"][key(0.31, 0.0)]
    d = [pts(r["half_reading"] - r["best_fixed"]) for r in r0]
    ok.append(min(d) > 0)
    print("  4. reading at the site beats the best common depth, equal placement error: "
          + ", ".join(f"{v:+.1f}" for v in d) + f" points  -> {'YES' if ok[-1] else 'NO'}")
    for arm in ("half_reading", "half_pulled"):
        turn = None
        for b in ribbon.SHIFTS:
            dd = np.mean([r[arm] - r["best_fixed"] for r in res["ribbon"][key(0.31, b)]])
            if dd < 0:
                turn = b
                break
        print(f"     {arm} first falls below the best common depth at a shift of {turn} mm")
    # 5
    worst_dead, worst_err = 0.0, 0.0
    for k, v in res["total"].items():
        for r in v["arms"]:
            for col in (0, 1):
                worst_dead = min(worst_dead, pts(r["catch_to_avg"][col] - r["average"][col]))
            worst_err = max(worst_err, r["catch_to_avg"][2] - r["average"][2])
    ok.append(worst_dead >= -0.2 and worst_err <= 0)
    print(f"  5. the pulled catch is never below the dullest rule by more than 0.2 point at either deadline "
          f"(worst {worst_dead:+.3f}) and never worse in error (worst {worst_err:+.3f} ms)  "
          f"-> {'YES' if ok[-1] else 'NO'}")
    # 6
    d = [pts(c["four_raw"][0] - c["one_map_pick"][0]) for c in res["leg"][key(10.0, 60.0, 2.0, 3.0)]]
    ok.append(min(d) > 0)
    print("  6. with the map wrong by 3 ms, four raw readings lead the single reading on every seed: "
          + ", ".join(f"{v:+.1f}" for v in d) + f"  -> {'YES' if ok[-1] else 'NO'}")
    print(f"\n  ALL: {'YES' if all(ok) else 'NO'}")

    print(f"\nWHERE THE SINGLE READING STOPS LEADING  ({BIG} cases per row, seed {seeds[0]}, 10 to 60 ms, error 2 ms)")
    print(f"  {'afferent leg longer by':>23s} {'one, map pick':>14s} {'two':>7s} {'four raw':>9s} {'four blended':>13s} {'lead over four raw':>19s}")
    for sh in CURVE:
        c = res["curve"][key(sh)]
        print(f"  {sh:+20.1f} ms {pts(c['one_map_pick'][0]):14.1f} {pts(c['two'][0]):7.1f} {pts(c['four_raw'][0]):9.1f} "
              f"{pts(c['four_blended'][0]):13.1f} {pts(c['one_map_pick'][0] - c['four_raw'][0]):+19.1f}")
    c = res["bigWide"]
    print(f"  widest range, large sample: map pick minus random leg {pts(c['one_map_pick'][0] - c['one_random'][0]):+.1f} points")


if __name__ == "__main__":
    main()
