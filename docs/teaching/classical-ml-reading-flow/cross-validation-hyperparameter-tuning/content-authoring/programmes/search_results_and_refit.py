"""Declared eligibility, two metrics, real failures and fresh refit."""

from fractions import Fraction
import textwrap
import warnings
import numpy as np


def exact_mean(values):
    # Decimal text keeps 0.7, 0.8, 0.9 exact, so equal means really tie.
    return sum(Fraction(str(v)) for v in values) / len(values)


def complete(values):
    return bool(values) and all(
        v is not None and np.isfinite(v) for v in values
    )


def select_table(rows, cost_cap=5):
    if not np.isfinite(cost_cap) or cost_cap < 0:
        raise ValueError("Cost cap must be finite and nonnegative.")
    audit = []
    for i, row in enumerate(rows):
        scores, costs = row["accuracy"], row["cost"]
        whole = len(scores) == len(costs) and complete(scores + costs)
        mean = exact_mean(scores) if whole else None
        mean_cost = exact_mean(costs) if whole else None
        legal = whole and min(costs) >= 0 and mean_cost <= cost_cap
        audit.append(
            {
                "index": i, "candidate": row["candidate"],
                "mean_accuracy": mean, "mean_cost": mean_cost,
                "eligible": bool(legal),
            }
        )
    eligible = [row["index"] for row in audit if row["eligible"]]
    if not eligible:
        raise ValueError("No complete candidate meets the cost cap.")
    # max keeps the first input candidate among equal means.
    winner = max(eligible, key=lambda i: audit[i]["mean_accuracy"])
    return winner, audit


def constructed_table():
    return [
        {
            "candidate": "A", "accuracy": [0.80, 0.90, 0.70],
            "cost": [9, 11, 10],
        },
        {
            "candidate": "B", "accuracy": [0.85, 0.80, 0.90],
            "cost": [2, 3, 4],
        },
        {
            "candidate": "C", "accuracy": [0.95, 0.94, None],
            "cost": [1, 1, 1],
        },
    ]


def show_decision(label, rows, cap):
    try:
        winner, audit = select_table(rows, cap)
    except ValueError as error:
        print(f"{label}: refused ({error})")
        return
    print(
        f"{label}: choose {audit[winner]['candidate']} (index {winner})"
    )
    for row in audit:
        if row["mean_accuracy"] is None:
            print(f"  {row['candidate']}: incomplete, not eligible")
            continue
        print(
            f"  {row['candidate']}: accuracy"
            f" {float(row['mean_accuracy']):.2f}"
            f" cost {float(row['mean_cost']):g}"
            f" eligible {row['eligible']}"
        )


def ordinary_refit(results):
    """Callable refit: apply select_table to the search's own cells."""
    costs = {0: 1, 1: 9, 3: 3}
    rows = []
    for i, parameter in enumerate(results["params"]):
        k = parameter["classify__n_neighbors"]
        scores = [
            float(results[f"split{j}_test_accuracy"][i])
            for j in range(3)
        ]
        rows.append(
            {"candidate": k, "accuracy": scores, "cost": [costs[k]] * 3}
        )
    return select_table(rows, cost_cap=5)[0]


def show_warnings(caught):
    seen = set()
    for item in caught:
        if str(item.message) in seen:
            continue
        seen.add(str(item.message))
        lines = [ln.strip() for ln in str(item.message).splitlines()]
        lines = [ln for ln in lines if ln]
        print("warning:", item.category.__name__)
        print(
            textwrap.fill(
                lines[0], 66, initial_indent="  ",
                subsequent_indent="  ",
            )
        )
        cause = [ln for ln in lines if "Error:" in ln]
        if cause:
            reason = cause[0].split("Error: ", 1)[1]
            print(
                textwrap.fill(
                    reason, 66, initial_indent="  cause: ",
                    subsequent_indent="  ",
                )
            )


def main():
    table = constructed_table()
    for cap in [5, 2, 10]:
        show_decision(f"cap {cap}", table, cap)
    table[0]["accuracy"] = [0.90, 0.95, 0.85]
    show_decision("cap 10, A edited", table, 10)

    from sklearn.model_selection import GridSearchCV, StratifiedKFold
    from fold_fitted_pipeline import ordinary_pipeline

    x = np.arange(24, dtype=float)[:, None]
    y = (x[:, 0] >= 12).astype(int)
    train, held = np.arange(0, 24, 2), np.arange(1, 24, 2)
    splitter = StratifiedKFold(3, shuffle=True, random_state=7)
    folds = list(splitter.split(x[train], y[train]))
    scoring = {"accuracy": "accuracy", "balanced": "balanced_accuracy"}
    print("search rows", train.tolist())
    print("protected rows", held.tolist())
    # k=0 deliberately fails inside its candidate fits.
    search = GridSearchCV(
        ordinary_pipeline(), {"classify__n_neighbors": [1, 3, 0]},
        scoring=scoring, cv=folds, refit=ordinary_refit,
        error_score=np.nan, n_jobs=1,
    )
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always")
        search.fit(x[train], y[train])
    show_warnings(caught)
    results = search.cv_results_
    for i, parameters in enumerate(results["params"]):
        k = parameters["classify__n_neighbors"]
        cells = [
            results[f"split{j}_test_accuracy"][i] for j in range(3)
        ]
        balanced = [
            results[f"split{j}_test_balanced"][i] for j in range(3)
        ]
        print(f"k={k} accuracy {[round(float(v), 4) for v in cells]}")
        print(f"    balanced {[round(float(v), 4) for v in balanced]}")
    print(
        "best_index_", search.best_index_, "best_params_",
        search.best_params_,
    )
    print("has best_score_", hasattr(search, "best_score_"))
    chosen = results["mean_test_accuracy"][search.best_index_]
    protected = np.mean(search.predict(x[held]) == y[held])
    print("selected accuracy", round(float(chosen), 10))
    print("protected accuracy", float(protected))
    scaler = search.best_estimator_["prepare"].named_transformers_[
        "numeric"
    ]
    print("refit scaler mean", scaler["scale"].mean_.tolist())
    print("attempted fits", 3 * 3 + 1, "failed fits", 3)

    # Repair the space, then require every remaining fit to succeed.
    repaired = GridSearchCV(
        ordinary_pipeline(), {"classify__n_neighbors": [1, 3]},
        scoring=scoring, cv=folds, refit=ordinary_refit,
        error_score="raise", n_jobs=1,
    )
    repaired.fit(x[train], y[train])
    best = repaired.best_index_
    print(
        "repaired: index", best, "selected accuracy",
        round(
            float(repaired.cv_results_["mean_test_accuracy"][best]), 10
        ),
        "fits", 2 * 3 + 1,
    )


if __name__ == "__main__":
    main()
