"""P1: a spectral peak from a sustained rhythm (limit cycle) and from a damped one (stable focus), both with noise.
Rival: an AR(2) linear resonator fitted to each trace. Pilot seeds 1-3, not for the page."""
import sys
import numpy as np
from wc import pars, jacobian_eigs, simulate, downsample, measures, ar2_fit_sim

sys.stdout.reconfigure(encoding="utf-8")
T = 60000.0
fs = 1000.0
for IE in [0.8, 0.95, 1.05, 1.2]:
    for sig in [0.1, 0.3]:
        p = pars(I_E=IE, sig=sig, scale=2.0)
        r, ev = jacobian_eigs(p)
        lam = ev[np.argmax(ev.real)]
        rows = []
        for seed in [1, 2, 3]:
            t, E, I = simulate(p, T, seed)
            x = downsample(E, p["dt"], fs)
            m = measures(x, fs)
            s, c = ar2_fit_sim(x, len(x), seed + 100)
            ma = measures(s, fs)
            rows.append((m, ma))
        print(f"I_E {IE} sig {sig} re(lam) {lam.real*1000:+.1f}/s f_lin {abs(lam.imag)/2/np.pi*1000:.1f} Hz")
        for m, ma in rows:
            print(f"   WC  f {m['fpk']:.0f} Q {m['Q']:.2f} ratio {m['peak_ratio']:.1f} envCV {m['env_cv']:.3f} burst {m['burst_med_ms']:.1f} ms ({m['burst_cycles']:.2f} cyc)"
                  f" | AR2 f {ma['fpk']:.0f} Q {ma['Q']:.2f} ratio {ma['peak_ratio']:.1f} envCV {ma['env_cv']:.3f} burst {ma['burst_med_ms']:.1f}")
