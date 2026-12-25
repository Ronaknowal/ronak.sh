"""Checks of the maze, the learners, the growth of errors and the pendulum model: python test_model_based.py"""
import numpy as np
import torch

import dyna
from maze import BEFORE, F, GAMMA, HEDGE, PLACES, RIGHT, S, SHUT, WITH_GAP, plan, swapped, walk
from pendulum import advance, observe
from pendulum_model import LearnedModel, TrueModel, draw_starts
from pendulum_model import plan as search


def test_maze():
    V, Q = plan(SHUT)
    assert len(PLACES) == 39 and len(walk(Q)) == 17 and abs(V[S] - GAMMA**15) < 1e-12
    assert (SHUT != WITH_GAP)[PLACES].sum() == 1 and WITH_GAP[BEFORE, RIGHT] == HEDGE      # one line differs
    assert abs(plan(WITH_GAP)[0][S] - GAMMA**11) < 1e-12
    nxt, wrong = swapped()
    assert wrong == (nxt != SHUT)[PLACES].sum() and np.abs(plan(nxt)[1] - Q)[PLACES].max() < 1e-12


def test_same_walk_until_first_arrival():
    arms = [dyna.learn(source, n, np.full(6, 0.1), np.full(6, 0.1), range(6), 700) for source, n in
            (("none", 0), ("last", 5), ("replay", 5))]
    assert all((a[1] == arms[0][1]).all() for a in arms) and (arms[0][1] > 0).any()
    # before the first arrival no value is above zero, with or without paper updates
    early = arms[0][1] < 0
    assert all((a[0][:, early] == 0).all() for a in arms)


def test_greedy_value():
    rng, Q = np.random.default_rng(0), plan(SHUT)[1]
    tables = np.stack([Q, rng.random(Q.shape)])
    got = dyna.greedy_value(tables, 0.0)
    path = walk(tables[1], longest=40)
    assert abs(got[0] - GAMMA**15) < 1e-12 and abs(got[1] - (GAMMA ** (len(path) - 2) if path[-1] == F else 0)) < 1e-12
    V, Q = plan(SHUT, opens=0.7)
    assert abs(dyna.greedy_value(Q[None], 0.7)[0] - V[S]) < 1e-3


def test_good_step():
    checks = np.array([0, 1, 1, 0, 1, 1, 1, 1, 1, 0.0])[:, None]
    assert dyna.good_step(checks, 1.0)[0] == 500 and dyna.good_step(checks[:8], 1.0)[0] == -1


def test_true_model_is_the_pendulum():
    state, push = draw_starts(np.random.default_rng(1), 50), np.linspace(-2, 2, 50)
    nxt, reward = advance(state, push)
    got, r = TrueModel().step(torch.tensor(observe(state).T), torch.tensor(push, dtype=torch.float32))
    assert np.abs(got.numpy().T - observe(nxt)).max() < 1e-4 and np.abs(r.numpy() - reward).max() < 1e-4


def test_learned_model_stays_on_the_circle_and_ends_nothing():
    model = LearnedModel(0, 20)
    state, push = draw_starts(np.random.default_rng(2), 300), np.random.default_rng(3).uniform(-2, 2, 300)
    nxt, reward = advance(state, push)
    model.moves.append(np.concatenate([observe(state), push[:, None], observe(nxt) - observe(state), reward[:, None]], 1))
    model.fit()
    with torch.no_grad():
        obs, _ = model.step(torch.tensor(observe(state).T), torch.tensor(push, dtype=torch.float32))
    assert abs((obs[:2] ** 2).sum(0) - 1).max() < 1e-5 and obs[2].abs().max() <= 8 and model.imagined == 300


def test_search_prefers_the_better_push():
    class Toy:                                          # reward: how close the push is to 1
        def step(self, obs, push):
            return obs, -(push - 1) ** 2
    middle, _ = search(Toy(), np.zeros((3, 3)), np.zeros((3, 4)), np.random.default_rng(0))
    assert np.abs(middle - 1).max() < 0.5


def test_starts_are_shared_with_sac():
    from many_sac import WORLDS
    world = WORLDS["pendulum"]
    world = world() if isinstance(world, type) else world
    a, b = world.start(np.random.default_rng(4242), 50), draw_starts(np.random.default_rng(4242), 50)
    assert (a == b).all() and (a[:20] == draw_starts(np.random.default_rng(4242), 20)).all()


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test()
            print("ok", name)
