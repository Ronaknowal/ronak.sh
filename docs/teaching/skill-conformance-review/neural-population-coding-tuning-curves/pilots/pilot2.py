"""Pilot 2 (seeds 21-22): the repairs and controls pilot 1 asked for. Not for the page."""
import sys, time
import numpy as np
from ring import *

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
T = 0.25
M = 4000

# 1. where one meter's information peaks (analytic, kappa 1, base 2, peak 40)
d = np.linspace(-np.pi, np.pi, 3601)
fi = fisher(d, np.array([0.0]), T)
print("one meter, kappa 1: info peaks at |offset| =", round(float(np.degrees(abs(d[np.argmax(fi)]))), 1), "deg;",
      "info at the preferred direction =", round(float(fi[1800]), 4), "; peak info =", round(float(fi.max()), 3), "rad^-2")
for k in (4, 16):
    fk = fisher(d, np.array([0.0]), T, kappa=k)
    print(f"  kappa {k}: peak at {np.degrees(abs(d[np.argmax(fk)])):.1f} deg")

for seed in (21, 22):
    rng = np.random.default_rng(seed)
    print(f"\n=== seed {seed}")
    # 2. uneven ring: vector sum weighted by local spacing (simple repair)
    for unev in (0.4, 0.8):
        phi = faces(32, unev)
        dens = (1 + unev * np.cos(phi))
        th = rng.uniform(-np.pi, np.pi, M)
        n = simulate(th, phi, T, rng, "own")
        w = (n - 2.0 * T) / dens
        e_w = errors(np.angle(w @ np.exp(1j * phi)), th)
        e_v = errors(dec_vector(n, phi, T), th)
        e_l = errors(dec_likelihood(n, phi, T), th)
        print(f" uneven {unev}: rms vector sum {summary(e_v)['rms']:.2f}, spacing-weighted {summary(e_w)['rms']:.2f}, likelihood {summary(e_l)['rms']:.2f}")
    # 3. sway: |corr|, larger N, limit told delta, shuffled trials
    for N in (64, 256, 1024):
        phi = faces(N)
        sig_d = 3 * DEG
        th = rng.uniform(-np.pi, np.pi, M)
        delta = rng.normal(0, sig_d, M)
        lam = rates(th + delta, phi) * T
        n = rng.poisson(lam)
        e_l = errors(dec_likelihood(n, phi, T), th)
        e_lim = errors(dec_likelihood(n, phi, T) - delta, th)
        nn = simulate(np.zeros(3000), phi, T, rng, "sway")
        C = np.corrcoef(nn.T); iu = np.triu_indices(N, 1)
        # shuffle at a fixed direction: permute each meter's counts across the 3000 repeats
        sh = np.stack([rng.permutation(nn[:, i]) for i in range(N)], 1)
        e_fix = errors(dec_likelihood(nn, phi, T), np.zeros(3000))
        e_sh = errors(dec_likelihood(sh, phi, T), np.zeros(3000))
        print(f" sway N {N}: likelihood rms {summary(e_l)['rms']:.2f}; told the sway (a limit) {summary(e_lim)['rms']:.2f}; "
              f"mean corr {np.mean(C[iu]):+.4f}, mean |corr| {np.mean(np.abs(C[iu])):.4f}, max {np.max(C[iu]):.3f}; "
              f"at 0 deg: real {summary(e_fix)['rms']:.2f} shuffled {summary(e_sh)['rms']:.2f}")
    # 4. mist on an uneven ring: likelihood with gain 1 vs likelihood that also fits the gain
    phi = faces(32, 0.8)
    th = rng.uniform(-np.pi, np.pi, M)
    for noise in ("own", "mist"):
        n = simulate(th, phi, T, rng, noise)
        e_l = errors(dec_likelihood(n, phi, T), th)
        F = rates(GRID, phi) * T
        Ghat = n.sum(1)[:, None] / F.sum(1)[None, :]           # best gain for each candidate direction
        L = n @ np.log(F).T + n.sum(1)[:, None] * np.log(Ghat) - Ghat * F.sum(1)[None, :]
        e_g = errors(GRID[np.argmax(L, 1)], th)
        e_v = errors(dec_vector(n, phi, T), th)
        print(f" uneven 0.8, {noise}: likelihood gain 1 rms {summary(e_l)['rms']:.2f}; gain fitted {summary(e_g)['rms']:.2f}; vector sum {summary(e_v)['rms']:.2f}")
    # 5. d' check: discriminate 0 vs Delta by the likelihood ratio of the two directions, N 32
    phi = faces(32)
    I0 = float(fisher(np.array([0.0]), phi, T)[0])
    for Dd in (2, 5, 10):
        Dl = Dd * DEG
        fa = rates(np.array([0.0]), phi)[0] * T; fb = rates(np.array([Dl]), phi)[0] * T
        w = np.log(fb / fa)
        sa = rng.poisson(fa, (20000, 32)) @ w; sb = rng.poisson(fb, (20000, 32)) @ w
        dp = (sb.mean() - sa.mean()) / np.sqrt(0.5 * (sa.var() + sb.var()))
        print(f" d' at a turn of {Dd} deg: simulated {dp:.3f}, Delta*sqrt(I) {Dl*np.sqrt(I0):.3f}")

print(f"\nprocessor s {time.process_time() - t0:.1f}")
