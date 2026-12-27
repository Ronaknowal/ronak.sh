"""The sprinkler on the cricket field: a pilot world (stage 1, design only; every number a [choice]).

A rain gun turns in the middle of the field. N tipping gauges stand round it, gauge i at
direction phi_i. A gauge clicks once per fixed volume of water it catches; it catches most when
the jet points its way. Clicks per bin are Poisson given the rate [choice]:

    rate_i(t) = p(t) * ( base + peak_i * exp(kappa * (cos(theta(t) - phi_i) - 1)) )   [clicks/bin]

theta(t)  jet direction (rad): turns at a wandering speed (one turn per `turn` bins on average);
          mode "reverse" sweeps back and forth over a part circle instead.
p(t)      mains pressure (no unit, mean about 1): exp(sig_p * u(t)), u a slow AR(1).
kappa     jet narrowness (large = narrow jet).
"""
import numpy as np


def ar1(rng, n, phi):
    x = np.empty(n)
    x[0] = rng.standard_normal()
    s = np.sqrt(1 - phi ** 2)
    e = rng.standard_normal(n)
    for t in range(1, n):
        x[t] = phi * x[t - 1] + s * e[t]
    return x


def make_field(rng, n_bins=3000, N=60, kappa=4.0, peak=2.0, base=0.1, sig_p=0.3,
               turn=36.0, speed_sd=0.4, phi_p=0.98, mode="turn", even=False):
    if even:
        phi = 2 * np.pi * (np.arange(N) + 0.5) / N
    else:
        phi = np.sort(rng.uniform(0, 2 * np.pi, N))
    pk = peak * np.exp(0.3 * rng.standard_normal(N))          # gauges differ in size [choice]
    w = (2 * np.pi / turn) * np.clip(1 + speed_sd * ar1(rng, n_bins, 0.95), 0.1, None)
    if mode == "turn":
        theta = np.mod(rng.uniform(0, 2 * np.pi) + np.cumsum(w), 2 * np.pi)
    else:  # part circle: back and forth over 240 degrees
        s = np.cumsum(w) / (2 * np.pi) * 3.0
        tri = 2 * np.abs(s / 2 - np.floor(s / 2 + 0.5))      # 0..1 triangle wave
        theta = np.mod(np.deg2rad(60) + tri * np.deg2rad(240), 2 * np.pi)
    p = np.exp(sig_p * ar1(rng, n_bins, phi_p) - sig_p ** 2 / 2)
    shape = np.exp(kappa * (np.cos(theta[:, None] - phi[None, :]) - 1))
    lam = p[:, None] * (base + pk[None, :] * shape)
    y = rng.poisson(lam).astype(float)
    return dict(y=y, lam=lam, theta=theta, p=p, phi=phi, pk=pk)
