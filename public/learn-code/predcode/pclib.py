"""Shared pieces of the lesson Predictive Coding & Free Energy Principle: the ferry world, the exact answer on a
grid, and the predictive-coding settle (a value node and two error nodes).

The ferry world (all numbers invented): the hidden cause chi is the ferry's distance from the pier, in hundreds of
metres. The plan says chi ~ Normal(chi_p, var_chi). The pier's horn is heard with loudness y_pred(chi) = K_HORN / chi**2
horn units (1 horn unit at 400 m), plus gusts: y ~ Normal(y_pred(chi), var_y).
"""
import json
import os
import numpy as np

K_HORN = 16.0          # horn units x (hundreds of m)^2: loudness 1 at chi = 4
CHI_MIN, CHI_MAX = 0.3, 12.0


def y_pred(chi, k=K_HORN):
    return k / chi ** 2


def dy_pred(chi, k=K_HORN):
    return -2.0 * k / chi ** 3


def d2y_pred(chi, k=K_HORN):
    return 6.0 * k / chi ** 4


def log_joint(chi, y, chi_p, var_chi, var_y):
    """ln p(y, chi) including the normalising constants of both Gaussians (nats)."""
    return (-0.5 * (chi - chi_p) ** 2 / var_chi - 0.5 * np.log(2 * np.pi * var_chi)
            - 0.5 * (y - y_pred(chi)) ** 2 / var_y - 0.5 * np.log(2 * np.pi * var_y))


def curvature(chi, y, chi_p, var_chi, var_y):
    """Second derivative of -ln p(y, chi) with respect to chi."""
    g1, g2 = dy_pred(chi), d2y_pred(chi)
    return 1.0 / var_chi + (g1 ** 2 - (y - y_pred(chi)) * g2) / var_y


def grid_posterior(y, chi_p, var_chi, var_y, n=6001):
    """Exact answer on a grid over [CHI_MIN, CHI_MAX] for each reading in y (an array).
    Returns mean, sd, mode (grid mode refined by Newton steps on the log joint) and ln p(y)."""
    y = np.atleast_1d(np.asarray(y, float))
    chi = np.linspace(CHI_MIN, CHI_MAX, n)
    d = chi[1] - chi[0]
    lj = log_joint(chi[None, :], y[:, None], chi_p, var_chi, var_y)
    top = lj.max(axis=1, keepdims=True)
    w = np.exp(lj - top)
    z = w.sum(axis=1) * d
    p = w / z[:, None]
    mean = (p * chi).sum(axis=1) * d
    sd = np.sqrt((p * (chi - mean[:, None]) ** 2).sum(axis=1) * d)
    mode = chi[np.argmax(lj, axis=1)]
    for _ in range(30):  # refine: Newton on d/dchi ln p = 0
        g = -(mode - chi_p) / var_chi + (y - y_pred(mode)) / var_y * dy_pred(mode)
        h = curvature(mode, y, chi_p, var_chi, var_y)
        mode = np.clip(mode + g / np.maximum(h, 1e-9), CHI_MIN, CHI_MAX)
    log_py = np.log(z) + top[:, 0]
    return mean, sd, mode, log_py


def settle(y, chi_p, var_chi, var_y, steps=6000, dt=0.01, bounded=True, trace=False):
    """Predictive-coding settle of the value node chi_hat for each reading in y.

    Errors: eps_y = (y - y_pred(chi_hat)) / var_y,  eps_chi = (chi_hat - chi_p) / var_chi.
    Value node: d chi_hat / dt = eps_y * y_pred'(chi_hat) - eps_chi   (climbs ln p(y, chi)).
    bounded=True: each step is at most 0.5 / curvature (the step bound); the number of readings whose step was
    ever cut by the bound is returned. Starts at the plan, chi_hat = chi_p."""
    y = np.atleast_1d(np.asarray(y, float))
    chi = np.full_like(y, float(chi_p))
    hit = np.zeros(y.shape, bool)
    rows = []
    for _ in range(steps):
        eps_y = (y - y_pred(chi)) / var_y
        eps_chi = (chi - chi_p) / var_chi
        step = np.full_like(y, dt)
        if bounded:
            limit = 0.5 / np.maximum(np.abs(curvature(chi, y, chi_p, var_chi, var_y)), 1e-9)
            hit |= limit < dt
            step = np.minimum(step, limit)
        chi = np.clip(chi + step * (eps_y * dy_pred(chi) - eps_chi), CHI_MIN, CHI_MAX)
        if trace:
            rows.append((chi.copy(), eps_y.copy(), eps_chi.copy()))
    return (chi, hit, rows) if trace else (chi, hit)


def seeds(n=20, row=32):
    return [100 * row + r for r in range(1, n + 1)]


def save(name, obj, folder=None):
    folder = folder or os.environ.get('PREDCODE_OUT', '.')
    with open(os.path.join(folder, name + '.json'), 'w', encoding='utf-8') as f:
        json.dump(obj, f, separators=(',', ':'))
