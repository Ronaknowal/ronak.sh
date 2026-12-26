"""python test_prototypes.py : each rule against a slow or independent version, and the claims of the derivations."""
import itertools

import numpy as np

import rules
from runs import deal

rng = np.random.default_rng(7)
N, K, d = 6, 5, 9
centres = rng.normal(size=(N, d)) * 1.5
labels = np.repeat(np.arange(N), K)
cards = centres[labels] + rng.normal(size=(N * K, d))
asked = centres[labels] + rng.normal(size=(N * K, d))


def test_average_and_linear_form():
    c = rules.averages(cards, labels, N)
    assert np.allclose(c, [cards[labels == n].mean(0) for n in range(N)])
    slow = -np.array([[((q - m) ** 2).sum() for m in c] for q in asked])
    assert np.allclose(rules.nearest_average(asked, c), slow)
    w, b = rules.linear_form(c)
    gap = asked @ w.T + b - slow                              # may differ by |x|^2, the same for every class
    assert np.allclose(gap, (asked ** 2).sum(1)[:, None])


def test_identity():
    group, a = cards[labels == 0], rng.normal(size=d)
    m = group.mean(0)
    assert np.isclose(((group - a) ** 2).sum(), ((group - m) ** 2).sum() + K * ((a - m) ** 2).sum())


def test_best_split_tries_everything():
    for n in (2, 3, 5, 8):
        x = rng.normal(size=(n, d))
        whole = ((x - x.mean(0)) ** 2).sum()
        slow = max(whole - sum(((x[list(p)] - x[list(p)].mean(0)) ** 2).sum() for p in (a, set(range(n)) - set(a)))
                   for r in range(1, n) for a in itertools.combinations(range(n), r))
        saved, first = rules.best_split(x)
        assert np.isclose(saved, slow) and 0 < first.sum() < n
    assert len(rules.averages_while_it_pays(x, 1e9)) == 1 and len(rules.averages_while_it_pays(x, -1)) == 8


def test_votes():
    s = rules.soft_vote(asked, cards, labels, N, 0.7)
    slow = np.zeros_like(s)
    for i, q in enumerate(asked):
        v = np.exp(-((q - cards) ** 2).sum(1) / 0.7)
        for x, n in zip(v / v.sum(), labels):
            slow[i, n] += x
    assert np.allclose(s, slow)
    assert (rules.soft_vote(asked, cards, labels, N, 1e-3).argmax(1) == rules.nearest_card(asked, cards, labels, N).argmax(1)).all()
    one = rules.averages(cards, labels, N)                    # one card for each class: vote and average agree
    assert (rules.soft_vote(asked, one, np.arange(N), N, 0.7).argmax(1) == rules.nearest_average(asked, one).argmax(1)).all()


def test_ridge_against_the_textbook_form():
    fitted = rules.Fitted(asked, cards, labels, N)
    x = cards - cards.mean(0); y = np.eye(N)[labels] - 1 / N
    lam = 0.3 * np.trace(x @ x.T) / len(x)
    w = np.linalg.solve(x.T @ x + lam * np.eye(d), x.T @ y)
    assert np.allclose(fitted(0.3), (asked - cards.mean(0)) @ w)


def test_point_closest_to_all():
    m = rules.closest_to_all(cards, labels, N, 500)
    cost = lambda n, a: np.linalg.norm(cards[labels == n] - a, axis=1).sum()
    for n in range(N):
        assert all(cost(n, m[n]) <= cost(n, m[n] + 0.01 * rng.normal(size=d)) + 1e-9 for _ in range(50))


def test_uneven_correction_is_right_on_average():
    for k in (1, 10):
        x, c = rng.normal(size=(40000, 30)), rng.normal(size=(40000, k, 30)).mean(1)
        assert abs(((x - c) ** 2).sum(1).mean() - (30 + 30 / k)) < 0.3


def test_deals():
    signs = np.arange(440, 600)
    for _ in range(200):
        rows = deal(rng, signs, 20, 15)
        assert len(set(rows.ravel())) == 300 and len(set(rows[:, 0] // 20)) == 20 and np.isin(rows // 20, signs).all()
        assert (rows // 20 == rows[:, :1] // 20).all()


def test_prototype_loss():
    import torch
    from proto_net import prototype_loss
    x = torch.tensor(rng.normal(size=(4 * 5, d)), dtype=torch.float64)          # 4 classes, 2 examples and 3 questions each
    loss = prototype_loss(lambda a: a, 3.0, x, 4, 2, 3).item()
    z = rules.unit(x.numpy()).reshape(4, 5, d)
    slow = []
    for n in range(4):
        for q in z[n, 2:]:
            s = np.array([-3.0 * ((q - z[m, :2].mean(0)) ** 2).sum() for m in range(4)])
            slow.append(np.log(np.exp(s).sum()) - s[n])
    assert np.isclose(loss, np.mean(slow))


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
    print("all tests passed")
