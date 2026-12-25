"""Run: python test_report.py. Checks tasks.py, compare.py and report.py."""
import numpy as np
from scipy.stats import mannwhitneyu, trim_mean

import cartpole
import courier_grid
import pendulum
import report
import tasks
from compare import train


def test_iqm_and_chance():
    rng = np.random.default_rng(0)
    for n in range(3, 40):
        x, y = rng.integers(0, 9, n).astype(float), rng.integers(0, 9, n + 2).astype(float)
        assert np.isclose(report.iqm(x), trim_mean(x, 0.25))
        assert np.isclose(report.chance_ahead(x, y), mannwhitneyu(x, y).statistic / (n * (n + 2)))
        assert np.isclose(report.chance_ahead(x, y) + report.chance_ahead(y, x), 1)


def test_interval():
    """For normal scores and the mean, the known width is 2 * 1.96 * sqrt(2 / n)."""
    rng = np.random.default_rng(1)
    a, b = rng.normal(size=400), rng.normal(size=400)
    gap, low, high = report.difference(a, b, rng, lambda x: x.mean(-1))
    assert low < gap < high and abs((high - low) / (2 * 1.96 * np.sqrt(2 / 400)) - 1) < 0.1


def test_profile():
    groups = [np.array([0.2, 0.8]), np.array([0.5, 0.5, 0.5, 1.0])]
    assert np.allclose(report.profile(groups, [0, 0.5, 0.9]), [1, (0.5 + 0.25) / 2, 0.125])
    # Area under the profile of scores between 0 and 1 is the mean over tasks.
    levels = (np.arange(1000) + 0.5) / 1000
    assert abs(report.profile(groups, levels).mean() - np.mean([g.mean() for g in groups])) < 2e-3


def test_physics():
    rng, state = np.random.default_rng(2), None
    single, table = cartpole.CartPole(), tasks.CartPoleTable()
    single.reset(seed=0)
    state = single.state[None].copy()
    for _ in range(8):
        a = int(rng.integers(2))
        single.step(a)
        state, reward, ended = table.step(state, np.array([a]), rng)
        assert np.array_equal(state[0], single.state) and reward[0] == 1 and not ended[0]
    table = tasks.PendulumTable()
    state = np.column_stack([rng.uniform(-9, 9, 500), rng.uniform(-8, 8, 500)])
    action = rng.integers(3, size=500)
    new, reward, ended = table.step(state, action, rng)
    theirs = pendulum.advance(state, (action - 1) * 2.0)
    assert np.array_equal(new, theirs[0]) and np.allclose(reward, theirs[1], atol=1e-12)
    assert not ended.any()


def test_mountain_car():
    table = tasks.MountainCarTable()
    new, reward, ended = table.step(np.array([[-0.5, 0.0], [0.49, 0.05], [-1.19, -0.07]]),
                                    np.array([2, 2, 0]), None)
    assert np.isclose(new[0, 1], 0.001 - 0.0025 * np.cos(-1.5)) and np.isclose(new[0, 0], -0.5 + new[0, 1])
    assert ended.tolist() == [False, True, False] and new[2].tolist() == [-1.2, 0.0]
    assert (reward == -1).all()


def test_grid():
    P, R = courier_grid.build()
    table, rng = tasks.GridTable(), np.random.default_rng(3)
    for s in range(courier_grid.LIVE):
        for a in range(4):
            after, reward, ended = table.step(np.full(4000, s), np.full(4000, a), rng)
            share = np.bincount(after, minlength=11) / 4000
            assert np.abs(share - P[s, a]).max() < 0.05
            assert np.array_equal(reward, R[s, a, after]) and np.array_equal(ended, after >= 9)
    # The simple rule is the best policy for gamma 0.9: compare with solving its equations.
    rows = np.arange(9)
    p, r = P[rows, table.BEST[:9]], (P * R).sum(2)
    v = np.append(np.linalg.solve(np.eye(9) - 0.9 * p[:, :9], r[rows, table.BEST[:9]]), [0, 0])
    q = r[:9] + 0.9 * P[:9] @ v
    assert np.array_equal(q.argmax(1), table.BEST[:9]) and np.isclose(v[courier_grid.INDEX[courier_grid.START]], 0.62, atol=0.005)


def test_cells():
    rng = np.random.default_rng(4)
    for kind in tasks.TASKS.values():
        task = kind()
        state = task.start(rng, 300)
        for _ in range(200):
            state, _, ended = task.step(state, rng.integers(task.actions, size=300), rng)
            cell = task.cell(state)
            assert cell.min() >= 0 and cell.max() < task.cells
            state[ended] = task.start(rng, int(ended.sum()))


def test_constant():
    """The correct learner cannot see the constant; the wrong one can."""
    def scores(task, copy, constant):
        return train(task, 50, copy, 0.3, constant, 1500, 6, (5, 5))
    for task, constant in (("Pendulum", 5.0), ("CartPole", -1.0)):
        assert np.array_equal(scores(task, "keeps", 0.0), scores(task, "keeps", constant))
        assert not np.array_equal(scores(task, "stops", 0.0), scores(task, "stops", constant))


def test_same_when_nothing_is_cut():
    a, b = (train("CartPole", 10**9, copy, 0.3, 0.0, 1500, 6, (5, 6)) for copy in ("keeps", "stops"))
    assert np.array_equal(a, b)


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed", name)
