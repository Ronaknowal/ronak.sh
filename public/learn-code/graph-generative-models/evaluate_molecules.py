"""Score sets of generated toy molecules: validity, uniqueness, novelty and statistics.

Four generators are compared with the same code: the diffusion model of
digress_toy.py and three baselines that need no learning at all.
Run after digress_toy.py:  python evaluate_molecules.py      (standard library only)
"""
import json
import random
from collections import Counter
from graphgen_common import (ELEMENTS, VALENCE, bond_sum, canonical_key, degrees, from_key,
                             is_valid, matrix_key, ring_count)

rng = random.Random(3)
data = json.load(open("toy-molecules.json"))
train_keys = {(tuple(a), tuple(b)) for a, b in data["train"]}
test_keys = {(tuple(a), tuple(b)) for a, b in data["test"]}
train = [from_key(k) for k in sorted(train_keys)]
test = [from_key(k) for k in sorted(test_keys)]
saved = json.load(open("digress-samples.json"))
atom_marginal, bond_marginal = saved["atom_marginal"], saved["bond_marginal"]


def relabel(atoms, bonds):
    """The same molecule with its atoms written in a random order."""
    order = list(range(len(atoms)))
    rng.shuffle(order)
    new = {old: k for k, old in enumerate(order)}
    return [atoms[o] for o in order], {tuple(sorted((new[i], new[j]))): b for (i, j), b in bonds.items()}


def independent(n):
    """Every atom and every bond drawn on its own from the training frequencies."""
    atoms = rng.choices(ELEMENTS, atom_marginal, k=n)
    bonds = {}
    for i in range(n):
        for j in range(i + 1, n):
            order = rng.choices([0, 1, 2], bond_marginal)[0]
            if order:
                bonds[(i, j)] = order
    return atoms, bonds


def add_carbon():
    """Copy a training molecule that has a free valence and hang one more carbon on it."""
    while True:
        atoms, bonds = rng.choice(train)
        free = [i for i, (e, used) in enumerate(zip(atoms, bond_sum(atoms, bonds))) if used < VALENCE[e]]
        if free:
            i = rng.choice(free)
            return atoms + ["C"], {**bonds, (i, len(atoms)): 1}


sizes = [len(a) for a, _ in train]
diffusion = [(a, {(i, j): o for i, j, o in b}) for a, b in saved["samples"]]
N = len(diffusion)
sets = {
    "diffusion": diffusion,
    "independent atoms and bonds": [independent(rng.choice(sizes)) for _ in range(N)],
    "copy training molecules": [relabel(*rng.choice(train)) for _ in range(N)],
    "add a carbon to training": [relabel(*add_carbon()) for _ in range(N)],
}


def histogram(values, top):
    c = Counter(min(v, top) for v in values)
    total = sum(c.values())
    return [c[k] / total for k in range(top + 1)]


def tv(p, q):
    """Total-variation distance between two histograms: 0 identical, 1 disjoint."""
    return 0.5 * sum(abs(a - b) for a, b in zip(p, q))


test_degree = histogram([d for a, b in test for d in degrees(a, b)], 4)
test_rings = histogram([ring_count(a, b) for a, b in test], 6)
results = {}
print(f"train {len(train)} molecules, held out {len(test)}; every set has {N} molecules\n")
for name, molecules in sets.items():
    valid = [m for m in molecules if is_valid(*m)]
    as_written = {matrix_key(*m) for m in valid}
    canonical = [canonical_key(*m) for m in valid]
    distinct = set(canonical)
    novel = distinct - train_keys
    in_test = distinct & test_keys
    degree = histogram([d for a, b in valid for d in degrees(a, b)], 4)
    rings = histogram([ring_count(a, b) for a, b in valid], 6)
    atoms = Counter(e for a, _ in valid for e in a)
    r = {"count": len(molecules), "valid": len(valid) / len(molecules),
         "unique_as_written": len(as_written) / max(1, len(valid)),
         "unique": len(distinct) / max(1, len(valid)),
         "novel": len(novel) / max(1, len(distinct)),
         "test_found": len(in_test) / len(test_keys),
         "degree_tv": tv(degree, test_degree), "ring_tv": tv(rings, test_rings),
         "degree": degree, "rings": rings,
         "atoms": [atoms[e] / max(1, sum(atoms.values())) for e in ELEMENTS],
         "examples": [[m[0], [[i, j, o] for (i, j), o in m[1].items()], is_valid(*m)] for m in molecules[:12]]}
    results[name] = r
    print(f"{name}")
    print(f"  valid {r['valid']:.3f}   unique {r['unique']:.3f} (as written {r['unique_as_written']:.3f})"
          f"   novel {r['novel']:.3f}   held-out molecules found {r['test_found']:.3f}")
    print(f"  degree TV {r['degree_tv']:.3f}   ring-count TV {r['ring_tv']:.3f}   atoms C/N/O "
          + " ".join(f"{v:.2f}" for v in r["atoms"]))

# A leak that splitting can create: write each molecule in three atom orders, then split rows.
rows = [matrix_key(*relabel(*m)) for m in train + test for _ in range(3)]
rows = list(dict.fromkeys(rows))                     # drop rows written identically
rng.shuffle(rows)
cut = int(0.8 * len(rows))
seen = {canonical_key(*from_key(k)) for k in rows[:cut]}
held = [canonical_key(*from_key(k)) for k in rows[cut:]]
print(f"\nrows split without a relabelling check: {sum(k in seen for k in held) / len(held):.3f} "
      f"of held-out rows are training molecules in another atom order")

with open("evaluation-results.json", "w") as f:
    json.dump({"elements": ELEMENTS, "test_degree": test_degree, "test_rings": test_rings,
               "sets": results}, f, separators=(",", ":"))
print("saved evaluation-results.json")
