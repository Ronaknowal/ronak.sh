"""Two mistakes and two targets. 1,000 linear tasks with 50 weights and 20 examples, where every slope is known exactly."""
import numpy as np

D, K, PULL, TASKS = 50, 20, 1., 1000
WALKS = (1, 2, 5, 10, 20, 50, 100)
SCALE = np.linspace(3, .3, D)


def rounds_of_cg(A, b, rounds):
    x, r, p = 0 * b, b.copy(), b.copy()
    for _ in range(rounds):
        if r @ r < 1e-28:
            break
        step = r @ r / (p @ A @ p)
        new = r - step * (A @ p)
        x, p, r = x + step * p, new + (new @ new) / (r @ r) * p, new
    return x


def one_task(rng):
    """Relative error of every slope: against the slope at the balance, and against the slope of the walk itself."""
    truth, X, Q = rng.normal(size=D), rng.normal(size=(K, D)) * SCALE, rng.normal(size=(200, D)) * SCALE
    H, pull_to = X.T @ X / K, X.T @ (X @ truth) / K
    G = H + PULL * np.eye(D)
    bends = np.linalg.eigvalsh(G)
    size, query = 1 / bends[-1], lambda w: Q.T @ (Q @ (w - truth)) / 200
    at_balance = np.linalg.solve(G / PULL, query(np.linalg.solve(G, pull_to)))   # the start is 0
    w, share, out = np.zeros(D), np.eye(D), []
    for step in range(1, WALKS[-1] + 1):
        w = w - size * (G @ w - pull_to)
        share = share - size * (G @ share - PULL * np.eye(D))
        if step in WALKS:
            v = query(w)
            of_walk = share.T @ v
            slopes = [of_walk, v] + [rounds_of_cg(G / PULL, v, n) for n in (2, 5, 10)] + [np.linalg.solve(G / PULL, v)]
            out.append([[np.linalg.norm(s - t) / np.linalg.norm(t) for s in slopes] for t in (at_balance, of_walk)])
    return out, bends[-1] / bends[0]


if __name__ == "__main__":
    rng = np.random.default_rng(16)
    errors, ratio = zip(*(one_task(rng) for _ in range(TASKS)))
    table = np.median(errors, 0)                                 # walks, targets, slopes
    print("median ratio of the largest to the smallest bend: %.0f" % np.median(ratio))
    for t, target in enumerate(("the slope at the balance", "the slope of the walk itself")):
        print("\nmedian error against %s\nsteps " % target + "".join("%8d" % j for j in WALKS))
        for s, name in enumerate(("walk back", "first-order", "2 rounds", "5 rounds", "10 rounds", "solved")):
            print("%-12s" % name + "".join("%8.3f" % table[j, t, s] for j in range(len(WALKS))))
