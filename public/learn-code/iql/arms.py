"""Six ways to turn one notebook of the barrel into a policy. No arm reads the world's own numbers."""
import numpy as np
from barrel import ACTIONS, GAMMA, MONTHS
from table_iql import two_fits, weighted_clone


def counts(book, lines=None):
    """Tries N, mean reward r and next-month shares T of every pair. An ended line adds nothing to T; a cut line does."""
    pick = slice(None) if lines is None else lines
    s, a, reward, s_next, terminated = (book[k][pick] for k in ("obs", "action", "reward", "next_obs", "terminated"))
    N, total, T = np.zeros((MONTHS, ACTIONS)), np.zeros((MONTHS, ACTIONS)), np.zeros((MONTHS, ACTIONS, MONTHS))
    np.add.at(N, (s, a), 1)
    np.add.at(total, (s, a), reward)
    np.add.at(T, (s[~terminated], a[~terminated], s_next[~terminated]), 1)
    tries = np.maximum(N, 1)
    return N, total / tries, T / tries[..., None]


def likeliest(score, N):
    """The logged action with the highest score. A month without lines takes the commonest action of the notebook."""
    choice = np.where(N > 0, score, -np.inf).argmax(1)
    return np.where(N.sum(1) > 0, choice, N.sum(0).argmax())


def clone(book, N, r, T):
    return likeliest(N, N)


def best_trips(book, N, r, T, share):
    """Clone the trips with the highest return."""
    trip = book["trip"]
    start = np.r_[0, np.flatnonzero(np.diff(trip)) + 1]
    age = np.arange(len(trip)) - start[trip]
    returns = np.bincount(trip, book["reward"] * GAMMA ** age)
    kept = np.zeros(len(returns), bool)
    kept[np.argsort(-returns, kind="stable")[:max(1, round(share * len(returns)))]] = True
    M = counts(book, kept[trip])[0]
    return likeliest(np.where(M.sum(1, keepdims=True) > 0, M, N), N)


def iql(book, N, r, T, tau_V, sharpness, gamma=GAMMA):
    beta = N / np.maximum(N.sum(1, keepdims=True), 1)
    Q, V = two_fits(beta, r, T, tau_V, gamma)
    return likeliest(weighted_clone(Q, V, beta, sharpness), N)


def one_step(book, N, r, T, sharpness, gamma=GAMMA):
    """One step of improvement: V is the writers' own value, tau_V = 0.5."""
    return iql(book, N, r, T, 0.5, sharpness, gamma)


def allowed_actions(book, N, r, T, min_share, gamma=GAMMA):
    """The best action among those with at least min_share of the commonest action's tries, carried back."""
    allowed = (N > 0) & (N >= min_share * N.max(1, keepdims=True))
    v = np.zeros(len(N))
    for _ in range(2000):
        Q = np.where(allowed, r + gamma * T @ v, -np.inf)
        new = np.where(allowed.any(1), Q.max(1), 0.0)
        change, v = np.abs(new - v).max(), new
        if change < 1e-12:
            break
    return likeliest(Q, N)


def cql(book, N, r, T, c_cql, gamma=GAMMA):
    """Conservative Q-learning on the logged pairs: squared error plus c_cql (soft maximum - logged average)."""
    beta, logged = N / np.maximum(N.sum(1, keepdims=True), 1), N > 0
    v, Q, eye = np.zeros(len(N)), np.where(logged, r, 0.0), np.eye(N.shape[1])
    for _ in range(2000):
        y = r + gamma * T @ v
        for _ in range(200):                                    # Newton steps on 1/2 beta (Q - y)^2 + c_cql (...)
            z = np.where(logged, Q, -np.inf)
            p = np.exp(z - np.where(logged.any(1), z.max(1), 0.0)[:, None])
            p = np.where(logged, p, 0.0)
            p /= np.maximum(p.sum(1, keepdims=True), 1e-300)
            slope = np.where(logged, beta * (Q - y) + c_cql * (p - beta), 0.0)
            bend = np.where(logged, beta + c_cql * p, 1.0)[:, :, None] * eye - c_cql * p[:, :, None] * p[:, None, :]
            step = np.linalg.solve(bend, slope[..., None])[..., 0]
            size = np.abs(step).max()
            Q = Q - step * min(1.0, 2.0 / max(size, 1e-300))
            if size < 1e-11:
                break
        new = np.where(logged.any(1), np.where(logged, Q, -np.inf).max(1), 0.0)
        change, v = np.abs(new - v).max(), new
        if change < 1e-10:
            break
    return likeliest(Q, N)
