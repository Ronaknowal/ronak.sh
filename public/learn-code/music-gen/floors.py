"""How often two unrelated phrases match, for one given phrase and for any phrase in a large set."""
import random

from tunes import B_PHRASES, make_sets


def places(a, b):
    return sum(x == y for x, y in zip(a, b))


if __name__ == "__main__":
    pick, cases = random.Random(7), 400_000
    same = [places(pick.choice(B_PHRASES), pick.choice(B_PHRASES)) for _ in range(cases)]
    different = {t[16:24] for t in make_sets()["train"]}
    counts = [[places(f, t) for t in different] for f in B_PHRASES]   # every possible phrase once
    print(f"{len(different)} different phrases B in training, of {len(B_PHRASES)} possible")
    print(f"{'equal places, at least':24}{'5':>9}{'6':>9}{'7':>9}{'8':>9}")
    print(f"{'one given phrase':24}" + "".join(f"{sum(s >= k for s in same) / cases:9.2%}" for k in (5, 6, 7, 8)))
    print(f"{'any training phrase':24}" + "".join(f"{sum(max(c) >= k for c in counts) / len(counts):9.1%}" for k in (5, 6, 7, 8)))
    print(f"training phrases with at least 7 equal places, on average: {sum(sum(s >= 7 for s in c) for c in counts) / len(counts):.1f}")
