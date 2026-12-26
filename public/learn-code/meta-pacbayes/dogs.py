"""The world of dogs and rain, the list of learners, and their exact errors for eight walks.

Rain has a strength from 1 to 6. A dog with limit t goes out if the rain is at most t; in 5 of 100
walks it does the opposite. The rule "limit a" predicts "goes out" if the rain is at most a.
"""
from itertools import combinations
from math import lgamma

import numpy as np

from bounds import new_task, price

LIMITS = np.arange(7)                                               # 0 to 6
FAMILY = np.array([0, 0.10, 0.25, 0.40, 0.15, 0.05, 0.05])          # share of dogs with each limit
ODD = 0.05                                                          # chance of the opposite
TRUE_ERROR = ODD + (1 - 2 * ODD) * abs(LIMITS[:, None] - LIMITS) / 6     # [rule, dog]

CELLS = [(rain, went) for rain in range(1, 7) for went in (0, 1)]   # the 12 kinds of walk
WRONG = np.array([[float((rain <= rule) != bool(went)) for rule in LIMITS] for rain, went in CELLS])
CHANCE = np.array([[(1 - ODD if (rain <= dog) == bool(went) else ODD) / 6 for rain, went in CELLS] for dog in LIMITS])


def list_of_learners():
    """A learner = shares before (place c, sharpness s) and a trust in the dog's own walks."""
    shares = [(3, 0)] + [(c, s) for s in (1, 2, 4, 8) for c in LIMITS]      # sharpness 0: even shares
    return [(int(c), s, trust) for c, s in shares for trust in (0, 1, 2, 4, 8, 16)]


LEARNERS = list_of_learners()


def shares_before(place, sharpness):
    before = np.exp(-float(sharpness) * abs(LIMITS - place))
    return before / before.sum()


def adapt(learner, errors):
    """Shares after: every wrong prediction of a rule divides its share by e**trust. errors: [..., rule]."""
    place, sharpness, trust = learner
    score = np.log(shares_before(place, sharpness)) - trust * errors
    weight = np.exp(score - score.max(-1, keepdims=True))
    return weight / weight.sum(-1, keepdims=True)


def draw_walks(rng, limits, walks):
    """How often each kind of walk was seen, for dogs with the given limits."""
    kinds = np.empty((len(limits), 12), int)
    for limit in np.unique(limits):
        rows = limits == limit
        kinds[rows] = rng.multinomial(walks, CHANCE[limit], rows.sum())
    return kinds


def draw_dogs(rng, n, walks):
    limits = rng.choice(7, n, p=FAMILY)
    return limits, draw_walks(rng, limits, walks)


def notebooks(walks):
    """All notebooks of `walks` walks, order ignored: how often each of the 12 kinds appears."""
    rows = []
    for bars in combinations(range(walks + 11), 11):
        edges = (-1, *bars, walks + 11)
        rows.append([b - a - 1 for a, b in zip(edges, edges[1:])])
    return np.array(rows, dtype=np.int16)


def exact_table(walks=8):
    """For every learner and every possible notebook: support error, price, error on a hidden walk."""
    books = notebooks(walks)
    log_factorial = np.array([lgamma(i + 1) for i in range(walks + 1)])
    ways = log_factorial[walks] - log_factorial[books].sum(1)
    chance = np.exp(ways[:, None] + books @ np.log(CHANCE).T) * FAMILY       # [notebook, limit], sums to 1
    errors, same = np.unique((books @ WRONG).astype(int), axis=0, return_inverse=True)
    same = same.ravel()                                                      # many notebooks share their errors
    grouped = np.zeros((len(errors), 7))
    np.add.at(grouped, same, chance)
    # Errors on the other walks when one walk of a given kind is hidden.
    hidden = [np.nonzero(books[:, kind])[0] for kind in range(12)]
    rest = [np.unique(errors[same[rows]] - WRONG[kind].astype(int), axis=0, return_inverse=True) for kind, rows in enumerate(hidden)]
    G = len(LEARNERS)
    seen, paid = np.zeros((G, len(errors)), np.float32), np.zeros((G, len(errors)), np.float32)
    missed = np.zeros((G, len(books)), np.float32)
    truth, by_limit = np.zeros(G), np.zeros((G, 7))
    for g, learner in enumerate(LEARNERS):
        after = adapt(learner, errors)
        seen[g] = (after * errors).sum(1) / walks
        paid[g] = price(after, shares_before(*learner[:2]))
        true = after @ TRUE_ERROR                                            # [notebook, limit of the dog]
        truth[g] = (grouped * true).sum()
        by_limit[g] = (grouped * true).sum(0) / np.maximum(grouped.sum(0), 1e-300)
        for kind, rows in enumerate(hidden):
            fewer, where = rest[kind]
            missed[g, rows] += books[rows, kind] / walks * (adapt(learner, fewer) @ WRONG[kind])[where.ravel()]
    weight = chance.sum(1)
    group_weight = grouped.sum(1)
    return dict(walks=walks, chance=chance, same=same, seen=seen, paid=paid, missed=missed, truth=truth, by_limit=by_limit,
                truth_one_fewer=missed @ weight, mean_seen=seen @ group_weight, mean_paid=paid @ group_weight)


if __name__ == "__main__":
    t = exact_table()
    print(f"{len(t['same']):,} notebooks of eight walks, {len(LEARNERS)} learners; chances sum to {t['chance'].sum():.6f}")
    print("learner (place, sharpness, trust)   support error   price   truth, 8 walks   truth, 7 walks")
    named = [(3, 8, 0), (3, 1, 1), (3, 4, 16), (3, 0, 16)]
    best = [LEARNERS[g] for g in np.argsort(t["truth"])[:3]]
    for learner in dict.fromkeys(best + named):
        g = LEARNERS.index(learner)
        print(f"{str(learner):35s} {t['mean_seen'][g]:.4f}          {t['mean_paid'][g]:.3f}   {t['truth'][g]:.4f}           {t['truth_one_fewer'][g]:.4f}")
    print(f"limit 3 for every dog, exactly: {TRUE_ERROR[3] @ FAMILY:.4f}")
    for learner in ((3, 8, 0), (3, 4, 16)):
        print("error for a dog with limit 1 to 6:", learner, np.round(t["by_limit"][LEARNERS.index(learner)][1:], 3))
    print("\nThe two gaps for 100 dogs: allowed, and real")
    for learner in ((3, 8, 0), (3, 1, 1), (3, 4, 16)):
        g = LEARNERS.index(learner)
        one, two, root, sharp = new_task(t["mean_seen"][g], t["mean_paid"][g], 100, 8, len(LEARNERS))
        print(f"{str(learner):12s} gap one {one:.3f} (real {t['truth'][g] - t['mean_seen'][g]:.3f})   gap two {two:.3f}   promise {root:.3f}, sharper {sharp:.3f}")
    print("\nPicked by the best promise, if the averages are exact")
    for tasks in (100, 1000, 10**9):
        _, _, root, sharp = new_task(t["mean_seen"], t["mean_paid"], tasks, 8, len(LEARNERS))
        g, h, b = root.argmin(), sharp.argmin(), t["truth"].argmin()
        print(f"{tasks:>13,} dogs: square root {LEARNERS[g]} {root[g]:.3f}, truth {t['truth'][g]:.3f} | sharper {LEARNERS[h]} {sharp[h]:.3f}, truth {t['truth'][h]:.3f} | promise of the best learner {root[b]:.3f}, {sharp[b]:.3f}")
    print("\nCheck by simulation: 200,000 dogs, seed 9000")
    limits, kinds = draw_dogs(np.random.default_rng(9000), 200_000, 8)
    for learner in ((3, 0, 16), (3, 1, 1), (3, 4, 0), (3, 4, 16), (0, 8, 0)):
        error = (adapt(learner, kinds @ WRONG) @ TRUE_ERROR)[np.arange(len(limits)), limits]
        g, spread = LEARNERS.index(learner), error.std() / len(limits) ** 0.5
        print(f"{str(learner):12s} simulated {error.mean():.4f}, exact {t['truth'][g]:.4f}, difference {(error.mean() - t['truth'][g]) / spread:+.1f} standard errors")
