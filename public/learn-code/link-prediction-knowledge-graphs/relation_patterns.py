"""Check, with concrete vectors, which relation patterns TransE and RotatE can hold exactly.

Needs NumPy only:  python relation_patterns.py
A triple holds exactly when its distance is 0.
"""
import numpy as np


def transe(h, r, t):
    return np.linalg.norm(h + r - t)


def rotate(h, angles, t):
    """h, t: complex vectors; the relation turns coordinate i by angles[i]."""
    return np.abs(h * np.exp(1j * angles) - t).sum()


a, b, c = np.array([0.0, 0.0]), np.array([2.0, 1.0]), np.array([3.0, -1.0])

print("symmetric: (a, r, b) and (b, r, a) must both hold")
r = b - a                                    # the only translation that sends a to b
print("  TransE, r = b - a      :", round(transe(a, r, b), 3), "and", round(transe(b, r, a), 3))
r = np.zeros(2)                              # both distances are |a - b| ...
print("  TransE, r = 0          :", round(transe(a, r, b), 3), "and", round(transe(b, r, a), 3))
print("  TransE, r = 0, a = b   :", round(transe(b, r, b), 3), "(holds only if a and b coincide)")
za, zb = np.array([1.0 + 1.0j]), np.array([-1.0 - 1.0j])
half_turn = np.array([np.pi])                # multiply by -1: turning twice comes back
print("  RotatE, half turn      :", round(rotate(za, half_turn, zb), 3), "and", round(rotate(zb, half_turn, za), 3))

print("\ninverse: r2 must undo r1")
r1 = np.array([1.0, 2.0])
print("  TransE, r2 = -r1       :", round(transe(a, r1, a + r1), 3), "and", round(transe(a + r1, -r1, a), 3))
angle = np.array([np.pi / 3])
zt = za * np.exp(1j * angle)
print("  RotatE, r2 = -angle    :", round(rotate(za, angle, zt), 3), "and", round(rotate(zt, -angle, za), 3))

print("\ncomposition: r3 must equal r1 followed by r2")
r1, r2 = np.array([1.0, 0.0]), np.array([0.0, 2.0])
print("  TransE, r3 = r1 + r2   :", round(transe(a, r1, a + r1), 3), round(transe(a + r1, r2, a + r1 + r2), 3),
      round(transe(a, r1 + r2, a + r1 + r2), 3))
t1, t2 = np.array([np.pi / 6]), np.array([np.pi / 3])
z1 = za * np.exp(1j * t1)
z2 = z1 * np.exp(1j * t2)
print("  RotatE, angles add     :", round(rotate(za, t1, z1), 3), round(rotate(z1, t2, z2), 3),
      round(rotate(za, t1 + t2, z2), 3))

print("\nmany-to-1: Paris and Lyon are both city_in France")
france, r = np.array([1.0, 1.0]), np.array([0.5, 0.5])
for name, x in [("Paris", np.array([0.5, 0.5])), ("Lyon", np.array([0.4, 0.7]))]:
    print(f"  TransE distance {name:5s}:", round(transe(x, r, france), 3))
print("  exact for both only if Paris = Lyon = France - r =", france - r)
zf, turn = np.array([1.0 + 0.0j]), np.array([np.pi / 2])
back = (zf * np.exp(-1j * turn))[0]
print(f"  RotatE: the only exact head is France turned back = {back.real:.3f} {back.imag:+.3f}i")
