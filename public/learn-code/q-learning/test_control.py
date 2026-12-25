"""Checks for the programs of this folder: python test_control.py"""
import numpy as np
import cliff
import courier_grid
import many_runs
from td_control import choose, expected_sarsa, q_learning, sarsa, train, train_double

UP, DOWN, LEFT, RIGHT = range(4)


class Script:
    """A tiny world that replays a fixed list of steps: (next state, reward, terminated, truncated)."""

    def __init__(self, first, steps):
        self.first, self.steps = first, steps

    def reset(self, seed=None):
        self.t = 0
        return self.first, {}

    def step(self, action):
        self.t += 1
        return (*self.steps[self.t - 1], {})


def test_a_fall_does_not_end_the_episode():
    env = cliff.Cliff()
    env.reset()
    assert env.step(RIGHT) == (cliff.number((3, 0)), -100.0, False, False, {})
    assert env.step(UP) == (cliff.number((2, 0)), -1.0, False, False, {})


def test_the_goal_ends_it_and_a_limit_only_cuts_it():
    env = cliff.Cliff(step_limit=13)
    env.reset()
    for action in [UP] + [RIGHT] * 11:
        assert env.step(action)[2:4] == (False, False)
    assert env.step(DOWN)[2:4] == (True, False)              # step 13 reaches the goal: an ending
    env = cliff.Cliff(step_limit=3)
    env.reset()
    env.step(UP), env.step(UP)
    assert env.step(UP)[2:4] == (False, True)
    try:
        env.step(UP)
        raise AssertionError("a step after the end was accepted")
    except RuntimeError:
        pass


def one_update(terminated, truncated, rule):
    """All values of the next state are 5: which target did the update use?"""
    here, there, Q = 0, 1, np.zeros((cliff.STATES, 4))
    Q[there] = 5.0
    env = Script(here, [(there, -100.0, terminated, truncated)])
    train(rule, env, 1, 1.0, 0.1, np.random.default_rng(0), Q=Q)
    return Q[here].min()


def test_the_next_value_is_dropped_only_after_a_real_ending():
    for rule in (sarsa, expected_sarsa, q_learning):
        assert np.isclose(one_update(True, False, rule), -100.0)
        assert np.isclose(one_update(False, True, rule), -95.0)


def test_the_average_of_sarsas_targets_is_expected_sarsas():
    q, epsilon = np.array([-9.0, -101.0, -11.0, -8.0]), 0.1
    chance = np.where(q == q.max(), 1 - epsilon, 0) + epsilon / 4
    average = sum(chance[a] * sarsa(q, a, epsilon) for a in range(4))
    assert np.isclose(average, expected_sarsa(q, None, epsilon))
    drawn = np.bincount([choose(q, epsilon, rng) for rng in [np.random.default_rng(0)] for _ in range(40_000)], minlength=4)
    assert np.allclose(drawn / 40_000, chance, atol=0.005)


def test_without_exploration_the_three_targets_agree():
    q = np.array([-9.0, -101.0, -11.0, -8.0])
    assert sarsa(q, RIGHT, 0.0) == expected_sarsa(q, None, 0.0) == q_learning(q, None, 0.0) == -8.0


def test_q_eps_is_q_star_of_the_changed_world():
    """Mix the random move into the world, then solve with a plain maximum."""
    after, reward, ends = cliff.build()
    epsilon, q = 0.1, np.zeros((cliff.STATES, 4))
    for _ in range(5000):                                     # q[s, a]: a is meant, a random move may replace it
        v = np.where(ends, 0.0, q.max(axis=1)[after])
        meant = reward + v
        q = (1 - epsilon) * meant + epsilon * meant.mean(axis=1, keepdims=True)
    Q = cliff.best_q(epsilon)
    v_eps = (1 - epsilon) * Q.max(axis=1) + epsilon * Q.mean(axis=1)
    assert np.allclose(q.max(axis=1)[cliff.LIVE], v_eps[cliff.LIVE])


def test_no_exploring_policy_beats_q_eps():
    rng, epsilon = np.random.default_rng(1), 0.1
    top = cliff.expected_return(cliff.epsilon_greedy(cliff.best_q(epsilon), epsilon))
    for row in cliff.ROADS.values():
        for _ in range(30):
            Q = cliff.road(row) + rng.normal(0, 0.8, (cliff.STATES, 4))
            assert cliff.expected_return(cliff.epsilon_greedy(Q, epsilon)) <= top + 1e-9


def test_both_loops_learn_the_same():
    """The one-run loop and the many-run loop use different random numbers: compare averages."""
    for rule, name in ((sarsa, "SARSA"), (expected_sarsa, "expected SARSA"), (q_learning, "Q-learning")):
        slow = [np.mean(train(rule, cliff.Cliff(), 60, 0.5, 0.1, np.random.default_rng(i))[1]) for i in range(40)]
        fast = many_runs.train(name, 400, 60, np.random.default_rng(9), 0.5, 0.1)[1].mean(axis=1)
        error = np.hypot(np.std(slow) / 40 ** 0.5, np.std(fast) / 400 ** 0.5)
        assert abs(np.mean(slow) - fast.mean()) < 4 * error, name


def test_in_double_q_learning_one_table_names_and_the_other_values():
    seen = set()
    for seed in range(20):
        Q = np.zeros((2, cliff.STATES, 4))
        Q[0, 1], Q[1, 1] = [1, 9, 2, 3], [7, 4, 5, 6]        # table 0 names action 1, table 1 action 0
        train_double(Script(0, [(1, 0.0, False, True)]), 1, 1.0, 0.1, np.random.default_rng(seed), Q=Q)
        changed = int(np.abs(Q[1, 0]).max() > 0)
        assert Q[changed, 0].max() == (4.0 if changed == 0 else 1.0) and np.abs(Q[1 - changed, 0]).max() == 0
        seen.add(changed)
    assert seen == {0, 1}


def test_the_parallel_double_loop_agrees_with_the_single_one():
    slow = [np.mean(train_double(cliff.Cliff(), 60, 0.5, 0.1, np.random.default_rng(i))[1]) for i in range(40)]
    fast = many_runs.train("double Q-learning", 400, 60, np.random.default_rng(9), 0.5, 0.1)[1].mean(axis=1)
    assert abs(np.mean(slow) - fast.mean()) < 4 * np.hypot(np.std(slow) / 40 ** 0.5, np.std(fast) / 400 ** 0.5)


def test_the_courier_grid_is_the_shared_one():
    P, R = courier_grid.build()
    assert P.shape == R.shape == (11, 4, 11) and np.allclose(P.sum(axis=2), 1)


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("passed:", name[5:].replace("_", " "))
