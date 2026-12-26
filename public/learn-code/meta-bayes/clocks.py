"""The clock shop: its clocks, the exact beliefs, and how a stated belief is marked.

A clock gains `habit` minutes a day. A reading is the habit plus a wobble of 2 minutes.
After DAYS more days the clock is off by DAYS * habit plus the wobbles of those days.
A belief about that number is a mixture of bells: (shares, middles, spreads),
three arrays with one row for each mean m of the readings.
"""
import numpy as np
from scipy.stats import norm

WOBBLE, SPREAD, DAYS, READINGS = 2.0, 2.0, 30, 3   # minutes; spread = how much habits differ
CENTRE, INSIDE = 1.92, 0.56                        # second book: makers at +-1.92, spread 0.56 inside each


def draw_clocks(rng, n, book="one maker", readings=READINGS):
    if book == "one maker":
        habit = rng.normal(0, SPREAD, n)
    else:
        habit = rng.choice([-CENTRE, CENTRE], n) + rng.normal(0, INSIDE, n)
    x = habit[:, None] + rng.normal(0, WOBBLE, (n, readings))
    off = DAYS * habit + rng.normal(0, WOBBLE * np.sqrt(DAYS), n)
    return habit, x, off


def belief(m, shares, centres, spreads, readings=READINGS, days=DAYS, wobble=WOBBLE):
    """Belief before = bells with these shares, centres and spreads. Returns the belief about the result."""
    m = np.asarray(m, float)[:, None]
    shares, centres, spreads = (np.atleast_1d(np.asarray(v, float)) for v in (shares, centres, spreads))
    noise = wobble**2 / readings
    log_share = np.log(shares) + norm.logpdf(m, centres, np.sqrt(spreads**2 + noise))
    after = np.exp(log_share - np.logaddexp.reduce(log_share, axis=1, keepdims=True))
    trust = spreads**2 / (spreads**2 + noise)
    middle = centres + trust * (m - centres)
    left = (1 - trust) * spreads**2                       # doubt about the habit that is left
    sd = np.sqrt(days**2 * left + days * wobble**2)       # plus the days themselves
    return after, days * middle, np.broadcast_to(sd, middle.shape)


def one_maker(m, **how):
    return belief(m, 1, 0, SPREAD, **how)


def two_makers(m, **how):
    return belief(m, [0.5, 0.5], [-CENTRE, CENTRE], [INSIDE, INSIDE], **how)


def point(m, line=lambda m: 0.75 * m, days=DAYS, sd=None):
    """One answer for the habit; only the days are left as doubt, or one fixed width `sd`."""
    m = np.asarray(m, float)[:, None]
    return np.ones_like(m), days * line(m), np.full_like(m, np.sqrt(days) * WOBBLE if sd is None else sd)


def chance_below(b, y):
    shares, middles, spreads = b
    return (shares * norm.cdf((y[:, None] - middles) / spreads)).sum(1)


def edge(b, chance):
    """The value with this much of the belief below it, by halving."""
    shares, middles, spreads = b
    low, high = (middles - 9 * spreads).min(1), (middles + 9 * spreads).max(1)
    for _ in range(40):
        half = (low + high) / 2
        under = chance_below(b, half) < chance
        low, high = np.where(under, half, low), np.where(under, high, half)
    return (low + high) / 2


def log_score(b, y):
    shares, middles, spreads = b
    logs = np.log(np.maximum(shares, 1e-300)) + norm.logpdf(y[:, None], middles, spreads)
    return np.logaddexp.reduce(logs, axis=1)


NODES, WEIGHTS = np.polynomial.hermite_e.hermegauss(24)
WEIGHTS = WEIGHTS / WEIGHTS.sum()


def mark(b, truth):
    """For each m: chance that the truth falls inside the 95% range, its width, the mean log score."""
    low, high = edge(b, 0.025), edge(b, 0.975)
    cover = chance_below(truth, high) - chance_below(truth, low)
    score = 0
    for j in range(truth[0].shape[1]):
        for node, weight in zip(NODES, WEIGHTS):
            score = score + truth[0][:, j] * weight * log_score(b, truth[1][:, j] + node * truth[2][:, j])
    return cover, high - low, score


# All possible means of three readings, in cells of 0.05, with the share of clocks in each cell.
CELL = 0.05
MEANS = np.arange(-160, 160) * CELL + CELL / 2


def cell_shares(book="two makers", readings=READINGS, moved=0.0):
    noise = WOBBLE**2 / readings
    edges = np.append(MEANS - CELL / 2, MEANS[-1] + CELL / 2)
    if book == "one maker":
        upto = norm.cdf(edges, moved, np.sqrt(SPREAD**2 + noise))
    else:
        sd = np.sqrt(INSIDE**2 + noise)
        upto = (norm.cdf(edges, -CENTRE, sd) + norm.cdf(edges, CENTRE, sd)) / 2
    return np.diff(upto) / (upto[-1] - upto[0])


def summary(marks, shares, unclear=0.7):
    """Cover, cover of the unclear clocks, width, score, score of the unclear clocks."""
    cover, width, score = marks
    near = np.abs(MEANS) < unclear
    group = shares * near / (shares * near).sum()
    return np.array([shares @ cover, group @ cover, shares @ width, shares @ score, group @ score])


def point_cover(days, trust=0.75, readings=READINGS):
    """Cover of the one adapted answer, one maker, closed form."""
    left = (1 - trust) * SPREAD**2
    real = days**2 * left + days * WOBBLE**2
    return 2 * norm.cdf(norm.ppf(0.975) * np.sqrt(days * WOBBLE**2 / real)) - 1


def moved_cover(centre, readings):
    """The one-maker belief is used for clocks whose maker has another centre."""
    trust = SPREAD**2 / (SPREAD**2 + WOBBLE**2 / readings)
    sd = np.sqrt(DAYS**2 * (1 - trust) * SPREAD**2 + DAYS * WOBBLE**2)
    shift, edge95 = DAYS * (1 - trust) * centre / sd, norm.ppf(0.975)
    return norm.cdf(edge95 - shift) - norm.cdf(-edge95 - shift)


if __name__ == "__main__":
    m = np.array([3.0])
    for days in (1, 7, 30):
        b = one_maker(m, days=days)
        p = point(m, days=days)
        print(f"readings 2, 3, 4, after {days:2d} days: belief {b[1][0,0]:6.2f} spread {b[2][0,0]:5.2f}, "
              f"range {edge(b, .025)[0]:6.1f} to {edge(b, .975)[0]:6.1f} | "
              f"one answer: range {edge(p, .025)[0]:6.1f} to {edge(p, .975)[0]:6.1f}, covers {point_cover(days):.1%}")
    print("\nTwo makers, belief after three readings")
    for mean in (3.0, 0.0):
        b = two_makers(np.array([mean]))
        inside = chance_below(b, np.array([20.0])) - chance_below(b, np.array([-20.0]))
        print(f"  mean {mean:.0f}: shares {b[0][0].round(4)}, middles {b[1][0].round(1)}, spread {b[2][0,0]:.1f}, "
              f"range {edge(b, .025)[0]:.1f} to {edge(b, .975)[0]:.1f}, off by less than 20 minutes: {inside[0]:.1%}")
    shares = cell_shares()
    print(f"\nTwo makers, exact marks. Unclear clocks (mean within 0.7 of zero): {shares[np.abs(MEANS) < .7].sum():.1%}")
    print("                                       days  cover  unclear  width   score  unclear")
    for days in (1, 7, 30):
        truth = two_makers(MEANS, days=days)
        sd = np.sqrt(days**2 + days * WOBBLE**2)
        curve = (truth[0] * truth[1]).sum(1)[:, None]
        spread_of_misses = np.sqrt((shares[:, None] * truth[0] * (truth[2]**2 + (truth[1] - curve)**2)).sum())
        rows = {"belief that knows both makers": truth, "one bell with the same two spreads": one_maker(MEANS, days=days),
                "one answer": point(MEANS, days=days),
                "best curve with one measured width": (np.ones_like(curve), curve, np.full_like(curve, spread_of_misses))}
        for name, b in rows.items():
            c, u, w, s, us = summary(mark(b, truth), shares)
            print(f"  {name:36s} {days:3d}  {c:.1%}  {u:.1%}  {w:6.1f}  {s:.3f}  {us:.3f}")
    truth = two_makers(np.array([0, .5, 1, 1.5, 2, 3]))
    print("one bell: cover at mean 0, 0.5, 1, 1.5, 2, 3:", (100 * mark(one_maker([0, .5, 1, 1.5, 2, 3]), truth)[0]).round(1))
    print("\nAnother maker: cover of the old belief at centre 0, 2, 4, 6, 8")
    for readings in (3, 10):
        print(f"  {readings:2d} readings:", (100 * moved_cover(np.array([0, 2, 4, 6, 8]), readings)).round(1))
