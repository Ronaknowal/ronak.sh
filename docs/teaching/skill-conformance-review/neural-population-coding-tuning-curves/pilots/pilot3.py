"""Pilot 3 (seeds 31-32): unequal peak rates (design review round 17, change 1). Not for the page.
R_max_i = 40 * exp(N(-0.5^2/2, 0.5)) across meters (fixed for a world), even ring, nu 1, window 0.25 s,
own noise. Arms: vector sum; vector sum on counts divided by each meter's own peak (R_max_i * window);
likelihood readout told each meter's curve; fitted line (2,000 past trials)."""
import sys, time
import numpy as np
from ring import *

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
T, M, BASE = 0.25, 20000, 2.0


def run(N, rng, sd=0.5):
    phi = faces(N)
    peaks = 40.0 * np.exp(rng.normal(-sd ** 2 / 2, sd, N))
    R = lambda th: BASE + peaks * np.exp(np.cos(np.subtract.outer(th, phi)) - 1.0)
    th = rng.uniform(-np.pi, np.pi, M); n = rng.poisson(R(th) * T)
    th_tr = rng.uniform(-np.pi, np.pi, 2000); n_tr = rng.poisson(R(th_tr) * T)
    e = {}
    e["vector sum"] = errors(np.angle((n - BASE * T) @ np.exp(1j * phi)), th)
    e["vector sum / own peak"] = errors(np.angle(((n - BASE * T) / (peaks * T)) @ np.exp(1j * phi)), th)
    F = R(GRID) * T
    e["likelihood"] = errors(GRID[np.argmax(n @ np.log(F).T - F.sum(1)[None, :], 1)], th)
    e["fitted line"] = errors(FittedLine().fit(n_tr, th_tr, rng).predict(n), th)
    # bias: largest |mean signed error| over 8 direction bins
    vs = np.angle((n - BASE * T) @ np.exp(1j * phi))
    bins = ((th + np.pi) // (np.pi / 4)).astype(int)
    bias = max(abs(np.degrees(np.angle(np.mean(np.exp(1j * wrap(vs[bins == b] - th[bins == b])))))) for b in range(8))
    J = np.mean(T * np.sum((peaks * np.sin(np.subtract.outer(th[:2000], phi)) * np.exp(np.cos(np.subtract.outer(th[:2000], phi)) - 1)) ** 2 / R(th[:2000]), 1))
    return e, bias, np.degrees(1 / np.sqrt(J))


for seed in (31, 32):
    rng = np.random.default_rng(seed)
    for N in (32, 128):
        for w in range(3):  # three worlds (draws of the peaks)
            e, bias, crb = run(N, rng)
            print(f"seed {seed} N {N} world {w}: " + "  ".join(f"{k} {summary(v)['rms']:.2f}" for k, v in e.items())
                  + f"   ratio vs/lik {summary(e['vector sum'])['rms'] / summary(e['likelihood'])['rms']:.3f}"
                  + f"   vector-sum max |bias| {bias:.2f}   1/sqrtJ {crb:.2f}")
print(f"processor s {time.process_time() - t0:.1f}")
