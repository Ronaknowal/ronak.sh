"""Pilot 3 (design only): HOW MUCH. The share H of the returned force carried by regrown units.
Rivals fitted on past injuries (seed+1000): the average, and a curve in the day-3 cut share."""
import sys, os, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pilot1 as P


def main():
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    t = time.process_time()
    for day in (60, 120, 240):
        res = {}
        for tag, sd in (('past', seed + 1000), ('new', seed)):
            rng = np.random.default_rng(sd)
            w = P.world(rng, 2000)
            s = P.simulate(rng, w, [day])
            H, est, x = P.readings(rng, w, s, day)
            # the day-3 cut share as the person could read it: 1 - A0/100 (amplitude against the other side)
            c_read = 1 - s['spared'].sum(1) * np.exp(P.SD_AMP * rng.standard_normal(2000)) / P.N0
            ok = np.isfinite(H) & (x['gain'] > 2)
            res[tag] = (H[ok], {k: v[ok] for k, v in est.items()}, c_read[ok])
        Hp, _, cp = res['past']; Hn, en, cn = res['new']
        coef = np.polyfit(cp, Hp, 3)
        line = f'day {day:3d} | average {np.mean(np.abs(Hn - Hp.mean())):.3f} | cut-share curve {np.mean(np.abs(Hn - np.clip(np.polyval(coef, cn), 0, 1))):.3f}'
        for k, e in en.items():
            line += f' | {k} {np.mean(np.abs(e - Hn)):.3f}'
        print(line)
    print(f'cpu {time.process_time()-t:.1f}s')


if __name__ == '__main__':
    main()
