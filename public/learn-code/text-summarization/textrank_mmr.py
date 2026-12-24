"""TextRank and MMR from scratch on the notice."""
import numpy as np

from notice import NOTICE, SECOND_NOTICE, content


def link_weights(sentences, kind="count"):
    """w[i, j] from the content words that sentences i and j share; the diagonal stays 0."""
    sets = [content(s) for s in sentences]
    n = len(sets)
    w = np.zeros((n, n))
    for i in range(n):
        for j in range(n):
            if i == j:
                continue
            shared, a, b = len(sets[i] & sets[j]), len(sets[i]), len(sets[j])
            if kind == "count":
                w[i, j] = shared
            elif kind == "cosine":
                w[i, j] = shared / np.sqrt(a * b)
            elif kind == "log" and shared:
                # Two one-word sentences would give log 1 + log 1 = 0.
                w[i, j] = shared / max(np.log(a) + np.log(b), 1e-9)
    return w


def vote(w, r, d):
    """One round: every sentence shares its score among its links, in proportion to their weight."""
    out = w.sum(axis=1)
    share = np.divide(w, out[:, None], out=np.zeros_like(w), where=out[:, None] > 0)
    # A sentence without links passes nothing on, so the total then falls below n.
    return (1 - d) + d * (r @ share)


def textrank(w, d=0.85, start=None, tolerance=1e-4):
    r = np.ones(len(w)) if start is None else np.array(start, float)
    for rounds in range(1, 1001):
        new = vote(w, r, d)
        done, r = np.abs(new - r).max() < tolerance, new
        if done:
            break
    return r, rounds


def mmr(relevance, closeness, lam, k):
    """Pick k sentences: relevant, but unlike the ones already picked."""
    chosen = []
    while len(chosen) < k:
        def score(i):
            nearest = max((closeness[i, j] for j in chosen), default=0.0)
            return lam * relevance[i] - (1 - lam) * nearest
        rest = [i for i in range(len(relevance)) if i not in chosen]
        chosen.append(max(rest, key=score))
    return chosen


def order(scores):
    return " ".join(f"S{i + 1}" for i in np.argsort(-np.round(scores, 9), kind="stable"))


if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True, floatmode="fixed")
    w = link_weights(NOTICE)
    print("shared content words\n", w.astype(int))
    print("sum of each row  ", w.sum(axis=1).astype(int))
    r = np.ones(6)
    for k in (1, 2, 3):
        r = vote(w, r, 0.85)
        print(f"round {k}          ", r)
    settled, rounds = textrank(w)
    print(f"settled, {rounds} rounds", settled, " total", round(settled.sum(), 3))
    other, _ = textrank(w, start=[9, 0, 0, 0, 0, 0], tolerance=1e-10)
    exact = np.linalg.solve(np.eye(6) - 0.85 * (w / w.sum(1, keepdims=True)).T, np.full(6, 0.15))
    print("start 9 0 0 0 0 0", other, " largest gap to a direct solve", f"{np.abs(other - exact).max():.0e}")
    for kind in ("count", "log", "cosine"):
        s, _ = textrank(link_weights(NOTICE, kind), tolerance=1e-9)
        print(f"weights {kind:7s}", s, order(s))
    for d in (0.0, 0.5, 0.85):
        s, _ = textrank(w, d, tolerance=1e-9)
        print(f"damping {d:4.2f}   ", s, order(s) if d else "all equal")

    two = NOTICE + [SECOND_NOTICE]
    s, _ = textrank(link_weights(two), tolerance=1e-9)
    close = link_weights(two, "cosine")
    print("\nwith the second notice as S7", s, order(s))
    print(f"cosine of S1 and S7: {close[0, 6]:.2f}")
    for lam in (1.0, 0.7, 0.6, 0.4, 0.3):
        print(f"lambda {lam:.1f}: " + " ".join(f"S{i + 1}" for i in mmr(s / s.max(), close, lam, 3)))
