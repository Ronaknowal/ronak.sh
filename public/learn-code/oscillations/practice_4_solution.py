"""Solution to practice task 4: a shuffle-in-time null and an AR(1) surrogate null on simulated detection
experiments that contain no rhythm. 10 people, 36 delays in 25 ms steps, 40 trials per delay; each
person's log-odds of detecting is 0.3 plus their own AR(1) course over the delays (SD 0.5, carry-over 0.7).
Statistic: largest 4-8 Hz amplitude of the group curve after removing a second-order polynomial.
p value: share of 500 null curves whose statistic is at least the observed one.
Run from this folder:  python -B practice_4_solution.py   (about 5 seconds)"""
import numpy as np

rng = np.random.default_rng(20261227)
N_SUB, N_DEL, N_TR, DT, N_NULL, N_EXP = 10, 36, 40, 0.025, 500, 200
t = np.arange(N_DEL) * DT
freq = np.fft.rfftfreq(N_DEL, DT)
band = (freq >= 4) & (freq <= 8)
V = np.vander(t, 3)
P = V @ np.linalg.pinv(V)                      # projection onto quadratics: removes the polynomial


def stat(y):
    """Largest 4-8 Hz amplitude of curve(s) y after removing a second-order polynomial."""
    return np.abs(np.fft.rfft(y - y @ P.T, axis=-1))[..., band].max(axis=-1)


def ar1(rho, sd, size):
    """AR(1) series over the delays, stationary SD sd, carry-over rho."""
    x = np.empty(size + (N_DEL,))
    x[..., 0] = rng.standard_normal(size) * sd
    e = rng.standard_normal(size + (N_DEL,)) * sd * np.sqrt(1 - rho ** 2)
    for i in range(1, N_DEL):
        x[..., i] = rho * x[..., i - 1] + e[..., i]
    return x


calls = {"shuffle": 0, "AR(1) surrogate": 0}
for _ in range(N_EXP):
    p_detect = 1 / (1 + np.exp(-(0.3 + ar1(0.7, 0.5, (N_SUB,)))))
    hits = rng.binomial(N_TR, p_detect)                    # hits per person and delay
    y = hits.sum(0) / (N_SUB * N_TR)
    observed = stat(y)
    # shuffling a person's trials across delays = a multivariate hypergeometric split of their hits
    null = sum(rng.multivariate_hypergeometric([N_TR] * N_DEL, int(hits[s].sum()), size=N_NULL)
               for s in range(N_SUB)) / (N_SUB * N_TR)
    calls["shuffle"] += np.mean(stat(null) >= observed) < 0.05
    residual = y - P @ y
    rho = np.clip(np.corrcoef(residual[:-1], residual[1:])[0, 1], -0.95, 0.95)
    calls["AR(1) surrogate"] += np.mean(stat(ar1(rho, residual.std(), (N_NULL,))) >= observed) < 0.05
for name, k in calls.items():
    print(f"{name}: p < .05 in {k} of {N_EXP} rhythm-free experiments ({100 * k / N_EXP:.1f}%)")
