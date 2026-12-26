"""Pilot B2: staircases averaged over all reversals after the first four (pilot B used only the last six,
so a larger budget bought nothing). Means and 16-84 % half-widths, no fits (fast)."""
import time
import numpy as np
from scipy.stats import norm
import pilot_b as B

t0 = time.process_time()


def staircase(rng, budget, down, respond, x0=2.0, skip=4):
    lx = np.log10(x0); run = 0; last_dir = 0; revs = []
    for _ in range(budget):
        if respond(10 ** lx):
            run += 1
            if run >= down:
                run = 0
                if last_dir == +1: revs.append(lx)
                last_dir = -1; lx -= B.LOGSTEP
        else:
            run = 0
            if last_dir == -1: revs.append(lx)
            last_dir = +1; lx += B.LOGSTEP
    use = revs[skip:]
    if len(use) < 2: return np.nan
    if len(use) % 2: use = use[1:]  # even number: as many peaks as valleys
    return 10 ** np.mean(use)


B.staircase = staircase
M = ["limits (yes/no)", "1-up-1-down (yes/no)", "1-up-2-down (2AFC)", "1-up-3-down (2AFC)", "constant + interpolate (2AFC)"]
for budget in (160, 640):
    for seed in (41, 42):
        rng = np.random.default_rng(seed); R = 1000
        print(f"\n== budget {budget} spoons, seed {seed}, {R} repeats")
        print("method".ljust(32) + "     mean  halfwidth%   leak%(k=.5)  lapse%(.05)   target   nan")
        for m in M:
            base = np.array([B.one(rng, m, 1.0, 0.0, budget) for _ in range(R)])
            lib = np.array([B.one(rng, m, 0.5, 0.0, budget) for _ in range(R)])
            lap = np.array([B.one(rng, m, 1.0, 0.05, budget) for _ in range(R)])
            mb = np.nanmean(base)
            hw = 100 * (np.nanpercentile(base, 84) - np.nanpercentile(base, 16)) / 2 / mb
            tg = B.target(m, 1.0)
            print(m.ljust(32) + f"  {mb:7.3f}  {hw:9.1f}  {100*(np.nanmean(lib)/mb-1):11.1f}  {100*(np.nanmean(lap)/mb-1):11.1f}   "
                  + (f"{tg:.3f}" if tg else " none") + f"   {np.isnan(base).sum()}")
print(f"\nprocess time {time.process_time() - t0:.1f} s")
