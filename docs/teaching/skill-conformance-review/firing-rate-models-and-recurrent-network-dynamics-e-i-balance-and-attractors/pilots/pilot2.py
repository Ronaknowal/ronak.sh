"""Pilot 2: drive the inhibitory cells harder (+dmu mV on mu_I); does their rate fall?
Spiking network (paired seed) against the rate model (with and without recurrent variance),
the feedforward hand rule and the balance (weights-only) rule."""
import sys, numpy as np, netlib as nl

dmu = 1.0
JEEs = [float(x) for x in sys.argv[1:]] or [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]
def gainE(p, rE, rI, tv):
    hE, hI = nl.mean_inputs(p, rE, rI); sE, sI = nl.rec_sigma(p, rE, rI, tv)
    e = 0.05
    return (nl.siegert(hE + e, sE, p['tauE']) - nl.siegert(hE - e, sE, p['tauE'])) / (2 * e)

print('JEE | sim rE rI | sim drE drI | var-model rE rI drE drI | wEE*gain | plain-model drI | balance drI | popE sd/poisson')
for J in JEEs:
    p = nl.default_params(); p['JEE'] = J; p['T'] = 2300.0
    o0 = nl.simulate(p, 3); o1 = nl.simulate(dict(p, muI=p['muI'] + dmu), 3)
    a = nl.mean_rates(o0, p); b = nl.mean_rates(o1, p)
    m0 = nl.rate_fixed_point(p, track_var=True); m1 = nl.rate_fixed_point(dict(p, muI=p['muI'] + dmu), r0=m0, track_var=True)
    n0 = nl.rate_fixed_point(p); n1 = nl.rate_fixed_point(dict(p, muI=p['muI'] + dmu), r0=n0)
    tE, tI = p['tauE'] / 1000, p['tauI'] / 1000
    W = np.array([[tE * p['JEE'] * p['KE'], -tE * p['JEI'] * p['KI']], [tI * p['JIE'] * p['KE'], -tI * p['JII'] * p['KI']]])
    bal = -np.linalg.solve(W, np.array([0, dmu]))
    g = gainE(p, *m0, True) * W[0, 0]
    r = nl.pop_rate(o0, p, 'E', 1.0)[300:]
    print(J, '|', round(a[0], 2), round(a[1], 2), '|', round(b[0] - a[0], 2), round(b[1] - a[1], 2), '|',
          round(m0[0], 2), round(m0[1], 2), round(m1[0] - m0[0], 2), round(m1[1] - m0[1], 2), '|', round(g, 2), '|',
          round(n1[1] - n0[1], 2), '|', round(bal[1], 2), '|', round(r.std() / np.sqrt(r.mean() / (p['NE'] * 0.001)), 2), flush=True)
