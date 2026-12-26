"""Pilot 1 (design only): a toy muscle of 100 motor units after a nerve injury.
Which reading recovers the share of the returned force that came back through regrown fibres?
All values are [choice] unless marked; rat-sized nerve. Our simulation, not a measurement."""
import sys, time
import numpy as np

N0 = 100          # motor units [choice, matches ~99 reinnervating TA motoneurons after immediate repair, Gordon 2011]
CAP = 5.0         # largest unit size, in normal unit sizes [source 5-8 fold, Gordon 2020; 5 chosen]
TAU_ACC = 47.0    # days, decline of acceptance with denervation time [source 45-49 d, rat, Gordon 2011]
A_INF = 13 / 99   # asymptote of acceptance [source 13/99, rat, Gordon 2011]
TAU_S = 30.0      # days, sprouts adopt free fibres [choice]
SPROUT_START = 7  # days [choice]
TAU_U = 15.0      # days, a regrown unit fills toward CAP [choice]
TAU_B = 20.0      # days, behavioural compensation [choice]
TAU_M = 60.0      # days, maturation of regrown conduction speed [choice]
PSI0 = 0.3        # speed share at arrival [choice]
V0, V0_SD = 40.0, 0.12   # m/s, normal conduction and its relative spread [choice; 40.44 m/s in Scurfield & Latimer's model]
D_PROX = 20.0     # mm from stimulation site to the injury [choice]
JIT = 0.03        # ms jitter of a single-unit latency reading [choice]
SPROUT_DELAY = (0.0, 0.3)  # ms extra delay of a sprouted terminal [choice]
SD_SCORE, SD_AMP, SD_COUNT = 0.03, 0.05, 0.20   # reading noise [choice]
N_SAMPLE = 20     # single units sampled for latency [choice]


def world(rng, n, blocked=False, psi_lo=0.7, psi_hi=1.0):
    w = dict(c=rng.uniform(0.3, 1.0, n), d=rng.uniform(10, 60, n), v=rng.uniform(1, 3, n),
             q=rng.uniform(0.2, 0.6, n), b=rng.uniform(0.0, 0.4, n), psi=rng.uniform(psi_lo, psi_hi, n))
    if blocked:
        w['v'] = np.zeros(n)
    return w


def simulate(rng, w, days):
    n = len(w['c'])
    ncut = np.round(w['c'] * N0).astype(int)
    idx = np.arange(N0)[None, :]
    cut = idx < ncut[:, None]
    spared = ~cut
    with np.errstate(divide='ignore'):
        t_arr = rng.uniform(2, 28, (n, N0)) + np.where(w['v'][:, None] > 0, w['d'][:, None] / np.maximum(w['v'][:, None], 1e-9), np.inf)
    correct = rng.random((n, N0)) > w['q'][:, None]
    accept = rng.random((n, N0)) < (A_INF + (1 - A_INF) * np.exp(-t_arr / TAU_ACC))
    regrows = cut & correct & accept
    size = spared.astype(float)
    sprout_extra = np.zeros((n, N0))
    v0 = V0 * np.exp(V0_SD * rng.standard_normal((n, N0)))
    sdelay = rng.uniform(*SPROUT_DELAY, (n, N0))
    snaps = {}
    a_s, a_u = 1 - np.exp(-1 / TAU_S), 1 - np.exp(-1 / TAU_U)
    for day in range(1, max(days) + 1):
        free = N0 - size.sum(1)
        room = np.where(spared & (day >= SPROUT_START), CAP - size, 0.0)
        room_tot = room.sum(1)
        flux_s = np.minimum(free * a_s, room_tot)
        want_s = room * (flux_s / np.maximum(room_tot, 1e-12))[:, None]
        active = regrows & (day >= t_arr)
        want_r = np.where(active, (CAP - size) * a_u, 0.0)
        tot = want_s.sum(1) + want_r.sum(1)
        scale = np.minimum(1.0, free / np.maximum(tot, 1e-12))[:, None]
        size += (want_s + want_r) * scale
        if day in days:
            snaps[day] = dict(size=size.copy(), active=active.copy())
    return dict(cut=cut, spared=spared, t_arr=t_arr, v0=v0, sdelay=sdelay, snaps=snaps)


def readings(rng, w, s, day):
    n = len(w['c'])
    sz, act = s['snaps'][day]['size'], s['snaps'][day]['active']
    sp = s['spared']
    F0 = sp.sum(1).astype(float)
    F = sz.sum(1)
    F_reg = np.where(act, sz, 0).sum(1)
    gain = F - F0
    H = np.where(gain > 1e-9, F_reg / np.maximum(gain, 1e-9), np.nan)
    B = w['b'] * (1 - np.exp(-day / TAU_B))
    S = F / N0 + B * (1 - F / N0) + SD_SCORE * rng.standard_normal(n)
    S0 = F0 / N0 + SD_SCORE * rng.standard_normal(n)
    A = F * np.exp(SD_AMP * rng.standard_normal(n))
    A0 = F0 * np.exp(SD_AMP * rng.standard_normal(n))
    units = (sp | act) & (sz > 0.05)
    cnt = units.sum(1) * np.exp(SD_COUNT * rng.standard_normal(n))
    cnt0 = sp.sum(1) * np.exp(SD_COUNT * rng.standard_normal(n))
    # latency of each unit
    d = w['d'][:, None]
    tsince = np.maximum(day - s['t_arr'], 0)
    psi = w['psi'][:, None] - (w['psi'][:, None] - PSI0) * np.exp(-tsince / TAU_M)
    lat_sp = (D_PROX + d) / s['v0'] + s['sdelay'] * np.clip((sz - 1) / (CAP - 1), 0, 1)
    lat_rg = D_PROX / s['v0'] + d / (s['v0'] * psi)
    lat = np.where(sp, lat_sp, lat_rg) + JIT * rng.standard_normal(sz.shape)
    # cut from the uninjured side: 99th percentile of normal latencies at this distance
    v_ref = V0 * np.exp(V0_SD * rng.standard_normal((n, 400)))
    cutoff = np.quantile((D_PROX + d) / v_ref, 0.99, axis=1)
    late_share = np.full(n, np.nan)
    for i in range(n):
        u = np.flatnonzero(units[i])
        if len(u) == 0:
            continue
        pick = rng.choice(u, size=min(N_SAMPLE, len(u)), replace=False)
        wts = sz[i, pick] * np.exp(SD_AMP * rng.standard_normal(len(pick)))
        late_share[i] = (wts * (lat[i, pick] > cutoff[i])).sum() / wts.sum()
    gA = np.maximum(A - A0, 1e-9)
    est = {}
    est['all of it'] = np.ones(n)
    est['calendar (1 mm/day)'] = np.where(day >= w['d'] / 1.0, w['c'], 0.0)
    est['unit count'] = np.clip((cnt - cnt0) / np.maximum(cnt, 1e-9) * A / gA, 0, 1)
    est['late units'] = np.clip(late_share * A / gA, 0, 1)
    est['count + late'] = 0.5 * (est['unit count'] + est['late units'])
    comp_true = B * (1 - F / N0)
    Sc = F / N0 + SD_SCORE * rng.standard_normal(n)
    return H, est, dict(gain=gain, S=S, S0=S0, Sc=Sc, comp_true=comp_true)


def main():
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    t = time.process_time()
    days = [60, 120, 240]
    for label, kw in [('peripheral, psi .7-1', {}), ('peripheral, psi .95-1', dict(psi_lo=0.95)),
                      ('growth blocked', dict(blocked=True))]:
        rng = np.random.default_rng(seed)
        w = world(rng, 2000, **kw)
        s = simulate(rng, w, days)
        print(f'== {label}')
        for day in days:
            H, est, x = readings(rng, w, s, day)
            ok = np.isfinite(H) & (x['gain'] > 2)
            avg = np.nanmean(H[ok])
            line = f'day {day:3d} n={ok.sum():4d} meanH={avg:.3f} | avg-guess {np.mean(np.abs(H[ok]-avg)):.3f}'
            for k, e in est.items():
                line += f' | {k} {np.nanmean(np.abs(e[ok]-H[ok])):.3f}'
            print(line)
    print(f'cpu {time.process_time()-t:.1f}s')


if __name__ == '__main__':
    main()
