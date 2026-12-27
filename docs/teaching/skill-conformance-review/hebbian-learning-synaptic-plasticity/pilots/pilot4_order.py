"""Pilot 4: leaders and echoes. Voices 0-49 share entries (they lead the singer); voices 50-99 echo
the singer 10 ms after each of its notes (half of them each time) on top of their own 10 Hz;
voices 100-199 sing alone. Frozen weights: which way would each rule push each group?
Then the full STDP run."""
import sys, time
import numpy as np
from stdp import run

t0 = time.process_time()
part = sys.argv[1]
n = 200
rates = np.full(n, 10.0)
groups = {"leaders": np.arange(50), "echoes": np.arange(50, 100), "alone": np.arange(100, 200)}
if part == "drift":
    T = 100.0
    w, h, post, pre_ev = run(rates, T, np.random.default_rng(11), float(sys.argv[2]), plastic=False,
                             shared=(groups["leaders"], 0.2), echo=(groups["echoes"], 10.0, 0.1), record_pre=True)
    print("output rate", len(post) / T)
    # STDP drift: sum over all pairs of A+ exp(-dt/20) (pre before post) - 1.05 A+ exp(dt/20) (post before pre)
    drift = np.zeros(n); counts = np.zeros(n)
    edges = np.arange(0, T * 1000 + 50, 50.0)
    Kpost = np.histogram(post, edges)[0].astype(float)
    Kpre = np.zeros((n, len(edges) - 1))
    for t, idx in pre_ev:
        d = post - t
        near = d[np.abs(d) < 100]
        v = np.where(near > 0, np.exp(-near / 20.0), -1.05 * np.exp(near / 20.0)).sum()
        drift[idx] += v
        Kpre[idx, int(t // 50)] += 1
    cov = ((Kpre - Kpre.mean(1, keepdims=True)) * (Kpost - Kpost.mean())).mean(1)
    for g, idx in groups.items():
        print(f"{g:8s} STDP drift per input per s {drift[idx].mean() / T:+.3f}   rate rule (cov of 50 ms counts) {cov[idx].mean():+.4f}   rate Hz {Kpre[idx].sum(1).mean() / T:.1f}")
if part == "learn":
    T = float(sys.argv[2])
    w, h, post = run(rates, T, np.random.default_rng(12), 0.046, shared=(groups["leaders"], 0.2),
                     echo=(groups["echoes"], 10.0, 0.1), record_every_s=50)
    print("rates", [x["rate_hz"] for x in h])
    for g, idx in groups.items():
        print(f"{g:8s} mean w/max {w[idx].mean() / 0.15:.3f}  share above 0.9 {np.mean(w[idx] > 0.135):.2f}  below 0.1 {np.mean(w[idx] < 0.015):.2f}")
print("cpu s", round(time.process_time() - t0, 1))
