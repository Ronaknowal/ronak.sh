"""The simulated recording used on the page Internally Generated States & Neural Correlates of Behavior.

N cells, one of two gratings (A or B) shown on every trial, and three hidden states that change from
trial to trial and are not caused by the grating:
    arousal  (slow),   read by the pupil and by running
    move     (faster), read together with arousal by the face camera
    inner    (medium), read by no camera at all
Every number below is a choice of ours. Nothing here is a measurement of an animal.
"""
import numpy as np
from scipy.signal import lfilter


def ar1(rng, n, carry):
    """A stationary series with unit variance whose value carries over by `carry` per step."""
    e = rng.standard_normal(n) * np.sqrt(1 - carry ** 2)
    e[0] = rng.standard_normal()
    return lfilter([1.0], [1.0, -carry], e)


def recording(rng, trials=600, cells=80, pupil_rel=0.5, faces=8, q_arousal=0.30, q_move=0.20,
              q_inner=0.25, private_sd=0.20, rate_hz=5.0, tuning_sd=0.4):
    arousal = ar1(rng, trials, 0.9)
    own_move = ar1(rng, trials, 0.5)
    inner = ar1(rng, trials, 0.7)
    move = 0.6 * arousal + 0.8 * own_move                      # the movement the face camera sees
    running = (0.8 * arousal + 0.6 * rng.standard_normal(trials) > 0.5).astype(float)
    pupil = np.sqrt(pupil_rel) * arousal + np.sqrt(1 - pupil_rel) * rng.standard_normal(trials)
    loading = rng.uniform(0.5, 1.0, faces) * rng.choice([-1, 1], faces)
    face = move[:, None] * loading[None, :] + rng.standard_normal((trials, faces))
    grating = rng.integers(0, 2, trials)
    base = np.log(rate_hz) + 0.5 * rng.standard_normal(cells)
    tuning = tuning_sd * rng.standard_normal((2, cells))
    # couplings q_{i,j}: how strongly cell i follows state j (log rate per unit of the state)
    qa = q_arousal * rng.standard_normal(cells)
    qm = q_move * rng.standard_normal(cells)
    qi = q_inner * rng.standard_normal(cells)   # drawn even when q_inner = 0, so the worlds match
    shared = base[None, :] + tuning[grating] + np.outer(arousal, qa) + np.outer(move, qm) + np.outer(inner, qi)
    log_rate = shared + private_sd * rng.standard_normal((trials, cells))
    counts = rng.poisson(np.exp(log_rate)).astype(float)       # spikes in a 1 s window
    expected = np.exp(shared + private_sd ** 2 / 2)            # expected count given grating and every state
    return dict(arousal=arousal, move=move, inner=inner, running=running, pupil=pupil, face=face,
                grating=grating, counts=counts, expected=expected)


ALPHAS = [1e-3, 1e-2, 1e-1, 1.0, 1e1, 1e2, 1e3, 1e4, 1e5]


def blocks(n, k=5):
    edges = np.linspace(0, n, k + 1).astype(int)
    return [np.arange(edges[i], edges[i + 1]) for i in range(k)]


def deviations(Y, grating, train):
    """Each grating's mean, taken on the training trials only, subtracted from every trial."""
    D = Y.copy()
    for g in (0, 1):
        D[grating == g] -= Y[train][grating[train] == g].mean(axis=0)
    return D


def standardise(X, train):
    mu, sd = X[train].mean(0), X[train].std(0)
    sd[sd == 0] = 1.0
    return (X - mu) / sd


def ridge(X, Y, alpha):
    return np.linalg.solve(X.T @ X + alpha * np.eye(X.shape[1]), X.T @ Y)


def peers_predict(Z, alpha, fit, n_extra=0):
    """Ridge prediction of every cell column of Z from all OTHER columns, for all cells at once.
    Z: standardised design whose last columns are the cells (the first n_extra columns are other
    readings). Uses w_{-j} = -B_{-j,j} / B_{jj}, B = (Z'Z + alpha I)^-1 on the fitting rows, which
    equals one ridge regression per cell with column j left out. Returns standardised predictions."""
    A = Z[fit].T @ Z[fit] + alpha * np.eye(Z.shape[1])
    B = np.linalg.inv(A)
    W = -B / np.diag(B)[None, :]
    np.fill_diagonal(W, 0.0)
    return Z @ W[:, n_extra:]


def held_out_share(Y, grating, predictor, k=5):
    """Pooled held-out share of single-trial deviations explained, over k contiguous blocks.
    predictor(D, train, fit, valid) -> function(alpha) giving predicted deviations for all trials;
    the strength is chosen per outer fold on an inner contiguous split (last fifth of training)."""
    n = len(grating)
    res = tot = 0.0
    chosen = []
    for test in blocks(n, k):
        train = np.setdiff1d(np.arange(n), test)
        D = deviations(Y, grating, train)
        fit, valid = train[: int(0.8 * len(train))], train[int(0.8 * len(train)):]
        make = predictor(D, train, fit, valid)
        if make is None:
            pred = np.zeros_like(D)
        else:
            alphas = make.alphas if hasattr(make, 'alphas') else ALPHAS
            if len(alphas) > 1:
                errs = [((D[valid] - make(a, fit)[valid]) ** 2).sum() for a in alphas]
                a = alphas[int(np.argmin(errs))]
            else:
                a = alphas[0]
            chosen.append(a)
            pred = make(a, train)
        res += ((D[test] - pred[test]) ** 2).sum()
        tot += (D[test] ** 2).sum()
    return 1 - res / tot, chosen
