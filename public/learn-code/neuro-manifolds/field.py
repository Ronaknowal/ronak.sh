"""The rain gun on the cricket field: the simulated world of the lesson.

A rain gun turns in the middle of a field. N tipping gauges stand round it, gauge i at direction
xi_i (radians). A gauge clicks once per fixed volume of water it catches, most when the jet points
its way. Clicks per bin of 1 s are drawn as Poisson counts given the rate:

    R_i(t) = G(t) * ( R0 + Rmax_i * exp( nu * (cos(xi(t) - xi_i) - 1) ) )      [clicks per bin]

xi(t)   the jet's direction: one turn per `turn` bins on average, at a speed that wanders
        ("turn"), or a back-and-forth sweep over 240 degrees ("sweep").
G(t)    mains pressure, exp(sig_pres * u(t) - sig_pres^2 / 2), u a slow AR(1) with unit variance.
nu      narrowness of the jet (large = narrow).

clog_world: no jet; every gauge's nozzle clogs and clears on its own (independent random walk
of the log rate). gun_clog: the rain gun with that clogging on top.
Every number here is a teaching choice; nothing is a measurement.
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


def make_field(rng, n_bins=3000, N=60, nu=4.0, peak=2.0, R0=0.1, sig_pres=0.3,
               turn=36.0, speed_sd=0.4, phi_pres=0.98, mode="turn", even=False):
    if even:
        xi_i = 2 * np.pi * (np.arange(N) + 0.5) / N
    else:
        xi_i = np.sort(rng.uniform(0, 2 * np.pi, N))
    rmax = peak * np.exp(0.3 * rng.standard_normal(N))            # gauges differ in size
    speed = (2 * np.pi / turn) * np.clip(1 + speed_sd * ar1(rng, n_bins, 0.95), 0.1, None)
    if mode == "turn":
        xi = np.mod(rng.uniform(0, 2 * np.pi) + np.cumsum(speed), 2 * np.pi)
    else:                                                          # sweep back and forth over 240 degrees
        s = np.cumsum(speed) / (2 * np.pi) * 3.0
        tri = 2 * np.abs(s / 2 - np.floor(s / 2 + 0.5))           # triangle wave between 0 and 1
        xi = np.mod(np.deg2rad(60) + tri * np.deg2rad(240), 2 * np.pi)
    G = np.exp(sig_pres * ar1(rng, n_bins, phi_pres) - sig_pres ** 2 / 2)
    bump = np.exp(nu * (np.cos(xi[:, None] - xi_i[None, :]) - 1))
    R = G[:, None] * (R0 + rmax[None, :] * bump)
    K = rng.poisson(R).astype(float)
    return dict(K=K, R=R, xi=xi, G=G, xi_i=xi_i, rmax=rmax)


def clog_world(rng, n_bins=3000, N=60, step=0.03, rate=1.0):
    walk = np.cumsum(step * rng.standard_normal((n_bins, N)), axis=0)
    R = rate * np.exp(walk - walk.mean(0))
    return dict(K=rng.poisson(R).astype(float), R=R)


def gun_clog(rng, step=0.03, **kw):
    w = make_field(rng, **kw)
    n, N = w["R"].shape
    walk = np.cumsum(step * rng.standard_normal((n, N)), axis=0)
    w["R"] = w["R"] * np.exp(walk - walk.mean(0))
    w["K"] = rng.poisson(w["R"]).astype(float)
    return w
