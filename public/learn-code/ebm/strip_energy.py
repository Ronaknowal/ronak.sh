"""An energy on strips of three black-or-white pixels, scored, normalised and trained by hand (NumPy only)."""
import itertools

import numpy as np

STRIPS = np.array(list(itertools.product([0, 1], repeat=3)))
CHANGES = np.abs(np.diff(STRIPS, axis=1)).sum(1)                    # neighbours that differ: 0, 1 or 2


def distribution(J, shift=0.0):
    """p(x) = exp(-E(x)) / Z with E(x) = J * changes + shift."""
    weight = np.exp(-(J * CHANGES + shift))
    return weight / weight.sum(), weight.sum()


print("strip  changes  exp(-E)   p     (J = 1)")
p, Z = distribution(1.0)
for strip, c, prob in zip(STRIPS, CHANGES, p):
    print(" ", "".join(map(str, strip)), f"    {c}     {np.exp(-c):.4f}  {prob:.4f}")
print(f"Z = {Z:.4f}")

p5, Z5 = distribution(1.0, shift=5.0)
print(f"\nadd 5 to every energy: Z = {Z5:.4f}, largest change in any p(x) = {np.abs(p5 - p).max():.1e}")

data = np.array([[0, 0, 0], [0, 0, 1], [1, 1, 0], [1, 1, 1]])
in_data = np.abs(np.diff(data, axis=1)).sum(1).mean()
loss = lambda J: J * in_data + np.log(distribution(J)[1])           # mean of -log p over the four strips
slope = in_data - (p * CHANGES).sum()
print(f"\nmean changes: data {in_data:.4f}, model at J = 1 {(p * CHANGES).sum():.4f}")
print(f"slope of the loss, data - model: {slope:.6f}")
print(f"the same slope by finite differences: {(loss(1 + 1e-5) - loss(1 - 1e-5)) / 2e-5:.6f}")

J = 0.0
print("\n step     J     loss   model's mean changes")
for step in range(201):
    p, Z = distribution(J)
    if step in (0, 1, 10, 50, 100, 200):
        print(f"  {step:3d}  {J:.4f}  {loss(J):.4f}   {(p * CHANGES).sum():.4f}")
    J -= 0.5 * (in_data - (p * CHANGES).sum())
print(f"log 3 = {np.log(3):.4f}")
