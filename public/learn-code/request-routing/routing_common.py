"""Small deterministic helpers shared by the routing programmes.

The lesson page runs the same model in JavaScript. Both sides use these exact
integer recipes, so a programme run and the page give the same numbers for the
same seed.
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


def hash32(text):
    """FNV-1a over the UTF-8 bytes, then a mixing step, giving a point on a 2**32 ring."""
    h = 0x811C9DC5
    for byte in text.encode("utf-8"):
        h = imul(h ^ byte, 0x01000193)
    h ^= h >> 16
    h = imul(h, 0x85EBCA6B)
    h ^= h >> 13
    h = imul(h, 0xC2B2AE35)
    h ^= h >> 16
    return h


def percentile(values, q):
    """Nearest-rank percentile: the smallest value with at least q of the data at or below it."""
    ordered = sorted(values)
    rank = max(1, -(-int(round(q * 1000)) * len(ordered) // 1000))
    return ordered[rank - 1]
