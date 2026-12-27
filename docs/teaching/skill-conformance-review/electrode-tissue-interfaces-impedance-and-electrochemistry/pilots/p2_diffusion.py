"""Pilot 2 (design only): the same fit when the true electrode also has a diffusion part.
Pilot 1 (design only): can a measured spectrum tell you the leak R_ct?

World: N6's electrode, Z = R_s + (1/Z_cpe + 1/R_ct)^-1, Z_cpe = Z_c (j f/f0)^-n.
A synthetic spectrum with 1 % complex scatter is measured from f_low to 100 kHz,
10 points per decade.  Arms:
  rule_1k   : |Z| at 1 kHz taken as the resistance at DC (N6's 1 kHz rule)
  lowest    : |Z| at the lowest measured frequency, read as a LOWER bound on R_dc
  fit       : complex nonlinear least squares of the four-part model, with an interval
              on log R_ct from the Jacobian, and an AIC choice against the no-leak model.
The consequence scored: R_dc = R_s + R_ct (offset per pA of bias current).
"""
import time, json, sys
import numpy as np
from scipy.optimize import least_squares

F0 = 1000.0
t0 = time.process_time()


def z_model(f, r_s, z_c, n, r_ct):
    cpe = z_c * (1j * f / F0) ** (-n)
    if r_ct is not None and np.isfinite(r_ct):
        cpe = 1.0 / (1.0 / cpe + 1.0 / r_ct)
    return r_s + cpe


def element_for(z_1k, r_s, n, r_ct):
    lo, hi = 1.0, 1e13
    for _ in range(200):
        mid = np.sqrt(lo * hi)
        if abs(z_model(F0, r_s, mid, n, r_ct)) < z_1k:
            lo = mid
        else:
            hi = mid
    z = np.sqrt(lo * hi)
    return z if abs(abs(z_model(F0, r_s, z, n, r_ct)) / z_1k - 1) < 1e-6 else None


def z_true(f, r_s, z_c, n, r_ct, r_d, tau_d):
    cpe = z_c * (1j * f / F0) ** (-n)
    s = np.sqrt(1j * 2 * np.pi * f * tau_d)
    zd = r_d * np.tanh(s) / s
    return r_s + 1.0 / (1.0 / cpe + 1.0 / (r_ct + zd))


def resid(p, f, zm, leak):
    r_s, z_c, n = np.exp(p[0]), np.exp(p[1]), p[2]
    r_ct = np.exp(p[3]) if leak else None
    z = z_model(f, r_s, z_c, n, r_ct)
    d = np.log(z) - np.log(zm)              # log magnitude and phase (rad) together
    return np.concatenate([d.real, d.imag])


def fit(f, zm, leak, rng):
    best = None
    for k in range(8):                       # several starts
        p0 = [np.log(abs(zm[-1])) + rng.normal(0, 1), np.log(abs(zm[np.argmin(abs(f - F0))])) + rng.normal(0, 1),
              rng.uniform(0.7, 1.0)]
        lb, ub = [-5, 0, 0.3], [30, 40, 1.0]
        if leak:
            p0.append(np.log(abs(zm[0])) + rng.uniform(0, 4)); lb.append(0); ub.append(40)
        r = least_squares(resid, p0, args=(f, zm, leak), bounds=(lb, ub), x_scale='jac')
        if best is None or r.cost < best.cost:
            best = r
    m = len(best.fun); k = len(best.x)
    s2 = 2 * best.cost / max(m - k, 1)
    J = best.jac
    try:
        cov = np.linalg.pinv(J.T @ J) * s2
        sd = np.sqrt(np.maximum(np.diag(cov), 0))
    except Exception:
        sd = np.full(k, np.inf)
    aic = m * np.log(2 * best.cost / m) + 2 * k
    return best.x, sd, aic


RD_SHARE = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
TAU_D = float(sys.argv[3]) if len(sys.argv) > 3 else 10.0
SIGMA = 0.01                                  # 1 % complex scatter [choice]
Z1K, RS = 1.2e6, 50e3
worlds = []
for n in (0.85, 0.90, 0.95):
    for r_ct in (12e6, 100e6, 1000e6):
        z_c = element_for(Z1K, RS, n, r_ct)
        if z_c is None:
            continue
        f_ct = F0 * (z_c / r_ct) ** (1 / n)   # where |Z_cpe| = R_ct
        worlds.append(dict(n=n, r_ct=r_ct, z_c=z_c, f_ct=f_ct, r_s=RS))
# the 67 kOhm site with its two published leaks (N6's source)
for r_ct in (0.7e6, 0.98e6):
    z_c = element_for(67e3, 10e3, 0.9, r_ct)
    worlds.append(dict(n=0.9, r_ct=r_ct, z_c=z_c, f_ct=F0 * (z_c / r_ct) ** (1 / 0.9), r_s=10e3))

LOWS = [100.0, 10.0, 1.0, 0.1, 0.01]
DRAWS = int(sys.argv[1]) if len(sys.argv) > 1 else 10
rows = []
for wi, w in enumerate(worlds):
    for fl in LOWS:
        f = np.logspace(np.log10(fl), 5, int(round(10 * (5 - np.log10(fl)))) + 1)
        zt = z_true(f, w['r_s'], w['z_c'], w['n'], w['r_ct'], RD_SHARE * w['r_ct'], TAU_D)
        ok2 = []; covered = []; widths = []; lowb = []; aicpick = []; est = []
        for d in range(DRAWS):
            rng = np.random.default_rng(1000 * wi + 10 * LOWS.index(fl) + d)
            zm = zt * (1 + SIGMA * (rng.normal(size=f.size) + 1j * rng.normal(size=f.size)) / np.sqrt(2))
            x, sd, a1 = fit(f, zm, True, rng)
            _, _, a0 = fit(f, zm, False, rng)
            rhat = np.exp(x[3]); est.append(rhat)
            rdc = w['r_s'] + w['r_ct'] * (1 + RD_SHARE)
            ok2.append(abs(np.log10((np.exp(x[0]) + rhat) / rdc)) < np.log10(2))
            lo, hi = x[3] - 1.96 * sd[3], x[3] + 1.96 * sd[3]
            covered.append(lo <= np.log(rdc - np.exp(x[0])) <= hi)
            widths.append((hi - lo) / np.log(10))
            lowb.append(abs(zm[0]) * (1 - 3 * SIGMA) <= rdc)
            aicpick.append(a1 < a0 - 2)
        rows.append(dict(world=wi, n=w['n'], r_ct=w['r_ct'], f_ct=w['f_ct'], f_low=fl,
                         ratio=fl / w['f_ct'], within2=float(np.mean(ok2)), covered=float(np.mean(covered)),
                         ci_decades_median=float(np.median(widths)), lowest_is_lower_bound=float(np.mean(lowb)),
                         aic_picks_leak=float(np.mean(aicpick)), est_median=float(np.median(est)), rdc=float(w['r_s'] + w['r_ct'] * (1 + RD_SHARE)),
                         lowest_over_truth=float(abs(zt[0]) / (w['r_s'] + w['r_ct'] * (1 + RD_SHARE))),
                         rule1k_over_truth=float(Z1K if w['r_s'] == RS else 67e3) / (w['r_s'] + w['r_ct'])))
for r in rows:
    print(f"n={r['n']:.2f} Rct={r['r_ct']/1e6:7.2f}M fct={r['f_ct']:9.3g}Hz flow={r['f_low']:6g} f/fct={r['ratio']:8.3g} "
          f"Rdc x2={r['within2']:.2f} est/true={(r['est_median']+0)/r['rdc']:.3f} cov={r['covered']:.2f} CIdec={r['ci_decades_median']:6.2f} AICleak={r['aic_picks_leak']:.2f} "
          f"lowest/true={r['lowest_over_truth']:.3f} 1k/true={r['rule1k_over_truth']:.4f} lowbound={r['lowest_is_lower_bound']:.2f}")
print("cpu s", round(time.process_time() - t0, 1))
json.dump(rows, open(__file__.replace('.py', '_%g_%g.json' % (RD_SHARE, TAU_D)), 'w'), indent=1)
