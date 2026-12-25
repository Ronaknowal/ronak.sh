"""One shift as a law of knocks: four kinds of limit, the end of a shift, and shields."""
import numpy as np
from crane import FAST, JAM_COST, KNOCK, LIFTS, SLOW, STEADY, SWINGING, WAIT, best_for_charge, table, value
from mix import corners


def always(steady, swinging):
    pi = np.zeros((LIFTS, 2, 3))
    pi[:, STEADY, steady] = pi[:, SWINGING, swinging] = 1
    return pi


def law(P, pi, most=40):
    """Chance of 0, 1, 2, ... knocks in one shift; a jam counts as 3 more and ends the shift."""
    now, over = np.zeros((2, most)), np.zeros(most)
    now[STEADY, 0] = 1
    for h in reversed(range(LIFTS)):
        after = np.zeros((2, most))
        for load in range(2):
            for a in range(3):
                part = now[load] * pi[h, load, a]
                knock = KNOCK[a] if load == SWINGING else 0.0
                part = part * (1 - knock) + np.roll(part, 1) * knock
                after += P[load, a][:, None] * part
                over += (1 - P[load, a].sum()) * np.roll(part, int(JAM_COST))
        now = after
    return over + now.sum(0)


def worst(chances, share):
    """CVaR of the cost: the average of the highest `share` of shifts."""
    left, total = share, 0.0
    for k in reversed(range(len(chances))):
        take = min(left, chances[k])
        total, left = total + take * k, left - take
    return total / share


def jam_chance(P, pi):
    missing = 1 - P.sum(-1)
    return value(P, missing, pi)


def under_shield(P, reward, allowed, miss):
    """Best policy for pallets when a shield replaces barred actions, except in the swings it misses."""
    v, pi = np.zeros(2), np.zeros((LIFTS, 2, 3))
    for h in range(LIFTS):
        q = reward + P @ v
        pi[h, STEADY, q[STEADY].argmax()] = 1
        pi[h, SWINGING, q[SWINGING].argmax()] += miss
        pi[h, SWINGING, max(allowed, key=lambda a: q[SWINGING, a])] += 1 - miss
        v = (pi[h] * q).sum(1)
    return pi


def chance_plan(P, reward, most_chance, bad=3):
    """Most pallets when `bad` or more knocks may happen in at most this share of shifts.
    The state also holds the knocks so far. Returns pallets, mean knocks, chance; mixes two plans if needed."""
    def best(price):
        # v[load, knocks so far] = value, pallets, knocks, chance of a bad shift
        end = np.zeros((bad + 1, 4))
        end[bad] = [-price, 0, 0, 1]
        v = np.stack([end, end])
        for _ in range(LIFTS):
            new = np.zeros_like(v)
            for load in range(2):
                for k in range(bad + 1):
                    options = []
                    for a in range(3):
                        total = np.array([reward[load, a], reward[load, a], 0, 0])
                        for hit, p in ((0, 1 - KNOCK[a] * load), (1, KNOCK[a] * load)):
                            for n in range(2):
                                total = total + p * P[load, a, n] * (v[n, min(bad, k + hit)] + [0, 0, hit, 0])
                            jam = 1 - P[load, a].sum()
                            total = total + p * jam * (end[min(bad, k + hit + int(JAM_COST))] + [0, 0, hit + JAM_COST, 0])
                        options.append(total)
                    new[load, k] = max(options, key=lambda x: x[0])
            v = new
        return v[STEADY, 0, 1:]
    low, high = 0.0, 1e6
    for _ in range(70):
        price = (low + high) / 2
        low, high = (low, price) if best(price)[2] <= most_chance else (price, high)
    inside, outside = best(high), best(low)
    share = 0.0 if outside[2] <= inside[2] else (most_chance - inside[2]) / (outside[2] - inside[2])
    return share * outside + (1 - share) * inside


def coin(P, reward, cost, limit=0.5):
    """Best policy under the limit on the average: mix the two corners inside the one state where they differ."""
    line = corners(P, reward, cost)
    a, b = next((x[3], y[3]) for x, y in zip(line[:-1], line[1:]) if x[2] > limit >= y[2])
    low, high = 0.0, 1.0
    for _ in range(60):
        share = (low + high) / 2
        low, high = (share, high) if value(P, cost, share * a + (1 - share) * b) <= limit else (low, share)
    return low * a + (1 - low) * b


if __name__ == "__main__":
    P, reward, cost = table()
    k = np.arange(40)
    print("policy                            pallets   mean  P(3+)  worst 10%   jam")
    best = coin(P, reward, cost)
    fast, slow = always(FAST, FAST), always(SLOW, SLOW)
    share = 0.5 / value(P, cost, fast)
    rows = [("best under mean 0.5 (coin)", value(P, reward, best), law(P, best), jam_chance(P, best)),
            ("coin per shift: fast or slow", share * value(P, reward, fast) + (1 - share) * 6, share * law(P, fast) + (1 - share) * law(P, slow), share * jam_chance(P, fast))]
    for name, pi in [("fast, slow while swinging", always(FAST, SLOW)), ("fast, wait while swinging", always(FAST, WAIT)), ("always fast", fast), ("always slow", slow)]:
        rows.append((name, value(P, reward, pi), law(P, pi), jam_chance(P, pi)))
    for name, pallets, chances, jam in rows:
        print(f"{name:32s} {pallets:8.3f} {chances @ k:6.3f} {chances[3:].sum():6.1%} {worst(chances, 0.1):9.2f} {jam:7.1%}")

    print("\nmost pallets when 3 or more knocks may happen in at most this share of shifts:")
    for most_chance in (0.0, 0.01, 0.05):
        pallets, knocks, _ = chance_plan(P, reward, most_chance)
        print(f"  {most_chance:4.0%}: {pallets:6.2f} pallets, {knocks:.2f} knocks on average")

    print("\na jam ends the shift. Leave its own cost of 3 out, and plan for 0.5:")
    P, reward, short = table(jam_cost=0.0)
    pi = coin(P, reward, short)
    print(f"  believed {value(P, short, pi):.3f} knocks, true {value(P, cost, pi):.3f}, jams {jam_chance(P, pi):.1%} (counted rightly: {jam_chance(P, best):.1%})")
    print("only 3 of 6 lifts recorded, value after the cut set to 0:")
    pi, chance, seen = always(FAST, SLOW), np.array([1.0, 0.0]), 0.0
    for lift in range(3):
        seen += (chance[:, None] * pi[LIFTS - 1 - lift] * cost).sum()
        chance = np.einsum("s,sa,sat->t", chance, pi[LIFTS - 1 - lift], P)
    print(f"  fast, slow while swinging: seen {seen:.2f}, true {value(P, cost, pi):.2f}")

    print("\nshields: best policy for pallets under each (knocks, jams)")
    for name, allowed in [("no fast while swinging", (WAIT, SLOW)), ("only wait while swinging", (WAIT,))]:
        cells = []
        for miss in (0, 0.1, 0.3, 1):
            pi = under_shield(P, reward, allowed, miss)
            cells.append(f"misses {miss:4.0%}: {value(P, cost, pi):.3f}, {jam_chance(P, pi):5.1%}")
        print(f"  {name:25s}", "   ".join(cells))
