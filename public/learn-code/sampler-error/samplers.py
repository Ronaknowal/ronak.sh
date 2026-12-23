"""Noise grids and solvers for one frozen denoiser.

Convention: x_sigma = x_0 + sigma * z, so sigma is the noise level. A denoiser D(x, sigma) returns
the best guess of x_0. Sampling runs from a large sigma down to 0 along the probability-flow ODE
    dx/dsigma = (x - D(x, sigma)) / sigma,
which in lam = -log(sigma) reads dx/dlam = D - x.
Every solver takes a grid of noise levels, high to low. If the grid ends in 0, the last step returns
D at the last positive level. Each returns the end point and the number of calls to D per sample.
"""
import numpy as np

SIGMA_MIN, SIGMA_MAX = 0.002, 80.0


# ---------------------------------------------------------------- grids: n steps, n + 1 levels
def spaced(n, forward, inverse, smin=SIGMA_MIN, smax=SIGMA_MAX, zero=True):
    """Levels evenly spaced in forward(sigma), from smax to smin. With zero=True there are n
    positive levels and a final 0; otherwise n + 1 positive levels ending at smin."""
    count = n if zero else n + 1
    s = inverse(np.linspace(forward(smax), forward(smin), count))
    s[0] = smax
    if count > 1:
        s[-1] = smin
    return np.append(s, 0.0) if zero else s


B0, B1 = 0.1, 20.0  # the linear variance-preserving schedule: beta(t) from 0.1 to 20


def vp_time(sigma):
    """The t in [0, 1] at which the linear schedule has noise level sigma = sigma_t / alpha_t."""
    b = np.log1p(np.asarray(sigma, float) ** 2)
    return 2 * b / (B0 + np.sqrt(B0**2 + 2 * (B1 - B0) * b))


def vp_sigma(t):
    return np.sqrt(np.expm1(B0 * t + 0.5 * (B1 - B0) * t**2))


GRIDS = {
    "even sigma": (lambda s: s, lambda u: u),
    "even t": (vp_time, vp_sigma),
    "even log sigma": (np.log, np.exp),
    "karras 7": (lambda s: s ** (1 / 7), lambda u: u**7),
}


def grid(name, n, **kw):
    return spaced(n, *GRIDS[name], **kw)


# ---------------------------------------------------------------- solvers
def euler(D, x, sigmas):
    """Euler in sigma. The same update as DDIM and as first-order DPM-Solver++."""
    for s, s1 in zip(sigmas[:-1], sigmas[1:]):
        x = x + (s1 - s) * (x - D(x, s)) / s
    return x, len(sigmas) - 1


def heun(D, x, sigmas):
    """Euler, then the average of the slopes at both ends; plain Euler when the step ends at 0."""
    calls = 0
    for s, s1 in zip(sigmas[:-1], sigmas[1:]):
        d = (x - D(x, s)) / s
        x_new = x + (s1 - s) * d
        calls += 1
        if s1 > 0:
            d1 = (x_new - D(x_new, s1)) / s1
            x_new = x + (s1 - s) * 0.5 * (d + d1)
            calls += 1
        x = x_new
    return x, calls


def dpmpp_2s(D, x, sigmas):
    """DPM-Solver++(2S): one extra call halfway through the step in log sigma."""
    calls = 0
    for s, s1 in zip(sigmas[:-1], sigmas[1:]):
        guess = D(x, s)
        calls += 1
        if s1 > 0:
            mid = np.sqrt(s * s1)
            u = mid / s * x + (1 - mid / s) * guess
            guess = D(u, mid)
            calls += 1
        x = s1 / s * x + (1 - s1 / s) * guess
    return x, calls


def dpmpp_2m(D, x, sigmas):
    """DPM-Solver++(2M): the previous call to D supplies the slope of D in log sigma."""
    old, h_old = None, None
    for s, s1 in zip(sigmas[:-1], sigmas[1:]):
        guess = D(x, s)
        use = guess
        if s1 > 0:
            h = np.log(s / s1)
            if old is not None:
                use = guess + 0.5 * h / h_old * (guess - old)
            h_old = h
        x = s1 / s * x + (1 - s1 / s) * use
        old = guess
    return x, len(sigmas) - 1


SOLVERS = {"euler": euler, "heun": heun, "2S": dpmpp_2s, "2M": dpmpp_2m}


def steps_for(solver, calls):
    """Most steps a budget of calls to D allows, on a grid that ends in 0."""
    return (calls + 1) // 2 if solver in ("heun", "2S") else calls


def rms(a):
    return float(np.sqrt(np.mean(np.square(a))))
