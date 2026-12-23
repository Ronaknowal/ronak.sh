"""The two-bump data of the diffusion lessons, and everything that can be computed about
them exactly once noise is added.

Noise is added in the "variance exploding" form the consistency-model paper uses:
x_sigma = x_0 + sigma * z with z standard normal, so sigma is the noise level (the DDIM
lesson's rho, the score-based lesson's VE sigma; the paper writes t). Every blurred
version of the data is again a mixture of two normals, so its density, distribution
function, quantiles, best denoiser and the exact probability-flow ODE map are all known.
"""
import numpy as np
from scipy.special import ndtr

WEIGHTS = np.array([0.35, 0.65])
MEANS = np.array([-1.0, 0.8])
SDS = np.array([0.12, 0.2])

SIGMA_MIN, SIGMA_MAX, SIGMA_DATA = 0.002, 80.0, 0.5  # the paper's settings


def sample_data(n, rng):
    """n draws from the two bumps."""
    k = rng.random(n) < WEIGHTS[0]
    return np.where(k, MEANS[0] + SDS[0] * rng.standard_normal(n), MEANS[1] + SDS[1] * rng.standard_normal(n))


def cdf(x, sigma):
    """Share of the blurred data p_sigma below x."""
    x = np.asarray(x, dtype=float)
    sd = [np.sqrt(s**2 + np.asarray(sigma, dtype=float) ** 2) for s in SDS]
    return sum(w * ndtr((x - m) / s) for w, m, s in zip(WEIGHTS, MEANS, sd))


def quantile(u, sigma, iters=80):
    """The x with cdf(x, sigma) = u, by bisection (vectorised)."""
    u = np.asarray(u, dtype=float)
    reach = 12 * np.sqrt(1.0 + np.asarray(sigma, dtype=float) ** 2) * np.ones(u.shape)
    lo, hi = -reach, reach
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        below = cdf(mid, sigma) < u
        lo, hi = np.where(below, mid, lo), np.where(below, hi, mid)
    return 0.5 * (lo + hi)


def denoiser(x, sigma):
    """D(x, sigma) = E[x_0 | x_sigma = x], the best guess of the clean value (Tweedie)."""
    x = np.asarray(x, dtype=float)
    var = [s**2 + np.asarray(sigma, dtype=float) ** 2 for s in SDS]
    logp = np.stack([np.log(w) - 0.5 * np.log(v) - 0.5 * (x - m) ** 2 / v for w, m, v in zip(WEIGHTS, MEANS, var)])
    r = np.exp(logp - logp.max(0))
    r /= r.sum(0)
    post = np.stack([m + s**2 / v * (x - m) for m, s, v in zip(MEANS, SDS, var)])
    return (r * post).sum(0)


def ode_velocity(x, sigma):
    """dx/dsigma of the probability-flow ODE: (x - D(x, sigma)) / sigma = -sigma * score."""
    return (x - denoiser(x, sigma)) / sigma


def exact_map(x, sigma_from, sigma_to=SIGMA_MIN):
    """Where the probability-flow ODE carries x from sigma_from to sigma_to.

    In one dimension the flow keeps order, so it sends each quantile of p_sigma_from to the
    same quantile of p_sigma_to. With sigma_to = SIGMA_MIN this is the consistency function."""
    return quantile(cdf(x, sigma_from), sigma_to)


def euler_step(x, s, s_next, D=denoiser):
    """One Euler step of the ODE from noise level s to s_next (the DDIM step)."""
    return x + (s_next - s) * (x - D(x, s)) / s


def heun_step(x, s, s_next, D=denoiser):
    """Heun's step: an Euler step, then the average of the slopes at both ends."""
    d1 = (x - D(x, s)) / s
    x1 = x + (s_next - s) * d1
    d2 = (x1 - D(x1, s_next)) / s_next
    return x + (s_next - s) * 0.5 * (d1 + d2)


def karras_sigmas(n, smin=SIGMA_MIN, smax=SIGMA_MAX, power=7.0):
    """n noise levels from smin to smax, spaced as in Karras et al. (the paper's grid t_1..t_N)."""
    i = np.arange(n)
    return (smin ** (1 / power) + i / (n - 1) * (smax ** (1 / power) - smin ** (1 / power))) ** power


def w1(samples, lo=-6.0, hi=6.0, points=12001):
    """Wasserstein-1 distance from samples to the data: the area between the two
    distribution functions."""
    grid = np.linspace(lo, hi, points)
    emp = np.searchsorted(np.sort(samples), grid, side="right") / len(samples)
    return np.abs(emp - cdf(grid, 0.0)).sum() * (grid[1] - grid[0])
