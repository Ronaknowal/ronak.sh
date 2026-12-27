"""What can a measured impedance spectrum tell you about an electrode's DC resistance?

Two experiments on synthetic spectra (nothing here was measured on a real electrode).

E1  the model that made the data is the model that is fitted:
        Z = R_s + (1/Z_cpe + 1/R_ct)^-1,      Z_cpe = Z_c (j f / f0)^-n
E2  the electrode also has a finite diffusion part in series with the leak,
        Z = R_s + (1/Z_cpe + 1/(R_ct + Z_d))^-1,   Z_d = R_d tanh(s)/s,  s = sqrt(j 2 pi f tau_d)
    and it is fitted twice: with the four-part model of E1 and with the six-part model.

Every spectrum has 1 % complex scatter and runs from its lowest frequency to 100 kHz,
10 points per decade.  The quantity scored is the DC resistance R_dc = R_s + R_ct (+ R_d).

Arms
    rule_1k     |Z| at 1 kHz read as the DC resistance (the 1 kHz rule)
    lowest      |Z| at the lowest measured frequency, a lower bound on R_dc
    four_part   least-squares fit of the four-part model, 95 % interval on R_dc
    six_part    the same with the diffusion part (E2 only)

Usage:  python fit.py E1 <electrode index>     or     python fit.py E2 <electrode index>
Each call writes fit_<E>_<index>.json; summarize.py collects them.
"""
import json
import sys
import time

import numpy as np
from scipy.optimize import least_squares

F0 = 1000.0                 # Hz, the reference frequency of the constant-phase element
SCATTER = 0.01              # 1 % complex scatter on every point [choice]
STARTS = 8                  # random starts per fit, the same for every model
DRAWS = {'E1': 40, 'E2': 20}
LOWS = [100.0, 10.0, 1.0, 0.1, 0.01]           # lowest measured frequency, Hz
DIFFUSION = [(0.3, 1.0), (0.3, 10.0), (1.0, 1.0), (1.0, 10.0)]   # (R_d / R_ct, tau_d in s)


def cpe(f, z_c, n):
    return z_c * (1j * f / F0) ** (-n)


def diffusion(f, r_d, tau_d):
    s = np.sqrt(1j * 2 * np.pi * f * tau_d)
    # tanh(s)/s without overflow: for large |s|, tanh(s) -> 1
    t = np.where(np.abs(s) > 30, 1.0 + 0j, np.tanh(np.where(np.abs(s) > 30, 0, s)))
    return r_d * t / s


def four_part(f, r_s, z_c, n, r_ct):
    return r_s + 1.0 / (1.0 / cpe(f, z_c, n) + 1.0 / r_ct)


def six_part(f, r_s, z_c, n, r_ct, r_d, tau_d):
    return r_s + 1.0 / (1.0 / cpe(f, z_c, n) + 1.0 / (r_ct + diffusion(f, r_d, tau_d)))


def element_for(z_1k, r_s, n, r_ct):
    """Z_c (ohm) that makes the four-part electrode read z_1k ohm at 1 kHz (bisection)."""
    lo, hi = 1.0, 1e13
    for _ in range(200):
        mid = np.sqrt(lo * hi)
        if abs(four_part(F0, r_s, mid, n, r_ct)) < z_1k:
            lo = mid
        else:
            hi = mid
    z_c = np.sqrt(lo * hi)
    assert abs(abs(four_part(F0, r_s, z_c, n, r_ct)) / z_1k - 1) < 1e-6
    return z_c


# The eleven electrodes: N6's wire reading 1.2 MOhm at 1 kHz, and N6's 67 kOhm site with the
# two leaks its source fitted.  Z_c is set by the four-part electrode's 1 kHz reading.
ELECTRODES = []
for n in (0.85, 0.90, 0.95):
    for r_ct in (12e6, 100e6, 1000e6):
        ELECTRODES.append(dict(name=f'1.2 MOhm, n {n:.2f}, leak {r_ct / 1e6:g} MOhm', z_1k=1.2e6, r_s=50e3, n=n, r_ct=r_ct))
for r_ct in (0.7e6, 0.98e6):
    ELECTRODES.append(dict(name=f'67 kOhm site, n 0.90, leak {r_ct / 1e6:g} MOhm', z_1k=67e3, r_s=10e3, n=0.90, r_ct=r_ct))
for e in ELECTRODES:
    e['z_c'] = element_for(e['z_1k'], e['r_s'], e['n'], e['r_ct'])
    e['f_ct'] = F0 * (e['z_c'] / e['r_ct']) ** (1 / e['n'])     # where |Z_cpe| = R_ct


def residuals(p, f, measured, model):
    if model == 4:
        z = four_part(f, np.exp(p[0]), np.exp(p[1]), p[2], np.exp(p[3]))
    else:
        z = six_part(f, np.exp(p[0]), np.exp(p[1]), p[2], np.exp(p[3]), np.exp(p[4]), np.exp(p[5]))
    d = np.log(z) - np.log(measured)            # log magnitude and phase in radians
    return np.concatenate([d.real, d.imag])


def fit(f, measured, model, rng):
    """Best of STARTS fits; returns R_dc, its 95 % interval, the residual cost and AIC."""
    lowest, top = abs(measured[0]), abs(measured[-1])
    near_1k = abs(measured[np.argmin(abs(f - F0))])
    lb = [np.log(1.0), np.log(1.0), 0.3, np.log(1.0)]
    ub = [np.log(1e11), np.log(1e15), 1.0, np.log(1e13)]
    if model == 6:
        lb += [np.log(1.0), np.log(1e-4)]
        ub += [np.log(1e13), np.log(1e4)]
    best = None
    for _ in range(STARTS):
        p0 = [np.log(top) + rng.normal(0, 1), np.log(near_1k) + rng.normal(0, 1), rng.uniform(0.7, 1.0),
              np.log(lowest) + rng.uniform(0, 4)]
        if model == 6:
            p0 += [np.log(lowest) + rng.uniform(-2, 3), np.log(10.0) + rng.normal(0, 2)]
        p0 = np.clip(p0, np.array(lb) + 1e-6, np.array(ub) - 1e-6)
        r = least_squares(residuals, p0, args=(f, measured, model), bounds=(lb, ub), x_scale='jac')
        if best is None or r.cost < best.cost:
            best = r
    x, m, k = best.x, best.fun.size, best.x.size
    s2 = 2 * best.cost / max(m - k, 1)
    cov = np.linalg.pinv(best.jac.T @ best.jac) * s2
    parts = [0, 3] + ([4] if model == 6 else [])            # log R_s, log R_ct (, log R_d)
    values = np.exp(x[parts])
    r_dc = values.sum()
    grad = np.zeros(k)
    grad[parts] = values / r_dc                               # d log R_dc / d log part
    sd = float(np.sqrt(max(grad @ cov @ grad, 0.0)))
    aic = m * np.log(2 * best.cost / m) + 2 * k
    return dict(r_dc=float(r_dc), low=float(r_dc * np.exp(-1.96 * sd)), high=float(r_dc * np.exp(1.96 * sd)),
                decades=float(2 * 1.96 * sd / np.log(10)), aic=float(aic), x=[float(v) for v in x])


def run(experiment, index):
    e = ELECTRODES[index]
    settings = [(None, None)] if experiment == 'E1' else DIFFUSION
    out = []
    started = time.process_time()
    for si, (share, tau_d) in enumerate(settings):
        for bi, f_low in enumerate(LOWS):
            f = np.logspace(np.log10(f_low), 5, int(round(10 * (5 - np.log10(f_low)))) + 1)
            if share is None:
                truth = four_part(f, e['r_s'], e['z_c'], e['n'], e['r_ct'])
                r_dc = e['r_s'] + e['r_ct']
                r_d = 0.0
            else:
                r_d = share * e['r_ct']
                truth = six_part(f, e['r_s'], e['z_c'], e['n'], e['r_ct'], r_d, tau_d)
                r_dc = e['r_s'] + e['r_ct'] + r_d
            z_1k = abs(truth[np.argmin(abs(f - F0))]) if f_low <= F0 else None
            draws = []
            for d in range(DRAWS[experiment]):
                # one seed per (experiment, electrode, setting, band, draw): no two cells share noise
                seq = np.random.SeedSequence([36, 1 if experiment == 'E1' else 2, index, si, bi, d])
                noise_rng, start_rng = [np.random.default_rng(s) for s in seq.spawn(2)]
                measured = truth * (1 + SCATTER * (noise_rng.normal(size=f.size) + 1j * noise_rng.normal(size=f.size)) / np.sqrt(2))
                row = dict(lowest=float(abs(measured[0])))
                row['four'] = fit(f, measured, 4, start_rng)
                if experiment == 'E1':
                    no_leak = least_squares(lambda p: residuals(np.r_[p, np.log(1e13)], f, measured, 4),
                                            [np.log(abs(measured[-1])), np.log(abs(measured[10])), 0.9],
                                            bounds=([0, 0, 0.3], [np.log(1e11), np.log(1e15), 1.0]), x_scale='jac')
                    row['aic_no_leak'] = float(f.size * 2 * np.log(2 * no_leak.cost / (2 * f.size)) + 2 * 3)
                else:
                    row['six'] = fit(f, measured, 6, start_rng)
                draws.append(row)
            out.append(dict(electrode=index, name=e['name'], n=e['n'], r_s=e['r_s'], r_ct=e['r_ct'], z_c=e['z_c'],
                            f_ct=e['f_ct'], r_d=r_d, tau_d=tau_d, f_low=f_low, r_dc=r_dc,
                            rule_1k=float(e['z_1k']), truth_lowest=float(abs(truth[0])), draws=draws))
    return out, time.process_time() - started


if __name__ == '__main__':
    experiment, index = sys.argv[1], int(sys.argv[2])
    cells, cpu = run(experiment, index)
    json.dump(dict(experiment=experiment, electrode=index, cpu_seconds=cpu, scatter=SCATTER, starts=STARTS,
                   draws=DRAWS[experiment], cells=cells), open(f'fit_{experiment}_{index}.json', 'w'))
    print(f'{experiment} electrode {index}: {len(cells)} cells, {cpu:.1f} processor seconds')
