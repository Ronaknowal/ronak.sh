"""A small RBM on bars and stripes, scored exactly while it learns: contrastive divergence against persistent chains."""
import itertools
import json

import numpy as np

SIDE, HIDDEN, UPDATES, SEEDS = 3, 8, 20_000, 5
sigmoid = lambda x: 1 / (1 + np.exp(-x))
softplus = lambda x: np.logaddexp(0, x)

patterns = set()
for bits in itertools.product([0, 1], repeat=SIDE):                 # every row (or every column) is all 0 or all 1
    rows = np.tile(np.array(bits)[:, None], (1, SIDE))
    patterns |= {tuple(rows.ravel()), tuple(rows.T.ravel())}
X = np.array(sorted(patterns), dtype=float)
CODES = np.array(list(itertools.product([0, 1], repeat=HIDDEN)), dtype=float)


def everything(W, a, c):
    """log Z, p(v = 1 | h) for each hidden code, and p(h) for each hidden code: the sum runs over 2^8 codes."""
    field = CODES @ W.T + a
    log_weight = CODES @ c + softplus(field).sum(1)
    top = log_weight.max()
    log_Z = top + np.log(np.exp(log_weight - top).sum())
    return log_Z, sigmoid(field), np.exp(log_weight - log_Z)


def nll(W, a, c):
    return everything(W, a, c)[0] - (X @ a + softplus(X @ W + c).sum(1)).mean()


def rebuilt_error(W, a, c, g):
    """Squared error of p(v | h) with h drawn from p(h | v), averaged over 200 draws, summed over the 9 pixels."""
    p = sigmoid(X @ W + c)
    h = g.random((200,) + p.shape) < p
    return ((sigmoid(h @ W.T + a) - X) ** 2).sum(-1).mean()


def train(rule, k, seed, rate=0.1, decay=False):
    g = np.random.default_rng(seed)
    W, a, c = 0.01 * g.standard_normal((X.shape[1], HIDDEN)), np.zeros(X.shape[1]), np.zeros(HIDDEN)
    chains = (g.random((4 * len(X), X.shape[1])) < 0.5) * 1.0       # 56 chains, for CD and for persistent chains
    trace = []
    for t in range(UPDATES + 1):
        if t % 500 == 0:
            trace.append((nll(W, a, c), rebuilt_error(W, a, c, np.random.default_rng(1000 + seed))))
        if rule == "exact":
            _, v_on, weight = everything(W, a, c)
            minus = v_on.T @ (CODES * weight[:, None]), weight @ v_on, weight @ CODES
        else:
            v = np.repeat(X, 4, axis=0) if rule == "data" else chains
            for _ in range(k):                                      # one step: draw all h given v, then all v given h
                h = g.random((len(v), HIDDEN)) < sigmoid(v @ W + c)
                v = (g.random(v.shape) < sigmoid(h @ W.T + a)) * 1.0
            chains = v
            h_on = sigmoid(v @ W + c)
            minus = v.T @ h_on / len(v), v.mean(0), h_on.mean(0)
        h_on = sigmoid(X @ W + c)
        plus = X.T @ h_on / len(X), X.mean(0), h_on.mean(0)
        step = rate * (1 - t / UPDATES) if decay else rate
        for value, up, down in zip((W, a, c), plus, minus):
            value += step * (up - down)
    return np.array(trace)


RUNS = [("exact model term", "exact", 0, False), ("CD-1", "data", 1, False), ("CD-10", "data", 10, False),
        ("persistent, 1 step", "kept", 1, False), ("persistent, 10 steps", "kept", 10, False),
        ("CD-1, rate falls to 0", "data", 1, True), ("persistent, 1 step, rate falls to 0", "kept", 1, True)]
if __name__ == "__main__":
    print(f"{len(X)} patterns; the lowest possible loss is log {len(X)} = {np.log(len(X)):.3f} nats")
    print(f"{SEEDS} seeds each: mean loss (lowest to highest)\n")
    print(f"{'model term':36s} after 5,000             after 20,000           rebuilding error")
    saved = {}
    for name, rule, k, decay in RUNS:
        runs = np.stack([train(rule, k, seed, decay=decay) for seed in range(SEEDS)])
        show = lambda q: f"{q.mean():.2f} ({q.min():.2f} to {q.max():.2f})"
        print(f"{name:36s} {show(runs[:, 10, 0]):22s}  {show(runs[:, -1, 0]):22s} {runs[:, -1, 1].mean():.3f}", flush=True)
        saved[name] = {"loss": np.round(runs[:, :, 0], 3).tolist(), "error": np.round(runs[:, :, 1], 3).tolist()}
    with open("bars_rbm.json", "w") as f:
        json.dump({"every": 500, "floor": round(float(np.log(len(X))), 4), "runs": saved}, f)
