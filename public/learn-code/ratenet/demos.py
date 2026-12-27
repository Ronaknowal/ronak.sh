"""Demonstrations for the drawings (no success lines): rasters, rate curves, phase planes, the
transient of the paradox, the self-consistency picture. Writes demos.json."""
import json
import numpy as np
import netlib as nl, lifcurve as lc, ratemodel as rm

out = {}

# rasters after a step (unconnected cells), strong and weak noise; 20 cells, 450-650 ms
for sig in (4.0, 1.5):
    p = nl.default_params(); p.update(NE=1000, NI=20, k_E=1, k_I=1, dV_EE=0, dV_IE=0, dV_EI=0, dV_II=0,
                                     mu_ext_E=16.0, sig_ext_E=sig, T=700.0, burn=0.0)
    o = nl.simulate(p, 2401, drive=lambda t: (4.0 if t >= 500 else 0.0, 0.0), record_cells=20)
    out[f'raster_{sig}'] = [[round(t, 2), c] for t, c in o['spikes'] if 450 <= t < 650 and c < 20]
    out[f'poprate_{sig}'] = [float(v) for v in nl.pop_rate(o, p, 'E', 2.0)[225:325]]

# rate curves R_inf(mu) at three noise levels (E cell)
mus = np.arange(0.0, 30.01, 0.5)
out['curves'] = {str(s): [lc.R_inf(m, s, 20.0) for m in mus] for s in (0.0, 2.0, 4.0)}
out['curves_mu'] = mus.tolist()

# phase planes: dV_IE 0.6, mu_ext_E 19, dV_EE 0.15 and 0.45, without and with +1 mV to I
grid = np.linspace(0.0, 30.0, 61)
for dV in (0.15, 0.45):
    p = nl.default_params(); p.update(dV_EE=dV, dV_IE=0.6, mu_ext_E=19.0)
    c = lc.make_curve(p, True)
    for d in (0.0, 1.0):
        m = lc.model_params(p); m['mu_ext_I'] += d
        E, I = rm.nullclines(m, c, grid, 40.0)
        R = lc.low_fixed_point(m, c)
        out[f'plane_{dV}_{d}'] = dict(RE=grid.tolist(), E=[[float(y) for y in v] for v in E], I=[[float(y) for y in v] for v in I],
                                      fixed=[float(x) for x in R], gamma_E=float(rm.loop_gain(R, m, c)))
    t, X = rm.simulate((25.0, 2.0), lc.model_params(p), c, 60.0, 0.1, floor=0.0)
    out[f'traj_{dV}'] = X[::5].tolist()

# the same reading with Neuromatch's sigmoid (dimensionless): nullclines, fixed points, classes
nm = dict(w_EE=9.0, w_EI=4.0, w_IE=13.0, w_II=11.0, mu_ext_E=0.0, mu_ext_I=0.0, tau_E=1.0, tau_I=2.0)
sg = rm.sigmoid_curve(1.2, 2.8, 1.0, 4.0)
g = np.linspace(0.0, 1.0, 81)
E, I = rm.nullclines(nm, sg, g, 1.0)
fps = rm.fixed_points(nm, sg, 1.0, 1.0)
out['sigmoid'] = dict(RE=g.tolist(), E=[[float(y) for y in v] for v in E], I=[[float(y) for y in v] for v in I],
                      fixed=[[float(x) for x in f] for f in fps], cls=[rm.classify(rm.jacobian(f, nm, sg)) for f in fps])

# self-consistency (E alone, R_I = 0): R_inf,E(mu_ext_E + w_EE R, sigma_ext) against R, three dV_EE
# mu_ext_E 12 mV: below threshold, so the cells fire slowly without the loop. Crossings found by bisection.
Rs = np.arange(0.0, 500.01, 0.5)
out['selfcons_R'] = Rs.tolist(); out['selfcons_mu'] = 12.0
for dV in (0.1, 0.2, 0.3):
    p = nl.default_params(); p.update(dV_EE=dV, mu_ext_E=12.0)
    w = lc.model_params(p)['w_EE']
    g = np.array([lc.R_inf(12.0 + w * r, 4.0, 20.0) for r in Rs])
    out[f'selfcons_{dV}'] = g.tolist()
    h = lambda r: lc.R_inf(12.0 + w * r, 4.0, 20.0) - r
    cross = []
    for i in np.where(np.sign(g[:-1] - Rs[:-1]) != np.sign(g[1:] - Rs[1:]))[0]:
        a_, b_ = Rs[i], Rs[i + 1]
        for _ in range(60):
            m_ = 0.5 * (a_ + b_)
            if np.sign(h(m_)) == np.sign(h(a_)): a_ = m_
            else: b_ = m_
        cross.append(0.5 * (a_ + b_))
    out[f'selfcons_cross_{dV}'] = [float(c) for c in cross]
    print('selfcons', dV, 'w_EE', round(w, 3), 'crossings', [round(c, 2) for c in cross])

# the paradox in time: dV_EE 0.45, dV_IE 0.6, mu 19; +1 mV to I from 1000 ms; 4 seeds, 5 ms bins
p = nl.default_params(); p.update(dV_EE=0.45, dV_IE=0.6, mu_ext_E=19.0, T=2000.0)
accE = accI = 0
for s in (2401, 2402, 2403, 2404):
    o = nl.simulate(p, s, drive=lambda t: (0.0, 1.0 if t >= 1000 else 0.0))
    accE = accE + nl.pop_rate(o, p, 'E', 5.0); accI = accI + nl.pop_rate(o, p, 'I', 5.0)
out['transient_E'] = (accE / 4)[160:320].tolist(); out['transient_I'] = (accI / 4)[160:320].tolist()
print({k: (len(v) if hasattr(v, '__len__') else v) for k, v in out.items()})
json.dump(out, open('demos.json', 'w'))
