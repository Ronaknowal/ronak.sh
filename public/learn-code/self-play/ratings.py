"""Elo by hand, a circle, copies of a weak player, and the two parts of a table."""
import numpy as np
from posts import CIRCLE, balance, name, plans, table


def expected(rating, other):
    """The score, from 0 to 1, that Elo expects against the other."""
    return 1 / (1 + 10 ** ((other - rating) / 400))


def update(rating, other, score, step_elo=32):
    change = step_elo * (score - expected(rating, other))
    return rating + change, other - change


def fit(score, copies=None):
    """The ratings whose expected totals match the true totals. copies[i]: how often player i is in the pool."""
    n = len(score); copies = np.ones(n) if copies is None else np.asarray(copies, float)
    games = copies[:, None] * copies[None] - np.diag(copies)
    rating = np.zeros(n)
    for _ in range(200):                                # Newton steps on the usual log-likelihood
        e = expected(rating[:, None], rating[None])
        push = (games * (score - e)).sum(1)
        curve = games * e * (1 - e) * np.log(10) / 400
        curve = np.diag(curve.sum(1)) - curve + 1e-9 * np.ones((n, n))
        move = np.linalg.solve(curve, push)
        rating = rating + np.clip(move, -200, 200)
        if np.abs(move).max() < 1e-9: break
    return rating - rating.mean()


def split(win):
    """The part that ranks (difference of row averages) and the part that circles (the rest)."""
    average = win.mean(1)
    ranks = average[:, None] - average[None]
    return ranks, win - ranks


if __name__ == "__main__":
    print("Expected score with a lead of", ", ".join(f"{d}: {expected(d, 0):.3f}" for d in (0, 100, 200, 400)))
    r = dict.fromkeys(CIRCLE, 1200.0)
    print("Each beats the next, once per round of three games, step_elo 32:")
    for g in range(9):
        a, b = CIRCLE[g % 3], CIRCLE[(g + 1) % 3]
        r[a], r[b] = update(r[a], r[b], 1)
        if g < 3 or g == 8: print(f"  game {g + 1}: {name(a)} beats {name(b)}:", ", ".join(f"{name(p)} {v:.1f}" for p, v in r.items()))
    four = CIRCLE + [(5, 0, 0)]; win = table(four); score = (win + 1) / 2
    print("Fitted to all games of the circle:", np.round(fit(score[:3, :3]), 1) + 0.0)
    print("Copies of 5-0-0, lead of 2-1-2 over 3-2-0, score that the ratings give 3-2-0 against it (true score: 1)")
    for c in (0, 1, 2, 3, 5, 10, 20):
        x = fit(score, [1, 1, 1, c]) if c else np.r_[fit(score[:3, :3]), 0]
        print(f"  {c:2d}  {x[1] - x[0]:4.0f}  {expected(x[0], x[1]):.3f}")
    print("Average results in the table of four:", win.mean(1))
    for label, w in (("the circle", win[:3, :3]), ("the four", win), ("all 21", table(plans()))):
        ranks, circles = split(w); total = (w ** 2).sum()
        print(f"Share of the squares, {label}: ranks {(ranks ** 2).sum() / total:.1%}, circles {(circles ** 2).sum() / total:.1%}")
    P = plans(); W = table(P); x = fit((W + 1) / 2); top = P.index((2, 2, 1))
    print("All 21 plans, lead of 2-2-1 over the plans that beat it:", {name(P[j]): round(float(x[top] - x[j])) for j in np.flatnonzero(W[:, top] > 0)})
    i, j = np.nonzero(W > 0); a = W.sum(1)
    print(f"Pairs with a winner: {len(i)}. The winner has the higher average in {(a[i] > a[j]).sum()}, the lower in {(a[i] < a[j]).sum()}, the same in {(a[i] == a[j]).sum()}")
    for c in (1, 20):
        w = table(CIRCLE + [(5, 0, 0)] * c); print(f"Average result against a balanced mix, {c} copies of 5-0-0:", np.round(w @ balance(w), 3)[:4] + 0.0)
