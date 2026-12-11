"""Small deterministic helpers shared by the rate-limiting programmes.

The lesson page runs the same simulations in JavaScript. Both sides use this
exact generator, so a programme run and the page show the same numbers.
"""

MASK = 0xFFFFFFFF


def imul(a, b):
    """32-bit wrap-around multiplication (JavaScript's Math.imul, unsigned)."""
    return (a * b) & MASK


class Mulberry32:
    """A tiny seeded generator of floats in [0, 1)."""

    def __init__(self, seed):
        self.state = seed & MASK

    def random(self):
        self.state = (self.state + 0x6D2B79F5) & MASK
        t = self.state
        t = imul(t ^ (t >> 15), t | 1)
        t = ((t + imul(t ^ (t >> 7), t | 61)) & MASK) ^ t
        return ((t ^ (t >> 14)) & MASK) / 4294967296

    def below(self, n):
        """An integer in 0 .. n-1."""
        return int(self.random() * n)

    def between(self, lo, hi):
        """An integer in lo .. hi, both included."""
        return lo + self.below(hi - lo + 1)


def percentile(values, q):
    """Nearest-rank percentile: the smallest value with at least q of the data at or below it."""
    ordered = sorted(values)
    rank = max(1, -(-int(round(q * 1000)) * len(ordered) // 1000))
    return ordered[rank - 1]
