"""Four small tasks cut into table cells, for many independent runs at once.

Row i of every array belongs to run i. A task offers
    state = task.start(rng, count)
    state, reward, terminated = task.step(state, action, rng)
    cell = task.cell(state)          # the row of the learner's table
The time limits live in the learner and in the test, not in the tasks.

CartPole uses the physics of cartpole.py. Pendulum uses the physics of
pendulum.py, but offers only three torques (-2, 0, 2) and a table of
21 x 21 cells. The grid uses the arrays of courier_grid.py.
"""
import numpy as np

import cartpole
import courier_grid
import pendulum

DEGREE = np.pi / 180


class CartPoleTable:
    """162 cells, in the style of Barto, Sutton and Anderson (1983)."""
    cells, actions, gamma, test_limit = 162, 2, 0.99, 500

    def start(self, rng, count):
        return rng.uniform(-cartpole.START, cartpole.START, (count, 4))

    def step(self, state, action, rng):
        state = cartpole.advance(state, action)
        return state, np.ones(len(state)), cartpole.fallen(state)

    def cell(self, state):
        x, x_speed, angle, spin = state.T
        return (np.digitize(x, [-0.8, 0.8]) + 3 * np.digitize(x_speed, [-0.5, 0.5])
                + 9 * np.digitize(angle, np.array([-6, -1, 0, 1, 6]) * DEGREE)
                + 54 * np.digitize(spin, np.array([-50, 50]) * DEGREE))

    def rule(self, state):
        return cartpole.hand_rule(state)


class PendulumTable:
    cells, actions, gamma, test_limit = 21 * 21, 3, 0.95, 200

    def start(self, rng, count):
        return np.stack([rng.uniform(-np.pi, np.pi, count), rng.uniform(-1, 1, count)], axis=1)

    def step(self, state, action, rng):
        torque, angle, speed = (action - 1) * 2.0, pendulum.wrap(state[:, 0]), state[:, 1]
        # pendulum.py's reward, multiplied out in the order that repeats our saved scores
        reward = -(angle * angle + 0.1 * speed * speed + 0.001 * torque * torque)
        return pendulum.advance(state, torque)[0], reward, np.zeros(len(state), bool)

    def cell(self, state):
        turn = ((state[:, 0] + np.pi) % (2 * np.pi)) / (2 * np.pi)
        speed = (state[:, 1] + 8) / 16
        return (21 * np.clip((turn * 21).astype(int), 0, 20)
                + np.clip((speed * 21).astype(int), 0, 20))

    def rule(self, state):
        return np.sign(np.round(pendulum.hand_rule(pendulum.observe(state)))).astype(int) + 1


class MountainCarTable:
    """Gymnasium's documented equations: a car too weak to climb straight out."""
    cells, actions, gamma, test_limit = 20 * 20, 3, 0.99, 1000

    def start(self, rng, count):
        return np.stack([rng.uniform(-0.6, -0.4, count), np.zeros(count)], axis=1)

    def step(self, state, action, rng):
        place, speed = state.T
        speed = np.clip(speed + (action - 1) * 0.001 - 0.0025 * np.cos(3 * place), -0.07, 0.07)
        place = np.clip(place + speed, -1.2, 0.6)
        speed = np.where((place <= -1.2) & (speed < 0), 0, speed)
        return (np.stack([place, speed], axis=1), -np.ones(len(state)),
                (place >= 0.5) & (speed >= 0))

    def cell(self, state):
        place, speed = (state[:, 0] + 1.2) / 1.8, (state[:, 1] + 0.07) / 0.14
        return (20 * np.clip((place * 20).astype(int), 0, 19)
                + np.clip((speed * 20).astype(int), 0, 19))

    def rule(self, state):
        return np.where(state[:, 1] >= 0, 2, 0)          # push the way it already moves


class GridTable:
    """The courier grid; a state is the number of a cell."""
    cells, actions, gamma, test_limit = 11, 4, 0.9, 100
    BEST = np.array([3, 3, 3, 0, 0, 0, 3, 0, 2, 0, 0])   # best moves for gamma 0.9

    def __init__(self):
        P, self.R = courier_grid.build()
        running = P.cumsum(axis=2)
        self.marks = running / running[:, :, -1:]

    def start(self, rng, count):
        return np.full(count, courier_grid.INDEX[courier_grid.START])

    def step(self, state, action, rng):
        after = (self.marks[state, action] <= rng.random(len(state))[:, None]).sum(1)
        return after, self.R[state, action, after], after >= courier_grid.LIVE

    def cell(self, state):
        return state

    def rule(self, state):
        return self.BEST[state]


TASKS = {"CartPole": CartPoleTable, "Pendulum": PendulumTable,
         "Mountain Car": MountainCarTable, "Grid": GridTable}


def evaluate(task, choose, runs, rng, episodes=10):
    """Evaluation return of each run: mean over `episodes` episodes, exploration
    off, original rewards, at most task.test_limit steps."""
    total = np.zeros((episodes, runs))
    for k in range(episodes):
        state, playing = task.start(rng, runs), np.ones(runs, bool)
        for _ in range(task.test_limit):
            state, reward, terminated = task.step(state, choose(state), rng)
            total[k] += reward * playing
            playing &= ~terminated
            if not playing.any():
                break
    return total.mean(0)


if __name__ == "__main__":
    print("mean evaluation return of 2,000 episodes")
    for name, kind in TASKS.items():
        task, rng = kind(), np.random.default_rng(8)
        random = evaluate(task, lambda s: rng.integers(task.actions, size=len(s)), 2000, rng, 1)
        rule = evaluate(task, task.rule, 2000, rng, 1)
        print(f"{name:13s} random moves {random.mean():8.1f}   simple rule {rule.mean():8.1f}")
