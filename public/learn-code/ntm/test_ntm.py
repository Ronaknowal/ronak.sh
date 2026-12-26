"""python test_ntm.py   (about a minute)"""
import numpy as np

import finding_holes as f
import memory_machines as mm
import one_slip as o
from memory_machines import jax, jnp, random
from summarise import fisher, wilson
from train import MACHINES
from traces import fixed_night


def test_slope_against_differences_and_autograd():
    score, wanted = np.array([0, 1, 1.2, 0]), np.array([0, 1, 1.0])
    loss = lambda s: ((o.read(o.RACK, o.softmax(s)) - wanted) ** 2).sum()
    by_hand = np.array([0.164, -0.533, 0.339, 0.030])
    differences = [(loss(score + 1e-6 * e) - loss(score - 1e-6 * e)) / 2e-6 for e in np.eye(4)]
    auto = jax.grad(lambda s: ((jax.nn.softmax(s) @ jnp.array(o.RACK) - wanted) ** 2).sum())(jnp.array(score))
    assert np.allclose(differences, by_hand, atol=6e-4) and np.allclose(auto, differences, atol=1e-4)


def test_the_two_programs_and_the_machine_agree():
    rng = np.random.default_rng(0)
    rack, key, shares = rng.normal(size=(7, 5)), rng.normal(size=5), rng.dirichlet(np.ones(7))
    erase, add = rng.random(5), rng.normal(size=5)
    assert np.allclose(mm.write(jnp.array(rack), jnp.array(shares), erase, add), o.soft_write(rack, shares, erase, add)[1], atol=1e-5)
    assert np.allclose(mm.by_content(jnp.array(rack), jnp.array(key), 4.0), f.by_content(rack, key, 4.0), atol=1e-4)
    dial = (0.2, 0.3, 0.5)
    assert np.allclose(mm.by_place(jnp.array(shares), *dial, 2.5), f.sharpen(f.shift(shares, *dial), 2.5), atol=1e-5)


def test_shares_stay_shares():
    for name in ("ntm", "ntm-both-starts", "tape"):
        start, run = MACHINES[name]()
        x, _ = fixed_night(8, "copy")
        _, shares = run(start(random.PRNGKey(1)), x, 8)
        for s in shares:
            assert np.allclose(np.asarray(s).sum(1), 1, atol=1e-4) and np.asarray(s).min() >= 0
    start, run = MACHINES["dnc"]()
    _, shares = run(start(random.PRNGKey(1)), x, 8)
    assert max(np.asarray(s).sum(1).max() for s in shares) <= 1 + 1e-4      # a DNC may also leave a turn out


def test_free_list_and_links():
    assert np.allclose(f.free_list(np.array([0.9, 0.2, 0.5, 1])), [0.01, 0.8, 0.1, 0])
    links = f.record_order([np.eye(4)[i] for i in (2, 0, 3)])
    assert links[0, 2] == 1 and links[3, 0] == 1 and links.sum() == 2
    assert (links @ np.eye(4)[2]).argmax() == 0 and (links.T @ np.eye(4)[3]).argmax() == 0


def test_ring_formula_against_play():
    for waiting in (2, 4, 6, 8):
        assert abs(f.simulate(waiting, "ring") - f.lost_by_ring(waiting)) < 0.012
        assert f.simulate(waiting, "free") == 0


def test_nights():
    x, y, asked, n = mm.night(random.PRNGKey(3), 4, 4, "lookup")
    x, y = np.asarray(x), np.asarray(y)
    assert n == 4 and x[4, 6] == 1 and x[:, 6].sum() == 1 and asked.sum() == 4
    for j in range(4):                                  # the answer is the slip that came with this room
        i = [k for k in range(4) if (x[k, 7:] == x[5 + j, 7:]).all()]
        assert len(i) == 1 and (x[i[0], :6] == y[5 + j]).all()
    x, y, _, _ = mm.night(random.PRNGKey(3), 4, 4, "copy")
    assert (np.asarray(x)[:4, :6] == np.asarray(y)[5:]).all() and (np.asarray(x)[5:] == 0).all()
    assert (np.asarray(x)[:4, 7] == 1).all()


def test_no_machine_sees_the_future():
    """Change the last slip: the outputs of earlier turns must not move."""
    x, _ = fixed_night(8, "copy")
    other = x.at[7, :6].set(1 - x[7, :6])
    for name in ("ntm", "dnc", "lstm-96", "attention-ordinary", "attention-rotary", "attention-restart-48", "attention-none"):
        start, run = MACHINES[name]()
        p = start(random.PRNGKey(2))
        a, b = run(p, x, 8)[0], run(p, other, 8)[0]
        assert np.allclose(a[:7], b[:7], atol=1e-6) and not np.allclose(a[7:], b[7:], atol=1e-6), name


def test_weights_that_nothing_reads():
    """The plain tape stores writing dials and the DNC twelve outputs that are never used: their slopes are exactly 0."""
    x, y, _, n = mm.night(random.PRNGKey(4), 6, 6, "lookup")
    for name, unused in (("ntm", 0), ("tape", 18 * 65), ("dnc", 12 * 65)):
        start, run = MACHINES[name]()
        p = start(random.PRNGKey(3))
        slope = jax.grad(lambda p: ((run(p, x, n)[0] - y) ** 2).sum())(p)
        assert sum(int((q == 0).sum()) for q in jax.tree_util.tree_leaves(slope)) == unused, name


def test_counts():
    from scipy.stats import fisher_exact
    assert np.allclose(wilson(7, 10), (0.397, 0.892), atol=1e-3) and np.allclose(wilson(10, 10), (0.722, 1), atol=1e-3)
    for a, n, b, m in ((7, 10, 10, 10), (14, 20, 20, 20), (6, 6, 0, 6), (3, 6, 6, 6)):
        assert abs(fisher(a, n, b, m) - fisher_exact([[a, n - a], [b, m - b]])[1]) < 1e-9


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("ok", name)
