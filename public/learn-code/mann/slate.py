"""Which line to wipe? A slate with perfect eyes: customers are letters, nothing is drawn. Needs only NumPy.

Counted: from a customer's second piece on, is that customer still on the slate?
"""
import numpy as np


def stream(rng, kind, customers, pieces):
    """even: all alike. favourites: the k-th customer comes in proportion to 1/k. visits: 7 times in 10 one of the last three."""
    if kind == "even":
        return rng.integers(customers, size=pieces)
    if kind == "favourites":
        p = 1 / np.arange(1, customers + 1)
        return rng.choice(customers, size=pieces, p=p / p.sum())
    out, recent = [], []
    for _ in range(pieces):
        c = recent[rng.integers(3)] if len(recent) == 3 and rng.random() < 0.7 else int(rng.integers(customers))
        recent = ([c] + [r for r in recent if r != c])[:3]
        out.append(c)
    return np.array(out)


def still_there(day, lines, wipe, known="new line", fade=None):
    """Share of a customer's later pieces for which the customer is still on the slate.

    wipe   which line makes room: "order" (written longest ago), "recent" (longest without reading or writing),
           "usage" (smallest sum of reads and writes, fading by `fade` every turn)
    known  what a customer who is still on the slate gets:
           "new line"        one more line; another one makes room
           "old line"        the old line again, and nothing is wiped (our repair)
           "old line, wipe"  the old line again, and the line that would make room is wiped all the same (as published)
    The basket is called one turn late, so a write counts for the usage one turn after the read.
    """
    slate, never = [-1] * lines, [i - 1e6 for i in range(lines)]
    written, touched, use, late = never[:], never[:], [0.0] * lines, None
    seen, found, asked = set(), 0, 0
    for t, c in enumerate(day):
        if fade is not None:
            use = [fade * u for u in use]
        if late is not None:
            use[late] += 1
        places = [i for i in range(lines) if slate[i] == c]
        if c in seen:
            asked += 1
            found += len(places) > 0
        seen.add(c)
        k = max(places, key=written.__getitem__) if places else None
        if places:
            touched[k] = t
            use[k] += 1
        age = {"order": written, "recent": touched, "usage": use}[wipe]
        least = age.index(min(age))
        if places and known != "new line":
            if known == "old line, wipe" and least != k:
                slate[least] = -1
            touched[k], late = t + 0.5, k
            continue
        slate[least], late = c, least
        written[least] = touched[least] = t + 0.5
    return found / max(asked, 1)


FADE = 0.99                                            # of the usage, as in the paper and in networks.py
ARMS = (("new line, in order", "order", "new line", None), ("new line, least recent", "recent", "new line", None),
        ("published rule: old line, least used wiped every turn", "usage", "old line, wipe", FADE),
        ("our repair: old line, wipe in order only for a new customer", "order", "old line", None),
        ("our repair: old line, wipe least recent only for a new customer", "recent", "old line", None))
KINDS = ("even", "favourites", "visits")

if __name__ == "__main__":
    rng, count = np.random.default_rng(12), 1000
    print("share still on the slate, 60 pieces, mean of", count, "days (95% interval at most +- 0.007)")
    for letter, (name, *_) in zip("ABCDE", ARMS):
        print(f"  {letter}  {name}")
    print("customers lines come            A     B     C     D     E    B-A    E-D    C-B    C-D")
    widest = 0
    for customers, lines in ((5, 5), (5, 6), (5, 8), (10, 3), (10, 6), (10, 9)):
        for kind in KINDS:
            made = [stream(rng, kind, customers, 60).tolist() for _ in range(count)]
            a, b, c, d, e = arms = np.array([[still_there(day, lines, wipe, known, fade) for day in made] for _, wipe, known, fade in ARMS])
            gaps = np.array([b - a, e - d, c - b, c - d])
            widest = max(widest, 1.96 * max(arms.std(1).max(), gaps.std(1).max()) / count ** 0.5)
            print(f"{customers:9d} {lines:5d} {kind:10s}", *(f"{x:.3f}" for x in arms.mean(1)), *(f"{x:+.3f}" for x in gaps.mean(1)), flush=True)
    assert widest < 0.007, widest
    print("\npublished rule, 10 customers, 6 lines, by the fading of the usage (strict: only the last use counts)")
    for kind in KINDS:
        made = [stream(np.random.default_rng([13, i]), kind, 10, 60).tolist() for i in range(count)]
        print(f"  {kind:10s}", " ".join(f"{name} {np.mean([still_there(x, 6, w, 'old line, wipe', f) for x in made]):.3f}" for name, w, f in
              (("strict", "recent", None), ("fade .9", "usage", .9), ("fade .99", "usage", .99))))
