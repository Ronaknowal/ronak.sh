"""Equivariance as naturality: maps between two actions of the cyclic shift group."""
import sys

sys.stdout.reconfigure(encoding="utf-8")  # print symbols such as ∘ and ⊆ on any console


def shift(x, k=1):
    """Act by r^k: move every entry k places to the right, wrapping around."""
    k %= len(x)
    return x[-k:] + x[:-k] if k else list(x)


def correlate(x, kernel):
    """Circular cross-correlation with a 3-tap kernel (what deep-learning libraries call convolution)."""
    n = len(x)
    return [sum(kernel[j] * x[(i + j - 1) % n] for j in range(3)) for i in range(n)]


def weighted(x):
    """Multiply entry i by i + 1: depends on absolute position."""
    return [v * (i + 1) for i, v in enumerate(x)]


x = [1, 0, 2, -1]
kernel = [1, 2, -1]

# The naturality square for the generator r: shift-then-map against map-then-shift.
print("correlate: map∘r", correlate(shift(x), kernel), " r∘map", shift(correlate(x, kernel)))
print("weighted:  map∘r", weighted(shift(x)), " r∘map", shift(weighted(x)))

# The functor laws carry the generator's square to every power r^k.
print("correlate commutes with r^k for k = 0..3:",
      [correlate(shift(x, k), kernel) == shift(correlate(x, kernel), k) for k in range(4)])
print("r^4 is the identity:", shift(x, 4) == x)

# Invariance: the output set has the trivial action (every r acts as the identity).
print("sum(x) =", sum(x), " sum(r x) =", sum(shift(x)))
