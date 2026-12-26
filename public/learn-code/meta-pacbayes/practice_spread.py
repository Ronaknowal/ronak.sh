"""Practice 6: put equal shares on eight learners instead of picking one."""
import sys
from math import log, sqrt

import numpy as np

from bounds import DELTA, hidden_example, largest_error
from dogs import FAMILY, LEARNERS, exact_table

G = len(LEARNERS)


def bound(seen, paid, over_list, dogs, walks=8):
    """Sharper form with any shares over the list; `over_list` is their price."""
    examples = dogs * walks
    first = largest_error(seen, (dogs * paid + over_list + log(4 * sqrt(examples) / DELTA)) / examples)
    return float(largest_error(first, (over_list + log(4 * sqrt(dogs) / DELTA)) / dogs))


table, rng = exact_table(), np.random.default_rng(9600)
cumulative = np.cumsum(table["chance"] / np.maximum(table["chance"].sum(0), 1e-300), axis=0)
kennels = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
print(f"price of one learner ln {G} = {log(G):.2f}, of equal shares on eight ln({G}/8) = {log(G / 8):.2f}; medians over {kennels} kennels")
for dogs in (20, 100, 1000):
    rows = []
    for _ in range(kennels):
        book = [min(np.searchsorted(cumulative[:, limit], rng.random()), len(cumulative) - 1) for limit in rng.choice(7, dogs, p=FAMILY)]
        same = table["same"][book]
        seen, paid, missed = table["seen"][:, same].mean(1), table["paid"][:, same].mean(1), table["missed"][:, book].mean(1)
        eight = np.argsort(missed)[:8]
        one = eight[0]
        rows.append([bound(seen[one], paid[one], log(G), dogs), bound(seen[eight].mean(), paid[eight].mean(), log(G / 8), dogs),
                     table["truth"][one], table["truth"][eight].mean(),
                     hidden_example(missed[one], dogs, G), largest_error(missed[eight].mean(), (log(G / 8) + log(2 * sqrt(dogs) / DELTA)) / dogs)])
    x = np.array(rows, float)
    m = np.median(x, 0)
    print(f"{dogs:5d} dogs  bound: one {m[0]:.3f}, eight {m[1]:.3f} (eight lower in {(x[:, 1] < x[:, 0]).mean():.0%}); truth {m[2]:.3f}, {m[3]:.3f}; hidden walk: one {m[4]:.3f}, eight {m[5]:.3f}")
