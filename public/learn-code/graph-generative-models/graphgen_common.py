"""Shared pieces of the graph-generation programmes: toy molecules and their checks.

A toy molecule is a pair (atoms, bonds):
  atoms  list of element symbols, one per heavy atom, e.g. ["C", "C", "O"]
  bonds  dict {(i, j): order} with i < j and order 1 (single) or 2 (double)

Hydrogens are implicit: they fill whatever valence the heavy-atom bonds leave free.
"""
from itertools import permutations

ELEMENTS = ["C", "N", "O"]                 # node categories
VALENCE = {"C": 4, "N": 3, "O": 2}         # most bonds each element can make
BOND_NAMES = ["none", "single", "double"]  # edge categories: index = bond order


def bond_sum(atoms, bonds):
    """Total bond order at every atom."""
    total = [0] * len(atoms)
    for (i, j), order in bonds.items():
        total[i] += order
        total[j] += order
    return total


def connected(n, bonds):
    """Is every atom reachable from atom 0?"""
    if n == 0:
        return False
    neighbours = {i: set() for i in range(n)}
    for i, j in bonds:
        neighbours[i].add(j)
        neighbours[j].add(i)
    seen, stack = {0}, [0]
    while stack:
        for j in neighbours[stack.pop()] - seen:
            seen.add(j)
            stack.append(j)
    return len(seen) == n


def problems(atoms, bonds):
    """Reasons a toy molecule is invalid; an empty list means valid."""
    found = []
    for i, (element, used) in enumerate(zip(atoms, bond_sum(atoms, bonds))):
        if used > VALENCE[element]:
            found.append(f"atom {i} ({element}) has {used} bonds, at most {VALENCE[element]} allowed")
    if not connected(len(atoms), bonds):
        found.append("not connected")
    return found


def is_valid(atoms, bonds):
    return not problems(atoms, bonds)


def matrix_key(atoms, bonds):
    """The molecule exactly as written: atom list and upper triangle of the bond matrix."""
    n = len(atoms)
    return (tuple(atoms), tuple(bonds.get((i, j), 0) for i in range(n) for j in range(i + 1, n)))


def canonical_key(atoms, bonds):
    """The same key for every relabelling of one molecule.

    Try every order of the atoms and keep the smallest written form. With at most
    6 atoms this is at most 720 orders, small enough to do exactly.
    """
    n = len(atoms)
    best = None
    for order in permutations(range(n)):          # order[k] = old index of new atom k
        new_atoms = tuple(atoms[old] for old in order)
        if best is not None and new_atoms > best[0]:
            continue                               # cannot beat the best atom list
        new_bonds = []
        for a in range(n):
            for b in range(a + 1, n):
                i, j = sorted((order[a], order[b]))
                new_bonds.append(bonds.get((i, j), 0))
        key = (new_atoms, tuple(new_bonds))
        if best is None or key < best:
            best = key
    return best


def from_key(key):
    """Turn a key back into (atoms, bonds)."""
    atoms, upper = list(key[0]), key[1]
    n, bonds, k = len(atoms), {}, 0
    for i in range(n):
        for j in range(i + 1, n):
            if upper[k]:
                bonds[(i, j)] = upper[k]
            k += 1
    return atoms, bonds


def formula(atoms, bonds):
    """Molecular formula with implicit hydrogens, e.g. C2H6O."""
    hydrogens = sum(VALENCE[e] - used for e, used in zip(atoms, bond_sum(atoms, bonds)))
    parts = []
    for element in ["C", "H", "N", "O"]:
        count = hydrogens if element == "H" else atoms.count(element)
        if count:
            parts.append(element + (str(count) if count > 1 else ""))
    return "".join(parts)


def degrees(atoms, bonds):
    """Number of bonded neighbours of every atom (bond order ignored)."""
    d = [0] * len(atoms)
    for i, j in bonds:
        d[i] += 1
        d[j] += 1
    return d


def ring_count(atoms, bonds):
    """Independent rings: edges - atoms + connected pieces (here one piece)."""
    return len(bonds) - len(atoms) + 1
