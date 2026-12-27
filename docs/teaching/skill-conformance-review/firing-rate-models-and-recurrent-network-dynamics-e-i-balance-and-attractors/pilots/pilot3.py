"""Pilot 3: unconnected cells, a step in the mean input. How fast does the population rate follow,
and which rate equation tracks it: instantaneous r = F(mu), low-pass with tau_m, low-pass with a
fitted tau? Done at strong and weak noise (weak noise: cells fire in step = synchrony)."""
import numpy as np, netlib as nl

def run(sig, mu0, mu1, seeds=(11, 12, 13)):
    p = nl.default_params(); p.update(NE=3000, NI=20, KE=1, KI=1, JEE=0, JIE=0, JEI=0, JII=0,
                                     muE=mu0, sigE=sig, T=900.0, burn=0.0)
    step = lambda t: ((mu1 - mu0) if t >= 500.0 else 0.0, 0.0)
    acc = None
    for s in seeds:
        o = nl.simulate(p, s, drive=step); r = nl.pop_rate(o, p, 'E', 1.0)
        acc = r if acc is None else acc + r
    r = acc / len(seeds); t = np.arange(len(r)) + 0.5
    F0, F1 = nl.siegert(mu0, sig, p['tauE']), nl.siegert(mu1, sig, p['tauE'])
    # rescale formula to the simulated steady rates (the step discretisation lowers rates a little)
    s0, s1 = r[300:500].mean(), r[750:900].mean()
    w = (t >= 500) & (t < 600)
    tt = t[w] - 500
    inst = np.full(tt.shape, s1)
    def lp(tau): return s1 + (s0 - s1) * np.exp(-tt / tau)
    taus = np.arange(0.5, 60.0, 0.5); errs = [np.sqrt(np.mean((lp(x) - r[w]) ** 2)) for x in taus]
    best = taus[int(np.argmin(errs))]
    rms = lambda m: np.sqrt(np.mean((m - r[w]) ** 2))
    peak = r[w].max()
    print(f'sigma {sig} step {mu0}->{mu1}: steady {s0:.1f}->{s1:.1f} Hz (formula {F0:.1f}->{F1:.1f}); first 100 ms rms: instant {rms(inst):.2f}, tau_m 20 ms {rms(lp(20.0)):.2f}, best tau {best} ms {min(errs):.2f}; peak in window {peak:.1f}; first 10 ms bins', np.round(r[500:510], 1))

for sig in (6.0, 4.0, 1.5):
    run(sig, 16.0, 20.0)
    run(sig, 20.0, 16.0)
