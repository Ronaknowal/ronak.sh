"""Works out every practice answer of the page once, before it is printed.
Run from the repository root:
python -B docs/teaching/skill-conformance-review/spike-trains-local-field-potentials-neural-population-activity/check_practice.py"""
import os, sys
import numpy as np
sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding="utf-8")
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "public", "learn-code", "spike-trains")
sys.path.insert(0, os.path.abspath(P))
import world, population  # noqa: E402

# 1. the cart: 30 and 10 sales an hour, a 40 s pause after each
for per_hour in (30, 10):
    mean_gap = 3600 / per_hour
    print(f"1. {per_hour}/h: mean gap {mean_gap:.0f} s, CV = 1 - 40/{mean_gap:.0f} = {1 - 40 / mean_gap:.3f}")

# 2. 45 Hz with a 1.5 ms dead time
cv = 1 - 0.0015 * 45
rng = np.random.default_rng(2)
gaps = 0.0015 + rng.exponential(1 / 45 - 0.0015, 200000)
t = np.cumsum(gaps)
def ff(w):
    k = np.histogram(t, np.arange(0, t[-1], w))[0]
    return k.var() / k.mean()
print(f"2. CV {cv:.4f}; CV^2 {cv**2:.4f}; simulated FF in 2 ms {ff(0.002):.3f}, in 2 s {ff(2.0):.3f}")

# 3. lag of a causal exponential kernel of 40 ms after a step
print(f"3. half way after {40 * np.log(2):.1f} ms; share of the step reached after 50 ms {1 - np.exp(-50 / 40):.3f}; a centred Gaussian of 40 ms needs about 2 x 40 = 80 ms of future spikes")

# 4. Poisson at 5 Hz and 50 Hz in alternate seconds
p1, p2, m1, m2 = 50 / 55, 5 / 55, 0.02, 0.2
mean = p1 * m1 + p2 * m2; ex2 = p1 * 2 * m1 ** 2 + p2 * 2 * m2 ** 2
print(f"4. pooled CV by hand {np.sqrt(ex2 - mean ** 2) / mean:.3f}", end="; ")
rng = np.random.default_rng(4)
sp = []
for sec in range(4000):
    r = 50 if sec % 2 else 5
    sp.append(sec + np.sort(rng.uniform(0, 1, rng.poisson(r))))
d = np.diff(np.concatenate(sp))
print(f"simulated CV {d.std() / d.mean():.3f}, LV {3 * np.mean(((d[:-1] - d[1:]) / (d[:-1] + d[1:])) ** 2):.3f}")

# 5. the population of seed 5
spikes, vc, vt, sc, start = population.population(5)
print(f"5. seed 5: volleys at {', '.join(f'{v*1000:.0f}' for v in vt)} ms in cells {sorted(c + 1 for c in vc)}; slow rise from {start*1000:.0f} ms in cells {sorted(c + 1 for c in sc)}")
m10, m100 = population.matrix(spikes, 0.010), population.matrix(spikes, 0.100)
col = m10[vc].sum(0)
print(f"   10 ms: busiest bins of the volley cells at {', '.join(str(int(10 * b)) for b in np.argsort(col)[-3:][::-1])} ms (counts {', '.join(str(int(v)) for v in np.sort(col)[-3:][::-1])}); 100 ms: slow cells' mean count per bin before / after {start*1000:.0f} ms {m100[sc][:, :int(start*10)].mean():.2f} / {m100[sc][:, int(start*10)+4:].mean():.2f}")

# 6. a gain that falls linearly from 1 to 0.5 over 20 trials
g = np.linspace(1, 0.5, 20)
n = g.size
cross = (g.sum() ** 2 - (g ** 2).sum()) / (n * (n - 1))
print(f"6. mean gain {g.mean():.3f}; cross-trial pairs carry {cross:.4f} where the session mean squared is {g.mean()**2:.4f}: factor {cross / g.mean()**2:.4f}")

# 7. leave-one-trial-out against the cross-trial cost, bursty, 10 trials, 40 data sets of world 1801
R = world.rate_shape(np.random.default_rng(1000 + 1801))
S = np.array([2, 3, 5, 7, 10, 15, 20, 30, 40, 60, 80, 120, 160, 250, 400]) / 1000
same = within1 = 0
for rep in range(40):
    rng = np.random.default_rng([7, rep])
    C = world.counts_1ms([world.sample_trial(rng, R, 'bursty') for _ in range(10)])
    x = world.kernel_scores(C, R, S)[:, 2].argmin()
    loo = []
    for sg in S:
        k = world.gauss_kernel(sg)
        total = 0.0
        for i in range(10):
            rest = np.delete(C, i, 0)
            est = world.fftconvolve(rest.sum(0), k, mode='same') / 9
            total += np.sum(est[world.WIN] ** 2) * world.DT - 2 * np.sum(est[world.WIN] * C[i, world.WIN])
        loo.append(total)
    l = int(np.argmin(loo))
    same += l == x; within1 += abs(l - x) <= 1
print(f"7. leave-one-trial-out picks the same width as the cross-trial cost in {same} of 40 data sets, within one step of the list in {within1}")
