"""The hedge maze: the world, planning with a notebook, and notebooks with mistakes. All exact.

S is the start, F the fountain. Entering F pays 1 and ends the evening. Everything else pays 0.
A notebook is a table: nxt[cell, move] is the cell where that move leads.
"""
import numpy as np

PLAN = ["....S....",
        ".#######.",
        ".#.....#.",
        ".#.###.#.",
        "...#F#...",
        "####.###.",
        "........."]
ROWS, COLS = len(PLAN), len(PLAN[0])
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]              # up, right, down, left
RIGHT, LEFT = 1, 3
cell = lambda row, col: row * COLS + col
S, F, HEDGE, BEFORE = cell(0, 4), cell(4, 4), cell(4, 3), cell(4, 2)
OPEN = [i for i in range(ROWS * COLS) if PLAN[i // COLS][i % COLS] != "#"]
PLACES = [i for i in OPEN if i != F]                    # 39 cells where a move is chosen
GAMMA = 0.95


def notebook(gap=False):
    """The true table. With gap=True the hedge beside F has a gap."""
    nxt = np.zeros((ROWS * COLS, 4), int)
    for i in range(ROWS * COLS):
        for a, (dr, dc) in enumerate(MOVES):
            r, c = i // COLS + dr, i % COLS + dc
            free = 0 <= r < ROWS and 0 <= c < COLS and (PLAN[r][c] != "#" or (gap and cell(r, c) == HEDGE))
            nxt[i, a] = cell(r, c) if free else i
    return nxt


SHUT, WITH_GAP = notebook(), notebook(gap=True)


def plan(nxt, goal=F, opens=0.0, sweeps=600):
    """Value iteration with a notebook. `opens`: chance that the hedge beside F gives way at a push."""
    V = np.zeros(ROWS * COLS)
    after = lambda table: np.where(table == goal, 1.0, GAMMA * V[table])
    for _ in range(sweeps):
        Q = (1 - opens) * after(nxt) + opens * after(WITH_GAP)
        V = Q.max(1)
        V[goal] = 0                                     # the evening is over there
    return V, Q


def walk(Q, nxt=SHUT, start=S, longest=60):
    """Follow the best move of Q in the world `nxt`. Returns the cells visited."""
    path = [start]
    while path[-1] != F and len(path) <= longest:
        path.append(nxt[path[-1], Q[path[-1]].argmax()])
    return path


def swapped(share=1.0, seed=3):
    """Send lines of the notebook to another cell with the same true value. Returns the table and the count."""
    rng, V, nxt, wrong = np.random.default_rng(seed), plan(SHUT)[0], SHUT.copy(), 0
    for i in PLACES:
        for a in range(4):
            twins = [j for j in PLACES if j != SHUT[i, a] and abs(V[j] - V[SHUT[i, a]]) < 1e-12]
            if SHUT[i, a] != F and twins and rng.random() < share:
                nxt[i, a], wrong = rng.choice(twins), wrong + 1
    return nxt, wrong


if __name__ == "__main__":
    V, Q = plan(SHUT)
    lines = 4 * len(PLACES)
    print(f"{len(PLACES)} places, {lines} lines; shortest way {len(walk(Q)) - 1} moves, value at S {V[S]:.4f}")

    false_line = SHUT.copy()
    false_line[BEFORE, RIGHT], false_line[HEDGE] = HEDGE, WITH_GAP[HEDGE]
    V1, Q1 = plan(false_line)
    path = walk(Q1)
    back = len(walk(Q, start=BEFORE)) - 1
    print(f"one false line of {lines}: promised {V1[S]:.4f}, received {0 if path[-1] != F else 1} "
          f"(after {len(path) - 1} moves still at row {path[-1] // COLS + 1}, column {path[-1] % COLS + 1})")
    print(f"line corrected after one push: 10 + 1 + {back} = {11 + back} moves instead of {len(walk(Q)) - 1}")

    nxt, wrong = swapped()
    V2, Q2 = plan(nxt)
    print(f"swapped notebook: {wrong} of {lines} lines wrong, largest change of a move's value "
          f"{np.abs(Q2 - Q)[PLACES].max():.0e}, real walk {len(walk(Q2)) - 1} moves")
    other = cell(4, 1)
    print(f"the same notebook, goal in row 5, column 2: true value {plan(SHUT, other)[0][S]:.4f}, "
          f"it says {plan(nxt, other)[0][S]:.4f}")

    at_F = GAMMA ** 15
    print(f"ending forgotten, paid at F on every move: {at_F / (1 - GAMMA):.2f}; "
          f"paid only on entering again: {at_F / (1 - GAMMA ** 2):.2f}; true {at_F:.3f}")
    print(f"an ending wrongly expected with chance 0.01 at each of 15 moves: {at_F * 0.99 ** 15:.3f}")

    for p in (0.1, 0.18, 0.19, 0.7):
        V3, Q3 = plan(SHUT, opens=p)
        side = "left" if Q3[S, LEFT] > Q3[S, RIGHT] else "right"
        print(f"hedge gives way with chance {p:4}: go {side:5s} value {V3[S]:.4f} (left {Q3[S, LEFT]:.4f})")

    away = np.round(1 + np.log(np.where(V > 0, V, 1)) / np.log(GAMMA)).astype(int)
    print("places within 1, 2, 3, 4, 6 moves of F:", *[sum(away[i] <= m for i in PLACES) for m in (1, 2, 3, 4, 6)])
    steps, near = {BEFORE: 1}, [BEFORE]
    for i in near:                                      # moves needed to use the false line, counted backwards
        for j in PLACES:
            if j not in steps and i in SHUT[j]:
                steps[j] = steps[i] + 1
                near.append(j)
    print("places from which a piece of 1, 2, 3, 5, 10, 20 moves can use the false line:",
          *[sum(n <= k for n in steps.values()) for k in (1, 2, 3, 5, 10, 20)])
