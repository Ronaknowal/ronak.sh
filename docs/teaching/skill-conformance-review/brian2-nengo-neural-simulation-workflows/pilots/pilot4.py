"""Pilot 4: Nengo-style ensemble computing x^2. Does the 1 ms default need the sub-step spike time?"""
import sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from nef import ensemble, rates, decoders, spike_counts

t0 = time.process_time()
f = lambda x: x ** 2
xt = np.linspace(-1, 1, 41)
for n in [30, 100, 300]:
    for seed in [1, 2, 3]:
        g, b, e = ensemble(n, seed)
        d, xs, A = decoders(g, b, e, f)
        J = g[None, :] * e[None, :] * xt[:, None] + b[None, :]
        r_exact = rates(J)
        rmse_rate = np.sqrt(np.mean((r_exact @ d - f(xt)) ** 2))
        line = f"n {n:3d} seed {seed}: rate-decode RMSE {rmse_rate:.4f}"
        for arm, dt in [("sub", 1e-3), ("grid", 1e-3), ("grid", 1e-4)]:
            r = spike_counts(J, dt, 2.2, arm)
            act = r_exact > 0
            relerr = np.median(np.abs(r[act] - r_exact[act]) / r_exact[act])
            rmse = np.sqrt(np.mean((r @ d - f(xt)) ** 2))
            line += f" | {arm} {dt*1e3:g} ms: median rate err {100*relerr:.2f}%, RMSE {rmse:.4f}"
        print(line); sys.stdout.flush()
print("baseline: always guess the mean of x^2 on [-1,1]:", round(float(np.sqrt(np.mean((f(xt) - f(xt).mean()) ** 2))), 4))
print("cpu s", round(time.process_time() - t0, 1))
