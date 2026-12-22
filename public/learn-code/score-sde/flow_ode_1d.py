"""The probability-flow ODE of the VP SDE on the two-bump data, with the exact score:
where its trajectories go, the likelihood it gives, and how many score evaluations an
adaptive solver needs. Uses scipy's RK45 (Dormand-Prince), as Song et al. did."""
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq
from scipy.stats import norm

from sde_1d import VP, cdf, data_cdf, density, exact_score, share_below_zero, w1_to_data

sde = VP()
score = exact_score(sde)


def velocity(t, x):
    """dx/dt = f(x, t) - g(t)^2 score(x, t) / 2."""
    return sde.f(x, t) - 0.5 * sde.g(t) ** 2 * score(x, t)


def run(x1, rtol=1e-8, atol=1e-8):
    out = solve_ivp(velocity, (1.0, 0.0), np.atleast_1d(x1).astype(float), method='RK45', rtol=rtol, atol=atol)
    return out.y[:, -1], out.nfev


# ---------------------------------------------------------------- 1. quantiles go to quantiles
print('Start at a quantile u of N(0, 1) and follow the ODE to t = 0.')
print('     u      x(1)     x(0) from the ODE     data quantile at F_1(x(1))')
for u in [0.05, 0.25, 0.35, 0.5, 0.75, 0.95]:
    x1 = norm.ppf(u)
    x0, _ = run(x1)
    target = brentq(lambda v: data_cdf(v) - cdf(sde, x1, 1.0), -3, 3, xtol=1e-12)
    print(f'{u:6.2f} {x1:9.4f} {x0[0]:20.6f} {target:28.6f}')


# ---------------------------------------------------------------- 2. the likelihood of a point
def ds_dx(x, t, h=1e-5):
    return (score(x + h, t) - score(x - h, t)) / (2 * h)


def joint(t, y):
    x = y[:-1]
    div = -0.5 * sde.beta(t) - 0.5 * sde.g(t) ** 2 * ds_dx(x, t)   # d(velocity)/dx
    return np.append(velocity(t, x), div.sum())


print('\nlog p_0(x) = log p_1(x(1)) + integral from 0 to 1 of d(velocity)/dx along the path,')
print('with p_1 taken as N(0, 1), the distribution sampling starts from.')
print('      x    exact log p_0(x)    through the ODE    score evaluations')
for x in [-1.0, -0.3, 0.17, 0.8, 1.5]:
    out = solve_ivp(joint, (0.0, 1.0), np.array([x, 0.0]), method='RK45', rtol=1e-8, atol=1e-8)
    x1, integral = out.y[0, -1], out.y[1, -1]
    print(f'{x:7.2f} {np.log(density(sde, x, 0.0)):19.4f} {norm.logpdf(x1) + integral:18.4f} {out.nfev:20d}')

# ---------------------------------------------------------------- 3. fewer evaluations at a looser tolerance
rng = np.random.default_rng(0)
start = rng.standard_normal(20000)
print('\n20,000 samples, all integrated together as one system')
print('tolerance   score evaluations   W1 to the data   share below zero')
for tol in [1e-1, 1e-3, 1e-5]:
    x0, nfev = run(start, rtol=tol, atol=tol)
    print(f'{tol:9.0e} {nfev:19d} {w1_to_data(x0):16.4f} {share_below_zero(x0):18.3f}')
