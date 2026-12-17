"""Build the toy-molecule dataset: every valid molecule with 2 to 5 heavy atoms.

Heavy atoms are C, N or O; bonds are single or double; hydrogens are implicit.
A molecule is valid when it is connected and no atom exceeds its valence.
Every molecule is stored once, in its canonical form, then split 80/20.
Run:  python toy_molecules.py      (needs only the standard library)
"""
import json
import random
from itertools import combinations, product
from graphgen_common import ELEMENTS, VALENCE, canonical_key, connected, formula, from_key, ring_count

MAX_ATOMS = 5


def shapes(n):
    """Every connected simple graph on n nodes, one per isomorphism class."""
    pairs = list(combinations(range(n), 2))
    seen = {}
    for mask in range(1 << len(pairs)):
        edges = [pairs[k] for k in range(len(pairs)) if mask >> k & 1]
        if len(edges) < n - 1 or not connected(n, dict.fromkeys(edges, 1)):
            continue
        key = canonical_key(["C"] * n, dict.fromkeys(edges, 1))
        seen.setdefault(key, edges)
    return list(seen.values())


def molecules(n):
    """Every valid toy molecule with n heavy atoms, as canonical keys."""
    found = set()
    for edges in shapes(n):
        for atoms in product(ELEMENTS, repeat=n):
            for orders in product((1, 2), repeat=len(edges)):
                used = [0] * n
                for (i, j), order in zip(edges, orders):
                    used[i] += order
                    used[j] += order
                if all(u <= VALENCE[e] for e, u in zip(atoms, used)):
                    found.add(canonical_key(list(atoms), dict(zip(edges, orders))))
    return found


if __name__ == "__main__":
    everything = []
    for n in range(2, MAX_ATOMS + 1):
        found = sorted(molecules(n))
        print(f"{n} heavy atoms: {len(shapes(n))} graph shapes, {len(found)} molecules")
        everything += found
    rng = random.Random(7)
    rng.shuffle(everything)
    cut = int(0.8 * len(everything))
    train, test = everything[:cut], everything[cut:]
    print(f"all: {len(everything)}  train: {len(train)}  test: {len(test)}")
    with_ring = sum(ring_count(*from_key(key)) > 0 for key in everything)
    print(f"molecules with at least one ring: {with_ring}")
    atoms, bonds = ["C", "C", "O"], {(0, 1): 1, (1, 2): 1}      # ethanol's heavy atoms
    print("example C-C-O:", formula(atoms, bonds), "in dataset:", canonical_key(atoms, bonds) in set(everything))
    with open("toy-molecules.json", "w") as f:
        json.dump({"elements": ELEMENTS, "train": [[list(a), list(b)] for a, b in train],
                   "test": [[list(a), list(b)] for a, b in test]}, f, separators=(",", ":"))
    print("saved toy-molecules.json")
