"""Pilot 6: slower inhibitory synapses. Rate model with tau_E = tausE, tau_I = tausI (filtered rates as
state): eigenvalues predict settle / damped ring / oscillate. Spiking: population-rate SD over the
Poisson SD and the spectral peak of the E population rate (1 ms bins, 0.3-2.3 s)."""
import sys, numpy as np, netlib as nl
from scan import jac

JEE = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5
for tsI in (3.0, 6.0, 12.0, 24.0, 48.0):
    p = nl.default_params(); p.update(JEE=JEE, tausI=tsI, T=2300.0)
    r = nl.rate_fixed_point(p, r0=(5, 10), track_var=True)
    G = jac(p, *r); T = np.diag([1 / p['tausE'], 1 / p['tausI']])
    ev = np.linalg.eigvals(T @ (G - np.eye(2))) * 1000  # per s
    o = nl.simulate(p, 9); rs = nl.mean_rates(o, p)
    x = nl.pop_rate(o, p, 'E', 1.0)[300:]
    ratio = x.std() / np.sqrt(x.mean() / (p['NE'] * 0.001)) if x.mean() > 0 else float('nan')
    sp = np.abs(np.fft.rfft(x - x.mean())) ** 2; fr = np.fft.rfftfreq(len(x), 0.001)
    m = (fr > 2) & (fr < 300); pk = fr[m][np.argmax(sp[m])]
    pred = abs(ev.imag).max() / (2 * np.pi)
    print(f'tausI {tsI}: model r {r[0]:.1f} {r[1]:.1f} eig/s {np.round(ev, 1)} (freq {pred:.1f} Hz) | sim r {rs[0]:.1f} {rs[1]:.1f} sd/poisson {ratio:.2f} peak {pk:.1f} Hz', flush=True)
