"""Pilot 4 (seeds 8-10): does a shifted null rescue the held-out-gauges score from slow independent drift?
Gain = 1 - (best test error over k) / (test error at k = 0), held-out gauges predicted from the
held-in gauges' PCA scores, fitted on the first 2000 bins and scored on the last 1000.
Null: the same gain after every gauge's whole series is circularly shifted by its own random offset
(each gauge keeps its own drift, the gauges lose their alignment). Square-root counts. Not for the page."""
import sys, time
import numpy as np
import field as F
import rules as R

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
NTR = 2000


def clog_world(rng, n_bins=3000, N=60, step=0.03, base_rate=1.0):
    walk = np.cumsum(step * rng.standard_normal((n_bins, N)), axis=0)
    lam = base_rate * np.exp(walk - walk.mean(0))
    return dict(y=rng.poisson(lam).astype(float), lam=lam)


def gun_clog(rng, step=0.03, **kw):
    w = F.make_field(rng, **kw)
    n, N = w["lam"].shape
    walk = np.cumsum(step * rng.standard_normal((n, N)), axis=0)
    lam = w["lam"] * np.exp(walk - walk.mean(0))
    w["lam"] = lam; w["y"] = rng.poisson(lam).astype(float)
    return w


def gain(Y):
    e = R.cosmooth_curve(Y[:NTR], Y[NTR:], 20, rng=np.random.default_rng(99))
    return 1 - e.min() / e[0]


for seed in (8, 9, 10):
    for name, maker in (("clogging only", lambda r: clog_world(r)),
                        ("rain gun", lambda r: F.make_field(r, n_bins=3000)),
                        ("gun + clogging", lambda r: gun_clog(r, n_bins=3000))):
        rng = np.random.default_rng(seed)
        Y = np.sqrt(maker(rng)["y"] + 3 / 8)
        g = gain(Y)
        null = []
        for r in range(19):
            Z = np.column_stack([np.roll(Y[:, j], rng.integers(len(Y))) for j in range(Y.shape[1])])
            null.append(gain(Z))
        null = np.array(null)
        print(f" seed {seed} {name:15s} gain {g:+.3f}  null median {np.median(null):+.3f} max {null.max():+.3f}  above all 19: {g > null.max()}", flush=True)
import psutil
print(f"cpu {time.process_time() - t0:.1f} s, peak MB {psutil.Process().memory_info().peak_wset/1e6:.0f}")
