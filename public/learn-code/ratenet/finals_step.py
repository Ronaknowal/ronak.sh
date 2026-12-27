"""E-step: 3,000 unconnected cells, a step in the mean input at 500 ms. How fast does the population
rate follow? Forms: no lag, tau = tau_m (20 ms), tau fitted on the up-step and scored on the
down-step. Usage: python finals_step.py SIGMA  -> finals-step-SIGMA.json"""
import sys, json
import numpy as np
import netlib as nl

SEEDS = [2401, 2402, 2403, 2404, 2405]
TAUS = np.arange(0.5, 60.01, 0.5)


def mean_trace(sig, mu0, mu1):
    p = nl.default_params(); p.update(NE=3000, NI=20, k_E=1, k_I=1, dV_EE=0, dV_IE=0, dV_EI=0, dV_II=0,
                                     mu_ext_E=mu0, sig_ext_E=sig, T=900.0, burn=0.0)
    step = lambda t: ((mu1 - mu0) if t >= 500.0 else 0.0, 0.0)
    acc = sum(nl.pop_rate(nl.simulate(p, s, drive=step), p, 'E', 1.0) for s in SEEDS)
    return acc / len(SEEDS)


def forms(r):
    s0, s1 = r[300:500].mean(), r[750:900].mean()
    w = slice(500, 600); tt = np.arange(100) + 0.5; y = r[w]
    lp = lambda tau: s1 + (s0 - s1) * np.exp(-tt / tau)
    rms = lambda m: float(np.sqrt(np.mean((m - y) ** 2)))
    return s0, s1, rms(np.full(100, s1)), rms(lp(20.0)), [rms(lp(x)) for x in TAUS], lp


def main(sig):
    up = mean_trace(sig, 16.0, 20.0); dn = mean_trace(sig, 20.0, 16.0)
    u0, u1, u_inst, u_m, u_errs, _ = forms(up)
    tau_fit = float(TAUS[int(np.argmin(u_errs))])
    d0, d1, d_inst, d_m, d_errs, lp = forms(dn)
    rec = dict(sigma=sig, up=dict(steady=[u0, u1], rms_no_lag=u_inst, rms_tau_m=u_m, tau_fit=tau_fit, rms_fit=min(u_errs)),
               down=dict(steady=[d0, d1], rms_no_lag=d_inst, rms_tau_m=d_m, rms_with_up_tau=d_errs[int(np.argmin(u_errs))]),
               trace_up=[float(v) for v in up[450:650]], trace_down=[float(v) for v in dn[450:650]])
    print(json.dumps({k: v for k, v in rec.items() if not k.startswith('trace')}), flush=True)
    json.dump(rec, open(f'finals-step-{sig}.json', 'w'), indent=1)


if __name__ == '__main__':
    main(float(sys.argv[1]))
