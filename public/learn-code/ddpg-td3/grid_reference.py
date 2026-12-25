"""A strong reference for Pendulum: value iteration on a grid, with bilinear interpolation.

201 angles, 161 speeds, 21 torques, gamma 0.99. It is not a proven best: the grid is
finite, and the score adds up 200 rewards without a discount.
"""
import numpy as np

import pendulum as pd

ANGLES, SPEEDS, GAMMA = 201, 161, 0.99
TORQUES = np.linspace(-2, 2, 21)


def look_up(V, state):
    x = (pd.wrap(state[..., 0]) + np.pi) / (2 * np.pi) * (ANGLES - 1)
    y = (state[..., 1] + 8) / 16 * (SPEEDS - 1)
    i, j = np.clip(x.astype(int), 0, ANGLES - 2), np.clip(y.astype(int), 0, SPEEDS - 2)
    a, b = x - i, y - j
    return ((1 - a) * (1 - b) * V[i, j] + a * (1 - b) * V[i + 1, j]
            + (1 - a) * b * V[i, j + 1] + a * b * V[i + 1, j + 1])


def q_values(V, state):
    """Value of every torque of the list: the last axis runs over the torques."""
    out = []
    for torque in TORQUES:
        after, reward = pd.advance(state, torque)
        out.append(reward + GAMMA * look_up(V, after))
    return np.stack(out, -1)


def solve(tolerance=0.01):
    grid = np.stack(np.meshgrid(np.linspace(-np.pi, np.pi, ANGLES), np.linspace(-8, 8, SPEEDS),
                                indexing="ij"), -1)
    moves = [pd.advance(grid, torque) for torque in TORQUES]
    V = np.zeros((ANGLES, SPEEDS))
    for sweep in range(2000):
        new = np.max([reward + GAMMA * look_up(V, after) for after, reward in moves], 0)
        change, V = abs(new - V).max(), new
        if change < tolerance:
            break
    return V, sweep + 1


def policy(V):
    def act(obs, rng):
        state = np.stack([np.arctan2(obs[:, 1], obs[:, 0]), obs[:, 2]], -1).astype(float)
        return TORQUES[q_values(V, state).argmax(-1)]
    return act


if __name__ == "__main__":
    V, sweeps = solve()
    print(f"{sweeps} sweeps")
    print(f"evaluation return, 1,000 episodes: {pd.play(policy(V), 1000, seed=11).mean():.1f}")
    rng = np.random.default_rng(1)
    state = np.stack([rng.uniform(-np.pi, np.pi, 3000), rng.uniform(-8, 8, 3000)], -1)
    q = q_values(V, state)
    print(f"best torque minus worst torque, mean over 3,000 states: {np.ptp(q, -1).mean():.1f}")
    print(f"spread of the best value over the states: {q.max(-1).std():.1f}")
    print(f"share of states in which the best torque is at the limit: {(abs(TORQUES[q.argmax(-1)]) == 2).mean():.2f}")
