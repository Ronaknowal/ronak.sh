"""Training-only mixed preparation and uniform KNN with row lineage.

NumPy supplies arrays and arithmetic, not the fit/predict operation.
The library comparison in main uses the same input and fold plan.
"""

from dataclasses import dataclass
from collections import Counter
import numpy as np

MISSING_CATEGORY = "__missing__"


def numeric_table(values):
    table = np.asarray(values, dtype=float)
    if table.ndim != 2 or not table.shape[1] or np.isinf(table).any():
        raise ValueError(
            "Expected a numeric matrix of finite values/NaN."
        )
    return table


def is_missing(value):
    if value is None:
        return True
    return isinstance(value, (float, np.floating)) and np.isnan(value)


def category_table(values, rows):
    if values is None:
        return np.empty((rows, 0), dtype=object)
    table = np.asarray(values, dtype=object)
    if table.ndim != 2 or len(table) != rows:
        raise ValueError("Category rows must align with numeric rows.")
    clean = np.empty(table.shape, dtype=object)
    for index in np.ndindex(table.shape):
        value = table[index]
        if is_missing(value):
            clean[index] = MISSING_CATEGORY
        elif not isinstance(value, str) or value == MISSING_CATEGORY:
            raise ValueError(
                "Observed categories must be ordinary strings."
            )
        else:
            clean[index] = value
    return clean


@dataclass(frozen=True)
class Preparation:
    medians: tuple
    means: tuple
    variances: tuple
    scales: tuple
    vocabularies: tuple


def fit_prepare(numeric, categories=None):
    table = numeric_table(numeric)
    if not len(table) or np.isnan(table).all(axis=0).any():
        raise ValueError("Each numeric column needs an observed value.")
    category = category_table(categories, len(table))
    median = np.nanmedian(table, axis=0)
    filled = np.where(np.isnan(table), median, table)
    mean = filled.mean(axis=0)
    variance = ((filled - mean) ** 2).mean(axis=0)
    scale = np.where(variance > 0, np.sqrt(variance), 1.0)
    vocabulary = tuple(
        tuple(sorted(set(category[:, j])))
        for j in range(category.shape[1])
    )
    as_floats = lambda array: tuple(map(float, array))
    return Preparation(
        as_floats(median), as_floats(mean), as_floats(variance),
        as_floats(scale), vocabulary,
    )


def transform(state, numeric, categories=None):
    table = numeric_table(numeric)
    category = category_table(categories, len(table))
    if table.shape[1] != len(state.medians) or category.shape[1] != len(
        state.vocabularies
    ):
        raise ValueError(
            "The fitted numeric/category schema must stay fixed."
        )
    filled = np.where(np.isnan(table), state.medians, table)
    blocks = [(filled - state.means) / state.scales]
    for j, vocabulary in enumerate(state.vocabularies):
        # An unknown held category matches no vocabulary column.
        known = np.asarray(vocabulary)[None, :]
        blocks.append((category[:, j, None] == known).astype(float))
    return np.concatenate(blocks, axis=1)


@dataclass(frozen=True)
class Neighbours:
    preparation: Preparation
    features: np.ndarray
    numeric_values: np.ndarray
    targets: tuple
    source_ids: tuple
    copy_ordinals: tuple
    classes: tuple
    k: int


def validate_knn_inputs(rows, y, ids, copies, k, labels):
    """Input contract for fit_knn, kept apart from the mechanism."""
    if not rows == len(y) == len(ids) == len(copies):
        raise ValueError("Features, targets and IDs must align.")
    if any(not isinstance(v, (str, int, np.integer)) for v in y):
        raise ValueError("Targets must be integer or string labels.")
    if type(k) is not int or not 1 <= k <= len(y):
        raise ValueError("Require integer 1 <= k <= training rows.")
    keys = ids + copies
    if any(type(i) is not int or i < 0 for i in keys):
        raise ValueError("Source IDs and copy ordinals must be >= 0.")
    if len(set(zip(ids, copies))) != len(ids):
        raise ValueError(
            "Each (source ID, copy ordinal) must be unique."
        )
    if not labels or len(set(labels)) != len(labels):
        raise ValueError("The class vocabulary must be distinct.")
    if any(value not in labels for value in y):
        raise ValueError(
            "The class vocabulary must contain every target."
        )


def fit_knn(
    numeric, targets, source_ids, k=1, categories=None,
    copy_ordinals=None, classes=None,
):
    table = numeric_table(numeric)
    y, ids = tuple(targets), tuple(source_ids)
    if copy_ordinals is None:
        copies = tuple(0 for _ in ids)
    else:
        copies = tuple(copy_ordinals)
    labels = (
        tuple(sorted(set(y))) if classes is None else tuple(classes)
    )
    validate_knn_inputs(len(table), y, ids, copies, k, labels)
    state = fit_prepare(table, categories)
    filled = np.where(np.isnan(table), state.medians, table)
    features = transform(state, table, categories)
    return Neighbours(
        state, features, filled, y, ids, copies, labels, k
    )


def predict(model, numeric, categories=None):
    state = model.preparation
    queries = transform(state, numeric, categories)
    table = numeric_table(numeric)
    filled = np.where(np.isnan(table), state.medians, table)
    width = len(state.medians)
    records = []
    for index, query in enumerate(queries):
        # The shared mean cancels. Subtract before dividing, so equal
        # integer-line distances keep equal rounding.
        delta = (model.numeric_values - filled[index]) / state.scales
        squared = np.sum(delta**2, axis=1)
        other = model.features[:, width:] - query[width:]
        squared += np.sum(other**2, axis=1)

        def key(j):
            source = model.source_ids[j]
            return float(squared[j]), source, model.copy_ordinals[j]

        chosen = sorted(range(len(squared)), key=key)[: model.k]
        votes = Counter(model.targets[j] for j in chosen)
        winner = max(model.classes, key=lambda label: votes[label])
        records.append(
            {
                "prediction": winner,
                "votes": [votes[c] for c in model.classes],
                "fractions": [
                    votes[c] / model.k for c in model.classes
                ],
                "neighbours": [
                    (model.source_ids[j], model.copy_ordinals[j])
                    for j in chosen
                ],
                "squared_distances": [
                    float(squared[j]) for j in chosen
                ],
            }
        )
    return records


def kfold_indices(n, k, shuffle=False, seed=0):
    if type(k) is not int or not 2 <= k <= n:
        raise ValueError("Require integer 2 <= folds <= rows.")
    indices = np.arange(n)
    if shuffle:
        np.random.default_rng(seed).shuffle(indices)
    folds = np.array_split(indices, k)
    for held in range(k):
        others = [folds[j] for j in range(k) if j != held]
        yield np.sort(np.concatenate(others)), folds[held]


def validate_split(train, held, n):
    train, held = tuple(train), tuple(held)
    positions = train + held
    if not train or not held:
        raise ValueError("Train and held positions must be nonempty.")
    if any(not isinstance(i, (int, np.integer)) for i in positions):
        raise ValueError("Split positions must be integers.")
    if any(not 0 <= i < n for i in positions):
        raise ValueError("Split positions must be in bounds.")
    if len(set(train)) != len(train) or len(set(held)) != len(held):
        raise ValueError("Positions within a split must be distinct.")
    if set(train) & set(held):
        raise ValueError("Train and held positions must be disjoint.")


def evaluate_folds(
    numeric, targets, splits, k=1, categories=None, source_ids=None
):
    table = numeric_table(numeric)
    y = np.asarray(targets)
    category_table(categories, len(table))
    # Pass original missing values on; the marker is not an observation.
    if categories is None:
        original = None
    else:
        original = np.asarray(categories, dtype=object)
    if source_ids is None:
        ids = np.arange(len(table))
    else:
        ids = np.asarray(source_ids)
    if len(y) != len(table) or len(ids) != len(table):
        raise ValueError("Rows, targets and source IDs must align.")
    if len(set(ids.tolist())) != len(ids):
        raise ValueError(
            "Ordinary evaluation needs distinct source IDs."
        )
    records = []
    for train, held in splits:
        validate_split(train, held, len(table))
        train, held = np.asarray(train), np.asarray(held)
        pick = lambda rows: None if original is None else original[rows]
        model = fit_knn(
            table[train], y[train].tolist(), ids[train].tolist(), k,
            pick(train),
        )
        predictions = predict(model, table[held], pick(held))
        correct = sum(
            row["prediction"] == target
            for row, target in zip(predictions, y[held])
        )
        records.append(
            {
                "train_ids": ids[train].tolist(),
                "held_ids": ids[held].tolist(),
                "state": model.preparation.__dict__,
                "predictions": predictions, "correct": int(correct),
                "assessed": len(held),
            }
        )
    if not records:
        raise ValueError("At least one split is required.")
    correct = sum(row["correct"] for row in records)
    assessed = sum(row["assessed"] for row in records)
    fold_mean = np.mean([r["correct"] / r["assessed"] for r in records])
    return {
        "folds": records, "fold_mean": float(fold_mean),
        "pooled": correct / assessed,
    }


def ordinary_pipeline(k=1, numeric_columns=1, category_columns=0):
    from sklearn.compose import ColumnTransformer
    from sklearn.impute import SimpleImputer
    from sklearn.neighbors import KNeighborsClassifier
    from sklearn.pipeline import Pipeline
    from sklearn.preprocessing import StandardScaler, OneHotEncoder

    numeric = Pipeline(
        [
            ("fill", SimpleImputer(strategy="median")),
            ("scale", StandardScaler()),
        ]
    )
    branches = [("numeric", numeric, list(range(numeric_columns)))]
    if category_columns:
        fill = SimpleImputer(
            strategy="constant", fill_value=MISSING_CATEGORY
        )
        encode = OneHotEncoder(
            handle_unknown="ignore", sparse_output=False
        )
        columns = range(
            numeric_columns, numeric_columns + category_columns
        )
        branches.append(
            (
                "category",
                Pipeline([("fill", fill), ("encode", encode)]),
                list(columns),
            )
        )
    classify = KNeighborsClassifier(
        n_neighbors=k, weights="uniform", metric="euclidean",
        algorithm="brute",
    )
    return Pipeline(
        [
            ("prepare", ColumnTransformer(branches)),
            ("classify", classify),
        ]
    )


def main():
    train = np.array([[0.0], [2.0], [np.nan], [4.0]])
    held = np.array([[10.0], [np.nan]])
    categories = np.array([["a"], ["b"], ["a"], [None]], dtype=object)
    query_categories = np.array([["a"], ["new"]], dtype=object)
    state = fit_prepare(train, categories)
    print(
        "state: median", state.medians[0], "mean", state.means[0],
        "variance", state.variances[0],
    )
    print("       scale", round(state.scales[0], 10))
    print("vocabulary", list(state.vocabularies[0]))
    scratch = transform(state, held, query_categories)
    print("scratch ", scratch.round(10).tolist())

    tool = ordinary_pipeline(1, 1, 1)
    as_nan = np.where(categories == None, np.nan, categories)
    tool_train = np.concatenate([train.astype(object), as_nan], axis=1)
    tool_held = np.concatenate(
        [held.astype(object), query_categories], axis=1
    )
    tool.fit(tool_train, [0, 0, 1, 1])
    # The library also sorts categories and uses population variance.
    library = tool["prepare"].transform(tool_held)
    print("ordinary", library.round(10).tolist())

    x = np.arange(7, dtype=float)[:, None]
    y = [0, 0, 0, 1, 1, 1, 1]
    result = evaluate_folds(x, y, list(kfold_indices(7, 3)))
    for row in result["folds"]:
        predicted = [r["prediction"] for r in row["predictions"]]
        print("train", row["train_ids"], "held", row["held_ids"])
        print(
            "  predictions", predicted,
            f"correct {row['correct']}/{row['assessed']}", "mean",
            row["state"]["means"][0], "variance",
            row["state"]["variances"][0],
        )
    print("fold mean", result["fold_mean"], "pooled", result["pooled"])
    from sklearn.model_selection import cross_val_score

    scores = cross_val_score(
        ordinary_pipeline(), x, y, cv=list(kfold_indices(7, 3)),
        error_score="raise",
    )
    print("ordinary fold scores", scores.tolist())


if __name__ == "__main__":
    main()
