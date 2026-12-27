"""P4: a 'rhythm in detection' test on behaviour that has no rhythm, only slow aperiodic structure.
Each simulated experiment: 12 people, detection at 50 delays after a reset (100 to 1080 ms, 20 ms steps), 30 trials per delay.
Each person's chance to detect follows a smooth aperiodic course (AR(1) over delays, carry-over rho), fixed across that person's trials.
Tests at 4-8 Hz on the group time course after a second-order detrend: shuffle-in-time null vs AR(1) surrogate null.
Pilot seeds, not for the page."""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
n_sub, n_del, n_tr = 12, 50, 30
dt = 0.02
freqs = np.fft.rfftfreq(n_del, dt)
band = (freqs >= 4) & (freqs <= 8)
t = np.arange(n_del) * dt + 0.1


def amp_spec(y):
    y = y - np.polyval(np.polyfit(t, y, 2), t)
    return np.abs(np.fft.rfft(y * np.hanning(n_del)))


def ar1(rng, rho, n, sd):
    x = np.zeros(n)
    x[0] = rng.standard_normal() * sd
    for i in range(1, n):
        x[i] = rho * x[i - 1] + np.sqrt(1 - rho ** 2) * sd * rng.standard_normal()
    return x


def experiment(rng, rho, sd=0.6, rhythm=0.0, f_r=6.0):
    hits = np.zeros((n_sub, n_del, n_tr))
    for s in range(n_sub):
        logit = 0.4 + ar1(rng, rho, n_del, sd) + rhythm * np.cos(2 * np.pi * f_r * t + rng.uniform(0, 0.5))
        p = 1 / (1 + np.exp(-logit))
        hits[s] = rng.random((n_del, n_tr)) < p[:, None]
    return hits


def tests(hits, rng, n_null=500):
    y = hits.mean(axis=(0, 2))
    obs = amp_spec(y)[band].max()
    # shuffle in time: each person's trials permuted across delays
    flat = hits.reshape(n_sub, -1)
    null_sh = np.empty(n_null)
    for k in range(n_null):
        perm = np.stack([rng.permutation(flat[s]) for s in range(n_sub)])
        null_sh[k] = amp_spec(perm.reshape(n_sub, n_del, n_tr).mean(axis=(0, 2)))[band].max()
    # AR(1) surrogate: fit AR(1) to the detrended group course, simulate series with the same coefficient and variance
    yd = y - np.polyval(np.polyfit(t, y, 2), t)
    r1 = np.corrcoef(yd[:-1], yd[1:])[0, 1]
    r1 = np.clip(r1, -0.95, 0.95)
    null_ar = np.empty(n_null)
    for k in range(n_null):
        z = ar1(rng, r1, n_del, yd.std())
        null_ar[k] = amp_spec(z + y.mean())[band].max()
    return (null_sh >= obs).mean(), (null_ar >= obs).mean()


rng = np.random.default_rng(1)
for rho, rhythm in [(0.0, 0.0), (0.5, 0.0), (0.8, 0.0), (0.9, 0.0), (0.8, 0.25), (0.8, 0.5)]:
    p_sh, p_ar = [], []
    for e in range(100):
        h = experiment(rng, rho, rhythm=rhythm)
        a, b = tests(h, rng, n_null=200)
        p_sh.append(a)
        p_ar.append(b)
    p_sh, p_ar = np.array(p_sh), np.array(p_ar)
    print(f"rho {rho} rhythm {rhythm}: share p<.05  shuffle {np.mean(p_sh < .05):.2f}  AR(1) surrogate {np.mean(p_ar < .05):.2f}  (100 experiments)")
    sys.stdout.flush()
