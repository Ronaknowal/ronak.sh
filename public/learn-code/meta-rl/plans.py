"""Plans on paper, worked out exactly with fractions. No learning in this file."""
from fractions import Fraction as F
from functools import lru_cache
from itertools import product
import numpy as np

SHARES = (2, 1, 1, 1, 1)                                             # six past lakes: north twice, four bays once


def favourite(shares, mornings):
    return F(2 * mornings * max(shares), sum(shares))


def in_turn(shares, mornings):
    order = sorted(shares, reverse=True)
    return sum(F(s, sum(shares)) * 2 * max(mornings - i, 0) for i, s in enumerate(order))


def climb_first(mornings):
    return F(2 * (mornings - 1))


def best_plan(shares, mornings):
    """Try every choice for every set of bays that is still possible. Returns fish and the first choice."""
    @lru_cache(None)
    def value(left, m):
        if m == 0:
            return F(0), None
        mass, best = sum(shares[k] for k in left), (climb_first(m), 'climb')
        for k in left:
            p, rest = F(shares[k], mass), tuple(j for j in left if j != k)
            v = p * 2 * m + ((1 - p) * value(rest, m - 1)[0] if rest else 0)
            if v > best[0]:
                best = v, f'bay {k + 1}'
        return best
    return value(tuple(range(len(shares))), mornings)


def list_after(tries, far=False):
    """Fish on the next morning after so many tries from the list; the bay outside the list is tried last."""
    if far:
        return F(2 if tries >= 5 else 0)
    found = F(sum(SHARES[:tries]), 6)
    return 2 * (found + (F(SHARES[tries], 6) if tries < 5 else 0))


def drawn_at_once(north, n):
    """n tries drawn without learning in between, then the bay that was found, or else the likeliest untried one."""
    chance, total = [north] + [(1 - north) / 4] * 4, 0
    for tries in product(range(5), repeat=n):
        p = np.prod([chance[k] for k in tries])
        rest = [SHARES[k] for k in range(5) if k not in tries]
        total += p * 2 * (sum(SHARES[k] for k in set(tries)) + max(rest)) / 6
    return total


if __name__ == '__main__':
    print('mornings  favourite  in turn  climb first  best plan')
    for e in range(1, 9):
        v, first = best_plan(SHARES, e)
        print(f'{e:8d}  {float(favourite(SHARES, e)):9.3f}  {float(in_turn(SHARES, e)):7.3f}  {float(climb_first(e)):11.3f}  {float(v):9.3f}  first: {first}')
    print('shares 5:1:1:1:1, four mornings, best plan first:', best_plan((5, 1, 1, 1, 1), 4)[1])
    print('after 1, 2, 3 tries from the list, near lakes:', *(f'{float(list_after(n)):.3f}' for n in (1, 2, 3)))
    for n in (1, 2, 3):
        v, s = max((drawn_at_once(i / 100, n), i / 100) for i in range(101))
        print(f'free mornings {n}, tries drawn at once: at most {v:.3f}', '(any start does)' if n == 1 else f'(north share {s})')
    b = F(3, 4)                                                      # reed bed: chance that the fish bite in the right bay
    west = F(1, 2) * 2 * b
    caught = F(1, 2) * b                                             # west tried, fish: it is the west lake
    change = caught * 2 * b + (F(1, 2) * 1) * 2 * b                  # nothing: go east; right in every east lake
    print('reed bed: always west', float(west), ' stay after fish, else change', float(change), ' reeds, then the bay they name', float(2 * b))
