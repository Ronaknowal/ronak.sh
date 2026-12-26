"""python test_rules.py : the rules against slow versions, and the special cases that the lesson states."""
import numpy as np
import rules as r
from cards import deal, same_of_each, uneven, one_kind
from puzzles import bands, piece_by_piece, side_by_side
from table import name_messages, renewed_averages

rng = np.random.default_rng(0)
for _ in range(40):
    K = int(rng.integers(1, 5))
    X, Q = rng.normal(size=(3, 4, K, 5)), rng.normal(size=(3, 7, 5))
    tau = float(rng.uniform(.5, 4))
    # Vote = one round in which the unnamed hear only the named, and only names are carried.
    named = X.reshape(3, 4 * K, 5)
    a = r.shares(-r.gaps(Q, named) / tau)
    names = np.eye(4)[np.repeat(np.arange(4), K)]
    assert np.allclose(a @ names, r.vote(X, Q, tau))
    # Average = two rounds: equal shares among things of the same name, then the vote among these copies.
    same = names @ names.T / K
    copies = same @ named
    two = r.shares(-r.gaps(Q, copies) / tau) @ names
    assert np.allclose(two, r.shares(r.average(X, Q) / tau))
    # With uneven numbers the second round contains the term ln K_n.
    many = rng.integers(1, 6, 4)
    label = np.repeat(np.arange(4), many)
    x = rng.normal(size=(len(label), 5))
    c = np.array([x[label == n].mean(0) for n in range(4)])
    g = r.gaps(Q[0], c)
    got = r.shares(-r.gaps(Q[0], c[label]) / tau) @ np.eye(4)[label]
    assert np.allclose(got, r.shares(-g / tau + np.log(many)))
    # Renewed averages, one round, written as loops.
    centre = X.mean(2)
    share = r.shares(-r.gaps(Q, centre) / tau)
    slow = np.array([[(X[t, n].sum(0) + .3 * sum(share[t, m, n] * Q[t, m] for m in range(7))) / (K + .3 * share[t, :, n].sum()) for n in range(4)] for t in range(3)])
    assert np.allclose(r.renewed(X, Q, tau, .3, rounds=1), -r.gaps(Q, slow) / tau)
    assert np.allclose(r.renewed(X, Q, tau, 0), r.average(X, Q) / tau)
    # Equal totals.
    e = r.level(share, 500)
    assert np.allclose(e.sum(1), 7 / 4) and np.allclose(e.sum(2), 1)
    # The spreading formula is the end of many rounds.
    s = r.spreading(X, Q, tau, .8, 4)
    A = np.concatenate([named, Q], 1)
    g = r.gaps(A, A)
    m = A.shape[1]
    for t in range(3):
        W = np.zeros((m, m))
        for i in range(m):
            for j in sorted((j for j in range(m) if j != i), key=lambda j: g[t, i, j])[:4]:
                W[i, j] = W[j, i] = np.exp(-g[t, i, j] / tau)
        D = W.sum(1) ** -.5
        Y = np.zeros((m, 4))
        Y[:4 * K] = names
        F = Y.copy()
        for _ in range(400):
            F = .8 * (D[:, None] * W * D) @ F + Y
        assert np.allclose(F[4 * K:], s[t])
# One to one gives every name once; so do equal totals in the end.
X, Q = rng.normal(size=(20, 5, 1, 6)), rng.normal(size=(20, 5, 6))
assert (r.one_to_one(X, Q).sum(1) == 1).all()
# The batch average does not notice a common shift, and with one question it knows nothing.
assert np.allclose(r.batch_centred(X, Q), r.batch_centred(X, Q + 3.))
lone = r.batch_centred(X, Q[:, :1])
assert np.allclose(lone, r.batch_centred(X, Q[:, 1:2]))
# Dealing: numbers of each class as asked for, no drawing twice on a card.
table = np.arange(600 * 20, dtype=float).reshape(600, 20, 1)
for counts in (same_of_each(50, 5, 15), uneven(rng, 50, 5, 30, .5, 15), one_kind(rng, 50, 5, 15)):
    X, Q, y, signs = deal(table, np.arange(440, 600), rng, 5, 5, counts)
    assert (np.array([np.bincount(v, minlength=5) for v in y]) == counts).all()
    every = np.concatenate([X.reshape(50, -1), Q[..., 0]], 1)
    assert all(len(set(v)) == len(v) for v in every)
    assert (Q[..., 0] // 20 == np.take_along_axis(signs, y, 1)).all()
# Puzzles: three far, straight, narrow bands are sorted without error by both untrained rules.
t = np.linspace(-5, 5, 21)
P = np.stack([np.stack([t, np.full(21, 10. * n)], -1) for n in range(3)])[None]
truth = np.repeat(np.arange(3), 20)[None]
X, Q = P[:, :, 10:11], np.delete(P, 10, 2).reshape(1, 60, 2)
assert r.right(piece_by_piece(X, Q), truth)[0] == 1 and r.right(side_by_side(X, Q), truth)[0] == 1
X, Q, y = bands(np.random.default_rng(1), uneven(np.random.default_rng(2), 30, 3, 30, .5, 20))
assert Q.shape == (30, 30, 2) and y.shape == (30, 30)
# The table of section 1.
*_, (name, gap, centre) = renewed_averages(np.array([3., 4., 5., 9., 10.]))
assert name.tolist() == [0, 0, 0, 1, 1] and np.allclose(centre, [3.5, 26 / 3])
a, first = next(name_messages(np.array([3., 4., 5., 9., 10.]), 4, 1))
assert abs(first[2] - .4195) < 1e-3
print("all tests passed")
