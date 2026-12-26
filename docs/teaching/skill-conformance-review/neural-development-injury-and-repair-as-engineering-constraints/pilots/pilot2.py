"""Pilot 2 (design only): DETECTION. Half the injuries regrow, half stop at the repair site.
At day T, does each reading tell whether any regrown unit is connected? Thresholds tuned on seed+1000."""
import sys, time
import numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pilot1 as P


def features(rng, w, s, day):
    n = len(w['c'])
    sz, act = s['snaps'][day]['size'], s['snaps'][day]['active']
    sp = s['spared']
    F0 = sp.sum(1).astype(float); F = sz.sum(1)
    truth = (act & (sz > 0.05)).sum(1) >= 1
    B = w['b'] * (1 - np.exp(-day / P.TAU_B))
    S = F / P.N0 + B * (1 - F / P.N0) + P.SD_SCORE * rng.standard_normal(n)
    S0 = F0 / P.N0 + P.SD_SCORE * rng.standard_normal(n)
    Sc = F / P.N0 + P.SD_SCORE * rng.standard_normal(n)
    A = F * np.exp(P.SD_AMP * rng.standard_normal(n)); A0 = F0 * np.exp(P.SD_AMP * rng.standard_normal(n))
    units = (sp | act) & (sz > 0.05)
    cnt = units.sum(1) * np.exp(P.SD_COUNT * rng.standard_normal(n)); cnt0 = sp.sum(1) * np.exp(P.SD_COUNT * rng.standard_normal(n))
    d = w['d'][:, None]
    tsince = np.maximum(day - s['t_arr'], 0)
    psi = w['psi'][:, None] - (w['psi'][:, None] - P.PSI0) * np.exp(-tsince / P.TAU_M)
    lat_sp = (P.D_PROX + d) / s['v0'] + s['sdelay'] * np.clip((sz - 1) / (P.CAP - 1), 0, 1)
    lat_rg = P.D_PROX / s['v0'] + d / (s['v0'] * psi)
    lat = np.where(sp, lat_sp, lat_rg) + P.JIT * rng.standard_normal(sz.shape)
    v_ref = P.V0 * np.exp(P.V0_SD * rng.standard_normal((n, 400)))
    cutoff = np.quantile((P.D_PROX + d) / v_ref, 0.99, axis=1)
    nlate = np.zeros(n)
    for i in range(n):
        u = np.flatnonzero(units[i])
        if len(u) == 0:
            continue
        pick = rng.choice(u, size=min(P.N_SAMPLE, len(u)), replace=False)
        nlate[i] = (lat[i, pick] > cutoff[i]).sum()
    f = {'score gain': S - S0, 'constrained score gain': Sc - S0, 'amplitude ratio': A / np.maximum(A0, 1e-9),
         'unit count ratio': cnt / np.maximum(cnt0, 1e-9), 'late units of 20': nlate,
         'calendar (1 mm/day)': (day >= w['d']).astype(float)}
    return truth, f


def make(seed, n, day, psi_lo):
    rng = np.random.default_rng(seed)
    h = n // 2
    w1 = P.world(rng, h, psi_lo=psi_lo); w2 = P.world(rng, n - h, blocked=True, psi_lo=psi_lo)
    out = []
    for w in (w1, w2):
        s = P.simulate(rng, w, [day])
        out.append(features(rng, w, s, day))
    truth = np.concatenate([out[0][0], out[1][0]])
    f = {k: np.concatenate([out[0][1][k], out[1][1][k]]) for k in out[0][1]}
    return truth, f


def bal_acc(truth, yes):
    return 0.5 * (np.mean(yes[truth]) + np.mean(~yes[~truth]))


def main():
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    if len(sys.argv) > 2:
        P.PSI0 = float(sys.argv[2])
    print(f'PSI0 {P.PSI0} seed {seed}')
    t = time.process_time()
    for psi_lo in ((0.7,) if len(sys.argv) > 2 else (0.7, 0.95)):
        for day in (30, 60, 120, 240):
            tt, ft = make(seed + 1000, 2000, day, psi_lo)
            te, fe = make(seed, 2000, day, psi_lo)
            line = f'psi>={psi_lo} day {day:3d} share-with-regrowth {te.mean():.2f}'
            for k in ft:
                cands = np.unique(np.quantile(ft[k], np.linspace(0, 1, 201)))
                best = max(cands, key=lambda c: bal_acc(tt, ft[k] >= c))
                line += f' | {k} {bal_acc(te, fe[k] >= best):.3f}'
            print(line)
    print(f'cpu {time.process_time()-t:.1f}s')


if __name__ == '__main__':
    main()
