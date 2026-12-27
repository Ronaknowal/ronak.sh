"""Pilot world for the lesson on internally generated states (stage 1, design only).

A simulated recording: N neurons, one grating of two kinds shown on every trial, and
three hidden quantities that change from trial to trial and are not caused by the grating:
  a  arousal (slow), seen through the pupil and through running,
  u  uninstructed movement (faster), seen with a in the face camera,
  c  an internal state that no camera sees.
Every number here is a choice of ours; nothing is a measurement.
"""
import numpy as np


def ar1(rng, n, phi):
    x = np.empty(n)
    x[0] = rng.standard_normal()
    s = np.sqrt(1 - phi ** 2)
    for t in range(1, n):
        x[t] = phi * x[t - 1] + s * rng.standard_normal()
    return x


def make_world(rng, n_trials=600, n_neurons=80, pupil_rel=0.5, n_face=8,
               face_noise=1.0, phi_a=0.9, phi_u=0.5, phi_c=0.7,
               g_a=0.30, g_m=0.20, g_c=0.25, sd_private=0.20, rate_hz=5.0,
               stim_sd=0.4):
    a = ar1(rng, n_trials, phi_a)
    u = ar1(rng, n_trials, phi_u)
    c = ar1(rng, n_trials, phi_c)
    m = 0.6 * a + 0.8 * u                       # movement seen by the face camera
    run = (0.8 * a + 0.6 * rng.standard_normal(n_trials) > 0.5).astype(float)
    pupil = np.sqrt(pupil_rel) * a + np.sqrt(1 - pupil_rel) * rng.standard_normal(n_trials)
    load = rng.uniform(0.5, 1.0, n_face) * rng.choice([-1, 1], n_face)
    face = m[:, None] * load[None, :] + face_noise * rng.standard_normal((n_trials, n_face))
    stim = rng.integers(0, 2, n_trials)
    base = np.log(rate_hz) + 0.5 * rng.standard_normal(n_neurons)
    tune = stim_sd * rng.standard_normal((2, n_neurons))
    ga = g_a * rng.standard_normal(n_neurons)
    gm = g_m * rng.standard_normal(n_neurons)
    gc = g_c * rng.standard_normal(n_neurons)
    shared = (base[None, :] + tune[stim] + a[:, None] * ga + m[:, None] * gm
              + c[:, None] * gc)
    loglam = shared + sd_private * rng.standard_normal((n_trials, n_neurons))
    counts = rng.poisson(np.exp(loglam))
    # expected count given stimulus and every hidden state (private noise averaged out)
    lam_mean = np.exp(shared + sd_private ** 2 / 2)
    return dict(a=a, u=u, c=c, m=m, run=run, pupil=pupil, face=face, stim=stim,
                counts=counts.astype(float), lam_mean=lam_mean, ga=ga, gm=gm, gc=gc)


def ridge_fit(X, y, alpha):
    p = X.shape[1]
    return np.linalg.solve(X.T @ X + alpha * np.eye(p), X.T @ y)


def blocks(n, k=5):
    edges = np.linspace(0, n, k + 1).astype(int)
    return [np.arange(edges[i], edges[i + 1]) for i in range(k)]


def deviations(Y, stim, train):
    """Subtract each stimulus's mean, taken on the training trials only."""
    D = Y.copy()
    for s in (0, 1):
        mu = Y[train][stim[train] == s].mean(axis=0)
        D[stim == s] -= mu
    return D


ALPHAS = [1e-2, 1e-1, 1, 10, 100, 1e3, 1e4]


def cv_r2(Xfun, Y, stim, k=5, alphas=ALPHAS, inner=True):
    """Pooled held-out R2 of single-trial deviations, contiguous blocks.
    Xfun(train_idx) -> design matrix for all trials (standardised on train).
    The ridge strength is chosen per arm by an inner split of the training blocks."""
    n = Y.shape[0]
    ss_res = 0.0
    ss_tot = 0.0
    chosen = []
    for test in blocks(n, k):
        train = np.setdiff1d(np.arange(n), test)
        D = deviations(Y, stim, train)
        X = Xfun(train)
        if X is None:
            pred = np.zeros_like(D[test])
        else:
            mu, sd = X[train].mean(0), X[train].std(0) + 1e-12
            Xs = (X - mu) / sd
            if inner and len(alphas) > 1:
                # inner: last fifth of training trials (contiguous) as validation
                tr_in = train[: int(0.8 * len(train))]
                va_in = train[int(0.8 * len(train)):]
                errs = []
                for al in alphas:
                    W = ridge_fit(Xs[tr_in], D[tr_in], al)
                    errs.append(((D[va_in] - Xs[va_in] @ W) ** 2).sum())
                al = alphas[int(np.argmin(errs))]
            else:
                al = alphas[0]
            chosen.append(al)
            W = ridge_fit(Xs[train], D[train], al)
            pred = Xs[test] @ W
        ss_res += ((D[test] - pred) ** 2).sum()
        ss_tot += (D[test] ** 2).sum()
    return 1 - ss_res / ss_tot, chosen
