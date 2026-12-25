"""Scores of simple policies on the 50 evaluation starts of compare.py."""
import numpy as np

import pendulum
from many_sac import PendulumWorld, RoomsWorld
from rooms import k_rule


def play(world, policy):
    state, total, rng = world.start(np.random.default_rng(999), 50), 0.0, np.random.default_rng(1)
    for _ in range(world.limit):
        state, reward = world.advance(state, policy(state, rng))
        total = total + reward
    return total.mean()


if __name__ == "__main__":
    p, r = PendulumWorld(), RoomsWorld()
    print("Pendulum: random torque {:.0f}, no torque {:.0f}, hand rule {:.0f}".format(
        play(p, lambda s, rng: rng.uniform(-2, 2, (50, 1))), play(p, lambda s, rng: np.zeros((50, 1))),
        play(p, lambda s, rng: pendulum.hand_rule(pendulum.observe(s))[..., None])))
    print("four rooms: random actions {:.2f}, doing nothing {:.2f}, best -k*s rule {:.2f}".format(
        play(r, lambda s, rng: rng.uniform(-1, 1, s.shape)), play(r, lambda s, rng: 0 * s), play(r, k_rule())))
