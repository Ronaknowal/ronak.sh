"""One lift by hand, then six lifts: which policies does a charge find, and what lies between them?"""
import numpy as np
from crane import LIFTS, best_for_charge, table, value

LIMIT = 0.5


def corners(P, reward, cost, highest=1e4):
    """Policies that are best for some charge, found by halving: is anything above the line between two?"""
    J = lambda pi: (value(P, reward, pi), value(P, cost, pi))
    found = {}

    def between(a, b):
        (r1, c1), (r2, c2) = J(a), J(b)
        if c1 - c2 < 1e-9:
            return
        price = (r1 - r2) / (c1 - c2)
        middle = best_for_charge(P, reward, cost, price)
        r, c = J(middle)
        if r - price * c > r1 - price * c1 + 1e-9:
            between(a, middle), between(middle, b)
        else:
            found[price] = a
    last = best_for_charge(P, reward, cost, highest)
    between(best_for_charge(P, reward, cost, 0.0), last)
    return [(price, *J(pi), pi) for price, pi in sorted(found.items(), key=lambda x: x[0])] + [(np.inf, *J(last), last)]


def best_mix(P, reward, cost, limit=LIMIT):
    """Pallets, price and the share of the costlier corner when the limit lies between two corners."""
    line = corners(P, reward, cost)
    if limit >= line[0][2]:
        return line[0][1], 0.0, 1.0
    for (price, r1, c1, _), (_, r2, c2, _) in zip(line[:-1], line[1:]):
        if c1 > limit >= c2:
            share = (limit - c2) / (c1 - c2)
            return share * r1 + (1 - share) * r2, price, share
    return None                                     # no policy keeps the limit


def every_fixed_policy(P, reward, cost):
    """Pallets and knocks of all 3**11 policies without a coin (11 situations can occur)."""
    n = 3**11
    actions = [(np.arange(n) // 3**i) % 3 for i in range(11)]
    pallets, knocks, chance, k = np.zeros(n), np.zeros(n), np.stack([np.ones(n), np.zeros(n)]), 0
    for lift in range(LIFTS):
        after = np.zeros((2, n))
        for load in range(2 if lift else 1):
            a, k = actions[k], k + 1
            pallets += chance[load] * reward[load][a]
            knocks += chance[load] * cost[load][a]
            after += chance[load] * P[load][a].T
        chance = after
    return pallets, knocks


if __name__ == "__main__":
    print("one lift, limit 0.2: share fast", 0.2 / 0.5, " pallets", 1 + 2 * 0.4, " price", 2 / 0.5)
    P, reward, cost = table()
    print("\nsix lifts\ncharge from      to   pallets  knocks")
    low = 0.0
    for price, r, c, _ in corners(P, reward, cost):
        print(f"{low:11.3f} {price:7.3f} {r:9.3f} {c:7.3f}")
        low = price
    pallets, price, share = best_mix(P, reward, cost)
    print(f"limit {LIMIT}: mix {share:.3f} of the costlier corner, {pallets:.3f} pallets, price {price:.3f}")
    all_pallets, all_knocks = every_fixed_policy(P, reward, cost)
    inside = all_knocks <= LIMIT + 1e-12
    i = np.argmax(np.where(inside, all_pallets, -1))
    print(f"{len(all_pallets):,} policies without a coin, {len(set(zip(all_pallets.round(9), all_knocks.round(9)))):,} different results")
    print(f"best of them within the limit: {all_pallets[i]:.3f} pallets, {all_knocks[i]:.3f} knocks")
    print("\nthe same charges and the same limit in other worlds (pallets / knocks)")
    for name, world in [("as given", {}), ("pay doubled", dict(pay=2.0)), ("calmer load", dict(start_swing=0.3)), ("wilder load", dict(start_swing=0.7))]:
        P, reward, cost = table(**world)
        lifted = table()[1]
        cells = []
        for charge in (2.0, 2.5, 3.0, 4.0):
            pi = best_for_charge(P, reward, cost, charge)
            cells.append(f"charge {charge}: {value(P, lifted, pi):5.2f} / {value(P, cost, pi):.3f}")
        r, price, _ = best_mix(P, reward, cost)
        print(f"{name:12s}", "  ".join(cells), f"  limit: {r / world.get('pay', 1):5.2f} / 0.500 at price {price:.3f}")
