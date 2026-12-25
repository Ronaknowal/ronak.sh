"""Planning with moves and whistles: the work it takes, and the best plan that each program allows."""
import numpy as np
from fields import GAMMA, GATE, NEXT, PLACE, S, START, TROUGH, cells, corner_whistles, distances, gate_whistles, index


def choices(goal, options, moves=True):
    """For each cell a list of (discounted reward, discount on the next value, next cell)."""
    table = [[] for _ in range(S)]
    for s in range(S):
        if s == goal:
            continue
        if moves:
            table[s] += [(float(z == goal), GAMMA * (z != goal), z) for z in NEXT[s]]
        for o in options:
            if s in o.start:
                z, k = o.run(s, goal)
                table[s].append((GAMMA ** (k - 1) * (z == goal), GAMMA ** k * (z != goal), z))
    return table


def plan(table, first=0.0):
    """Sweeps until every value is final. The last sweep, which only finds that nothing changes, is not counted."""
    v, sweeps = np.full(S, first), 0
    v[[s for s in range(S) if not table[s]]] = 0
    while True:
        new = np.array([max((r + m * v[z] for r, m, z in row), default=0.0) for row in table])
        if np.abs(new - v).max() < 1e-12:
            return v, sweeps
        v, sweeps = new, sweeps + 1


if __name__ == "__main__":
    gates, corners = gate_whistles(), corner_whistles()
    print(f"cells in the inner plans of the whistles: {sum(len(o.start) for o in gates)}")
    for name, goal in (("trough", TROUGH), ("gate s", GATE)):
        print(f"\ngoal: {name}, {distances(goal)[START]} steps from D")
        true = plan(choices(goal, []))[0]
        for label, options, moves, first in (("moves", [], True, 0), ("moves and gates", gates, True, 0), ("gates only", gates, False, 0),
                                             ("moves and corners", corners, True, 0), ("moves, start at 1", [], True, 1),
                                             ("moves and gates, start at 1", gates, True, 1)):
            table = choices(goal, options, moves)
            v, sweeps = plan(table, first)
            size = sum(map(len, table))
            note = "" if np.allclose(v, true) else f"   wrong value in {int((~np.isclose(v, true)).sum())} cells, start {v[START]:.4f}"
            print(f"  {label:28s}{sweeps:3d} sweeps x {size} choices = {sweeps * size:6,d}{note}")

    # What each program allows, in steps to the trough
    trough, d = distances(TROUGH), {g: distances(PLACE[g]) for g in "nwes"}
    after = {g: trough[PLACE[g]] for g in "nw"}
    west = [s for s in range(S) if cells[s][0] < 6 and cells[s][1] < 7]
    nearest = {s: min("nw", key=lambda g: d[g][s]) for s in west}
    longer = [s for s in west if d[nearest[s]][s] + after[nearest[s]] > trough[s]]
    trees = [index[3, 3], index[9, 3]]                   # the trees of the two fields on the way by gate w
    to = [distances(t) for t in trees]
    def by_trees(s):
        return to[0][s] + d["w"][trees[0]] + to[1][PLACE["w"]] + d["s"][trees[1]] + trough[PLACE["s"]]
    s = index[3, 5]
    print(f"\nfrom row 3, column 5 to the trough: best {trough[s]}, nearest gate first {d[nearest[s]][s] + after[nearest[s]]}, by the trees {by_trees(s)}")
    print(f"the nearest gate costs 2 steps or more from {len(longer)} of the {len(west)} cells of the first field")
    print(f"from D: best {trough[START]}, by the trees {by_trees(START)}")

    # Plan: at a gate call "to the tree", anywhere else call the next gate. Keep each command, or ask again after every step.
    w, s_gate = PLACE["w"], PLACE["s"]
    keep = d["w"][START] + to[1][w] + d["s"][trees[1]] + trough[s_gate]
    below = NEXT[w, 1]                                   # the first cell behind gate w, one step towards the tree
    again = d["w"][START] + 1 + d["s"][below] + trough[s_gate]
    print(f"commands kept: {keep} steps; asked again after every step: {again} steps")
