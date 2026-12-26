"""Finding a hole by content and by place, blur, the free list, the writing order, and two exact chances. Needs only NumPy."""
from math import comb

import numpy as np


def by_content(rack, key, strength):
    cosine = rack @ key / (np.linalg.norm(rack, axis=1) * np.linalg.norm(key))
    e = np.exp(strength * cosine)
    return e / e.sum()


def shift(shares, back, stay, on):
    return back * np.roll(shares, -1) + stay * shares + on * np.roll(shares, 1)


def sharpen(shares, gamma):
    s = shares ** gamma
    return s / s.sum()


def walk(steps, holes=128, dial=(0.1, 0.8, 0.1), gamma=1.0):
    """Shares after so many shifts. The walk starts with everything on hole 0."""
    w = np.zeros(holes)
    w[0] = 1
    for _ in range(steps):
        w = sharpen(shift(w, *dial), gamma)
    return w


def free_list(usage):
    """Fill the emptiest hole first (Graves and colleagues, 2016, equation 1)."""
    out, left = np.zeros(len(usage)), 1.0
    for i in np.argsort(usage, kind="stable"):
        out[i] = (1 - usage[i]) * left
        left *= usage[i]
    return out


def record_order(writes):
    """Links after a list of writing shares: L[i, j] near 1 means hole i was written right after hole j."""
    n = len(writes[0])
    links, last = np.zeros((n, n)), np.zeros(n)
    for w in writes:
        links = (1 - w[:, None] - w) * links + w[:, None] * last
        np.fill_diagonal(links, 0)
        last = (1 - w.sum()) * last + w
    return links


def lost_by_ring(waiting, holes=8):
    """Each turn one slip comes and one of the waiting slips, picked at random, leaves. A pointer that walks round the
    rack comes back after `holes` turns. Chance that the slip is still there then and is overwritten."""
    return (1 - 1 / waiting) ** holes


def simulate(waiting, rule, holes=8, turns=40_000, seed=0):
    """Play it: one slip in, one out each turn. rule "ring" or "free". Share of slips that were overwritten."""
    rng, rack, place, lost = np.random.default_rng(seed), [None] * holes, {}, 0
    for t in range(turns):
        if len(place) == waiting:
            slip = list(place)[rng.integers(waiting)]
            hole = place.pop(slip)
            if rack[hole] == slip:
                rack[hole] = None
            else:
                lost += 1
        hole = t % holes if rule == "ring" else rack.index(None)
        rack[hole], place[t] = t, hole
    return lost / (turns - waiting)


def majority_wrong(n):
    """Share of wrong ticks if every answer is the tick that most of the n slips have."""
    return sum(comb(n, x) * min(x, n - x) for x in range(n + 1)) / 2 ** n / n


if __name__ == "__main__":
    np.set_printoptions(precision=4, suppress=True)
    rack, key = np.array([[1, 0, 0], [0.6, 0.8, 0], [0, 1, 0], [0, 0, 1]]), np.array([1.0, 0, 0])
    for strength in (1, 5, 20):
        print("key strength", strength, "shares", by_content(rack, key, strength))
    found = by_content(rack, key, 5)
    moved = shift(found, 0, 0.1, 0.9)
    print("one hole on:", moved, "sharpened with 3:", sharpen(moved, 3))

    print("\nThe key that knows only the room")
    slips = np.array([[1, 0, 1, 1], [0.8, 0.6, 0, 0]])
    print("whole hole compared:", by_content(slips, np.array([1.0, 0, 0, 0]), 10), " room part only:", by_content(slips[:, :2], np.array([1.0, 0]), 10))

    print("\nA walk round 128 holes: largest share, and where it is")
    for dial in ((0.1, 0.8, 0.1), (0, 0.1, 0.9)):
        for gamma in (1, 2):
            ends = [walk(t, dial=dial, gamma=gamma) for t in (1, 10, 20, 40)]
            print(dial, "gamma", gamma, [(round(float(w.max()), 3), int(w.argmax())) for w in ends], "after 1, 10, 20, 40 turns")

    print("\nfree list for usage .9 .2 .5 1:", free_list(np.array([0.9, 0.2, 0.5, 1.0])))
    sharp = record_order([np.eye(4)[i] for i in (2, 0, 3)])
    print("written in the order 2, 0, 3: after 2 came", int(sharp[:, 2].argmax()), "and after 0 came", int(sharp[:, 0].argmax()))
    soft = record_order([0.9 * np.eye(4)[i] for i in (2, 0, 3)])
    print("the same with shares of 0.9: 2 to 0 %.3f, 0 to 3 %.3f, false link 2 to 3 %.3f" % (soft[0, 2], soft[3, 0], soft[3, 2]))

    print("\nslips waiting, lost by the ring of 8 holes: formula, played, and lost with a free list")
    for k in (2, 4, 6, 7, 8):
        print(k, "%.3f" % lost_by_ring(k), "%.3f" % simulate(k, "ring"), simulate(k, "free"))
    print("\nwrong ticks of the majority answer, 5 10 20 40 slips:", [round(majority_wrong(n), 3) for n in (5, 10, 20, 40)])
    print("nights right if one kind of slip in 64 always fails:  ", [round((63 / 64) ** n, 3) for n in (5, 10, 20, 40)])
