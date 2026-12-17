"""Molecules as points in space: the zero centre of mass, and bonds read from distances.

A 3D diffusion model such as EDM generates atom positions and atom types, not bonds.
Bonds are added afterwards by a rule on distances, so validity depends on that rule.
Run:  python coordinates_edm.py      (NumPy only)
"""
import json
import numpy as np
from graphgen_common import is_valid

rng = np.random.default_rng(5)

# The running molecule (ring of three carbons, a carbon on the ring, a double-bonded oxygen),
# placed by hand in a plane with rounded bond lengths in angstroms.
atoms = ["C", "C", "C", "C", "O"]
ring = 1.51
x = np.array([[0.0, 0.0, 0.0],
              [ring * np.cos(np.radians(150)), ring * np.sin(np.radians(150)), 0.0],
              [ring * np.cos(np.radians(210)), ring * np.sin(np.radians(210)), 0.0],
              [1.50, 0.0, 0.0],
              [1.50 + 1.21 * np.cos(np.radians(60)), 1.21 * np.sin(np.radians(60)), 0.0]])

# Typical bond lengths used here (angstroms, rounded textbook values): single and double.
LENGTH = {frozenset("C"): (1.54, 1.34), frozenset("CN"): (1.47, 1.27), frozenset("CO"): (1.43, 1.21),
          frozenset("N"): (1.45, 1.25), frozenset("NO"): (1.40, 1.21), frozenset("O"): (1.48, 1.21)}


def bonds_from_positions(atoms, x, margin):
    """Double if closer than the double length + margin, else single if closer than single + margin."""
    bonds = {}
    for i in range(len(atoms)):
        for j in range(i + 1, len(atoms)):
            single, double = LENGTH[frozenset(atoms[i] + atoms[j])]
            d = np.linalg.norm(x[i] - x[j])
            if d < double + margin:
                bonds[(i, j)] = 2
            elif d < single + margin:
                bonds[(i, j)] = 1
    return bonds


def centre(x):
    """Move the points so that their mean is the origin."""
    return x - x.mean(0)


def distances(x):
    return np.linalg.norm(x[:, None] - x[None], axis=-1)


print("bonds read from the hand-placed positions (margin 0.10 A):", bonds_from_positions(atoms, x, 0.10))
shifted = x + np.array([3.0, -1.0, 2.0])
angle = np.radians(40)
turn = np.array([[np.cos(angle), -np.sin(angle), 0], [np.sin(angle), np.cos(angle), 0], [0, 0, 1]])
print("after centring, shift changes nothing:", np.allclose(centre(shifted), centre(x)))
print("a turn keeps every distance:", np.allclose(distances(x @ turn.T), distances(x)))
noise = rng.normal(size=x.shape)
projected = noise - noise.mean(0)
print("noise mean before / after projection:", np.round(noise.mean(0), 3), np.round(projected.mean(0), 12) + 0.0)

print("\nvalid share of 2000 noisy copies, by position noise (A) and margin (A):")
print("noise   margin 0.00  0.05  0.10  0.20")
copies = {}
for sigma in (0.05, 0.1, 0.2):
    jitter = rng.normal(scale=sigma, size=(2000,) + x.shape)
    copies[sigma] = jitter[:3]
    shares = [np.mean([is_valid(atoms, bonds_from_positions(atoms, x + j, m)) for j in jitter]) for m in (0.0, 0.05, 0.1, 0.2)]
    print(f"{sigma:4.2f}         " + "  ".join(f"{s:.2f}" for s in shares))

with open("bond-rule-positions.json", "w") as f:
    json.dump({"atoms": atoms, "positions": np.round(x, 4).tolist(),
               "lengths": {"".join(sorted(k)) if len(k) > 1 else 2 * next(iter(k)): v for k, v in LENGTH.items()},
               "noisy": {str(s): np.round(x + c, 4).tolist() for s, c in copies.items()}}, f, indent=1)
print("saved bond-rule-positions.json")
