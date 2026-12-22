"""Adding, mixing and subtracting energies on a grid, and the order of 'multiply' and 'add noise'."""
import numpy as np

g = (np.arange(600) + 0.5) * 8 / 600 - 4
x, y = np.meshgrid(g, g)
area = (g[1] - g[0]) ** 2
ring = (np.hypot(x, y) - 1.4) ** 2 / (2 * 0.2 ** 2)
spot = ((x - 1) ** 2 + (y - 0.6) ** 2) / (2 * 0.5 ** 2)


def density(energy):
    weight = np.exp(-(energy - energy.min()))
    return weight / (weight.sum() * area)


print("add a constant to the spot's energy: how far does each density move?")
print("(half the summed absolute difference: 0 = the same, 1 = no overlap)")
for name, rule in (("ring and spot", lambda a, b: a + b),
                   ("ring or spot", lambda a, b: -np.logaddexp(-a, -b)),
                   ("ring, not spot", lambda a, b: a - 0.25 * b)):
    base = density(rule(ring, spot))
    moved = [0.5 * np.abs(density(rule(ring, spot + c)) - base).sum() * area for c in (1, 2)]
    print(f"  {name:15s} +1: {moved[0]:.4f}   +2: {moved[1]:.4f}")

line = np.linspace(-12, 12, 48_001)
dx = line[1] - line[0]
bell = lambda m, v: np.exp(-0.5 * (line - m) ** 2 / v)
unit = lambda p: p / (p.sum() * dx)
print("\ntwo unit bell curves at -1 and 1; noise of variance 1")
product = unit(bell(-1, 1) * bell(1, 1))
kernel = unit(bell(0, 1))
product_then_noise = unit(np.convolve(product, kernel, "same"))
noise_then_product = unit(bell(-1, 2) * bell(1, 2))                 # each curve blurred first: variance 1 + 1
for name, p in (("multiply, then blur", product_then_noise), ("blur, then multiply", noise_then_product)):
    print(f"  {name}: variance {(p * line ** 2).sum() * dx:.3f}")
