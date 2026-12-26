"""Pilot A2: exact (population) values of each measure in each condition, and claim rates at 400 spoons."""
import time
import numpy as np
from scipy.stats import norm
import pilot_a as A

t0 = time.process_time()


def exact(mu, k, sig):
    H = norm.sf((k - mu) / sig); F = norm.sf(k)
    pc = 0.5 * (H + 1 - F)
    dp = norm.ppf(H) - norm.ppf(F)
    auc = norm.cdf(mu / np.sqrt(1 + sig ** 2))
    return dict(H=H, F=F, PC=pc, HmF=H - F, dprime=dp, AUC=auc, twoAFC=auc)


conds = [("baseline", 1.0, 1.0), ("willingness only", 1.0, 0.5), ("sense only", 1.5, 1.0),
         ("sense up, more cautious", 1.5, 1.6), ("willingness, cautious", 1.0, 1.5)]
for sig in (1.0, 1.25):
    print(f"\n== exact values, signal SD {sig}")
    keys = ["H", "F", "PC", "HmF", "dprime", "AUC", "twoAFC"]
    print("condition".ljust(26) + "".join(k.rjust(8) for k in keys))
    for n, m, k in conds:
        e = exact(m, k, sig)
        print(n.ljust(26) + "".join(f"{e[q]:8.3f}" for q in keys))

for sig in (1.0, 1.25):
    print(f"\n== claim rates at 200 salted + 200 blank spoons (2AFC 200 trials = 400 spoons), SD {sig}, lapse 0")
    res = A.run(31, sig, 0.0, R=4000, n_sig=200, n_blank=200, n_2afc=200)
    arms = list(next(iter(res.values())).keys())
    print("condition".ljust(30) + "".join(a.rjust(9) for a in arms))
    for c, r in res.items():
        print(c.ljust(30) + "".join(f"{r[a]:9.3f}" for a in arms))
print(f"\nprocess time {time.process_time() - t0:.1f} s")
