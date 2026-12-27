"""Rate rules for one receiving cell, y = w . x, run on many choirs at once.

Each function takes bars X of shape (runs, bars, voices) and returns the final weights (runs, voices)
and the weight length |w| every `every` bars. Means used by centred rules are running means
(time constant tau_mean bars), started at the first bar: a synapse cannot know the true mean.

  hebb      dw = eta * y * x                                  plain Hebb
  cov       dw = eta * (y - ybar) * (x - xbar)                covariance rule
  leak      dw = eta * (y * x - gamma_leak * w)               a fixed leak
  clip      w  = clip(w + eta * y * x, 0, w_max)              hard bounds
  oja       dw = eta * y * (x - y * w)                        Oja's rule on raw notes
  oja_c     the same on centred notes x - xbar                Oja's rule, centred
  subtr     dw = eta * yc * xc, minus the mean change over the synapses free to move,
            then held in [0, w_max]: the sum of weights stays where it started
  bcm       dw = eta * x * y * (y - theta_M), y = max(w . x, 0), w >= 0,
            theta_M moves towards y^2 / y0 with time constant tau_M bars
"""
import numpy as np


def run_rule(X, rule, eta, w0=0.05, every=500, tau_mean=1000.0, gamma_leak=None, w_max=None,
             theta_fixed=None, tau_M=50.0, y0=1.0, true_mean=None, schedule=None, w_init=None):
    S, n, N = X.shape
    w = np.full((S, N), float(w0)) if w_init is None else w_init.copy()
    xbar = X[:, 0, :].copy() if true_mean is None else np.broadcast_to(true_mean, (S, N)).copy()
    ybar = (w * xbar).sum(1)
    theta = np.zeros(S) if theta_fixed is None else np.full(S, float(theta_fixed))
    norms = []
    alive = np.ones(S, bool)
    for t in range(n):
        x = X[:, t, :]
        e = eta if schedule is None else eta / (1.0 + t / schedule)
        if rule in ('hebb', 'leak', 'clip', 'oja'):
            y = (w * x).sum(1)
        if rule == 'hebb':
            w = w + e * y[:, None] * x
        elif rule == 'leak':
            w = w + e * (y[:, None] * x - gamma_leak * w)
        elif rule == 'clip':
            w = np.clip(w + e * y[:, None] * x, 0.0, w_max)
        elif rule == 'oja':
            w = w + e * y[:, None] * (x - y[:, None] * w)
        elif rule == 'cov':
            y = (w * x).sum(1)
            w = w + e * (y - ybar)[:, None] * (x - xbar)
        elif rule == 'oja_c':
            xc = x - xbar
            yc = (w * xc).sum(1)
            w = w + e * yc[:, None] * (xc - yc[:, None] * w)
        elif rule == 'subtr':
            xc = x - xbar
            yc = (w * xc).sum(1)
            dw = e * yc[:, None] * xc
            free = np.ones((S, N), bool)
            for _ in range(N):
                m = (dw * free).sum(1) / np.maximum(free.sum(1), 1)
                d = np.where(free, dw - m[:, None], 0.0)
                new = w + d
                stuck = free & ((new < 0) | (new > w_max))
                if not stuck.any():
                    break
                free &= ~stuck
            w = np.clip(new, 0.0, w_max)
        elif rule == 'bcm':
            y = np.maximum((w * x).sum(1), 0.0)
            w = np.maximum(w + e * x * (y * (y - theta))[:, None], 0.0)
            if theta_fixed is None:
                theta = theta + (y * y / y0 - theta) / tau_M
        if true_mean is None:
            xbar = xbar + (x - xbar) / tau_mean
            if rule == 'cov':
                ybar = ybar + (y - ybar) / tau_mean
        bad = ~np.isfinite(w).all(1) | (np.abs(w).max(1) > 1e150)
        if bad.any():
            alive &= ~bad
            w[bad] = np.nan
        if (t + 1) % every == 0 or t == 0:
            with np.errstate(invalid='ignore', over='ignore'):
                norms.append(np.linalg.norm(w, axis=1))
    return w, np.array(norms).T, alive


def cos_abs(w, u):
    with np.errstate(invalid='ignore'):
        nw = np.linalg.norm(w, axis=-1)
        return np.abs(w @ u) / (nw * np.linalg.norm(u))


def angle_deg(w, u):
    """Angle between w and the axis u in degrees (0..90); a diverged or zero weight scores 90."""
    c = cos_abs(w, u)
    ok = np.isfinite(c) & (np.linalg.norm(np.nan_to_num(w), axis=-1) > 0)
    return np.where(ok, np.degrees(np.arccos(np.clip(np.nan_to_num(c), 0, 1))), 90.0)


def counted_rule(X):
    """Store the bars, centre on the sample mean, take the top eigenvector of the covariance."""
    out = []
    for Xs in X:
        val, vec = np.linalg.eigh(np.cov(Xs.T))
        out.append(vec[:, -1])
    return np.array(out)
