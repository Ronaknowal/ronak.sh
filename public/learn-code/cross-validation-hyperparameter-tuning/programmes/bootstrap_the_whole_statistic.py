"""A source-grouped select/refit statistic on a resampled multiset.

The summary prints one block per draw. The complete record of every
inner fit, neighbour and vote is written to bootstrap_audit.json.
"""

from collections import Counter
from itertools import product
import json
from pathlib import Path
import numpy as np
from fold_fitted_pipeline import fit_knn, predict

X = np.arange(4, dtype=float)[:, None]
Y = (0, 0, 1, 1)
QUERY = 1.5


def occurrences(sample):
    sample = tuple(sample)
    if not sample or any(
        type(i) is not int or not 0 <= i < len(X) for i in sample
    ):
        raise ValueError("Need a nonempty list of source IDs 0 to 3.")
    copies, seen = [], Counter()
    for source in sample:
        copies.append(seen[source])
        seen[source] += 1
    return sample, tuple(copies)


def ids_from_counts(counts):
    if len(counts) != 4 or any(
        type(value) is not int or value < 0 for value in counts
    ):
        raise ValueError(
            "Need four nonnegative integer multiplicities."
        )
    return [s for s, count in enumerate(counts) for _ in range(count)]


def mean_statistic(values, sample):
    ids, _ = occurrences(sample)
    if len(values) != len(X) or not np.isfinite(values).all():
        raise ValueError("Need four finite source values.")
    return sum(values[source] for source in ids) / len(ids)


def validate_units(ids, unit):
    """Every copy of one source must keep one sampling unit."""
    if len(unit) != len(ids):
        raise ValueError("Units must align with occurrence positions.")
    owner = {}
    for source, identity in zip(ids, unit):
        if owner.setdefault(source, identity) != identity:
            raise ValueError("Copies of a source need the same unit.")


def fit_occurrences(ids, copies, positions, k, y):
    rows = [ids[i] for i in positions]
    return fit_knn(
        X[rows], [y[s] for s in rows], rows, k=k,
        copy_ordinals=[copies[i] for i in positions], classes=(0, 1),
    )


def whole_statistic(sample, units=None, targets=Y):
    ids, copies = occurrences(sample)
    unit = ids if units is None else tuple(units)
    validate_units(ids, unit)
    weights = [ids.count(i) for i in range(4)]
    common = {
        "sample": list(ids), "copies": list(copies), "weights": weights,
        "out_of_bag": [i for i, c in enumerate(weights) if c == 0],
    }
    distinct = sorted(set(unit))
    if len(distinct) < 2:
        reason = "fewer than two distinct sampling units"
        return {**common, "defined": False, "reason": reason, "T": None}
    # Alternate units into two held groups; copies travel together.
    splits = []
    for parity in [0, 1]:
        chosen = set(distinct[parity::2])
        held = [i for i, u in enumerate(unit) if u in chosen]
        train = [i for i, u in enumerate(unit) if u not in chosen]
        splits.append((train, held))
    candidates = []
    for k in [1, 2]:
        if any(k > len(train) for train, _ in splits):
            candidates.append({"k": k, "eligible": False})
            continue
        folds = []
        for train, held in splits:
            model = fit_occurrences(ids, copies, train, k, targets)
            prediction = predict(model, X[[ids[i] for i in held]])
            correct = sum(
                row["prediction"] == targets[ids[i]]
                for i, row in zip(held, prediction)
            )
            folds.append(
                {
                    "train_source_ids": [ids[i] for i in train],
                    "held_source_ids": [ids[i] for i in held],
                    "state": model.preparation.__dict__,
                    "predictions": prediction, "correct": correct,
                    "assessed": len(held),
                }
            )
        pooled = sum(row["correct"] for row in folds) / len(ids)
        candidates.append(
            {"k": k, "eligible": True, "folds": folds, "pooled": pooled}
        )
    eligible = [row for row in candidates if row["eligible"]]
    winner = max(eligible, key=lambda row: row["pooled"])
    everything = list(range(len(ids)))
    model = fit_occurrences(
        ids, copies, everything, winner["k"], targets
    )
    query = predict(model, [[QUERY]])[0]
    resub = predict(model, X[list(ids)])
    resub_correct = sum(
        row["prediction"] == targets[i] for row, i in zip(resub, ids)
    )
    return {
        **common, "defined": True, "candidates": candidates,
        "selected_k": winner["k"],
        "final_state": model.preparation.__dict__, "query": query,
        "T": query["fractions"][1],
        "resubstitution_accuracy": resub_correct / len(ids),
    }


def group_occurrences(row_groups, drawn_groups):
    if len(row_groups) != 4 or not drawn_groups:
        raise ValueError("Need four row groups and a nonempty draw.")
    if any(group not in row_groups for group in drawn_groups):
        raise ValueError("Every drawn group must be a known group.")
    ids, units = [], []
    for group in drawn_groups:
        for source, source_group in enumerate(row_groups):
            if source_group == group:
                ids.append(source)
                units.append(group)
    return ids, units


def wrong_occurrence_split_accuracy(sample, targets=Y):
    """The mistake: alternate occurrence positions, splitting copies."""
    ids, copies = occurrences(sample)
    correct = 0
    for parity in [0, 1]:
        held = list(range(parity, len(ids), 2))
        train = list(range(1 - parity, len(ids), 2))
        model = fit_occurrences(ids, copies, train, 1, targets)
        prediction = predict(model, X[[ids[i] for i in held]])
        correct += sum(
            row["prediction"] == targets[ids[i]]
            for row, i in zip(prediction, held)
        )
    return correct / len(ids)


def sampling_law(targets=Y):
    counts = Counter()
    for ids in product(range(4), repeat=4):
        result = whole_statistic(ids, targets=targets)
        key = str(result["T"]) if result["defined"] else "undefined"
        counts[key] += 1
    return dict(sorted(counts.items()))


def show(name, result):
    print(f"[{name}] draw {result['sample']}")
    print(
        "  weights", result["weights"], "out of bag",
        result["out_of_bag"],
    )
    if not result["defined"]:
        print("  T undefined:", result["reason"])
        return
    for row in result["candidates"]:
        if not row["eligible"]:
            print(f"  k={row['k']}: ineligible (k > training copies)")
            continue
        parts = [
            f"{f['correct']}/{f['assessed']}" for f in row["folds"]
        ]
        print(
            f"  k={row['k']}: held correct {' + '.join(parts)},"
            f" pooled {row['pooled']}"
        )
    state, query = result["final_state"], result["query"]
    nearest = [source for source, _ in query["neighbours"]]
    print(
        f"  select k={result['selected_k']}; refit mean"
        f" {state['means'][0]}, variance {state['variances'][0]}"
    )
    print(
        f"  query {QUERY}: neighbours {nearest}, T = {result['T']},"
        f" resubstitution {result['resubstitution_accuracy']}"
    )


def main():
    audit = {}
    for name, ids in [
        ("default", [0, 0, 2, 2]), ("changed", [0, 1, 2, 3]),
        ("permuted", [2, 0, 2, 0]), ("k=2 ineligible", [0, 0, 0, 2]),
        ("one source", [0, 0, 0, 0]),
    ]:
        result = whole_statistic(ids)
        show(name, result)
        audit[name] = result
    group_ids, units = group_occurrences(
        ["A", "A", "B", "B"], ["A", "B"]
    )
    grouped = whole_statistic(group_ids, units)
    show("groups A, B", grouped)
    audit["groups A, B"] = grouped
    path = Path(__file__).with_name("bootstrap_audit.json")
    path.write_text(json.dumps(audit, indent=1) + "\n", encoding="utf8")
    print("full audit written to", path.name)

    print(
        "wrong occurrence split accuracy",
        wrong_occurrence_split_accuracy([0, 0, 2, 2]),
    )
    law = sampling_law()
    print("T over 256 ordered draws", law)
    undefined = law["undefined"]
    print(
        f"undefined mass {undefined}/256;"
        f" defined draws {256 - undefined}"
    )

    values = [1.0, 3.0, 5.0, 7.0]
    sample = [0, 0, 2, 2]
    numpy_mean = float(np.mean(np.asarray(values)[sample]))
    print(
        "mean statistic", mean_statistic(values, sample), "numpy",
        numpy_mean,
    )
    from sklearn.utils import resample

    drawn = resample(
        np.arange(4), replace=True, n_samples=4, random_state=19
    ).tolist()
    print(
        "resample IDs", drawn, "counts",
        [drawn.count(i) for i in range(4)],
    )


if __name__ == "__main__":
    main()
