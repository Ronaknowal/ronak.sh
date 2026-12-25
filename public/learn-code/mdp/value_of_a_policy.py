"""Value of a fixed policy on the courier grid: solve exactly, then simulate."""
import numpy as np
from courier_grid import ACTIONS, CELLS, INDEX, LIVE, START, STATES, CourierGrid, build

GAMMA = 0.9
UP, DOWN, LEFT, RIGHT = range(4)
TOP_ROUTE = np.array([RIGHT, RIGHT, RIGHT, UP, UP, UP, RIGHT, UP, LEFT])
BOTTOM_ROUTE = TOP_ROUTE.copy()
BOTTOM_ROUTE[INDEX[START]] = RIGHT


def value_of(pi, P, R, gamma=GAMMA):
    """pi[s, a] is the chance of action a in cell s. Returns v_pi and q_pi."""
    r = (P * R).sum(axis=2)                                   # r(s, a)
    P_pi = np.einsum("sa,sat->st", pi, P[:LIVE])              # average over actions
    r_pi = (pi * r[:LIVE]).sum(axis=1)
    v = np.zeros(len(P))                                      # the two endings keep 0
    v[:LIVE] = np.linalg.solve(np.eye(LIVE) - gamma * P_pi[:, :LIVE], r_pi)
    return v, r + gamma * P @ v


def always(moves):
    return np.eye(4)[moves]


def simulate(moves, episodes, seed, limit=10_000):
    env = CourierGrid()
    state, _ = env.reset(seed=seed)
    returns, pits, steps = np.zeros(episodes), 0, 0
    for i in range(episodes):
        discount = 1.0
        for _ in range(limit):
            state, reward, terminated, truncated, _ = env.step(moves[state])
            returns[i] += discount * reward
            discount *= GAMMA
            steps += 1
            if terminated or truncated:
                break
        else:
            raise RuntimeError("an episode reached the step limit")
        pits += STATES[state] == (1, 3)
        state, _ = env.reset()
    return returns, pits / episodes, steps / episodes


def show(v):
    for row in range(3):
        cells = [f"{v[INDEX[row, c]]:7.2f}" if (row, c) in CELLS else
                 ("   wall" if (row, c) == (1, 1) else "    end") for c in range(4)]
        print("  " + "".join(cells))


if __name__ == "__main__":
    P, R = build()
    policies = {"top route": always(TOP_ROUTE), "bottom route": always(BOTTOM_ROUTE),
                "random moves": np.full((LIVE, 4), 0.25)}
    s = INDEX[START]
    for name, pi in policies.items():
        v, q = value_of(pi, P, R)
        print(f"{name}: v_pi")
        show(v)
        print("  q_pi at the start: " + ", ".join(f"{a} {x:.2f}" for a, x in zip(ACTIONS, q[s])))

    episodes = 100_000
    print(f"\n{episodes:,} simulated episodes from the start")
    for name, moves in (("top route", TOP_ROUTE), ("bottom route", BOTTOM_ROUTE)):
        v, _ = value_of(always(moves), P, R)
        returns, pit, steps = simulate(moves, episodes, seed=1)
        error = returns.std(ddof=1) / np.sqrt(episodes)
        print(f"  {name}: average return {returns.mean():.3f} (standard error {error:.3f}), "
              f"solved value {v[s]:.3f}")
        print(f"    pit in {100 * pit:.1f}% of episodes, {steps:.2f} moves on average")
