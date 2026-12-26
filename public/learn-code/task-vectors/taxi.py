"""Taxi receipts in a town without a posted tariff: the world, the plain methods, and three hand-built machines.

A ride is d = 3 numbers (distance, standing time, bags), each as the difference from an ordinary ride.
A town is its tariff w, three prices drawn from a standard normal. A fare is w . x plus noise of spread SIGMA.
A prompt is K receipts (ride and fare), then the asked ride. NumPy only.
"""
import numpy as np

D = 3            # measures of a ride
SIGMA = 0.5      # spread of the noise on one fare
RHO = 0.8        # correlation of distance and standing time in traffic towns
RIDGE = SIGMA ** 2   # ridge strength of the best possible guess: noise variance over tariff variance


def spread(rho):
    """Covariance of the three measures of a ride: plain towns rho = 0, traffic towns rho = RHO."""
    c = np.eye(D)
    c[0, 1] = c[1, 0] = rho
    return c


def draw(seed, n, K, rho=0.0):
    """n prompts with K receipts each: rides X (n, K, D), fares y (n, K), asked rides xq (n, D),
    their noise-free fares (n,), and the tariffs w (n, D)."""
    rng = np.random.default_rng(seed)
    root = np.linalg.cholesky(spread(rho))
    w = rng.standard_normal((n, D))
    X = rng.standard_normal((n, K, D)) @ root.T
    xq = rng.standard_normal((n, D)) @ root.T
    y = np.einsum("nkd,nd->nk", X, w) + SIGMA * rng.standard_normal((n, K))
    return X, y, xq, np.einsum("nd,nd->n", xq, w), w


def missing(guess, fare):
    """Share of the fare difference still missing: mean squared error over the mean square of the fare. Saying 0 scores 1."""
    return float(((guess - fare) ** 2).mean() / (fare ** 2).mean())


def missing_median(guess, fare):
    return float(np.median((guess - fare) ** 2) / (fare ** 2).mean())


# ------------------------------------------------------------------ plain methods: receipts in, fare out

def moments(X, y):
    """S = X'X / K (how the rides spread) and v = X'y / K (how fares go with rides)."""
    K = max(1, X.shape[1])
    return np.einsum("nkd,nke->nde", X, X) / K, np.einsum("nk,nkd->nd", y, X) / K


def steps(X, y, xq, size, J=1, matrix=None):
    """J gradient steps of one size on the squared error of the receipts, from prices 0.
    With `matrix`, every step is multiplied by it (only used with J = 1)."""
    S, v = moments(X, y)
    w = np.zeros_like(v)
    for _ in range(J):
        g = v - np.einsum("nde,ne->nd", S, w)       # minus the slope
        w = w + size * (g if matrix is None else g @ matrix.T)
    return np.einsum("nd,nd->n", w, xq)


def step_features(X, y, xq, J):
    """xq . S^j v for j = 0..J-1. Any J gradient steps from 0, each with a size of its own, are a weighted sum of these."""
    S, v = moments(X, y)
    out = []
    for _ in range(J):
        out.append(np.einsum("nd,nd->n", v, xq))
        v = np.einsum("nde,ne->nd", S, v)
    return np.stack(out, 1)


def conjugate(X, y, xq, J, strength):
    """J steps of conjugate gradient from 0 on the ridge problem (X'X + strength) w = X'y."""
    A = np.einsum("nkd,nke->nde", X, X) + strength * np.eye(D)
    b = np.einsum("nk,nkd->nd", y, X)
    w, r = np.zeros_like(b), b.copy()
    p = r.copy()
    with np.errstate(over="ignore", invalid="ignore"):      # a prompt that is already solved exactly divides 0 by 0 below
        for _ in range(J):
            Ap = np.einsum("nde,ne->nd", A, p)
            rr = (r * r).sum(1)
            a = rr / np.maximum((p * Ap).sum(1), 1e-300)
            w = w + a[:, None] * p
            r = r - a[:, None] * Ap
            p = r + ((r * r).sum(1) / np.maximum(rr, 1e-300))[:, None] * p
    return np.einsum("nd,nd->n", w, xq)


def ridge_prices(X, y, strength=RIDGE):
    A = np.einsum("nkd,nke->nde", X, X) + strength * np.eye(D)
    return np.linalg.solve(A, np.einsum("nk,nkd->nd", y, X)[..., None])[..., 0]


def ridge(X, y, xq, strength=RIDGE):
    """Prices pulled towards the average town. With strength RIDGE this is the mean of the belief about the tariff."""
    return np.einsum("nd,nd->n", ridge_prices(X, y, strength), xq)


def least_squares(X, y, xq):
    """The shortest prices that fit the receipts best: where many small gradient steps from 0 end."""
    return np.einsum("nd,nd->n", np.einsum("ndk,nk->nd", np.linalg.pinv(X), y), xq)


def nearest(X, y, xq, k=1):
    """Mean fare of the k receipts whose rides are most like the asked ride."""
    order = np.argsort(((X - xq[:, None, :]) ** 2).sum(-1), 1)[:, :k]
    return np.take_along_axis(y, order, 1).mean(1)


def law_one_step(K, d=D, noise=SIGMA ** 2):
    """Best size of one step and the share it leaves, for normal rides (see the conditions on the page)."""
    size = K / (K + d + 1 + noise)
    return size, 1 - size


# ------------------------------------------------------------------ attention without softmax
# A token holds  [ride (D) | fare slot | receipt flag | asked-ride flag | arrow flag | note slots (D)].
X_, Y_ = slice(0, D), D
REC, ASK, ARR = D + 1, D + 2, D + 3
NOTE = slice(D + 4, 2 * D + 4)
WIDTH = 2 * D + 4


def tokens(X, y, xq, arrow=True):
    """(n, K + 1 or K + 2, WIDTH): receipts, the asked ride with fare slot 0, and the arrow."""
    n, K, _ = X.shape
    Z = np.zeros((n, K + 1 + arrow, WIDTH))
    Z[:, :K, X_], Z[:, :K, Y_], Z[:, :K, REC] = X, y, 1
    Z[:, K, X_], Z[:, K, ASK] = xq, 1
    if arrow:
        Z[:, K + 1, ARR] = 1
    return Z


def layer(Z, WKQ, WV, scale=1.0, look=None):
    """One layer without softmax: token j gets  scale * sum_i (WV z_i) (z_i . WKQ z_j).
    look[i, j] says whether token j may look at token i; None: everyone looks at everyone."""
    score = np.einsum("nid,de,nje->nij", Z, WKQ, Z)
    if look is not None:
        score = score * look[None]
    return Z + scale * np.einsum("nij,nid->njd", score, Z @ WV.T)


def square(rows):
    M = np.zeros((WIDTH, WIDTH))
    for (a, b), value in rows:
        M[a, b] = value
    return M


def step_layer(size, K):
    """von Oswald et al., Proposition 1: compare rides, hand over minus the fare. Every fare slot loses what one step explains."""
    return square([((X_, X_), np.eye(D))]), square([((Y_, Y_), -1.0)]), size / K


def in_place(size, K):
    """Machine 1. Block 1: the step, in every fare slot. Block 2: the arrow copies the asked ride's slot, sign turned."""
    return [step_layer(size, K), (square([((ASK, ARR), 1.0)]), square([((Y_, Y_), -1.0)]), 1.0)]


def note_build(size, K):
    """Machine 2. Block 1: the arrow gathers the step's prices into its note slots. Block 2: note times asked ride."""
    write = (square([((Y_, ARR), 1.0)]), square([((NOTE, X_), np.eye(D))]), size / K)
    read = (square([((X_, NOTE), np.eye(D))]), square([((Y_, ASK), 1.0)]), 1.0)
    return [write, read]


def note_at_ride(size, K):
    """Machine 3. Block 1: the prices go into the note slots of the ASKED RIDE. Block 2: multiplied there. Block 3: the arrow copies."""
    write = (square([((Y_, ASK), 1.0)]), square([((NOTE, X_), np.eye(D))]), size / K)
    read = (square([((X_, NOTE), np.eye(D))]), square([((Y_, ASK), 1.0)]), 1.0)
    copy = (square([((ASK, ARR), 1.0)]), square([((Y_, Y_), 1.0)]), 1.0)
    return [write, read, copy]


def run(Z, blocks, swap=None):
    """Runs the blocks. swap = (after block b counted from 1, token index, replacement (n, WIDTH) or (n, len(slots)), slots or None).
    Returns the arrow's fare slot and the list of states after each block."""
    states = []
    for b, (WKQ, WV, scale) in enumerate(blocks, 1):
        Z = layer(Z, WKQ, WV, scale)
        if swap is not None and swap[0] == b:
            Z = Z.copy()
            if swap[3] is None:
                Z[:, swap[1]] = swap[2]
            else:
                Z[:, swap[1], swap[3]] = swap[2]
        states.append(Z.copy())
    return Z[:, -1, Y_], states


def shares(output, candidates):
    """Free least-squares weights of the swapped output on the candidate outputs, and the fit's R squared."""
    C = np.stack(candidates, 1)
    weights = np.linalg.lstsq(C, output, rcond=None)[0]
    total = ((output - output.mean()) ** 2).sum()
    r2 = 1 - ((output - C @ weights) ** 2).sum() / total if total > 1e-12 else float("nan")
    return [float(v) for v in weights], float(r2)
