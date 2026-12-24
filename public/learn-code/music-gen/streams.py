"""Two linked streams of tokens, written in three orders. Exact: every case is added up."""
from collections import Counter, defaultdict
from itertools import product


def steps(frames, streams):
    """How often the model runs."""
    return {"side by side": frames, "offset": frames + streams - 1, "one after another": frames * streams}


def pairs(same, earlier):
    """Probability of (first before, second before, first now, second now).

    `same`: how often the second token equals the first token of its own code frame.
    `earlier`: how often the first token equals the second token one code frame before.
    """
    agree = lambda a, b, share: share if a == b else 1 - share
    return {(c0, f0, c1, f1): 0.5 * agree(c0, f0, same) * agree(f0, c1, earlier) * agree(c1, f1, same)
            for c0, f0, c1, f1 in product((0, 1), repeat=4)}


def broken(world, x, y, seen=None):
    """How often tokens x and y disagree. With `seen`, both are drawn in one step from what was seen."""
    if seen is None:
        return sum(p for case, p in world.items() if case[x] != case[y])
    views = defaultdict(lambda: (Counter(), Counter()))
    for case, p in world.items():
        first, second = views[tuple(case[i] for i in seen)]
        first[case[x]] += p
        second[case[y]] += p
    return sum(first[a] * second[b] / sum(first.values()) for first, second in views.values() for a in first for b in second if a != b)


C0, F0, C1, F1 = range(4)


def table(same, earlier):
    world = pairs(same, earlier)
    own, cross = broken(world, C1, F1), broken(world, F0, C1)
    return {"side by side": (broken(world, C1, F1, seen=(C0, F0)), cross),   # C1 and F1 in one step
            "offset": (own, broken(world, F0, C1, seen=(C0,))),             # F0 and C1 in one step
            "one after another": (own, cross)}


if __name__ == "__main__":
    print("runs for 1500 code frames, 4 streams")
    for order, runs in steps(1500, 4).items():
        print(f"{order:22}{runs:12}")
    for name, same, earlier in (("one link: same code frame 0.9", 0.9, 0.5), ("two links: 0.9, and one frame back 0.6", 0.9, 0.6)):
        print(f"\n{name}\n{'share of broken pairs':22}{'same frame':>12}{'one frame back':>16}")
        for order, (own, cross) in table(same, earlier).items():
            print(f"{order:22}{own:12.3f}{cross:16.3f}")
