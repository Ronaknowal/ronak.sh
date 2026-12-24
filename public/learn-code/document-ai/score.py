"""Score records: five outcomes for a field, pooled F1, and line items paired one to one.

    python score.py             the two small examples of the lesson
"""
import itertools
from invoices import COLUMNS, FIELDS


def same(a, b):
    """The rule for "right", fixed before scoring: equal after dropping commas and outer spaces."""
    return a.replace(",", "").strip() == b.replace(",", "").strip()


def outcome(true, given):
    if not true:
        return "invented" if given else "rightly empty"
    return "missed" if not given else "right" if same(true, given) else "wrong value"


def f1(outcomes):
    n = {name: outcomes.count(name) for name in ("right", "wrong value", "missed", "invented")}
    tp, fp, fn = n["right"], n["wrong value"] + n["invented"], n["wrong value"] + n["missed"]
    return tp, fp, fn, 2 * tp / (2 * tp + fp + fn) if tp + fp + fn else float("nan")


def pair_rows(true, given):
    """Pair rows one to one so that the most cells agree. Small tables only: it tries every pairing."""
    agree = [[sum(bool(g[c]) and same(t[c], g[c]) for c in COLUMNS) for g in given] for t in true]
    if len(true) <= len(given):
        pairings = ([(i, j) for i, j in enumerate(p)] for p in itertools.permutations(range(len(given)), len(true)))
    else:
        pairings = ([(i, j) for j, i in enumerate(p)] for p in itertools.permutations(range(len(true)), len(given)))
    best = max(pairings, key=lambda pairs: sum(agree[i][j] for i, j in pairs))
    cells = lambda rows: sum(bool(r[c]) for r in rows for c in COLUMNS)
    return best, sum(agree[i][j] for i, j in best), cells(true), cells(given)


if __name__ == "__main__":
    true = dict(zip(FIELDS, ["20417", "2026-10-05", "", "122.50", "12.25", "134.75"]))
    given = dict(zip(FIELDS, ["20417", "2026-10-05", "2026-10-02", "122.50", "", "180.00"]))
    results = [outcome(true[f], given[f]) for f in FIELDS]
    for f, r in zip(FIELDS, results):
        print(f"{f:<9} page {true[f] or '-':<11} answer {given[f] or '-':<11} {r}")
    print("TP %d  FP %d  FN %d  F1 %.2f\n" % f1(results))
    row = lambda *cells: dict(zip(COLUMNS, cells))
    true = [row("Seed packets, printed", "4", "12.50", "50.00"), row("Catalogue, folded", "2", "30.00", "60.00"), row("Labels", "10", "1.25", "12.50")]
    given = [true[0], row("Catalogue, folded Labels", "2", "30.00", "12.50")]
    pairs, hits, n_true, n_given = pair_rows(true, given)
    print("rows paired (true, answer):", [(i + 1, j + 1) for i, j in pairs])
    print(f"cells right {hits}, on the page {n_true}, answered {n_given}, F1 {2 * hits / (n_true + n_given):.2f}")
