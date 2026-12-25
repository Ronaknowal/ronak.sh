"""Back up states in any order: a corridor, then a repair after one change in a solved world."""
import heapq
import numpy as np


def corridor(order, cells=6):
    """Sure moves towards an exit beside cell 0; each costs 1. Count sweeps until nothing changes."""
    V, sweeps = [0.0] * cells, 0
    while True:
        sweeps, before = sweeps + 1, V[:]
        for s in order:                          # in place: later cells see the new numbers
            V[s] = -1 + (V[s - 1] if s else 0.0)
        if V == before:
            return sweeps, V


def slippery(size=20, slip=0.1):
    """An open square map, exit in the top left corner, 1 per move. Lists of (next state, chance)."""
    step = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    sides = [(2, 3), (2, 3), (0, 1), (0, 1)]
    def land(s, a):
        row, column = s // size + step[a][0], s % size + step[a][1]
        return row * size + column if 0 <= row < size and 0 <= column < size else s
    return [[[(land(s, a), 1 - 2 * slip)] + [(land(s, b), slip) for b in sides[a]] for a in range(4)]
            for s in range(size * size)]


def backup(V, s, moves, cost, gamma):
    return 0.0 if s == 0 else max(-cost[s] + gamma * sum(p * V[t] for t, p in options) for options in moves[s])


def by_sweeps(V, moves, cost, gamma, small):
    V, count = V.copy(), 0
    while True:
        new = np.array([backup(V, s, moves, cost, gamma) for s in range(len(V))])
        count += len(V)
        done, V = np.abs(new - V).max() < small, new
        if done:
            return V, count


def by_queue(V, moves, cost, gamma, small, changed):
    """Always back up the state whose number is most out of date."""
    V, count, sources = V.copy(), 0, [set() for _ in V]
    for s, options in enumerate(moves):
        for option in options:
            for t, _ in option:
                sources[t].add(s)
    queue = []
    def look(s):
        nonlocal count
        count += 1                               # looking costs a backup as well
        gap = abs(backup(V, s, moves, cost, gamma) - V[s])
        if gap >= small:
            heapq.heappush(queue, (-gap, s))
    for s in changed:
        look(s)
    while queue:
        _, s = heapq.heappop(queue)
        new = backup(V, s, moves, cost, gamma)
        count += 1
        if abs(new - V[s]) >= small:
            V[s] = new
            for before in sources[s]:
                look(before)
    return V, count


if __name__ == "__main__":
    print("corridor of 6 cells: far end first", corridor(range(5, -1, -1))[0], "sweeps, exit first",
          corridor(range(6))[0], "sweeps, values", [f"{v:.0f}" for v in corridor(range(6))[1]])
    gamma, small, moves, cost = 0.95, 1e-4, slippery(), np.ones(400)
    V, count = by_sweeps(np.zeros(400), moves, cost, gamma, 1e-10)
    print(f"open map, 400 states, solved from zero: {count:,} backups")
    for name, where in (("far corner", 399), ("beside the exit", 21)):
        new_cost = cost.copy()
        new_cost[where] = 3.0                    # one cell becomes slow
        exact = by_sweeps(V, moves, new_cost, gamma, 1e-10)[0]
        a, sweeps = by_sweeps(V, moves, new_cost, gamma, small)
        b, queue = by_queue(V, moves, new_cost, gamma, small, [where])
        print(f"slow cell {name}: sweeps {sweeps:,} backups, queue {queue:,}; "
              f"largest error {np.abs(a - exact).max():.4f} and {np.abs(b - exact).max():.4f}; "
              f"values that moved by 0.001 or more: {(np.abs(exact - V) >= 1e-3).sum()}")
