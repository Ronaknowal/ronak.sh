"""One graph, many orderings: count them, and see what a BFS ordering keeps.

Run:  python graph_orderings.py      (standard library only)
"""
from itertools import permutations
from math import factorial


def matrix(n, edges, order):
    """Adjacency matrix rows when node order[k] becomes node k."""
    position = {old: new for new, old in enumerate(order)}
    rows = [[0] * n for _ in range(n)]
    for u, v in edges:
        rows[position[u]][position[v]] = rows[position[v]][position[u]] = 1
    return tuple(tuple(r) for r in rows)


def orderings(n, edges, labels):
    """Count orderings, automorphisms and the distinct labelled matrices they give."""
    written = {(tuple(labels[o] for o in order), matrix(n, edges, order)) for order in permutations(range(n))}
    automorphisms = factorial(n) // len(written)
    return factorial(n), automorphisms, len(written)


def bfs_orders(n, edges):
    """Every node order a breadth-first search can produce (any start, any tie order)."""
    neighbours = {i: set() for i in range(n)}
    for u, v in edges:
        neighbours[u].add(v)
        neighbours[v].add(u)
    found = set()

    def grow(order, queue_start):
        if len(order) == n:
            found.add(tuple(order))
            return
        if queue_start == len(order):
            return                                 # disconnected: BFS stops early
        node = order[queue_start]                  # the node being expanded
        fresh = [w for w in neighbours[node] if w not in order]
        for arrangement in permutations(fresh):    # its new neighbours, in any order
            grow(order + list(arrangement), queue_start + 1)

    for start in range(n):
        grow([start], 0)
    return found


def adjacency_vectors(n, edges, order):
    """S_i: which earlier nodes node i connects to, written nearest-first."""
    rows = matrix(n, edges, order)
    return [[rows[i][j] for j in range(i - 1, -1, -1)] for i in range(n)]


def bandwidth(n, edges, order):
    """M: how far back the furthest earlier neighbour of any node lies."""
    reach = 0
    for i, s in enumerate(adjacency_vectors(n, edges, order)):
        if any(s):
            reach = max(reach, max(k + 1 for k, bit in enumerate(s) if bit))
    return reach


if __name__ == "__main__":
    # The running molecule: a ring of three carbons (0, 1, 2), a carbon 3 on atom 0,
    # and an oxygen 4 double-bonded to carbon 3. Bond orders do not change the counts.
    atoms = ["C", "C", "C", "C", "O"]
    edges = [(0, 1), (0, 2), (1, 2), (0, 3), (3, 4)]
    total, automorphisms, distinct = orderings(5, edges, atoms)
    print(f"running molecule: {total} orderings, {automorphisms} automorphisms, {distinct} different matrices")
    print("one ordering, adjacency vectors S_i:", adjacency_vectors(5, edges, [4, 3, 0, 1, 2]))

    for name, n, e in [("path of 4", 4, [(0, 1), (1, 2), (2, 3)]), ("star of 4", 4, [(0, 1), (0, 2), (0, 3)]),
                       ("ring of 4", 4, [(0, 1), (1, 2), (2, 3), (3, 0)]), ("triangle with tail", 4, [(0, 1), (1, 2), (2, 0), (0, 3)]),
                       ("ring of 6", 6, [(i, (i + 1) % 6) for i in range(6)])]:
        t, a, d = orderings(n, e, ["C"] * n)
        print(f"{name:19s} n={n}: {t:4d} orderings / {a:2d} automorphisms = {d:3d} matrices")

    bfs = bfs_orders(5, edges)
    every = list(permutations(range(5)))
    bfs_matrices = {matrix(5, edges, o) for o in bfs}
    print(f"running molecule: {len(bfs)} BFS orders of {len(every)}, giving {len(bfs_matrices)} different matrices of {distinct}")
    print("largest M over BFS orders:", max(bandwidth(5, edges, o) for o in bfs),
          " over all orders:", max(bandwidth(5, edges, o) for o in every))

    ring = [(i, (i + 1) % 10) for i in range(10)]
    print("ring of 10, BFS orders:", len(bfs_orders(10, ring)),
          " largest M under BFS:", max(bandwidth(10, ring, o) for o in bfs_orders(10, ring)),
          " M for the order 0, 2, 4, ..., 1, 3, ...:", bandwidth(10, ring, [0, 2, 4, 6, 8, 1, 3, 5, 7, 9]))
