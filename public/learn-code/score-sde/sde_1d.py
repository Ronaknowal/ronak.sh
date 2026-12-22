"""The two-bump data of the DDPM lesson, the two forward SDEs of Song et al. (2021),
and samplers that run with any score function.

Data: 35% of the values near -1 (sd 0.12) and 65% near 0.8 (sd 0.2). Every noisy
version of a mixture of normals is again a mixture of normals, so the density and
the score of the data at every time t are known exactly.

Time runs from t = 0 (data) to t = 1 (noise), as in Song et al. A score function
here is any function score(x, t) that returns d/dx log p_t(x) for an array x.
"""
import numpy as np

WEIGHTS = np.array([0.35, 0.65])
MEANS = np.array([-1.0, 0.8])
SDS = np.array([0.12, 0.2])


def draw(n, rng):
    """n data points x(0)."""
    k = rng.choice(2, size=n, p=WEIGHTS)
    return MEANS[k] + SDS[k] * rng.standard_normal(n)


class VE:
    """Variance exploding: dx = sqrt(d[sigma^2]/dt) dW, sigma(t) = s_min (s_max / s_min)^t."""

    def __init__(self, sigma_min=0.01, sigma_max=4.0):
        self.sigma_min, self.sigma_max = sigma_min, sigma_max
        self.log_ratio = np.log(sigma_max / sigma_min)

    def sigma(self, t):
        return self.sigma_min * (self.sigma_max / self.sigma_min) ** t

    def f(self, x, t):
        return np.zeros_like(x)

    def g(self, t):
        return self.sigma(t) * np.sqrt(2 * self.log_ratio)

    def kernel(self, t):
        """x(t) given x(0) is N(scale * x(0), var): returns (scale, var)."""
        return 1.0, self.sigma(t) ** 2 - self.sigma_min ** 2

    def prior_sd(self):
        return self.sigma_max


class VP:
    """Variance preserving: dx = -beta(t) x / 2 dt + sqrt(beta(t)) dW, beta linear in t."""

    def __init__(self, beta_min=0.1, beta_max=20.0):
        self.beta_min, self.beta_max = beta_min, beta_max

    def beta(self, t):
        return self.beta_min + t * (self.beta_max - self.beta_min)

    def integral(self, t):
        """The integral of beta from 0 to t."""
        return self.beta_min * t + 0.5 * (self.beta_max - self.beta_min) * t ** 2

    def f(self, x, t):
        return -0.5 * self.beta(t) * x

    def g(self, t):
        return np.sqrt(self.beta(t))

    def kernel(self, t):
        b = self.integral(t)
        return np.exp(-0.5 * b), 1 - np.exp(-b)

    def prior_sd(self):
        return 1.0


def parts(sde, t):
    """p_t = sum_k w_k N(mean_k, var_k): the data blurred by the forward SDE up to time t."""
    scale, var = sde.kernel(t)
    return scale * MEANS, scale ** 2 * SDS ** 2 + var


def normal(x, mean, var):
    return np.exp(-0.5 * (x - mean) ** 2 / var) / np.sqrt(2 * np.pi * var)


def density(sde, x, t):
    m, v = parts(sde, t)
    x = np.asarray(x, dtype=float)[..., None]
    return (WEIGHTS * normal(x, m, v)).sum(-1)


def exact_score(sde):
    """The true score of p_t, as a function score(x, t)."""
    def score(x, t):
        m, v = parts(sde, t)
        x = np.asarray(x, dtype=float)[..., None]
        log_own = np.log(WEIGHTS) - 0.5 * (x - m) ** 2 / v - 0.5 * np.log(v)
        own = np.exp(log_own - log_own.max(-1, keepdims=True))
        own /= own.sum(-1, keepdims=True)
        return (own * (m - x) / v).sum(-1)
    return score


def cdf(sde, x, t):
    """P(x(t) <= x)."""
    from math import erf
    m, v = parts(sde, t)
    x = np.asarray(x, dtype=float)[..., None]
    z = (x - m) / np.sqrt(2 * v)
    return (WEIGHTS * 0.5 * (1 + np.vectorize(erf)(z))).sum(-1)


# ---------------------------------------------------------------- samplers

def times(n):
    """n steps from t = 1 down to t = 0."""
    return np.linspace(1.0, 0.0, n + 1)


def reverse_sde(sde, score, x, n, rng):
    """Euler-Maruyama on the reverse-time SDE dx = [f - g^2 score] dt + g dW, run from t = 1 to 0.
    The last step adds no noise."""
    ts = times(n)
    for i in range(n):
        t, h = ts[i], ts[i] - ts[i + 1]
        drift = sde.f(x, t) - sde.g(t) ** 2 * score(x, t)
        x = x - drift * h
        if i < n - 1:
            x = x + sde.g(t) * np.sqrt(h) * rng.standard_normal(x.shape)
    return x


def corrector_size(s, z, r):
    """Song et al.'s Langevin step size eps = 2 (r |z| / |s|)^2; r is the target ratio of the
    noise's size to the score step's size. Norms are averaged over the batch, as in their code."""
    return 2 * (r * np.abs(z).mean() / np.abs(s).mean()) ** 2


def predictor_corrector(sde, score, x, n, rng, corrector_steps=1, r=0.16):
    """Algorithm 1 of Song et al.: a reverse-SDE step (the predictor), then Langevin steps
    at the new time (the corrector)."""
    ts = times(n)
    for i in range(n):
        t, h = ts[i], ts[i] - ts[i + 1]
        drift = sde.f(x, t) - sde.g(t) ** 2 * score(x, t)
        x = x - drift * h
        if i < n - 1:
            x = x + sde.g(t) * np.sqrt(h) * rng.standard_normal(x.shape)
            for _ in range(corrector_steps):
                s, z = score(x, ts[i + 1]), rng.standard_normal(x.shape)
                eps = corrector_size(s, z, r)
                x = x + eps * s + np.sqrt(2 * eps) * z
    return x


def flow_ode(sde, score, x, n):
    """Euler steps on the probability-flow ODE dx = [f - g^2 score / 2] dt, from t = 1 to 0."""
    ts = times(n)
    for i in range(n):
        t, h = ts[i], ts[i] - ts[i + 1]
        x = x - (sde.f(x, t) - 0.5 * sde.g(t) ** 2 * score(x, t)) * h
    return x


def langevin(score, x, step, steps, rng):
    """Langevin dynamics x <- x + step/2 * score(x) + sqrt(step) z (Song and Ermon, eq. 4)."""
    for _ in range(steps):
        x = x + 0.5 * step * score(x) + np.sqrt(step) * rng.standard_normal(x.shape)
    return x


def annealed_langevin(score_at_sigma, sigmas, x, eps, steps, rng):
    """Algorithm 1 of Song and Ermon (2019): Langevin at each noise level, largest first,
    with step size eps * sigma_i^2 / sigma_L^2."""
    for sigma in sigmas:
        alpha = eps * sigma ** 2 / sigmas[-1] ** 2
        x = langevin(lambda v: score_at_sigma(v, sigma), x, alpha, steps, rng)
    return x


# ---------------------------------------------------------------- yardsticks

def share_below_zero(x):
    return float((np.asarray(x) < 0).mean())


def w1_to_data(x, grid=np.linspace(-4, 4, 16001)):
    """Wasserstein-1 distance between the samples and the exact data distribution:
    the area between their two cumulative distribution functions."""
    x = np.sort(np.asarray(x))
    empirical = np.searchsorted(x, grid, side='right') / len(x)
    true = data_cdf(grid)
    return float(np.trapezoid(np.abs(empirical - true), grid))


def data_cdf(x):
    """P(x(0) <= x) for the data themselves."""
    from math import erf
    z = (np.asarray(x, dtype=float)[..., None] - MEANS) / (np.sqrt(2) * SDS)
    return (WEIGHTS * 0.5 * (1 + np.vectorize(erf)(z))).sum(-1)
