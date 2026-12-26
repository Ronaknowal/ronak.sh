"""The small cases of the lesson, worked by program: six pieces with two readings, look-alikes on a card,
and the start of TAML's cups and crocks. Exact arithmetic, no random numbers."""
import sys
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")

pieces = np.array([[1, 2], [1, 8], [2, 5], [8, 3], [9, 7], [9, 5]], float)   # stain, glaze
pots = np.array([0, 1, 2, 0, 1, 2])                                           # A B C A B C


def two_means(x, first, second, rounds=10):
    c = x[[first, second]].copy()
    for _ in range(rounds):
        y = ((x[:, None] - c) ** 2).sum(-1).argmin(1)
        c = np.array([x[y == j].mean(0) for j in (0, 1)])
    return y, c


def spread_inside(x, y):
    """Pooled variance of each reading around the averages of the classes y."""
    e = np.concatenate([x[y == c] - x[y == c].mean(0) for c in np.unique(y)])
    return (e ** 2).sum(0) / (len(x) - len(np.unique(y)))


def answer(trust, examples, question):
    return [float((trust * (question - e) ** 2).sum()) for e in examples]


def all_different(c, m, N):
    """Chance that N pieces drawn from c pots with m pieces each come from N different pots."""
    return float(np.prod([(c - i) * m / (c * m - i) for i in range(N)]))

def theil(l):
    r = l / l.mean()
    return float(np.mean(r * np.log(np.where(r > 0, r, 1))))     # a share of 0 adds 0


def main():
    groups, centres = two_means(pieces, 0, 3)
    print("groups:", groups, "centres:", centres.round(2).tolist())
    D, E, question = np.array([2., 8.]), np.array([8., 2.]), np.array([8., 7.])
    for name, y in (("groups as classes", groups), ("true pots", pots)):
        s = spread_inside(pieces, y); trust = 1 / s
        d = answer(trust, (D, E), question)
        print(f"{name}: spread inside (stain, glaze) {s.round(3).tolist()}, trust {trust.round(3).tolist()}, "
              f"distance to D {d[0]:.1f}, to E {d[1]:.1f} -> {'D' if d[0] < d[1] else 'E'}")
    # copies: every piece its own class, the copy has another stain (spread 4) and the same glaze up to a wobble of .5
    stain, wobble = 4., .5
    s = np.array([stain ** 2, wobble ** 2]); d = answer(1 / s, (D, E), question)
    print(f"copies (stain changed by about {stain:g}, glaze wobbles by {wobble:g}): spread inside {s.tolist()}, trust {(1 / s).round(4).tolist()}, "
          f"distance to D {d[0]:.1f}, to E {d[1]:.1f} -> {'D' if d[0] < d[1] else 'E'}")
    # the same groups read as what to ignore: scale down the reading in which the group averages differ
    b = ((centres[groups] - pieces.mean(0)) ** 2).mean(0)
    d = answer(1 / (b + .5), (D, E), question)
    print(f"groups as what to ignore: spread between the group averages {b.round(3).tolist()}, trust 1 / (spread + .5) {(1 / (b + .5)).round(3).tolist()}, "
          f"distance to D {d[0]:.1f}, to E {d[1]:.1f} -> {'D' if d[0] < d[1] else 'E'}")


    print("\nsix pieces, three pots: two different", all_different(3, 2, 2), " three different", all_different(3, 2, 3))
    for N in (5, 20, 80):
        print(f"pile of 300 pots x 8 pieces, card of {N}: all different {all_different(300, 8, N):.3f}; "
              f"pairs on the card {N * (N - 1) // 2}, of which from one pot on average {N * (N - 1) / 2 * 7 / 2399:.2f}")
    print(f"UMTRA's two cases: 1,200 classes of 20, N = 5: {all_different(1200, 20, 5):.4f};  64 classes of 600, N = 5: {all_different(64, 600, 5):.4f}")

    # TAML by hand: 8 cups want a wall of 4 mm, 2 crocks want 14 mm. Loss (start - wanted)^2; one step goes half of the way.
    wanted = np.array([4.] * 8 + [14.] * 2)
    grid = np.linspace(0, 20, 200001)
    print("\nTAML: weight, start, loss before (cup, crock), after (cup, crock), average after, Theil index before")
    for lam in (0, 3, 100):
        cost = [((t - wanted) ** 2).mean() / 4 + lam * theil((t - wanted) ** 2) for t in grid[::10]]
        t = grid[::10][int(np.argmin(cost))]; l = (t - wanted) ** 2
        print(f"  {lam:>3}  {t:.3f}   {l[0]:.1f}, {l[9]:.1f}   {l[0] / 4:.2f}, {l[9] / 4:.2f}   {l.mean() / 4:.2f}   {theil(l):.3f}")
    print(f"Theil index of a start at -100: {theil((-100 - wanted) ** 2):.4f}")
    p = np.linspace(0, 1, 100001); six = (1 - p) * 1 + p * 16; nine = (1 - p) * 6.25 + p * 6.25
    print(f"start 9 beats start 6 once the share of crocks passes {p[np.argmax(nine < six)]:.3f}")


if __name__ == "__main__":
    main()
