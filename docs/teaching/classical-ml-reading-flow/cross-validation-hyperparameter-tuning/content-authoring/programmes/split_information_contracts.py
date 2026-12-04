"""Construct, inspect and align explicit information boundaries."""

from itertools import combinations
import numpy as np
from fold_fitted_pipeline import validate_split


def group_held_splits(groups):
    groups = tuple(groups)
    for group in sorted(set(groups)):
        train = [i for i, value in enumerate(groups) if value != group]
        held = [i for i, value in enumerate(groups) if value == group]
        validate_split(train, held, len(groups))
        yield train, held


def validate_times(events, available, decision, held, groups, unseen):
    """Input contract for available_split."""
    if events.ndim != 1 or events.shape != available.shape:
        raise ValueError("Event and availability times must align.")
    times = np.concatenate([events, available, [decision]])
    if not np.isfinite(times).all():
        raise ValueError("All times must be finite.")
    if np.any(available < events):
        raise ValueError("A label cannot arrive before its event.")
    n = len(events)
    if not held or len(set(held)) != len(held):
        raise ValueError(
            "Held positions must be nonempty and distinct."
        )
    if any(type(i) is not int or not 0 <= i < n for i in held):
        raise ValueError("Held positions must be in bounds.")
    if unseen and (groups is None or len(groups) != n):
        raise ValueError("An unseen-subject boundary needs group IDs.")


def available_split(
    events, available, decision, held, groups=None, unseen=False
):
    events = np.asarray(events, float)
    available = np.asarray(available, float)
    held = tuple(held)
    validate_times(events, available, decision, held, groups, unseen)
    held_groups = {groups[i] for i in held} if unseen else set()
    reasons, train = {}, []
    for i in range(len(events)):
        why = []
        if i in held:
            why.append("held")
        if events[i] >= decision:
            why.append("event not earlier")
        if available[i] > decision:
            why.append("label not arrived")
        if unseen and groups[i] in held_groups:
            why.append("held subject")
        reasons[i] = why
        if not why:
            train.append(i)
    validate_split(train, held, len(events))
    return {"train": train, "held": list(held), "reasons": reasons}


def source_positions(outer_source_ids, inner_positions):
    ids, positions = tuple(outer_source_ids), tuple(inner_positions)
    if len(set(ids)) != len(ids) or len(set(positions)) != len(
        positions
    ):
        raise ValueError(
            "Source IDs and inner positions must be distinct."
        )
    if any(
        type(i) is not int or not 0 <= i < len(ids) for i in positions
    ):
        raise ValueError("Inner position is outside the outer subset.")
    return [ids[i] for i in positions]


def coverage(n, splits):
    counts = [0] * n
    for train, held in splits:
        validate_split(train, held, n)
        for i in held:
            counts[i] += 1
    return counts


def aligned_partial_predictions(features, targets, predictions, counts):
    """Keep only rows with exactly one held-out prediction."""
    n = len(features)
    if any(
        len(column) != n for column in [targets, predictions, counts]
    ):
        raise ValueError("All aligned columns need the same length.")
    if any(count > 1 or count < 0 for count in counts):
        raise ValueError("One column cannot hold repeated held turns.")
    for count, prediction in zip(counts, predictions):
        if (count == 0) != (prediction is None):
            raise ValueError(
                "Uncovered rows must stay without prediction."
            )
    ids = [i for i, count in enumerate(counts) if count == 1]
    return {
        "source_ids": ids, "features": [features[i] for i in ids],
        "targets": [targets[i] for i in ids],
        "predictions": [predictions[i] for i in ids],
    }


def show_split(label, result):
    print(label, "-> train", result["train"], "held", result["held"])
    for i, why in result["reasons"].items():
        if why:
            print(f"  {i}: " + ", ".join(why))


def main():
    events = [0, 1, 2, 5, 8, 9]
    groups = ["A", "B", "A", "A", "B", "C"]
    for delay in [3, 4]:
        available = [time + delay for time in events]
        show_split(
            f"delay {delay}", available_split(events, available, 5, [3])
        )
    available = [time + 3 for time in events]
    joint = available_split(events, available, 5, [3], groups, True)
    show_split("joint, delay 3", joint)
    held_sets = [held for _, held in group_held_splits(groups)]
    print("subject-held sets", held_sets)

    outer = [1, 3, 5, 7, 9, 11, 13, 15]
    print(
        "local [0, 2, 4, 6] ->", source_positions(outer, [0, 2, 4, 6])
    )

    forward = [([0, 1, 2, 3], [4, 5]), ([0, 1, 2, 3, 4, 5], [6, 7])]
    counts = coverage(8, forward)
    every_row_once = all(value == 1 for value in counts)
    print("coverage", counts, "every row once", every_row_once)
    predictions = [None, None, None, None, 0, 1, 1, 1]
    targets = [0, 0, 0, 0, 0, 1, 1, 1]
    kept = aligned_partial_predictions(
        list(range(8)), targets, predictions, counts
    )
    for key, values in kept.items():
        print(f"  kept {key}: {values}")

    from sklearn.model_selection import (
        GroupKFold, LeavePOut, PredefinedSplit, RepeatedKFold,
        StratifiedGroupKFold, TimeSeriesSplit,
    )

    x = np.arange(12)[:, None]
    y = np.tile([0, 1], 6)
    subject = np.repeat(np.arange(6), 2)
    for name, splitter in [
        ("GroupKFold", GroupKFold(3)),
        ("StratifiedGroupKFold", StratifiedGroupKFold(3)),
    ]:
        folds = list(splitter.split(x, y, subject))
        disjoint = all(
            not set(subject[train]) & set(subject[held])
            for train, held in folds
        )
        print(name, "groups disjoint", disjoint)
        print("  held", [held.tolist() for _, held in folds])
    series = TimeSeriesSplit(2, test_size=2, gap=1).split(x)
    print("TimeSeriesSplit, gap 1 row:")
    for train, held in series:
        print("  train", train.tolist(), "held", held.tolist())
    print("PredefinedSplit:")
    for train, held in PredefinedSplit([-1, -1, 0, 0, 1, 1]).split():
        print("  train", train.tolist(), "held", held.tolist())
    repeated = RepeatedKFold(n_splits=3, n_repeats=2, random_state=7)
    print(
        "RepeatedKFold coverage", coverage(12, list(repeated.split(x)))
    )
    leave_two = len(list(LeavePOut(2).split(np.arange(5))))
    pairs = len(list(combinations(range(5), 2)))
    print("LeavePOut(2) splits of 5 rows", leave_two, "pairs", pairs)


if __name__ == "__main__":
    main()
