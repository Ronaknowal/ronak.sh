"""Checks of ssl_eval.py. scikit-learn and SciPy serve only as references; torch, if present, makes rounding."""
import numpy as np
from scipy.stats import t as student
from sklearn.linear_model import Ridge
from sklearn.neighbors import KNeighborsClassifier
import ssl_eval as E
from ssl_eval import *

r = np.random.default_rng(0)
Z = lambda F, *o: standardise(F, *o)


def refused(why, f, *a, **k):
    try:
        f(*a, **k)
    except ValueError as e:
        assert why in str(e), f"wrong message: {e}"
        return
    raise AssertionError(f"not refused: {why}")


# the linear probe: every penalty against scikit-learn, raw and scaled
X, Q, V = r.normal(size=(60, 7)) * 3 + 1, r.normal(size=(40, 7)) * 3 + 1, r.normal(size=(50, 7)) * 3 + 1
y = r.integers(0, 3, 60) + 4
T, keep = np.eye(3)[y - 4], E.PENALTIES
for p in keep:
    E.PENALTIES = np.array([p])
    for scale in (False, True):
        a, b = Z(X, Q) if scale else (X, Q)
        assert (linear_probe(X, y, Q, scale=scale) == Ridge(alpha=p * 60).fit(a, T).predict(b).argmax(1) + 4).all()
E.PENALTIES = keep
# the penalty: by 60 real refits without val, by accuracy with val
for name, y in (("no signal", r.integers(0, 2, 60)), ("signal", (X[:, 0] + 2.4 * r.normal(size=60) > 1).astype(int))):
    T = np.eye(2)[y]
    miss = [np.mean([(T[i] - Ridge(alpha=p * 60).fit(np.delete(X, i, 0), np.delete(T, i, 0)).predict(X[i:i + 1])[0]) ** 2
                     for i in range(60)]) for p in keep]
    p = keep[int(np.argmin(miss))]
    assert (linear_probe(X, y, Q, scale=False) == Ridge(alpha=p * 60).fit(X, T).predict(Q).argmax(1)).all()
    print(f"leaving one out, {name}: same penalty as 60 refits, {p:g}")
yv = (V[:, 0] > 1).astype(int)
right = [np.mean(Ridge(alpha=p * 60).fit(X, T).predict(V).argmax(1) == yv) for p in keep[::-1]]
p = keep[::-1][int(np.argmax(right))]
assert (linear_probe(X, y, Q, V, yv, scale=False) == Ridge(alpha=p * 60).fit(X, T).predict(Q).argmax(1)).all()

# nearest neighbours: reference, blocks, k too large
for scale in (False, True):
    a, b = Z(X, Q) if scale else (X, Q)
    ref = KNeighborsClassifier(11, metric="cosine", algorithm="brute").fit(a, y).predict(b)
    assert (knn_probe(X, y, Q, scale=scale) == ref).all()
F = r.normal(size=(1203, 5)); F[600:] = F[:603] + .3 * r.normal(size=(603, 5))      # rows 0-2 of block 2, uneven end
g = np.r_[np.arange(600), np.arange(603)]; lab = r.integers(0, 4, 1203)
S = E._directions(Z(F)[0]) @ E._directions(Z(F)[0]).T
np.fill_diagonal(S, -np.inf); asked = np.bincount(g)[g] > 1
whole = np.mean(g[S.argmax(1)][asked] == g[asked])
answers = []
for E.BLOCK in (1, 7, 1000, 5000):
    assert twin_score(F, g) == whole
    answers.append(knn_probe(F, lab, F[::-1]))
assert all((a == answers[0]).all() for a in answers); E.BLOCK = 1000
print(f"blocks of 1, 7, 1000, 5000 rows: same neighbours; twin score {whole:.3f}")
refused("k = 61", knn_probe, X, y, Q, k=61); refused("k = 0", knn_probe, X, y, Q, k=0)
assert len(knn_probe(X, y, Q, k=60)) == 40

# constant input: rounding must not become a feature
C = np.full((90, 32), .3) + 1e-9 * r.normal(size=(90, 32)); coin = r.integers(0, 2, 90)
assert blank_columns(C).all() and all((a == 0).all() for a in Z(C, C[:5])) and spread_and_rank(C)[1] == 0
assert len(np.unique(linear_probe(C, coin, C))) == len(np.unique(knn_probe(C, coin, C))) == 1
one = np.c_[X, np.full(60, .3)]; assert blank_columns(one).tolist() == [False] * 7 + [True]
assert np.allclose(Z(X)[0].std(0), 1) and np.allclose(Z(X)[0].mean(0), 0)
try:
    import torch
    torch.set_num_threads(1); worst, kept = 0, 0
    for seed in range(50):
        torch.manual_seed(seed)
        f = (torch.nn.Sequential(torch.nn.Conv2d(3, 16, 3), torch.nn.ReLU(), torch.nn.Flatten(), torch.nn.Linear(3136, 32))
             if seed % 2 else torch.nn.Sequential(torch.nn.Flatten(), torch.nn.Linear(768, 512), torch.nn.GELU(),
                                                  torch.nn.LayerNorm(512), torch.nn.Linear(512, 64)))
        x = 30 * torch.rand(1, 3, 16, 16).expand(100, -1, -1, -1)
        with torch.no_grad():
            H = torch.cat([f(b) for b in x.split([64, 33, 2, 1])]).numpy()
        worst = max(worst, (H.astype(float).std(0).max() / np.sqrt((H.astype(float) ** 2).mean()))); kept += (~blank_columns(H)).sum()
    print(f"one picture 100 times, 50 float32 networks: largest spread {worst:.1e} of the table, columns kept {kept}")
    assert kept == 0
except ImportError:
    print("torch not installed: rounding test skipped")

# few labels: one label per object, and objects (writers) with every label
g = np.repeat(np.arange(40), 4); y1 = np.repeat(np.arange(40) % 2, 4)
D = few_label_draws(y1, g, 8, 200, 1)
assert all(len(set(g[d])) == 16 and (y1[d] == np.repeat([0, 1], 8)).all() for d in D)
assert set(np.concatenate(D) % 4) == {0, 1, 2, 3}                                  # not always the first photograph
w = np.repeat(np.arange(6), 50); y2 = np.tile(np.arange(10), 30); order = r.permutation(300); w, y2 = w[order], y2[order]
D2 = few_label_draws(y2, w, 4, 200, 1)
for d in D2:
    assert (y2[d] == np.repeat(np.arange(10), 4)).all() and all(len(set(w[d[i:i + 4]])) == 4 for i in range(0, 40, 4))
seen = np.bincount(np.concatenate(D2), minlength=300); assert seen.min() > 0
assert all((a == b).all() for a, b in zip(D, few_label_draws(y1, g, 8, 200, 1)))
refused("class 0: 6 objects, 7 needed", few_label_draws, y2, w, 7, 1, 0)
refused("class b: 1 objects, 2 needed", few_label_draws, np.array(list("aabb")), [0, 1, 2, 2], 2, 1, 0)
assert few_label_probe(np.c_[y1, y1] + .1 * r.normal(size=(160, 2)), y1, np.eye(2), D[:3]).shape == (3, 2)

# wrong input is refused, not answered
bad = X.copy(); bad[3, 2] = np.nan; y = y1[:60]
for f in (lambda F: linear_probe(F, y, Q), lambda F: knn_probe(F, y, Q), lambda F: twin_score(F, y), spread_and_rank, standardise):
    refused("not finite", f, bad); refused("rows x features", f, X[None]); refused("rows x features", f, X[:0])
refused("not finite", linear_probe, X, y, bad); refused("one entry", linear_probe, X, y[:59], Q)
refused("missing", knn_probe, X, np.where(y > 0, 1., np.nan), Q); refused("6 columns", knn_probe, X, y, Q[:, :6])
refused("together", linear_probe, X, y, Q, V); refused("two classes", linear_probe, X, y * 0, Q)
refused("one entry", few_label_draws, y, g[:5], 1, 1, 0); refused("no object has two", twin_score, X, np.arange(60))
refused("1 objects are in both train and test", check_groups, train=[1, 2], test=[2, 3])

# spread, rank, coin
line, cloud = np.outer(r.normal(size=500), [1, 2, 3]), r.normal(size=(5000, 8))
assert np.isclose(spread_and_rank(line)[1], 1) and 7.9 < spread_and_rank(cloud)[1] <= 8
assert np.isclose(spread_and_rank(cloud)[1], spread_and_rank(cloud + 5)[1])
c = coin_labels(g, 3); assert all(len(set(c[g == i])) == 1 for i in range(40)) and 0 < c.mean() < 1

# the interval: table of t, and how often it holds the truth
for n in [*range(2, 32), 32, 50, 200]:
    d = r.normal(size=n); half = student.ppf(.975, n - 1) * d.std(ddof=1) / np.sqrt(n)
    assert np.allclose(interval(d), (d.mean(), d.mean() - half, d.mean() + half), atol=2e-4 * half + 1e-12)
refused("at least two", interval, [.1]); refused("at least two", interval, [.1, np.nan])
for n in (5, 10):
    hit = np.mean([lo <= 1 <= hi for _, lo, hi in map(interval, r.normal(1, 2, (20000, n)))])
    skew = np.mean([lo <= 1 <= hi for _, lo, hi in map(interval, r.exponential(1, (20000, n)))])
    print(f"t interval, {n} seeds: holds the truth in {hit:.1%} (bell-shaped), {skew:.1%} (one-sided) of 20,000 sets")
    assert abs(hit - .95) < .006
print("all checks passed")
