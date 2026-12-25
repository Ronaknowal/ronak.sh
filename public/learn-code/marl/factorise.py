"""Which team values can be made from separate scores?

sum       Q_tot = U_Mira + U_Joss                               (the form of VDN)
monotone  Q_tot never falls when one hand's own score rises     (the form of QMIX, with a mix of any shape)

A monotone table rises, or stays, along SOME order of its rows and SOME order of its
columns. So the best monotone fit is found by trying all orders and solving a small
convex problem for each. `weight` says how often each pair occurs in the data."""
import itertools
import numpy as np
from dark_change import explored
from games import DARK_CHANGE


def sum_fit(table, weight):
    rows, columns = table.shape
    inputs = np.array([np.r_[np.eye(rows)[i], np.eye(columns)[j]] for i in range(rows) for j in range(columns)])
    root = np.sqrt(weight.ravel())
    scores = np.linalg.lstsq(inputs * root[:, None], table.ravel() * root, rcond=None)[0]
    return scores[:rows, None] + scores[None, rows:]


def rising(values, weight):
    """Closest list that never falls: neighbours in the wrong order are merged into their average."""
    blocks = []
    for v, w in zip(values, weight):
        blocks.append([v, w, 1])
        while len(blocks) > 1 and blocks[-2][0] > blocks[-1][0]:
            v2, w2, n2 = blocks.pop()
            v1, w1, n1 = blocks.pop()
            blocks.append([(v1 * w1 + v2 * w2) / (w1 + w2), w1 + w2, n1 + n2])
    return np.concatenate([[v] * n for v, _, n in blocks])


def rising_table(table, weight, rounds=20000):
    """Closest table that never falls along rows or columns (Dykstra's alternating projections)."""
    x, fix_rows, fix_columns = table.astype(float), 0 * table, 0 * table
    for k in range(rounds):
        y = np.array([rising(r, w) for r, w in zip(x + fix_rows, weight)])
        fix_rows = x + fix_rows - y
        new = np.array([rising(r, w) for r, w in zip((y + fix_columns).T, weight.T)]).T
        fix_columns = y + fix_columns - new
        moved, x = abs(new - x).max(), new
        if moved < 1e-12 and k > 20:
            break
    return x


def monotone_fits(table, weight):
    """Every best monotone fit. Two fits with the same error can disagree about the best pair."""
    found = []
    for r in itertools.permutations(range(table.shape[0])):
        for c in itertools.permutations(range(table.shape[1])):
            order = np.ix_(r, c)
            fitted = np.empty(table.shape)
            fitted[order] = rising_table(table[order], weight[order])
            found.append(((weight * (fitted - table) ** 2).sum(), fitted))
    least = min(error for error, _ in found)
    best = []
    for error, fitted in found:
        if error < least + 1e-7 and not any(np.allclose(fitted, other, atol=1e-3) for other in best):
            best.append(fitted)
    return best


def sum_fits(table, weight):
    return [sum_fit(table, weight)]                         # the best sum is unique when every pair occurs


def picks(fits, tolerance=1e-6):
    """Every pair that has the highest fitted team value in one of the best fits.
    More than one pair: the data leave no single pick."""
    return sorted({tuple(map(int, p)) for fitted in fits for p in np.argwhere(fitted >= fitted.max() - tolerance)})


def describe(name, table, weight):
    print(f"\n{name}")
    for form, fit in (("sum", sum_fits), ("monotone", monotone_fits)):
        fits = fit(table, weight)
        pairs, error = picks(fits), (weight * (fits[0] - table) ** 2).sum()
        worth = ", ".join(f"{table[p]:g}" for p in pairs)
        verdict = f"picks the pair worth {worth}" if len(pairs) == 1 else f"no single pick: {len(pairs)} pairs, worth {worth}"
        if len(fits) > 1:
            verdict += f"  ({len(fits)} fits are equally good; one is shown)"
        print(f"  {form:<9} error {error:7.2f}   values {np.array2string(fits[0].round(2) + 0.0, separator=' ').replace(chr(10), '')}")
        print(f"            {verdict}")


if __name__ == "__main__":
    even = lambda table: np.ones(table.shape) / table.size
    for name, table in (("two separate jobs", [[1, 3], [2, 4]]), ("more than the sum (QMIX paper)", [[0, 1], [1, 8]]),
                        ("do the same", [[1, 0], [0, 1]]), ("the dark change, every pair equally often", DARK_CHANGE)):
        table = np.array(table, float)
        describe(name, table, even(table))
    for epsilon in (0.1, 0.25, 0.3):
        chance = explored(0, epsilon)
        describe(f"the dark change, data around backdrop/backdrop with epsilon {epsilon}", DARK_CHANGE, np.outer(chance, chance))
