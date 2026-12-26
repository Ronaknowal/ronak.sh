"""Tests of the fly box, the judge and the arms. Run: python -B test_flies.py"""
import sys
import numpy as np
from flies import World, split, fingerprint, similarity, average_precision, shuffled_expectation, neighbourhoods, N_BITS
from arms import Book, ridge_multi, L_PULL

sys.stdout.reconfigure(encoding="utf-8")
w = World(0)
book = Book(w)
X = w.fp

# the world can be built again, identically
w2 = World(0)
assert np.array_equal(w.fp, w2.fp) and np.array_equal(w.exam[3]["p"], w2.exam[3]["p"])
assert w.n_fly == 640 and len(w.past) == 100 and len(w.choose) == 30 and len(w.exam) == 30

# fingerprint: fixed length, zeros and ones, equal flies give equal rows, similarity 1 only with itself here
assert X.shape == (640, N_BITS) and set(np.unique(X)) == {0.0, 1.0}
S = similarity(X, X)
assert np.allclose(np.diag(S), 1.0) and S.min() >= 0 and S.max() <= 1 + 1e-12
twins = int(((S > 1 - 1e-12).sum() - 640) / 2)
print("pairs of different flies with identical fingerprints (collisions):", twins)
r0, r1, r2, b1, b2 = neighbourhoods((0, 1, 2), (3, -1, 4, -1))
assert len(r0) == 5 and len(b1) == 3              # five pieces present, three core pieces

# a cliff of the main world is one radius-1 neighbourhood: every fly it hits shares one place
t = w.exam[0]
bead, corekind = t["rules"][0]
hit = [i for i in range(w.n_fly) if any(w.beads[i, s] == bead and w.core[i, p] == corekind for s, p in ((0, 0), (1, 1), (2, 2)))]
if len(hit) > 1:
    assert (X[hit].min(0) == 1).any()

# the judge
assert average_precision(np.array([3., 2., 1., 0.]), np.array([1, 1, 0, 0])) == 1.0
assert abs(average_precision(np.array([3., 2., 1., 0.]), np.array([0, 1, 0, 1])) - (1 / 2 + 2 / 4) / 2) < 1e-12
assert average_precision(np.zeros(4), np.array([1, 0, 0, 1])) == 0.5
rng = np.random.default_rng(1)
for n, k in ((12, 6), (12, 4), (24, 12)):
    works = np.zeros(n, bool); works[:k] = True
    sim = np.mean([average_precision(rng.normal(size=n), works) - k / n for _ in range(40000)])
    assert abs(sim - shuffled_expectation(n, k)) < 0.004, (n, k, sim)
    print(f"shuffled list of {n} flies with {k} working: expected score {shuffled_expectation(n, k):+.4f} (simulated {sim:+.4f})")

# the exam of a water is the same under every support and size; supports have the right make-up
t = w.exam[5]
s_with, q1 = split(t, 16, 0.5, 0, 1, 5); s_without, q2 = split(t, 16, 0.0, 0, 1, 5); s_big, q3 = split(t, 32, 0.5, 0, 1, 5)
assert np.array_equal(q1, q2) and np.array_equal(q1, q3) and len(q1) == 24
exam_bodies = set(t["body"][q1])
assert len(exam_bodies) == 4 and len(s_with) == 16 and len(s_without) == 16 and len(s_big) == 32
assert sum(b in exam_bodies for b in t["body"][s_with]) == 8 and not any(b in exam_bodies for b in t["body"][s_without])
assert not set(s_with) & set(q1) and not set(s_big) & set(q1)
assert t["fresh"].sum() == 2 and set(t["bodies"][t["fresh"]]) <= set(w.fresh_exam)
assert all(set(p["bodies"]) <= set(w.known) for p in w.past)

# ridge for a list of penalties equals the direct solution; the pull has the two limits the page states
gs, gq, ys = t["idx"][s_with], t["idx"][q1], t["p"][s_with]
A = X[gs] - X[gs].mean(0)
direct = (X[gq] - X[gs].mean(0)) @ (A.T @ np.linalg.solve(A @ A.T + 3.0 * np.eye(16), ys - ys.mean())) + ys.mean()
assert np.allclose(direct, ridge_multi(X[gs], X[gq], ys, [3.0])[0])
far = ridge_multi(X[gs], X[gq], ys, [1e12], book.w_bar)[0]
assert np.allclose(far - far.mean(), X[gq] @ book.w_bar - (X[gq] @ book.w_bar).mean(), atol=1e-6)      # readings unused
near = ridge_multi(X[gs], X[gs], ys, [1e-9], book.w_bar)[0]
assert np.allclose(near, ys, atol=1e-5)                                                              # readings fitted

# a fly of a fresh body has no past outcomes; a fly cast before has some
assert np.all(book.R[np.isin(w.body_of, w.fresh_exam)] == 0) and np.any(book.R[np.isin(w.body_of, w.known)] != 0)

# minutes, seconds and strength
assert abs((1 - np.log10(5.0)) - (1 - np.log10(5.0 * 60)) - np.log10(60)) < 1e-12
print("all tests passed")
