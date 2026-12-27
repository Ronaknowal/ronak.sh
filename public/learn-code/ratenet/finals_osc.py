"""E-osc: slow the inhibitory synapse. Model: eigenvalues at the fixed point (tau_E = tau_syn_E,
tau_I = tau_syn_I). Network: SD of the E population rate (1 ms bins, 0.3-2.3 s) over its Poisson SD,
and the spectral peak (2-300 Hz). Usage: python finals_osc.py DV_EE  -> finals-osc-DV_EE.json"""
import sys, json
import numpy as np
from scipy.optimize import fsolve
import netlib as nl, lifcurve as lc, ratemodel as rm

TAUS = [4.0, 8.0, 10.0, 14.0, 20.0, 28.0]
SEEDS = [2401, 2402]


def fixed_point(m, c):
    R = lc.low_fixed_point(m, c)
    if R is not None:
        return R
    # unstable: the relaxation circles; polish from the cycle's mean
    t, X = rm.simulate((1.0, 1.0), m, c, 600.0, 0.25, floor=0.0)
    f = lambda x: np.array(rm.targets(x[0], x[1], m, c)) - x
    return fsolve(f, X[-800:].mean(axis=0), xtol=1e-11)


def main(dV_EE):
    out = []
    for tau in TAUS:
        p = nl.default_params(); p.update(dV_EE=dV_EE, dV_IE=0.5, mu_ext_E=20.0, tau_syn_I=tau, T=2300.0)
        m = lc.model_params(p); c = lc.make_curve(p, True)
        R = fixed_point(m, c); ev = np.linalg.eigvals(rm.jacobian(R, m, c)) * 1000.0
        sims = []
        for s in SEEDS:
            o = nl.simulate(p, s); x = nl.pop_rate(o, p, 'E', 1.0)[300:]
            pois = np.sqrt(x.mean() / (p['NE'] * 0.001)) if x.mean() > 0 else np.nan
            sp = np.abs(np.fft.rfft(x - x.mean())) ** 2; fr = np.fft.rfftfreq(len(x), 0.001)
            k = (fr > 2) & (fr < 300)
            sims.append(dict(seed=s, rates=[float(v) for v in nl.mean_rates(o, p)], sd_ratio=float(x.std() / pois),
                             peak_hz=float(fr[k][np.argmax(sp[k])]), trace_E_200ms=[float(v) for v in x[:200]]))
        rec = dict(dV_EE=dV_EE, tau_syn_I=tau, model_R=[float(v) for v in R], eig_per_s=[[float(z.real), float(z.imag)] for z in ev],
                   model_unstable=bool(ev.real.max() > 0), linear_hz=float(abs(ev.imag).max() / (2 * np.pi)),
                   gamma_E=float(rm.loop_gain(R, m, c)), cls=rm.classify(rm.jacobian(R, m, c)), sims=sims,
                   network_oscillating=bool(all(s['sd_ratio'] > 4 for s in sims)))
        out.append(rec)
        print(dV_EE, tau, 'model', rec['cls'], np.round(ev, 1), 'net', [round(s['sd_ratio'], 2) for s in sims], [s['peak_hz'] for s in sims], flush=True)
        json.dump(out, open(f'finals-osc-{dV_EE}.json', 'w'), indent=1)


if __name__ == '__main__':
    main(float(sys.argv[1]))
