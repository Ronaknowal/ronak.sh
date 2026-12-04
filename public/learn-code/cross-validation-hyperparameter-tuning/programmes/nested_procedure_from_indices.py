"""Every select/refit state in a small nested experiment.

The printed summary shows one line per operation. The complete record
of every fitted state, neighbour and vote is written to
nested_lineage.json beside this file.
"""

import json
from pathlib import Path
import numpy as np
from fold_fitted_pipeline import (
    evaluate_folds, fit_knn, ordinary_pipeline, predict, validate_split,
)


def alternating_splits(n):
    for parity in [0, 1]:
        held = np.arange(parity, n, 2)
        train = np.arange(1 - parity, n, 2)
        validate_split(train, held, n)
        yield train, held


def select_refit(x, y, source_ids, candidates=(1, 3)):
    x, y = np.asarray(x, float), np.asarray(y)
    source_ids = np.asarray(source_ids)
    inner = list(alternating_splits(len(x)))
    results = [
        evaluate_folds(x, y, inner, k=k, source_ids=source_ids)
        for k in candidates
    ]
    # First candidate wins equal pooled scores.
    winner = max(
        range(len(candidates)), key=lambda i: results[i]["pooled"]
    )
    model = fit_knn(
        x, y.tolist(), source_ids.tolist(), k=candidates[winner]
    )
    return model, {
        "candidate_order": list(candidates),
        "scores": [row["pooled"] for row in results],
        "selected_k": candidates[winner], "inner": results,
        "refit_ids": source_ids.tolist(),
        "refit_state": model.preparation.__dict__,
    }


def nested(x, y):
    x, y = np.asarray(x, float), np.asarray(y)
    records = []
    for train, held in alternating_splits(len(x)):
        model, record = select_refit(x[train], y[train], train)
        prediction = predict(model, x[held])
        correct = sum(
            row["prediction"] == int(target)
            for row, target in zip(prediction, y[held])
        )
        record.update(
            {
                "assessment_ids": held.tolist(),
                "assessment_predictions": prediction,
                "correct": correct,
            }
        )
        records.append(record)
    final_model, final = select_refit(x, y, np.arange(len(x)))
    return records, final_model, final


def ordinary_outer(x, y):
    from sklearn.model_selection import GridSearchCV, cross_validate

    grid = {"classify__n_neighbors": [1, 3]}
    records = []
    for train, held in alternating_splits(len(x)):
        inner = list(alternating_splits(len(train)))
        search = GridSearchCV(
            ordinary_pipeline(), grid, scoring="accuracy", cv=inner,
            error_score="raise", n_jobs=1,
        )
        search.fit(x[train], y[train])
        records.append(
            {
                "selected_k": search.best_params_[
                    "classify__n_neighbors"
                ],
                "scores": search.cv_results_[
                    "mean_test_score"
                ].tolist(),
                "predictions": search.predict(x[held]).tolist(),
            }
        )
    # The composite search is the estimator cloned by the outer helper.
    composite = GridSearchCV(
        ordinary_pipeline(), grid,
        cv=list(alternating_splits(len(x) // 2)), scoring="accuracy",
        error_score="raise", n_jobs=1,
    )
    summary = cross_validate(
        composite, x, y, cv=list(alternating_splits(len(x))),
        scoring="accuracy", error_score="raise", n_jobs=1,
    )
    return records, summary["test_score"].tolist()


def show_case(name, first, final):
    print(f"[{name}]")
    for k, result in zip(first["candidate_order"], first["inner"]):
        for fold in result["folds"]:
            predicted = [r["prediction"] for r in fold["predictions"]]
            print(
                f"  k={k} train {fold['train_ids']}"
                f" held {fold['held_ids']}"
            )
            print(
                f"      predictions {predicted}"
                f" correct {fold['correct']}/{fold['assessed']}"
            )
    print(
        "  inner pooled", first["scores"], "-> k =", first["selected_k"]
    )
    state = first["refit_state"]
    print(
        "  refit on", first["refit_ids"], "mean", state["means"][0],
        "variance", state["variances"][0],
    )
    predicted = [
        r["prediction"] for r in first["assessment_predictions"]
    ]
    total = len(first["assessment_ids"])
    print("  assessed", first["assessment_ids"])
    print(
        f"  predictions {predicted} correct {first['correct']}/{total}"
    )
    print(
        "  final all-row selection", final["scores"], "-> k =",
        final["selected_k"],
    )


def main():
    x = np.arange(16, dtype=float)[:, None]
    y = np.array([0] * 8 + [1] * 8)
    positions = np.arange(16)
    lineage = {}
    for name, target in [
        ("default", y),
        ("training row 3 -> 1", np.where(positions == 3, 1, y)),
        ("assessed row 2 -> 1", np.where(positions == 2, 1, y)),
    ]:
        rows, model, final = nested(x, target)
        show_case(name, rows[0], final)
        lineage[name] = {"outer": rows, "final": final}
    path = Path(__file__).with_name("nested_lineage.json")
    path.write_text(
        json.dumps(lineage, indent=1) + "\n", encoding="utf8"
    )
    print("full lineage written to", path.name)

    ordinary, composite = ordinary_outer(x, y)
    for i, row in enumerate(ordinary, start=1):
        print(
            f"ordinary outer {i}: k={row['selected_k']}", "scores",
            row["scores"],
        )
        print("  predictions", row["predictions"])
    print("cross_validate of the whole search", composite)

    # Group-aware variant: subset groups, then map local positions.
    from sklearn.model_selection import GroupKFold

    groups = np.repeat(np.arange(8), 2)
    train, held = next(GroupKFold(2).split(x, y, groups))
    print("group outer held", held.tolist())
    inner = GroupKFold(2).split(x[train], y[train], groups[train])
    for a, b in inner:
        print(
            "  inner train", train[a].tolist(), "held",
            train[b].tolist(),
        )


if __name__ == "__main__":
    main()
