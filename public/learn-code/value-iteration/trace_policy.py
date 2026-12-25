"""Policy iteration on the courier grid: evaluate, improve, and the staircase behind the proof."""
import numpy as np
from courier_grid import ACTIONS, CELLS, LIVE, build
from solvers import action_values, evaluate, policy_iteration

P, R = build()
r = (P * R).sum(axis=2)[:LIVE]
P = P[:LIVE, :, :LIVE]
gamma, start, s = 0.9, CELLS.index((2, 0)), np.arange(LIVE)
RIGHT = np.full(LIVE, ACTIONS.index("right"))


def show(values, moves):
    for row in range(3):
        line = []
        for column in range(4):
            cell = (row, column)
            if cell in CELLS:
                i = CELLS.index(cell)
                line.append(f"{values[i]:7.2f} {ACTIONS[moves[i]]:5s}")
            else:
                line.append(f"{'wall' if cell == (1, 1) else 'end':>7s}      ")
        print("  " + " ".join(line).rstrip())


if __name__ == "__main__":
    print("SWEEPS that evaluate 'always right', value at the start (2, 0)")
    v = evaluate(RIGHT, P, r, gamma)
    V = np.zeros(LIVE)
    for k in range(1, 101):
        V = action_values(V, P, r, gamma)[s, RIGHT]
        if k in (1, 2, 5, 20, 50, 100):
            print(f"  after {k:3d}: {V[start]:7.3f}   largest error in any cell {np.abs(V - v).max():.5f}")

    print("\nPOLICY ITERATION from 'always right'")
    pi, best, history = policy_iteration(RIGHT, P, r, gamma)
    for k, (moves, values) in enumerate(history):
        changed = "" if k == 0 else f", arrows changed: {(moves != history[k - 1][0]).sum()}"
        print(f" evaluation {k + 1}{changed}")
        show(values, moves)
    Q = action_values(history[0][1], P, r, gamma)
    print(" action values at (1, 2) in the first round:",
          ", ".join(f"{a} {q:.2f}" for a, q in zip(ACTIONS, Q[CELLS.index((1, 2))])))

    print("\nSTAIRCASE at the start: n steps of the new policy, then the old one for ever")
    u, row = history[0][1], []
    for n in range(41):
        row.append(u[start])
        rises = action_values(u, P, r, gamma)[s, history[1][0]]
        assert (rises >= u - 1e-12).all()
        u = rises
    print("  n = 0 to 7:", " ".join(f"{x:.2f}" for x in row[:8]), f"  n = 40: {row[40]:.2f}")
