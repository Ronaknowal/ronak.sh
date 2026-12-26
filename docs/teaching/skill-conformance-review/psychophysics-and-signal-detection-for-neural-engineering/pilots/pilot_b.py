"""Pilot B: what a threshold costs, and what moves it.

Taster: internal response to a pinch x (g/L) ~ N(mu(x), 1), mu(x) = (x/alpha)^beta, blanks N(0,1).
Yes/no: 'salty' if response > k. 2AFC: picks the spoon with the larger response.
Lapse: a random answer with probability lam. All numbers [choice] / [ours].
Every method gets the same budget of trials (spoons counted separately: a 2AFC trial is 2 spoons).
Each method is scored against ITS OWN target level, plus: how far the estimate moves when only k
moves (the leak), and when lapses are added.
"""
import time
import numpy as np
from scipy.stats import norm
from scipy.optimize import minimize

t0 = time.process_time()
ALPHA, BETA = 1.0, 1.5


def mu(x):
    return (np.maximum(x, 0) / ALPHA) ** BETA


def p_yes(x, k, lam):
    return lam * 0.5 + (1 - lam) * norm.sf(k - mu(x))


def p_2afc(x, lam):
    return lam * 0.5 + (1 - lam) * norm.cdf(mu(x) / np.sqrt(2))


def x_at_mu(m):
    return ALPHA * m ** (1 / BETA)


LOGSTEP = 0.05  # log10 units, about 12 % per step


def limits_ascending(rng, k, lam, budget):
    ends = []; used = 0
    while used < budget:
        x = 0.2
        while used < budget:
            used += 1
            if rng.random() < p_yes(x, k, lam):
                ends.append(x); break
            x += 0.1
    return np.mean(ends) if ends else np.nan


def staircase(rng, budget, down, respond, x0=2.0, nrev_avg=6):
    lx = np.log10(x0); run = 0; last_dir = 0; revs = []
    for _ in range(budget):
        ok = respond(10 ** lx)
        if ok:
            run += 1
            if run >= down:
                run = 0
                if last_dir == +1: revs.append(lx)
                last_dir = -1; lx -= LOGSTEP
        else:
            run = 0
            if last_dir == -1: revs.append(lx)
            last_dir = +1; lx += LOGSTEP
    if len(revs) < 2: return np.nan
    return 10 ** np.mean(revs[-nrev_avg:])


def fit_2afc(levels, ncorr, ntot, free_lapse):
    # model: 0.5*lam + (1-lam)*Phi(((x/a)^b)/sqrt2); params log a, log b, lam
    def nll(p):
        a, b = np.exp(p[0]), np.exp(p[1]); lam = p[2] if free_lapse else 0.0
        q = 0.5 * lam + (1 - lam) * norm.cdf((levels / a) ** b / np.sqrt(2))
        q = np.clip(q, 1e-6, 1 - 1e-6)
        return -(ncorr * np.log(q) + (ntot - ncorr) * np.log(1 - q)).sum()
    best = None
    for la in (np.log(0.7), 0.0, np.log(1.4)):
        x0 = [la, np.log(1.5), 0.02]
        bnds = [(-3, 3), (-2, 2), (0, 0.1 if free_lapse else 0.0)]
        r = minimize(nll, x0, bounds=bnds, method="L-BFGS-B")
        if best is None or r.fun < best.fun: best = r
    a, b = np.exp(best.x[0]), np.exp(best.x[1])
    return a, b  # threshold at mu = 1 is x = a


def interp_75(levels, ncorr, ntot):
    p = ncorr / ntot
    # first crossing of 0.76 (= Phi(1/sqrt2)) going up, linear in log level
    tgt = norm.cdf(1 / np.sqrt(2))
    for i in range(len(levels) - 1):
        if p[i] < tgt <= p[i + 1]:
            f = (tgt - p[i]) / (p[i + 1] - p[i])
            return 10 ** (np.log10(levels[i]) + f * (np.log10(levels[i + 1]) - np.log10(levels[i])))
    return levels[0] if p[0] >= tgt else levels[-1]


def one(rng, method, k, lam, budget):
    if method == "limits (yes/no)":
        return limits_ascending(rng, k, lam, budget)
    if method == "1-up-1-down (yes/no)":
        return staircase(rng, budget, 1, lambda x: rng.random() < p_yes(x, k, lam))
    if method == "1-up-2-down (2AFC)":
        return staircase(rng, budget // 2, 2, lambda x: rng.random() < p_2afc(x, lam))
    if method == "1-up-3-down (2AFC)":
        return staircase(rng, budget // 2, 3, lambda x: rng.random() < p_2afc(x, lam))
    levels = np.array([0.5, 0.71, 1.0, 1.41, 2.0])
    nper = max(1, (budget // 2) // len(levels))
    nc = rng.binomial(nper, p_2afc(levels, lam))
    nt = np.full(len(levels), nper)
    if method == "constant + fit, no lapse (2AFC)":
        return fit_2afc(levels, nc, nt, False)[0]
    if method == "constant + fit, lapse free (2AFC)":
        return fit_2afc(levels, nc, nt, True)[0]
    if method == "constant + interpolate (2AFC)":
        return interp_75(levels, nc, nt)


def target(method, k):
    if method == "limits (yes/no)": return None  # no stated level
    if "yes/no" in method: return x_at_mu(k)  # 50 % yes
    if "2-down" in method: return x_at_mu(np.sqrt(2) * norm.ppf(np.sqrt(0.5)))
    if "3-down" in method: return x_at_mu(np.sqrt(2) * norm.ppf(0.5 ** (1 / 3)))
    return x_at_mu(1.0)


METHODS = ["limits (yes/no)", "1-up-1-down (yes/no)", "1-up-2-down (2AFC)", "1-up-3-down (2AFC)",
           "constant + interpolate (2AFC)", "constant + fit, no lapse (2AFC)", "constant + fit, lapse free (2AFC)"]

if __name__ == "__main__":
    for budget in (160, 640):  # spoons
        for seed in (21, 22):
            rng = np.random.default_rng(seed)
            R = 300
            print(f"\n== budget {budget} spoons, seed {seed}, {R} repeats; target for 2AFC fits is mu = 1 (x = {x_at_mu(1):.3f})")
            print("method".ljust(36) + "  median(k=1)  spread%   leak%(k=.5)  lapse%(.05)  target(k=1)")
            for m in METHODS:
                base = np.array([one(rng, m, 1.0, 0.0, budget) for _ in range(R)])
                lib = np.array([one(rng, m, 0.5, 0.0, budget) for _ in range(R)])
                lap = np.array([one(rng, m, 1.0, 0.05, budget) for _ in range(R)])
                mb = np.nanmedian(base)
                spread = 100 * (np.nanpercentile(base, 84) - np.nanpercentile(base, 16)) / 2 / mb
                leak = 100 * (np.nanmedian(lib) / mb - 1)
                lapse = 100 * (np.nanmedian(lap) / mb - 1)
                tg = target(m, 1.0)
                print(m.ljust(36) + f"  {mb:10.3f}  {spread:7.1f}  {leak:11.1f}  {lapse:11.1f}  " + (f"{tg:.3f}" if tg else "none"))
    print(f"\nprocess time {time.process_time() - t0:.1f} s")
