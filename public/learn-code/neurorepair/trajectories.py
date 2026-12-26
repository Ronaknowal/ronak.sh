"""Sixteen single injuries followed day by day, without reading errors: the data of the page's
second lab (three routes back).

    OMP_NUM_THREADS=1 python trajectories.py      writes runs/trajectories.json

Every injury: d = 30 mm from the muscle, growth 2 mm/day, misdirected share 0.3, matured speed
share 0.85, the toy's other defaults. Varied: cut share 0.5 or 0.9; compensation 0 or 0.3;
regrowth on or stopped at the repair; sprouts pushed out by arriving axons or not.
Each injury uses seed 15, so the cases differ only in what is varied.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import repair_toy as T  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DAYS = list(range(5, 241, 5))
Z99 = 2.3263478740408408      # the standard normal 99th percentile


def follow(cut, comp, stopped, displace):
    p = dict(T.DEFAULTS, displace=displace)
    w = dict(cut=np.array([cut]), d=np.array([30.0]), v_grow=np.array([0.0 if stopped else 2.0]),
             misdirected=np.array([0.3]), comp=np.array([comp]), psi_inf=np.array([0.85]))
    s = T.simulate(np.random.default_rng(15), w, DAYS, p)
    N = p['n_units']
    F0 = float(s['spared'].sum())
    rows = [dict(day=0, score=F0 / N, force=F0, regrown=0.0, takeover=0.0, comp=0.0, count=int(F0), late=0.0)]
    cutoff = (p['d_prox'] + 30.0) / p['v_normal'] * np.exp(Z99 * p['v_spread'])   # 99th percentile of the uninjured side
    for day in DAYS:
        tr = T.truth(w, s, day, p)
        sz, act = s['snaps'][day]['size'][0], s['snaps'][day]['active'][0]
        units = (s['spared'][0] | act) & (sz > 0.05)
        lat = T.latencies(w, s, day, np.random.default_rng(0), dict(p, jitter=0.0))[0]
        f = tr['F'][0] / N
        rows.append(dict(day=day, score=float(f + tr['comp'][0] * (1 - f)), force=float(tr['F'][0]),
                         regrown=float(tr['F_reg'][0]), takeover=float(tr['F'][0] - tr['F0'][0] - tr['F_reg'][0]),
                         comp=float(tr['comp'][0] * (1 - f)), count=int(units.sum()),
                         late=float((lat[units] > cutoff).mean()) if units.any() else 0.0))
    return rows


def main():
    out = []
    for cut in (0.5, 0.9):
        for comp in (0.0, 0.3):
            for stopped in (False, True):
                for displace in (False, True):
                    out.append(dict(cut=cut, comp=comp, regrowth='stopped' if stopped else 'on',
                                    displace=displace, rows=follow(cut, comp, stopped, displace)))
    os.makedirs(os.path.join(HERE, 'runs'), exist_ok=True)
    with open(os.path.join(HERE, 'runs', 'trajectories.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(out, f, indent=0)
    for case in out:
        last = case['rows'][-1]
        print(f"cut {case['cut']}, compensation {case['comp']}, regrowth {case['regrowth']:7s}, sprouts pushed out {str(case['displace']):5s}: "
              f"day 240 score {last['score']:.3f}, force {last['force']:.1f}, regrown {last['regrown']:.1f}, "
              f"motor units {last['count']}, late share {last['late']:.2f}")


if __name__ == '__main__':
    main()
