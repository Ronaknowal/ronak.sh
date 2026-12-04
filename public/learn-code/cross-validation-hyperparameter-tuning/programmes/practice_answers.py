"""Check the numerical practice answers with the lesson's own helpers.

Each block is labelled with its task number. Importing the helper files
does not run their main functions.
"""

from fractions import Fraction as F
from math import ceil, comb, log
import numpy as np
from fold_fitted_pipeline import fit_prepare, transform
from split_information_contracts import coverage, source_positions
from finite_selection_optimism import exact_mean
from search_results_and_refit import select_table
from holdout_mse_identity import holdout_identity
from bootstrap_the_whole_statistic import sampling_law, whole_statistic
from resource_tournaments import hyperband_brackets


def f1(tp, fn, fp, tn):
    denominator = 2 * tp + fp + fn
    return F(2 * tp, denominator) if denominator else F(0)


def task(number, *lines):
    print(f"Task {number}")
    for line in lines:
        print("  " + line)


def main():
    folds = [F(3, 4), F(1, 3), F(2, 3)]
    task(1, f"fold mean {sum(folds) / 3}, pooled {F(6, 10)}")

    plan = [
        (range(0, 5), [5, 6]), (range(0, 7), [7, 8]),
        (range(0, 9), [9]),
    ]
    task(4, f"coverage {coverage(10, plan)}")

    constants = [(0, 0, 0), (1, 1, 1)]
    task(
        5, f"constants only {exact_mean(constants, n=3)}",
        f"with 100 added {exact_mean(constants + [(1, 0, 0)], n=3)}",
    )

    draws = log(1 - 0.90) / log(1 - 0.03)
    task(7, f"T >= {draws:.4f}, so {ceil(draws)} draws")

    # Uniform(0.1, 0.5) loss: EI = integral of (0.3 - y) / 0.4 dy.
    ei = F(1, 2) * F(2, 10) ** 2 / F(4, 10)
    task(8, f"EI {ei}, P(improve) {F(2, 10) / F(4, 10)}")

    counts = [27, 9, 3, 1]
    budgets = [5, 15, 45, 135]
    resumed = sum(
        n * (r - (budgets[i - 1] if i else 0))
        for i, (n, r) in enumerate(zip(counts, budgets))
    )
    fresh = sum(n * r for n, r in zip(counts, budgets))
    task(9, f"fresh {fresh}, all at 135: {27 * 135}, resumed {resumed}")

    lines = []
    for labels in [[0] * 4 + [1] * 4, [0] * 3 + [1] * 5]:
        correct = 0
        for i, held in enumerate(labels):
            rest = labels[:i] + labels[i + 1 :]
            majority = int(sum(rest) * 2 > len(rest))
            correct += majority == held
        lines.append(f"labels {labels}: LOO {correct}/{len(labels)}")
    task(10, *lines)

    state = fit_prepare([[1], [5], [np.nan], [9], [10]])
    held = transform(state, [[12], [np.nan]])[:, 0]
    changed = transform(state, [[28], [np.nan]])[:, 0]
    task(
        11,
        f"median {state.medians[0]}, mean {state.means[0]:.4f},"
        f" variance {state.variances[0]:.4f},"
        f" scale {state.scales[0]:.4f}",
        f"held {held.round(4).tolist()}, after 12 -> 28"
        f" {changed.round(4).tolist()}",
    )

    confusion = [(2, 0, 1, 1), (0, 1, 0, 3)]
    per_fold = [f1(*row) for row in confusion]
    pooled = f1(*(sum(row[i] for row in confusion) for i in range(4)))
    task(
        12,
        f"fold F1 {[str(v) for v in per_fold]},"
        f" mean {sum(per_fold) / 2},"
        f" pooled {pooled}",
    )

    people = [(2, 3), (2, 2), (0, 1)]
    rows = F(sum(c for c, _ in people), sum(n for _, n in people))
    person = sum(F(c, n) for c, n in people) / len(people)
    task(13, f"row accuracy {rows}, equal-person accuracy {person}")

    events, decision = [0, 2, 3, 4, 7, 10], 6
    permitted = {
        delay: [
            i
            for i, t in enumerate(events)
            if t < decision and t + delay <= decision
        ]
        for delay in [2, 3]
    }
    task(14, f"delay 2: {permitted[2]}, delay 3: {permitted[3]}")

    outer = [2, 4, 7, 8, 11, 13, 14, 19]
    try:
        source_positions(outer, [8])
        refused = "accepted"
    except ValueError:
        refused = "refused"
    task(
        15,
        f"{source_positions(outer, [1, 3, 6])}; position 8 {refused}",
    )

    without = 1 - F(comb(5, 2), comb(8, 2))
    task(16, f"without replacement {without}, with {1 - F(5, 8) ** 2}")

    task(
        17,
        f"branch-first {F(1, 2) / 3} and {F(1, 2) / 6};"
        f" uniform union {F(1, 9)}",
    )

    table = [
        {
            "candidate": "A", "accuracy": [0.70, 0.80, 0.90],
            "cost": [4] * 3,
        },
        {
            "candidate": "B", "accuracy": [0.85, None, 0.95],
            "cost": [1] * 3,
        },
        {
            "candidate": "C", "accuracy": [0.80, 0.80, 0.80],
            "cost": [6] * 3,
        },
    ]
    lines = []
    for cap in [5, 3, 6]:
        try:
            winner, _ = select_table(table, cap)
            lines.append(f"cap {cap}: {table[winner]['candidate']}")
        except ValueError:
            lines.append(f"cap {cap}: refused")
    table[1]["accuracy"][1] = 0.90
    winner, _ = select_table(table, 5)
    lines.append(f"B repaired, cap 5: {table[winner]['candidate']}")
    task(18, "; ".join(lines))

    a2, b2, k = F(1, 4), F(3, 4), 3
    cells = [
        [a2 + b2 if i == j else a2 for j in range(k)] for i in range(k)
    ]
    mean_variance = sum(map(sum, cells)) / k**2
    task(
        19,
        f"diagonal {a2 + b2}, off-diagonal {a2},"
        f" mean variance {mean_variance}, independence {(a2 + b2) / k}",
    )

    result = holdout_identity(F(1, 4), [F(0), F(1)], [F(1, 2)] * 2, 3)
    observed = F(1, 4) ** 2 - result["holdout_variance"]
    task(
        20,
        f"Var {result['holdout_variance']},"
        f" discrepancy {result['discrepancy']},"
        f" difference {result['difference']}",
        f"observed mean 0 gives {observed}",
    )

    swapped = (0, 1, 1, 0)
    lines = []
    for draw in [[0, 1, 2, 3], [0, 0, 2, 2]]:
        r = whole_statistic(draw, targets=swapped)
        scores = [c["pooled"] for c in r["candidates"] if c["eligible"]]
        lines.append(
            f"draw {draw}: pooled {scores}, k={r['selected_k']},"
            f" T={r['T']}"
        )
    lines.append(f"law {sampling_law(swapped)}")
    task(21, *lines)

    smax, allowance, brackets = hyperband_brackets(8, 2)
    lines = [f"s_max {smax}, B {allowance}"]
    for row in brackets:
        rounds = " ".join(f"({n},{r})" for n, r in row["rounds"])
        lines.append(
            f"s={row['s']}: {rounds} fresh {row['fresh']},"
            f" resumed {row['continuation_if_real']}"
        )
    fresh = sum(row["fresh"] for row in brackets)
    resumed = sum(row["continuation_if_real"] for row in brackets)
    lines.append(f"totals: fresh {fresh}, resumed {resumed}")
    task(22, *lines)


if __name__ == "__main__":
    main()
