"""How many questions can two finished sets of scores answer when they are only added?"""
import itertools
import numpy as np
from draw_notes import split_layouts


def four_cases(right, steps=range(-3, 4)):
    """Best number of right answers over all whole scores from -3 to 3. right[place][claim] is +1 for yes, -1 for no."""
    best, scores = 0, None
    for outdoors, workshop, alive, made in itertools.product(steps, repeat=4):
        hits = sum(((outdoors, workshop)[p] + (alive, made)[c]) * right[p][c] > 0 for p in (0, 1) for c in (0, 1))
        if hits > best:
            best, scores = hits, (outdoors, workshop, alive, made)
    return best, scores


def corners_right(signs, liking):
    """The most corners of each layout that some set of picture scores answers, for given note scores.

    signs: layouts x 4, liking: tries x 4 corners x 3 signs. A set of corners works if no circle of
    'must be ahead by at least' among the three signs adds up to zero or more."""
    best = np.zeros((len(liking), len(signs)), int)
    for wanted in itertools.product((False, True), repeat=4):
        if not any(wanted):
            continue
        need = np.full((len(liking), len(signs), 3, 3), -1e9)             # need[i][j]: how far sign i must lead j
        for corner in np.flatnonzero(wanted):
            lead = liking[:, corner, None, :] - liking[:, corner, :, None]
            for row, sign in enumerate(signs[:, corner]):
                need[:, row, sign] = np.maximum(need[:, row, sign], lead[:, sign])
        n = lambda i, j: need[:, :, i, j]
        works = (n(0, 1) + n(1, 0) < 0) & (n(0, 2) + n(2, 0) < 0) & (n(1, 2) + n(2, 1) < 0)
        works &= (n(0, 1) + n(1, 2) + n(2, 0) < 0) & (n(0, 2) + n(2, 1) + n(1, 0) < 0)
        best = np.where(works, np.maximum(best, sum(wanted)), best)
    return best


def look_up_limit(signs, tries=2500, seed=5):
    """Random note scores, then small changes to the best ones. A search, so the result is 'best found'."""
    rng = np.random.default_rng(seed)
    liking = rng.normal(size=(tries, 4, 3))
    score = lambda x: np.concatenate([corners_right(signs, part).sum(1) for part in np.array_split(x, 10)])
    totals = score(liking)
    for size in (.5, .3, .2, .1):
        order = np.argsort(-totals)[:tries // 5]
        near = np.repeat(liking[order], 5, 0) + rng.normal(0, size, (tries // 5 * 5, 4, 3))
        liking, totals = np.concatenate([liking[order], near]), np.concatenate([totals[order], score(near)])
    commonest = sum(np.bincount(row, minlength=3).max() for row in signs)
    return totals.max(), commonest


if __name__ == "__main__":
    print("best number of right answers among four cases, two scores added")
    for name, table in (("Same", ((1, 1), (-1, -1))), ("Flip", ((1, -1), (-1, 1)))):
        print(f"  {name:5s}{four_cases(table)[0]} of 4, for example with scores {four_cases(table)[1]}")
    note, drawing = 2 * np.eye(4).repeat(2, 1), np.tile(np.eye(2), 4)      # noun gives 2 to its two things, place 1 to its four
    print("  Add up", sum((note[n] + drawing[p]).argmax() == 2 * n + p for n in range(4) for p in range(2)), "of 8 with scores 2 and 1")
    print("\nLook up: right answers when the corner is unknown to the drawing's part")
    every = np.array(list(itertools.product(range(3), repeat=4)))
    test = split_layouts()["test"]
    for name, sets in (("all 81 layouts of one place", [every]), ("the 36 test layouts", [test[test[:, 0] == p][:, 1:] for p in (0, 1)])):
        found = [look_up_limit(s) for s in sets]
        total = 4 * sum(map(len, sets))
        best, plain = sum(f[0] for f in found), sum(f[1] for f in found)
        print(f"  {name}: commonest sign {plain} of {total} ({100 * plain / total:.1f}%), "
              f"best added score found {best} of {total} ({100 * best / total:.1f}%)")
