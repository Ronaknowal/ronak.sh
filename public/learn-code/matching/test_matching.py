"""python test_matching.py : checks of the rules against slow versions and against what the lesson says about them."""
import numpy as np

from signs import TEST, deal
from vote import average_rule, averages, cosine_kernel, corrected, nearest, shares, squared_distance, unit, vote

rng = np.random.default_rng(0)


def even_card(N=5, K=4, d=6, m=8):
    return unit(rng.normal(size=(N * K, d))), np.repeat(np.arange(N), K), unit(rng.normal(size=(m, d)))


for _ in range(100):
    e, labels, q = even_card()
    cos = q @ e.T
    # the vote, written as loops
    slow = np.zeros((len(q), 5))
    for i, row in enumerate(cos):
        weight = np.exp(row / .2)
        for j, c in enumerate(labels):
            slow[i, c] += weight[j] / weight.sum()
    assert np.allclose(slow, vote(cos, labels, 5, .2)) and np.allclose(shares(cos, .2).sum(1), 1)
    # cosine at tau is squared distance at 2 tau for rows of length 1
    assert np.allclose(vote(cos, labels, 5, .2), vote(-squared_distance(q, e), labels, 5, .4))
    # loud end: the nearest example. quiet end: the order of x . c_n, c_n the average
    assert (vote(cos, labels, 5, 1e-4).argmax(1) == nearest(cos, labels, 5).argmax(1)).all()
    quiet = vote(cos, labels, 5, 1e4)
    assert (quiet.argmax(1) == (q @ averages(e, labels, 5).T).argmax(1)).all() and np.allclose(quiet, .2, atol=1e-3)
    # one example for each class: the dial changes no answer, and the average rule agrees
    one = e[::4]
    answers = {tuple(vote(q @ one.T, np.arange(5), 5, tau).argmax(1)) for tau in (.05, .3, 1, 20)}
    assert answers == {tuple(average_rule(q, one, np.arange(5), 5).argmax(1))}
    # uneven card, quiet end: added up, the largest class wins whatever is asked
    keep = np.r_[0:4, 4:6, 8:10, 12, 16]
    assert (vote(cos[:, keep], labels[keep], 5, 1e4).argmax(1) == 0).all()
    # adding up contains the number of examples of each class as a factor
    count = np.bincount(labels[keep])
    assert np.allclose(vote(cos[:, keep], labels[keep], 5, .2), vote(cos[:, keep], labels[keep], 5, .2, per_class=True) * count)
    # corrected votes against a direct solution, with class weights
    k, G = cosine_kernel(cos[:, keep], .25), cosine_kernel(e[keep] @ e[keep].T, .25)
    weight = np.diag((count / count.mean())[labels[keep]])
    direct = k @ np.linalg.solve(G + .1 * weight, np.eye(5)[labels[keep]] - .2)
    assert np.allclose(direct, corrected(k, G, labels[keep], 5, [.1])[0])
    # with a huge penalty and even cards they answer like the plain vote
    k, G = cosine_kernel(cos, .25), cosine_kernel(e @ e.T, .25)
    assert (corrected(k, G, labels, 5, [1e6])[0].argmax(1) == vote(cos, labels, 5, .25).argmax(1)).all()

rows, labels, forms, asked, truth = deal(rng, TEST, 10, [[4, 4]] * 10, 4)
assert not set(rows) & set(asked) and set(rows // 20) == set(asked // 20) and len(set(rows)) == 80 and set(rows // 20) <= set(TEST)
assert (forms // 2 == labels).all() and len(truth) == 80
print("all checks passed")
