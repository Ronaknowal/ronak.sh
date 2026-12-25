"""The four fields: a sheepdog, hedges, four gates, two goals and the whistles. The other programs import this file."""
from collections import deque
import numpy as np

MAP = """
###############
#D.....#......#
#......#......#
#......#......#
#......n......#
#......#......#
####w########e#
#......#......#
#......#......#
#......#..T...#
#......s......#
#......#......#
###############
""".strip().split("\n")                       # D: start, T: trough, n w e s: gates
MOVES = [(-1, 0), (1, 0), (0, -1), (0, 1)]    # up, down, left, right
GAMMA = 0.95
CUT = 300                                     # a walk is cut after this many steps

cells = [(r, c) for r, row in enumerate(MAP) for c, x in enumerate(row) if x != "#"]
index = {cell: i for i, cell in enumerate(cells)}
S = len(cells)
PLACE = {x: index[r, c] for r, row in enumerate(MAP) for c, x in enumerate(row) if x in "DTnwes"}
START, TROUGH, GATE = PLACE["D"], PLACE["T"], PLACE["s"]
# NEXT[s, a]: where move a leads from cell s. A move into a hedge leaves the dog where it is.
NEXT = np.array([[index.get((r + dr, c + dc), index[r, c]) for dr, dc in MOVES] for r, c in cells])
NEIGHBOURS = {"n": ("north-west", "north-east"), "w": ("north-west", "south-west"),
              "e": ("north-east", "south-east"), "s": ("south-west", "south-east")}


def field(s):
    """Name of the field of a cell, or the letter of a gate."""
    r, c = cells[s]
    return MAP[r][c] if MAP[r][c] in "nwes" else ("north" if r < 6 else "south") + ("-west" if c < 7 else "-east")


def distances(goal):
    """Steps from every cell to the goal along the shortest way."""
    d, queue = np.full(S, -1), deque([goal])
    d[goal] = 0
    while queue:
        z = queue.popleft()
        for s in range(S):
            if d[s] < 0 and z in NEXT[s]:
                d[s] = d[z] + 1
                queue.append(s)
    return d


class Option:
    """Where it may start, what it does in a cell, and where it ends. Inner policy and ending are certain here."""

    def __init__(self, name, start, policy, ends):
        self.name, self.start, self.policy, self.ends = name, set(start), policy, ends

    def run(self, s, goal=None):
        """Run from s to the end. Returns the last cell and the number of steps k."""
        k = 0
        while True:
            s, k = NEXT[s, self.policy[s]], k + 1
            if s == goal or self.ends[s]:
                return s, k


def go_to(name, target, start):
    d = distances(target)
    policy = [min(range(4), key=lambda a: d[NEXT[s, a]]) for s in range(S)]
    return Option(name, set(start) - {target}, policy, [s == target for s in range(S)])


def gate_whistles():
    """Eight options: from a field, or from its other gate, go to one of its gates."""
    out = []
    for gate, fields in NEIGHBOURS.items():
        for f in fields:
            other = next(g for g, fs in NEIGHBOURS.items() if f in fs and g != gate)
            out.append(go_to(f"{f} to gate {gate}", PLACE[gate], [s for s in range(S) if field(s) == f] + [PLACE[other]]))
    return out


def place_whistles(places):
    """One option per field: go to a given place in it, from the field or from one of its gates."""
    return [go_to(f"{f} to {p}", index[p], [s for s in range(S) if field(s) == f or f in NEIGHBOURS.get(field(s), ())])
            for f, p in places.items()]


def corner_whistles():
    return place_whistles({"north-west": (1, 6), "north-east": (1, 8), "south-west": (11, 1), "south-east": (11, 13)})


def keep_going():
    """Four options: walk in one direction until the hedge."""
    return [Option(f"keep going {name}", [s for s in range(S) if NEXT[s, a] != s], [a] * S, [NEXT[s, a] == s for s in range(S)])
            for a, name in enumerate(("up", "down", "left", "right"))]


if __name__ == "__main__":
    whistles = gate_whistles()
    print(f"{S} cells, {len(whistles)} whistles")
    for name, goal in (("gate s", GATE), ("trough", TROUGH)):
        print(f"from D to {name}: {distances(goal)[START]} steps, value of the start {GAMMA ** (distances(goal)[START] - 1):.4f}")
    first = next(o for o in whistles if o.name == "north-west to gate w")
    print("the whistle", first.name, "from D ends in", cells[first.run(START)[0]], "after", first.run(START)[1], "steps")
