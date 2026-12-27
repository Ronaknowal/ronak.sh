"""Pilot 5: balance. More inputs per cell (K x f), each weaker (J / sqrt f), external drive x sqrt f.
Excitatory and inhibitory currents onto E cells each grow like sqrt f; does the net input stay
put, and do the rates approach the weights-only (balance) solution? CV of intervals."""
import numpy as np, netlib as nl

for f in (4, 16, 64):
    p = nl.default_params()
    s = np.sqrt(f)
    p.update(NE=4000, NI=1000, KE=50 * f, KI=int(12.5 * f), JEE=0.4 / s, JIE=1.0 / s, JEI=4.0 / s, JII=6.4 / s,
             muE=8.0 * s, muI=5.5 * s, sigE=2.0, sigI=2.0, T=1300.0, burn=300.0, tausE=1.0, tausI=1.0)
    o = nl.simulate(p, 5, record_cells=40, record_currents=True)
    rE, rI = nl.mean_rates(o, p)
    tE, tI = p['tauE'] / 1000, p['tauI'] / 1000
    W = np.array([[tE * p['JEE'] * p['KE'], -tE * p['JEI'] * p['KI']], [tI * p['JIE'] * p['KE'], -tI * p['JII'] * p['KI']]])
    bal = -np.linalg.solve(W, [p['muE'], p['muI']])
    cE, cI = o['curE'][300:].mean(), o['curI'][300:].mean()
    sp = {}
    for t, c in o['spikes']:
        if t > 300 and c < p['NE']: sp.setdefault(c, []).append(t)
    cvs = [np.std(np.diff(v)) / np.mean(np.diff(v)) for v in sp.values() if len(v) > 5]
    mf = nl.rate_fixed_point(p, r0=(3, 6), track_var=True)
    print(f'f {f}: K_E {p["KE"]} J_EE {p["JEE"]:.3f} | rates sim {rE:.2f} {rI:.2f} | balance rule {bal[0]:.2f} {bal[1]:.2f} | var model {mf[0]:.2f} {mf[1]:.2f} | onto E: ext {p["muE"]:.1f} exc {cE:.1f} inh {cI:.1f} net {p["muE"] + cE - cI:.1f} mV | CV median {np.median(cvs) if cvs else float("nan"):.2f} ({len(cvs)} cells)', flush=True)
