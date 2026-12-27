"""E-par: drive the inhibitory cells harder (+1 mV on mu_ext_I). Does their steady rate fall?
Usage: python finals_par.py CHUNK   (CHUNK 0..3: four settings each). Writes finals-par-CHUNK.json.
Settings, seeds and arms are fixed in research.md, section 6."""
import sys, json, time, itertools
import numpy as np
import netlib as nl, lifcurve as lc, ratemodel as rm

SEEDS = [2401, 2402, 2403, 2404]
DMU = 1.0
GRID = list(itertools.product([0.15, 0.25, 0.35, 0.45], [0.6, 0.9], [19.0, 22.0]))
# development runs (pilot 2b, seed 3, dV_IE 0.5, mu_ext_E 20): measured dR_I (Hz) and steady rates
DEV = {0.1: (0.64, 3.51, 6.68), 0.2: (0.45, 4.25, 7.09), 0.3: (0.18, 5.35, 7.72), 0.4: (-0.70, 8.13, 9.18)}
DEV_MEAN = (float(np.mean([v[1] for v in DEV.values()])), float(np.mean([v[2] for v in DEV.values()])))


def carried(dV_EE):
    """Nearest development dV_EE; a tie goes to the larger dV_EE."""
    keys = sorted(DEV)
    best = min(keys, key=lambda k: (round(abs(k - dV_EE), 9), -k))
    return DEV[best][0], best


def model_arm(p, own_noise):
    m = lc.model_params(p); c = lc.make_curve(p, own_noise)
    R0 = lc.low_fixed_point(m, c)
    m1 = dict(m, mu_ext_I=m['mu_ext_I'] + DMU)
    R1 = lc.low_fixed_point(m1, c, start=tuple(R0) if R0 is not None else (1.0, 1.0))
    if R0 is None or R1 is None:
        return dict(ok=False)
    J = rm.jacobian(R0, m, c)
    S = rm.slopes(R0, m, c)
    # mean-only loop gain: w_EE x slope of the curve with respect to its mean, noise held
    sE, _ = lc.sigma_in(p, R0[0], R0[1], own_noise)
    mu_E, mu_I = rm.inputs(R0[0], R0[1], m)
    e = 1e-3
    sl_E = (lc.R_inf(mu_E + e, sE, p['tau_m_E'], p['tref']) - lc.R_inf(mu_E - e, sE, p['tau_m_E'], p['tref'])) / (2 * e)
    _, sI = lc.sigma_in(p, R0[0], R0[1], own_noise)
    sl_I = (lc.R_inf(mu_I + e, sI, p['tau_m_I'], p['tref']) - lc.R_inf(mu_I - e, sI, p['tau_m_I'], p['tref'])) / (2 * e)
    return dict(ok=True, R=[float(x) for x in R0], dR=[float(x) for x in (R1 - R0)],
                gamma_E=float(S[0, 0]), gamma_E_mean_only=float(m['w_EE'] * sl_E), slope_I=float(sl_I),
                cls=rm.classify(J), eig=[[float(z.real), float(z.imag)] for z in np.linalg.eigvals(J)])


def main(chunk):
    out = []
    for dV_EE, dV_IE, mu_E in GRID[4 * chunk: 4 * chunk + 4]:
        t0 = time.process_time()
        p = nl.default_params(); p.update(dV_EE=dV_EE, dV_IE=dV_IE, mu_ext_E=mu_E, T=2300.0)
        runs = []
        for s in SEEDS:
            a = nl.mean_rates(nl.simulate(p, s), p)
            b = nl.mean_rates(nl.simulate(dict(p, mu_ext_I=p['mu_ext_I'] + DMU), s), p)
            runs.append(dict(seed=s, base=[float(x) for x in a], drive=[float(x) for x in b]))
        own = model_arm(p, True); outside = model_arm(p, False)
        m = lc.model_params(p)
        W = np.array([[m['w_EE'], -m['w_EI']], [m['w_IE'], -m['w_II']]])
        weights_only = (-np.linalg.solve(W, [0.0, DMU])).tolist()
        hand = own['slope_I'] * DMU if own['ok'] else None
        cv, cfrom = carried(dV_EE)
        rec = dict(dV_EE=dV_EE, dV_IE=dV_IE, mu_ext_E=mu_E, runs=runs, own_noise=own, outside_noise=outside,
                   weights_only_dR=weights_only, hand_dR_I=hand, carried_dR_I=cv, carried_from=cfrom,
                   dev_mean_rates=DEV_MEAN, cpu_s=time.process_time() - t0)
        out.append(rec)
        dI = [r['drive'][1] - r['base'][1] for r in runs]
        print(f"dV_EE {dV_EE} dV_IE {dV_IE} mu_E {mu_E}: network dR_I {np.round(dI, 3)} | own-noise {own.get('dR')} G {own.get('gamma_E')} | outside {outside.get('dR')} | cpu {rec['cpu_s']:.1f} s", flush=True)
        json.dump(out, open(f'finals-par-{chunk}.json', 'w'), indent=1)


if __name__ == '__main__':
    main(int(sys.argv[1]))
