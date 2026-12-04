# Cross-validation & Hyperparameter Tuning

Choosing a recipe is learning from data. This lesson follows each row through preparation, comparison, selection, assessment and refitting so that a score answers the question you intended. We begin with seven points whose predictions can be traced by hand, then read a complete offline Penguins experiment, derive uncertainty limits, and build small adaptive search and resource procedures.

**Before starting:** know features/targets and a held-out prediction, basic KNN distance/voting, arrays/indexing, means and variance. The preceding [Feature Scaling, Encoding & Imputation](/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml) explains fitted preparation; we reconstruct its boundary locally. The [KNN estimator section](/learn/path/full-curriculum/k-nearest-neighbors-knn?module=classical-ml#4-build-a-complete-neighbor-estimator) supplies the predictor background. The deeper branches introduce the probability conditioning and finite sums they use; no Bayesian optimizer background is required.

**You will be able to:** construct legal folds and trace one prediction; choose row/group/time boundaries from future use; implement training-only mixed preparation; assess a complete selector with protected outer data; reason about finite search mass and adaptive history; distinguish fitted-model and recipe error and covariance; audit resource, failures and final refit; write a reproducible report with an honest scope.

For a working first pass, read §§1–6, §9 and the core practice and endings; return to the deeper branches in §§7–8 for inference and adaptive allocation. Every programme appears with its output where it is used. [Setup and files](setup-and-files.md) lists each programme, its data and how to run it.

1. [What exactly are we trying to estimate?](#1-what-exactly-are-we-trying-to-estimate)
2. [Build cross-validation one held-out prediction at a time](#2-build-cross-validation-one-held-out-prediction-at-a-time)
3. [Choose splits that match the future use](#3-choose-splits-that-match-the-future-use)
4. [Selection can learn the validation answers](#4-selection-can-learn-the-validation-answers)
5. [What does the search give a chance to win?](#5-what-does-the-search-give-a-chance-to-win)
6. [Read a complete experiment, from rows to final refit](#6-read-a-complete-experiment-from-rows-to-final-refit)
7. [Deeper: what error is random, and what can its variation tell us?](#7-deeper-what-error-is-random-and-what-can-its-variation-tell-us)
8. [Deeper: can earlier trials guide the next one?](#8-deeper-can-earlier-trials-guide-the-next-one)
9. [How do we execute and report the whole procedure?](#9-how-do-we-execute-and-report-the-whole-procedure)
10. [Practice: identify the decision before computing the score](#10-practice-identify-the-decision-before-computing-the-score)
11. [Readiness and what follows](#11-readiness-and-what-follows)


<a id="1-what-exactly-are-we-trying-to-estimate"></a>
## 1. What exactly are we trying to estimate?

The preceding [Feature Scaling, Encoding & Imputation lesson](/learn/path/full-curriculum/feature-scaling-encoding-imputation?module=classical-ml) asks how to turn measurements, categories and gaps into usable coordinates. We now ask how to choose a complete recipe using evidence, and how to assess that choice. A recipe includes preparation as well as prediction. We refresh the fitted-state boundary locally before using it in cross-validation.

Start with one actual Palmer Penguins row. Its recorded answer is useful for checking a prediction; the corresponding answer on a future case is what we would be trying to discover.

<!-- Drawing D01: visual-specifications.md#d01. -->

The first five measured columns, bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g and sex male, are the selected inputs. The target species, Adelie, stays in a separate lane. Source position 0 is metadata for tracing this file, never a sixth feature. The future row's target remains unknown until an outcome is available. We also leave island and year out of the inputs. The real experiment later keeps all 344 rows, including those with missing inputs.

How does a neighbour count enter that prediction? A count fixed in advance changes which training labels can vote. A data-driven comparison adds another operation: it learns which count to use. Follow six real rows through that comparison.

<!-- Drawing D02: visual-specifications.md#d02. -->

Four rows (source IDs 0, 1, 152 and 276) are training rows, marked T. Their observed values fit the preparation state: for bill length, median 42.8 mm, mean 42.8 mm and scale 3.51 mm, and likewise for the other columns, together with the sex vocabulary. The prepared training rows and their species labels form the neighbour reference set. A configuration such as `k=1` tells this fitted object how many neighbours vote. Two validation rows (153 and 277, marked V) enter through the frozen preparation. With k = 1 they are predicted Gentoo and Chinstrap, both correct; with k = 3 both are predicted Adelie, so k = 3 gets 0 of 2. Validation targets meet those predictions only at the correct-count cells, and the counts return to the choice: k = 1. After choosing, a **fresh refit** uses all six permitted development rows, which gives new state cells (bill-length median 46.3 mm, mean 45.2 mm, scale 4.44 mm). The assessment row (source ID 2, marked A) travels through that refitted object and is predicted Adelie, which its target confirms. No arrow runs from that protected target back to preparation, neighbour count or the choice rule.

A **parameter** is learned inside a stated fit, such as a regression coefficient. A **hyperparameter** specifies how fitting or prediction operates: neighbour count, penalty strength, depth, preparation choice. This distinction belongs to the procedure rather than to a number forever. The programmer can fix k; a search can instead learn k from validation outcomes. The resulting selection is learning too, even though it happens outside the estimator's `fit` method.

Which of these learned objects do we mean by "the model" when quoting a score? Keep three questions visible before introducing probability notation.

<!-- Drawing D03: visual-specifications.md#d03. -->

The first panel fixes one saved fitted state and asks about fresh observations. The second redraws a training table of a stated size, applies the same fixed recipe to each table, and then predicts fresh observations. The third redraws a training table, **reruns the comparison and refit**, and predicts fresh observations. The differences are what we hold fixed and what we repeat.

1. **Fitted-object error:** how does this particular fitted predictor work on the intended fresh cases?
2. **Recipe error at a training size:** how does a fixed learning recipe usually work when a new training sample of that size is drawn?
3. **Select-and-refit procedure error:** how does the complete comparison, choice and refit usually work?

Section 7 gives precise expectations for these questions. For now, a score needs a sentence naming its data and its use. "This inner mean chose the neighbour count" and "these protected outer rows assessed the whole choice" remain different sentences even when their digits happen to coincide.

For classification, **accuracy** is correct predictions divided by assessed observations. For regression, **mean squared error** averages squared residuals, `(target − prediction)²`; it has squared target units and lower is better. A residual is the difference between an observed answer and its prediction. Accuracy can conceal rare consequential failures; the later [metrics](/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml) and [imbalanced-learning](/learn/path/full-curriculum/imbalanced-learning-smote-cost-sensitive-learning?module=classical-ml) lessons develop other objectives. We will define the small F1 calculation we need before using it here.

| Data role in this operation | Permitted influence |
| --- | --- |
| Training | Fit preparation and estimator state |
| Validation | Compare recipes, choose settings or stop fitting |
| Test / outer assessment | Score a complete procedure whose choices were made elsewhere |

Roles describe use at a particular stage. A row can train one fold and be held out in another. Within the operation that makes a prediction for it, its target must stay outside that operation's fitting and selection. A score used to choose is a **selection score**; a score from appropriately protected rows is an **assessment** under the stated protocol. They are reported separately. Calling a used validation set "test" later cannot undo its influence.

One protected split gives a concrete boundary. Can we give every development row a held-out turn while preserving that boundary? The next section builds the actual index lists, fitted states and predictions that answer this question.


<a id="2-build-cross-validation-one-held-out-prediction-at-a-time"></a>
## 2. Build cross-validation one held-out prediction at a time

### A fold is a role assignment

Rather than call a scoring helper first, lay out the rows it will assign. This constructed line has seven observations, with feature `x=0,…,6` and targets `0,0,0,1,1,1,1`. The IDs match their positions for this example; that convenient equality stops being true once we work inside a subset of rows in §3.

<!-- Drawing D04: visual-specifications.md#d04. -->

Fold 1 holds IDs 0, 1 and 2 and trains on 3–6; fold 2 holds 3 and 4; fold 3 holds 5 and 6. Each row gets exactly one held-out turn. Fold sizes 3, 2, 2 keep the remainder instead of silently discarding an observation. **K-fold cross-validation** partitions the development rows into K nonoverlapping held sets; each fit uses the complement of its held set. A fresh copy includes every learned imputer, scaler, selector and estimator. Carrying a trained object from the previous fold would carry information from rows that may now be held out.

What exactly predicts row 0? Put the actual training sources on the same feature ruler.

<!-- Drawing D05: visual-specifications.md#d05. -->

In fold 1, training points sit at x=3, 4, 5, 6, all labelled 1. Query x=0 connects to source ID 3, its nearest permitted point, and receives label 1. Its own target 0 enters only the correctness cell, which becomes false. Queries 1 and 2 also receive 1, so fold 1 scores 0/3. In fold 2, query 3 connects to source 2 and is wrong; query 4 connects to source 5 and is correct, 1/2. Fold 3 predicts both remaining cases correctly, 2/2. Equal feature distances in this hand trace go to the smaller original source ID. [KNN's voting section](/learn/path/full-curriculum/k-nearest-neighbors-knn?module=classical-ml#3-turn-neighbors-into-a-prediction) supplies the estimator background; here the new operation controls which reference rows may exist for each query.

What changes when one row changes? In the first investigation below the trace, select a row and edit its feature or target. Edit a held row's target and only its correctness cell changes; then drag a training point past another and watch a nearest-source edge jump. The second investigation keeps the data fixed and changes K, shuffling and seed, so you can check that every row keeps exactly one held turn. The class-sorted order here also shows why keeping a sorted file unshuffled can give each fold an unrepresentative training set; §3 decides when shuffling rows is justified at all.

### An average over folds is not always an average over rows

Which units should receive equal weight: three folds or seven observations? Follow the same correctness cells into both sums.

<!-- Drawing D06: visual-specifications.md#d06. -->

The three equal fold tiles contribute `0`, `1/2`, `1`, giving mean `1/2`. The seven equal row tiles contain three correct predictions, giving `3/7 ≈ 0.4285714`. A fold tile in the first calculation has weight 1/3 despite covering three rows; each row in the second has weight 1/7.

Write \(V_k\) for the held IDs in fold k, \(\hat f_{-k}\) for the procedure fitted without them, and \(\ell_i = L(y_i, \hat f_{-k}(x_i))\) for row i's held loss. For a loss additive over rows,

\[
\widehat R_{\mathrm{rows}}=\frac1n\sum_i\ell_i
=\sum_{k=1}^{K}\frac{|V_k|}{n}\widehat R_k,
\qquad \widehat R_k=\frac1{|V_k|}\sum_{i\in V_k}\ell_i.
\]

This is a rearrangement of the same sum, not an independence theorem. Equal fold sizes make this additive row-weighted summary equal to the unweighted fold mean. If person A supplies four correct visits and person B supplies one incorrect visit, row accuracy is 4/5, while equal-person accuracy is `(1+0)/2=1/2`. Decide from the intended reporting unit, rather than from the more appealing value.

Does equal fold size also settle a nonlinear metric? Start by drawing what F1 counts.

<!-- Drawing D08: visual-specifications.md#d08. -->

A true positive (TP) predicts 1 when the target is 1. A false negative (FN) predicts 0 for target 1; a false positive (FP) predicts 1 for target 0. A true negative (TN) predicts 0 for target 0. Define `F1=2TP/(2TP+FP+FN)`, with value 0 when the denominator is 0. The first two-row table has `(TP,FN,FP,TN)=(1,1,0,0)`, so F1=2/3. The second has `(0,0,1,1)`, so F1=0. Their mean is 1/3. Adding the counts first gives `(1,1,1,1)`, so pooled F1=1/2. Counts add; applying a ratio and then averaging need not commute. Pooled area under the ROC curve (AUC), a ranking summary based on positive/negative score pairs, also compares scores from different fitted models, creating cross-model pairs absent within each fold. Equal sizes alone do not make all metrics interchangeable.

### Keep every row in a complete splitter

The first full programme uses NumPy arrays to construct the exact three folds. `np.array_split` distributes the remainder; concatenating the other folds constructs permitted training positions. `x[validation,None] − x[train]` broadcasts a held-by-training distance matrix, and `argmin` chooses the first minimum in sorted training order. With q held and m training rows it allocates q×m distances; this is a transparent one-dimensional reference, rather than an optimized general neighbour engine.

<!-- Programme: programmes/cv_tiny.py -->

Save as `cv_tiny.py`.

```python
import numpy as np


def kfold_indices(n, k, shuffle=False, seed=0):
    if not 2 <= k <= n:
        raise ValueError("Require 2 <= k <= n.")
    indices = np.arange(n)
    if shuffle:
        np.random.default_rng(seed).shuffle(indices)
    folds = np.array_split(indices, k)
    for held in range(k):
        train = np.sort(
            np.concatenate([folds[j] for j in range(k) if j != held])
        )
        yield train, folds[held]


x = np.arange(7)
y = np.array([0, 0, 0, 1, 1, 1, 1])
fold_scores = []
total_correct = 0
for train, validation in kfold_indices(len(x), 3):
    distances = np.abs(x[validation, None] - x[train])
    nearest = train[np.argmin(distances, axis=1)]
    prediction = y[nearest]
    correct = int(np.sum(prediction == y[validation]))
    fold_scores.append(correct / len(validation))
    total_correct += correct
    print(
        validation.tolist(), prediction.tolist(), correct, "/",
        len(validation),
    )
print("fold mean", np.mean(fold_scores))
print("pooled", total_correct / len(x))
```

Output:

```text
[0, 1, 2] [1, 1, 1] 0 / 3
[3, 4] [0, 1] 1 / 2
[5, 6] [1, 1] 2 / 2
fold mean 0.5
pooled 0.42857142857142855
```


`shuffle=False` makes the constructed row order inspectable. A seeded permutation changes the plan reproducibly when shuffling is appropriate; it cannot decide whether time or subject dependencies may be ignored. The resulting 0.5 fold mean and 3/7 pooled accuracy are summaries of the stored row predictions, rather than interchangeable estimates by name alone.

### Fit preparation inside each training boundary

The first programme has no learned coordinate preparation. What must change when a recipe learns a median and ruler? Freeze one fitted state before passing held values through it.

<!-- Drawing D07: visual-specifications.md#d07. -->

Training numeric values are `[0,2,NA,4]`; held values are `[10,NA]`. The observed training median is 2. Filling training gives `[0,2,2,4]`, mean 2 and population variance `(4+0+0+4)/4=2`, hence scale √2. Frozen filling and scaling transforms the held values to `[(10−2)/√2,(2−2)/√2]=[4√2,0]`. Keep the original missing masks beside the filled cells: a filled-in 2 is not a measured 2.

In the investigation below the drawing, edit the training and held values. Change held 10 to 100: its output becomes `49√2` while every saved state value stays put. Then change training 4 to 6 and the mean moves to 5/2 and the variance to 19/4, changing both held outputs. Shifting every training and held value by the same constant leaves the standardized coordinates unchanged.

For training-filled numeric column j, the scratch implementation stores

\[
m_j=\operatorname{median}(\text{observed training values}),\quad
\mu_j=\frac1m\sum_{i\in T}\widetilde x_{ij},\quad
s_j^2=\frac1m\sum_{i\in T}(\widetilde x_{ij}-\mu_j)^2.
\]

It uses divisor \(s_j\) when positive and 1 for a constant column. A held missing value receives \(m_j\), then \((\text{filled}-\mu_j)/s_j\); none of these stored values is recomputed from held inputs. Categorical missing values receive a reserved `__missing__` marker, and each observed training category becomes one indicator column. An unknown held category maps to all zeros. A missing marker absent from training is also unknown to that fitted vocabulary. This is an explicit policy; it does not mean the unseen category resembles every known category biologically.

The next programme defines `fit_prepare`, `transform`, `fit_knn`, `predict` and `evaluate_folds`. `Preparation` contains immutable scalar and vocabulary tuples. `Neighbours` stores transformed features, filled numeric reference values, targets and separate source/copy identities. At prediction, the common numeric mean cancels from distances, so it subtracts filled values **before** dividing by the saved scale. This avoids creating unequal rounded distances from two separately centered integer-line points. Categorical indicator differences are then added. It sorts by squared distance, source ID, copy ordinal; uniform votes tie by declared class order. Its returned records expose neighbour IDs, distances, votes and predictions. Source/copy metadata never enters a coordinate. The input checks sit in `validate_knn_inputs` and `validate_split`, so the fitting functions show only the mechanism.

<!-- Programme: programmes/fold_fitted_pipeline.py -->

Save as `fold_fitted_pipeline.py`.

```python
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
```

Output:

```text
state: median 2.0 mean 2.0 variance 2.0
       scale 1.4142135624
vocabulary ['__missing__', 'a', 'b']
scratch  [[5.6568542495, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 0.0]]
ordinary [[5.6568542495, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 0.0]]
train [3, 4, 5, 6] held [0, 1, 2]
  predictions [1, 1, 1] correct 0/3 mean 4.5 variance 1.25
train [0, 1, 2, 5, 6] held [3, 4]
  predictions [0, 1] correct 1/2 mean 2.8 variance 5.36
train [0, 1, 2, 3, 4] held [5, 6]
  predictions [1, 1] correct 2/2 mean 2.0 variance 2.0
fold mean 0.5 pooled 0.42857142857142855
ordinary fold scores [0.0, 0.5, 1.0]
```


In `main`, the mixed training table combines the numeric example above with categories `a,b,a,missing`. Its saved vocabulary is `__missing__,a,b`; the held rows are `a,new`. Both scratch and ordinary routes produce `[5.6568542495,0,1,0]` and `[0,0,0,0]`. `ColumnTransformer` assigns numeric and category branches, `SimpleImputer` learns the median, `StandardScaler` stores population moments, and `OneHotEncoder(handle_unknown='ignore')` fixes the vocabulary. `Pipeline` fits all those objects inside each fold. The seven-row comparison then reproduces all three prediction lists, the fold mean 0.5 and the pooled 3/7. Library tie behaviour need not equal this explicitly sorted source/copy convention on every tied input; compare matched inputs without ties, or report a convention difference.

This reference processes queries separately, costing O(q[m d+m log m]) for q queries, m training occurrences and d prepared coordinates when sorting every distance list. Fitted dense storage is O(m d); transformed query/output storage and returned audit records are additional. Sorting each numeric column for a median and categorical vocabulary costs up to \(O(m d_n \log m+m c \log m)\), followed by dense indicator allocation O(m v), where \(d_n\) is numeric width, c categorical width and v total vocabulary width. A large real system can delegate neighbour indexing and sparse encoding to maintained libraries; the local reference keeps each new fit/transform boundary inspectable. All-missing numeric training columns, changed schemas, duplicate ordinary source IDs, nonfinite observed numbers and k larger than training size are explicit refusals. Bootstrap copies in §7 get their own occurrence bookkeeping rather than weakening these distinct-index checks.

A correct fresh fit still cannot make an unsuitable split answer the desired future-use question. Next we decide which people, times and available labels may cross each boundary.


<a id="3-choose-splits-that-match-the-future-use"></a>
## 3. Choose splits that match the future use

### Independent examples and rare classes

The seven-row example establishes the mechanics. Its class-sorted order also changes what each training set contains. When observations can reasonably be treated as independent draws from a common population, shuffled K-fold is a useful baseline. **Exchangeability** means that permuting these observations does not change the joint sampling description relevant to our question. A temporal sequence or repeated records from one person can violate the assumption that an ordinary row permutation preserves the task.

What does stratification actually preserve? Count the rare-class rows before assigning them.

<!-- Drawing D09: visual-specifications.md#d09. -->

With twelve rows and three positives, three folds can each receive one positive. With two positives and five folds, at least three held sets must lack positives: two rows cannot occupy five disjoint sets. **Stratified K-fold** approximately preserves class proportions, helping avoid missing-class model or metric failures. It cannot create observations or independent subjects. Homogeneous folds can also hide rare-class allocation variability; stratification is an engineering allocation choice rather than a universal uncertainty correction. The [official CV guide](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-with-stratification-based-on-class-labels) explains these limits.

Five or ten folds are common starting choices, with no universal optimum. Increasing K increases the training fraction and number of fits. Leave-one-out (LOO) takes K=n, holding one row per fit; its variance depends on the learning procedure and distribution, not only on overlapping training sets. Section 7 demonstrates a counterexample to that overlap shortcut. Leave-P-out holds every size-P subset, requiring `choose(n,P)` fits; at n=5,P=2 there are ten. Repeated K-fold changes partitions of the **same** dataset, exposing split sensitivity without collecting new people. Repeated random holdout, often called Monte Carlo cross-validation, can vary training fraction independently of repetition count; some rows receive multiple held turns and others none. These methods change the sampling plan, rather than forming a ladder of progressively stronger guarantees.

### New people and later records are different tasks

A patient ID is not an ordinary coordinate to shuffle away. First say whether the new prediction concerns a new person or another record from someone already known.

<!-- Drawing D10: visual-specifications.md#d10. -->

In the new-person panel, every observation from held subject A stays outside that fit; training receives B and C. In the known-person future panel, A's available earlier records may train a prediction for A's later record. The first panel tests unseen-subject transfer; the second tests future use with that person's history. Using history in the second is legitimate under its availability rule. Reporting its score as new-person evidence changes the question.

`GroupKFold` and `LeaveOneGroupOut` express subject-disjoint held boundaries. `StratifiedGroupKFold` additionally tries to distribute class proportions, but indivisible groups can make exact balance impossible. Inspect the actual class/group membership of each emitted fold, especially when a class exists in only one group. A named splitter cannot guarantee enough training examples for every estimator or metric.

### A feature timestamp is not a label-availability timestamp

For a future prediction, what information would actually exist at decision time? Draw both clocks.

<!-- Drawing D11: visual-specifications.md#d11. -->

The six constructed records have source IDs 0–5 and event times `[0,1,2,5,8,9]` days. Labels arrive three days after each event, at `[3,4,5,8,11,12]`. At decision time 5, require training events strictly earlier than 5 and labels available **at or before** 5. IDs 0,1,2 qualify. ID 3's event at 5 is the assessed event, not an earlier donor. Increase delay to four days: ID 2's label arrives at 6 and leaves the legal training set, while IDs 0,1 remain. Inclusive availability at the decision time is an explicit convention here. The protected target may arrive later: assessment waits for that outcome, while the prediction itself uses only information available at the decision.

An expanding window accumulates permitted history; a sliding window can discard older history. A gap can account for delayed labels, overlapping feature windows or operational delay. `TimeSeriesSplit(gap=...)` counts rows, not elapsed days, so an index gap of one has no fixed calendar duration on these irregular dates. Explicit date logic is needed for a clock embargo or outcome horizon. Any rolling feature must also respect permitted past information. Equal-duration test windows and comparable sampling assumptions matter when comparing fold scores across time. A timestamp column alone does not make every retrospective question a forecasting task; choose the boundary from the intended use. [Time-Series Validation & Forecasting Baselines](/learn/path/full-curriculum/time-series-validation-forecasting-baselines?module=classical-ml) develops the complete forecasting protocol.

What if a product must serve new people **and** a future period? Intersect the two rules on the actual records.

<!-- Drawing D12: visual-specifications.md#d12. -->

Assign subjects `[A,B,A,A,B,C]` to the six records above and hold subject A's event at day 5. Under delay 3, time alone permits IDs 0,1,2. Subject disjointness removes A's IDs 0 and 2, leaving only B's ID 1. The drawing keeps each excluded row and its reasons, rather than shrinking the table to a mysterious final count. Such an intersection can be empty; then the declared fit is infeasible. Group-disjoint random folds can still use future records, and forward folds can still share people. Neither named plan automatically implements both restrictions.

Which rows survive each rule? Three small investigations follow, one per request. In the new-person view, choose the held subject. In the time view, move the decision time and the label delay; raise the delay from 3 to 4 and watch ID 2 drop out. In the joint view, change the held subject or the delay and see whether any training row is left.

### A score table is not automatically a one-prediction-per-row table

Count held turns before attaching the name “out of fold” to an array.

<!-- Drawing D13: visual-specifications.md#d13. -->

K-fold partitions give coverage count 1 for every row. Repeated partitions give more than one held turn; random repeated holdouts may give zero, one or several. A forward plan keeps a warm-up prefix. Each split can still produce a meaningful score under its own assumptions; producing one aligned prediction for **every supplied row** requires an additional contract.

<!-- Drawing D14: visual-specifications.md#d14. -->

The explicit forward plan trains on IDs 0–3 to assess 4–5, then trains 0–5 to assess 6–7. Coverage is `[0,0,0,0,1,1,1,1]`. The first four predictions stay absent. A table showing `0` there would falsely turn no prediction into a class-0 prediction. Filling them from a model fitted on those same rows would falsely relabel in-sample predictions as held-out evidence.

`cross_val_score` evaluates supplied split pairs. `cross_val_predict` additionally requires an exactly-once held partition of its supplied rows, as its [API contract](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html) states. A manual partial forward table can legitimately keep only covered rows for a downstream operation, provided it subsets **features, targets and predictions by the same original IDs**. The [Ensemble lesson's forward stacking construction](/learn/path/full-curriculum/ensemble-methods-stacking?module=classical-ml#forward-group-oof) owns the complete meta-model; here we expose coverage and alignment.

Can you turn this plan into one prediction per row? In the coverage investigation, edit the train and held index lists. Replace it with four splits that each hold a different pair of IDs and the coverage becomes one everywhere; hold ID 5 in two splits and the exactly-once check fails again. A predefined benchmark partition can also be expressed as index lists or `PredefinedSplit`; respect the question it was designed to assess instead of reshuffling for a better score.

### Local positions need a return map

Once an outer split selects a subset, position 0 means the first row of that subset. Which original observation is it?

<!-- Drawing D15: visual-specifications.md#d15. -->

Outer training source IDs are `[1,3,5,7,9,11,13,15]`, occupying local positions 0–7. Inner held positions `[0,2,4,6]` map to original IDs `[1,5,9,13]`. Applying them directly to the full source table instead selects `[0,2,4,6]`, a different experiment that can even reach protected rows. Group IDs, targets and weights must be subset in the same order. In the mapping investigation, edit the inner positions and follow each arrow to its source ID.

The next programme builds subject-held splits, explicit event and arrival masks, coverage and aligned partial rows. `available_split` records every exclusion reason, with its input checks in `validate_times`. `source_positions` applies the outer-to-inner map. `aligned_partial_predictions` keeps uncovered rows without a prediction and refuses repeated coverage for a single-column prediction table. The ordinary examples deliberately have different contracts: GroupKFold preserves groups; TimeSeriesSplit applies index order/gap; PredefinedSplit represents a supplied partition; RepeatedKFold gives each row two turns in its two-repeat example. Agreement is assessed on their actual invariants, not on identical index output from differently defined algorithms.

<!-- Programme: programmes/split_information_contracts.py -->

Save as `split_information_contracts.py`.

```python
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
```

Output:

```text
delay 3 -> train [0, 1, 2] held [3]
  3: held, event not earlier, label not arrived
  4: event not earlier, label not arrived
  5: event not earlier, label not arrived
delay 4 -> train [0, 1] held [3]
  2: label not arrived
  3: held, event not earlier, label not arrived
  4: event not earlier, label not arrived
  5: event not earlier, label not arrived
joint, delay 3 -> train [1] held [3]
  0: held subject
  2: held subject
  3: held, event not earlier, label not arrived, held subject
  4: event not earlier, label not arrived
  5: event not earlier, label not arrived
subject-held sets [[0, 2, 3], [1, 4], [5]]
local [0, 2, 4, 6] -> [1, 5, 9, 13]
coverage [0, 0, 0, 0, 1, 1, 1, 1] every row once False
  kept source_ids: [4, 5, 6, 7]
  kept features: [4, 5, 6, 7]
  kept targets: [0, 1, 1, 1]
  kept predictions: [0, 1, 1, 1]
GroupKFold groups disjoint True
  held [[4, 5, 10, 11], [2, 3, 8, 9], [0, 1, 6, 7]]
StratifiedGroupKFold groups disjoint True
  held [[0, 1, 6, 7], [2, 3, 8, 9], [4, 5, 10, 11]]
TimeSeriesSplit, gap 1 row:
  train [0, 1, 2, 3, 4, 5, 6] held [8, 9]
  train [0, 1, 2, 3, 4, 5, 6, 7, 8] held [10, 11]
PredefinedSplit:
  train [0, 1, 4, 5] held [2, 3]
  train [0, 1, 2, 3] held [4, 5]
RepeatedKFold coverage [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
LeavePOut(2) splits of 5 rows 10 pairs 10
```


The output's delay-3, delay-4 and joint permitted lists are `[0,1,2]`, `[0,1]` and `[1]`, each with the reasons every other row was excluded. Its aligned forward rows are IDs 4, 5, 6, 7, with the same four feature, target and prediction entries. The prediction column is a constructed example that shows alignment only; no model produced it. Group-aware nested code later passes `groups[outer_train]` into its inner splitter and maps returned local positions through `outer_train`. Optional experimental metadata routing can express consumer requests, but a group splitter, weighted estimator and weighted scorer consume different metadata. Explicit subset propagation remains the core route; enabling routing alone does not establish a correct boundary. Consult the [current routing guide](https://scikit-learn.org/stable/metadata_routing.html) when using that version-sensitive extension.

Legal information masks answer which rows a model may learn from. Another kind of learning remains: repeatedly comparing recipes can learn the quirks of the score itself. We can isolate that mechanism without any uncertain real-world optimum.


<a id="4-selection-can-learn-the-validation-answers"></a>
## 4. Selection can learn the validation answers

### Four fair labels expose the mechanism

Suppose four validation labels are independent fair bits and features reveal none of them. Compare two fixed rules, all-zero and all-one. Enumerate every possible outcome before introducing an expectation.

<!-- Drawing D16: visual-specifications.md#d16. -->

Each of the sixteen four-bit rows has probability 1/16. The drawing shows both correct counts, the selected rule and the selected count. When labels are `[1,1,1,0]`, all-one scores 3/4 and wins. Its predictions on independent fresh fair labels still have expected accuracy 1/2. Choosing from observed validation labels changes which rule we report, but provides no information about independent future bits.

| Number of ones | Number of outcome patterns | Best correct count |
| --- | ---: | ---: |
| 0 or 4 | 2 | 4 |
| 1 or 3 | 8 | 3 |
| 2 | 6 | 2 |

Average the displayed selected scores: `(2×4+8×3+6×2)/(16×4)=11/16=0.6875`. The future expectation remains 0.5. If candidates include all sixteen prediction patterns, one matches every observed validation outcome perfectly, making selected score 1, still with fresh expectation 1/2. Adding a duplicate all-zero rule instead changes no maximum. Candidate dependence and flexibility matter; a raw trial count does not imply a fixed optimism penalty.

More formally, let \(S_j\) be candidate j's observed validation accuracy. The comparison reports \(\max_j S_j\); expectation and maximization do not generally commute. For every j, \(\max_r S_r \ge S_j\), so \(\mathbb E[\max_r S_r] \ge \max_j \mathbb E[S_j]\). In this example the inequality is strict. This explains an average selection effect, not a promise that every selected score exceeds every later test score. The [Cawley–Talbot study](https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf) places criterion overfitting in broader model-selection settings.

Which candidates make choosing more optimistic? In the investigation under the table, edit the four labels and the candidates' bit patterns. Add a second 0000 and nothing changes. Add a pattern that matches the current labels and the best score jumps to 1, while the fresh accuracy beside it stays 1/2.

The programme below enumerates the same outcomes with exact fractions. `selected_score` computes each count, then a stable maximum; `exact_mean` averages over all equally likely label rows; `fresh_accuracy` separately averages a fixed selected prediction against independent fresh labels.

<!-- Programme: programmes/finite_selection_optimism.py -->

Save as `finite_selection_optimism.py`.

```python
"""Exact criterion learning with fair validation labels; no fitting."""

from itertools import product
from fractions import Fraction


def validate_patterns(labels, candidates):
    """Input contract for selected_score."""
    if not labels or any(value not in (0, 1) for value in labels):
        raise ValueError("Need nonempty binary validation labels.")
    if not candidates:
        raise ValueError("Need at least one candidate.")
    for row in candidates:
        if len(row) != len(labels) or any(v not in (0, 1) for v in row):
            raise ValueError(
                "Each candidate predicts one bit per case."
            )


def selected_score(labels, candidates):
    labels = tuple(labels)
    validate_patterns(labels, candidates)
    scores = [
        Fraction(sum(a == b for a, b in zip(labels, row)), len(labels))
        for row in candidates
    ]
    # max keeps the first index among equal scores: input-order ties.
    selected = max(range(len(scores)), key=lambda i: scores[i])
    return selected, scores[selected], scores


def exact_mean(candidates, n=4):
    outcomes = list(product([0, 1], repeat=n))
    total = sum(
        (selected_score(labels, candidates)[1] for labels in outcomes),
        Fraction(0),
    )
    return total / len(outcomes)


def fresh_accuracy(prediction):
    n = len(prediction)
    outcomes = list(product([0, 1], repeat=n))
    total = sum(
        (
            Fraction(sum(a == b for a, b in zip(prediction, fresh)), n)
            for fresh in outcomes
        ),
        Fraction(0),
    )
    return total / len(outcomes)


def bits(row):
    return "".join(map(str, row))


def main():
    candidates = [(0,) * 4, (1,) * 4]
    print("labels  0000  1111  winner  selected  fresh")
    for labels in product([0, 1], repeat=4):
        winner, score, scores = selected_score(labels, candidates)
        fresh = fresh_accuracy(candidates[winner])
        print(
            f"{bits(labels)}    {str(scores[0]):>4}"
            f"  {str(scores[1]):>4}"
            f"  {bits(candidates[winner])}    {str(score):>4}"
            f"      {fresh}"
        )
    print("constant rules mean", exact_mean(candidates))
    print(
        "with duplicate 0000", exact_mean(candidates + [candidates[0]])
    )
    all_patterns = list(product([0, 1], repeat=4))
    print("all 16 patterns mean", exact_mean(all_patterns))
    added = candidates + [(0, 1, 0, 1)]
    winner, score, _ = selected_score((0, 1, 0, 1), added)
    print("labels 0101 with 0101 added: winner", winner, "score", score)


if __name__ == "__main__":
    main()
```

Output:

```text
labels  0000  1111  winner  selected  fresh
0000       1     0  0000       1      1/2
0001     3/4   1/4  0000     3/4      1/2
0010     3/4   1/4  0000     3/4      1/2
0011     1/2   1/2  0000     1/2      1/2
0100     3/4   1/4  0000     3/4      1/2
0101     1/2   1/2  0000     1/2      1/2
0110     1/2   1/2  0000     1/2      1/2
0111     1/4   3/4  1111     3/4      1/2
1000     3/4   1/4  0000     3/4      1/2
1001     1/2   1/2  0000     1/2      1/2
1010     1/2   1/2  0000     1/2      1/2
1011     1/4   3/4  1111     3/4      1/2
1100     1/2   1/2  0000     1/2      1/2
1101     1/4   3/4  1111     3/4      1/2
1110     1/4   3/4  1111     3/4      1/2
1111       0     1  1111       1      1/2
constant rules mean 11/16
with duplicate 0000 11/16
all 16 patterns mean 1
labels 0101 with 0101 added: winner 2 score 1
```


Its exact 11/16, duplicate 11/16 and saturated 1 are conditional on these defined candidate families and fair-bit model. The \(O(2^n M n)\) enumeration over n labels and M candidates deliberately supports the small proof example; a large search uses statistical assessment rather than enumerating every possible outcome. A grid helper can enumerate candidate configurations, but cannot by itself establish this probability argument.

### Protect the entire choice

Which object should an untouched score assess when the chosen recipe depends on data? Draw the whole select-and-refit operation inside the permitted region.

<!-- Drawing D17: visual-specifications.md#d17. -->

The reserved-test route keeps a test set outside all development decisions. Search, preparation choices and refit use development data; the chosen fitted object then predicts reserved inputs. The nested route repeats the complete choice inside each outer training set. Within one outer training bundle, inner held folds supply selection evidence; outside that bundle, the outer assessment targets have no path back into the choice. Threshold selection, feature selection and early stopping belong inside the selection enclosure whenever they adapt to outcomes.

For one outer fold: protect its assessment rows; construct inner split pairs on the outer training subset; fit each complete candidate freshly on each inner training set; compute its declared inner criterion; select by fixed tie order; **refit** the selected configuration on all outer training rows; predict the protected inputs once. Repeat with fresh state for each outer fold. The outer score assesses this select-and-fit procedure at the outer training size, under the split's sampling assumptions. It does not identify an oracle-best setting or exactly estimate the error of one all-data fitted object without further conditions.

What does that enclosure actually compute? Use the sixteen-row line, where every fit can be traced.

<!-- Drawing D18: visual-specifications.md#d18. -->

Features are x=0,…,15; targets are 0 below 8 and 1 from 8 upward. The first outer fold trains on odd original IDs `[1,3,5,7,9,11,13,15]` and assesses even IDs. Inner held sets alternate local positions in that outer training list. Candidates k=1 and k=3 each achieve pooled accuracy 7/8=0.875, so fixed order selects k=1. A fresh fit on all eight odd rows predicts `[0,0,0,0,0,1,1,1]` on even queries, yielding 7/8 protected accuracy. The inner scores and outer score happen to agree here, but arise from different fitted states and evidence.

Which edits may change which arrows? Follow one changed training label, then one changed protected label.

<!-- Drawing D19: visual-specifications.md#d19. -->

Changing source row 3's target from 0 to 1 changes this fold's inner scores to 0.5 and 0.625, selecting k=3. Its protected predictions remain the same list in this particular changed case, at 7/8. Changing source row 2's target instead leaves this fold's selected configuration, fit and predictions unchanged, while protected correctness falls to 6/8. Row 2 is held only **for this outer operation**; it can legitimately train the other outer fold. Do not claim global label invariance across all folds.

Two investigations let you make these edits yourself. The first shows the inner selection: change one odd row's target and watch the two inner scores and the chosen k, which sit directly under its controls. The second shows the outer refit: change one even row's target and watch the eight protected predictions and the correct count under its controls stay or move. Try row 3 in the first and row 2 in the second.

### A configuration survives; an inner fitted state does not

Why not deploy the best inner-fold model directly? Its training set omits an inner held block. Draw its lifetime separately from the winner's configuration.

<!-- Drawing D20: visual-specifications.md#d20. -->

Every candidate/fold owns a fresh preparation and reference set. Those fitted states expire after their comparison; the selected **configuration** enters another fit on all outer training rows. After outer assessment, final deployment selection begins again on all development data, then refits there. Voting among outer winners or choosing the outer model with highest assessment would introduce a different undeclared procedure. The final search uses more rows and can reasonably select a different setting.

`nested_procedure_from_indices.py` imports its fitting and prediction functions from `fold_fitted_pipeline.py` (§2). Its own work is explicit orchestration: alternating inner positions, candidate score records, stable selection, fresh refit and protected prediction. It also returns the separate final all-development selection. The ordinary route wraps `GridSearchCV` inside an explicit outer loop; `cross_validate` can equivalently clone that composite search for the outer plan. Group-aware extension subsets `groups` first and maps local inner indices back to source IDs. Neither route moves preparation outside the candidate fit.

<!-- Programme: programmes/nested_procedure_from_indices.py -->

Save as `nested_procedure_from_indices.py`.

```python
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
```

Output:

```text
[default]
  k=1 train [3, 7, 11, 15] held [1, 5, 9, 13]
      predictions [0, 0, 0, 1] correct 3/4
  k=1 train [1, 5, 9, 13] held [3, 7, 11, 15]
      predictions [0, 0, 1, 1] correct 4/4
  k=3 train [3, 7, 11, 15] held [1, 5, 9, 13]
      predictions [0, 0, 0, 1] correct 3/4
  k=3 train [1, 5, 9, 13] held [3, 7, 11, 15]
      predictions [0, 0, 1, 1] correct 4/4
  inner pooled [0.875, 0.875] -> k = 1
  refit on [1, 3, 5, 7, 9, 11, 13, 15] mean 8.0 variance 21.0
  assessed [0, 2, 4, 6, 8, 10, 12, 14]
  predictions [0, 0, 0, 0, 0, 1, 1, 1] correct 7/8
  final all-row selection [0.9375, 0.9375] -> k = 1
[training row 3 -> 1]
  k=1 train [3, 7, 11, 15] held [1, 5, 9, 13]
      predictions [1, 1, 0, 1] correct 1/4
  k=1 train [1, 5, 9, 13] held [3, 7, 11, 15]
      predictions [0, 0, 1, 1] correct 3/4
  k=3 train [3, 7, 11, 15] held [1, 5, 9, 13]
      predictions [1, 1, 1, 1] correct 2/4
  k=3 train [1, 5, 9, 13] held [3, 7, 11, 15]
      predictions [0, 0, 1, 1] correct 3/4
  inner pooled [0.5, 0.625] -> k = 3
  refit on [1, 3, 5, 7, 9, 11, 13, 15] mean 8.0 variance 21.0
  assessed [0, 2, 4, 6, 8, 10, 12, 14]
  predictions [0, 0, 0, 0, 0, 1, 1, 1] correct 7/8
  final all-row selection [0.8125, 0.875] -> k = 3
[assessed row 2 -> 1]
  k=1 train [3, 7, 11, 15] held [1, 5, 9, 13]
      predictions [0, 0, 0, 1] correct 3/4
  k=1 train [1, 5, 9, 13] held [3, 7, 11, 15]
      predictions [0, 0, 1, 1] correct 4/4
  k=3 train [3, 7, 11, 15] held [1, 5, 9, 13]
      predictions [0, 0, 0, 1] correct 3/4
  k=3 train [1, 5, 9, 13] held [3, 7, 11, 15]
      predictions [0, 0, 1, 1] correct 4/4
  inner pooled [0.875, 0.875] -> k = 1
  refit on [1, 3, 5, 7, 9, 11, 13, 15] mean 8.0 variance 21.0
  assessed [0, 2, 4, 6, 8, 10, 12, 14]
  predictions [0, 0, 0, 0, 0, 1, 1, 1] correct 6/8
  final all-row selection [0.8125, 0.875] -> k = 3
full lineage written to nested_lineage.json
ordinary outer 1: k=1 scores [0.875, 0.875]
  predictions [0, 0, 0, 0, 0, 1, 1, 1]
ordinary outer 2: k=1 scores [0.875, 0.875]
  predictions [0, 0, 0, 0, 1, 1, 1, 1]
cross_validate of the whole search [0.875, 1.0]
group outer held [2, 3, 6, 7, 10, 11, 14, 15]
  inner train [0, 1, 8, 9] held [4, 5, 12, 13]
  inner train [4, 5, 12, 13] held [0, 1, 8, 9]
```


Each block prints the inner folds for both candidates, the pooled inner scores, the refit and the eight protected predictions. The programme also writes `nested_lineage.json`, which records every fitted mean and variance, neighbour identity and vote behind those lines. The source-ID tie convention reproduces the hand cases; the ordinary route agrees on the default selections and predictions, and `cross_validate` of the whole search scores the two outer folds 0.875 and 1.0. A numerical distance implementation can resolve extremely close floating-point distances differently, so parity is established for these inputs rather than asserted for all ties. The code's cost is the sum of all complete candidate/fold fits and predictions, plus outer/final refits; training sizes vary, and retaining the audit grows memory beyond the fitted objects themselves.

### Choosing an epoch is still choosing

The same enclosure applies when a training loop offers many intermediate states. Put an epoch marker on its actual validation trajectory.

<!-- Drawing D21: visual-specifications.md#d21. -->

The epoch trajectory is a constructed example. Its validation-loss minimum chooses a stopping policy inside permitted training/selection data. If outer assessment loss moves that marker, outer evidence has become selection evidence. One repair reserves a stopping subset inside each inner training partition, leaving inner validation for candidate comparison. Another treats inner-validation-based stopping as part of the complete adaptive rule, then assesses that rule on protected outer rows. A separately reserved final test is another valid route when all such choices occur in development. The stopping subset's learned preparation must respect the same boundary. Renaming a consulted set cannot remove its influence.

Protected evaluation encloses a declared choice rule. We next make the candidate space itself inspectable, because a search distribution decides which recipes ever receive evidence.


<a id="5-search-the-settings-you-actually-mean-to-compare"></a>
<a id="search-spaces"></a>
<a id="5-what-does-the-search-give-a-chance-to-win"></a>
## 5. What does the search give a chance to win?

The inner loop compares recipes. Before choosing a search algorithm, write down what one recipe contains. Think of each candidate recipe as a card. In the Penguins search of §6, a card names both the neighbour count and the scaling rule. A scaler is part of the candidate even though it does not appear in the final voting formula: it changes the distances that determine the neighbours.

<!-- Drawing D22: visual-specifications.md#d22. -->

Read the parameter tree from the complete pipeline down to its leaves. In the real program below, `classify__n_neighbors` reaches the `classify` step; `prepare__numeric__scale` reaches the numeric branch of the preparation step. The double underscore is a path through nested estimator objects, not a separate statistical operation. With k in {3,5,11} and scaling in {standard,robust}, the Cartesian product has 3×2=6 complete configurations. Every configuration receives a fresh fitted preparation and predictor in every inner fold. The sampling-only reference uses shorter card labels `k` and `scaler`; they identify recipes before being mapped to estimator paths.

A conditional space is a union of products. Suppose one branch is a linear support-vector model with two values of C, and another is an RBF model with two C values and two gamma values. There are 2+2×2=6 useful cards. Gamma controls the RBF kernel's distance scale; it has no role in the linear branch. Giving the linear branch meaningless gamma settings creates duplicate effective recipes and distorts a sampling distribution. A list of separate parameter dictionaries expresses the conditional structure directly.

### Spend trials on coordinates, not just combinations

Imagine a two-parameter recipe when only the horizontal parameter affects the loss. A three-by-three grid pays for nine fits but visits only three horizontal values. Nine independent continuous draws almost surely visit nine horizontal values. Project both point sets onto the horizontal ruler before comparing the full clouds.

<!-- Drawing D23: visual-specifications.md#d23. -->

The vertical stripes are a constructed loss that depends only on the horizontal coordinate. The grid's repeated horizontal positions coincide in the projection; the seeded random draws have nine distinct projected values. If both coordinates matter through a narrow interaction, this picture alone cannot establish which search will work better. Grid search remains useful for small meaningful discrete spaces and interpretable comparisons. Random search spends the budget across more values of potentially influential coordinates, provided its distribution assigns useful regions enough mass. Neither picture guarantees a better fitted model.

### A distribution is a scientific choice

For a parameter that acts multiplicatively, equal increments can be a poor default. A regularization parameter C might reasonably range from 0.001 to 1000: changing 0.001 to 0.01 and changing 100 to 1000 are both tenfold changes. Place equal lengths on a logarithmic ruler, then map them back to ordinary values.

<!-- Drawing D24: visual-specifications.md#d24. -->

Draw U uniformly between 0 and 1, set Z=log(a)+U[log(b)−log(a)], then set C=exp(Z), with 0<a<b. Since a short interval dC has logarithmic length dC/C, the density on the ordinary ruler is

\[
f_C(c)=\frac{1}{c\log(b/a)},\qquad a\le c\le b.
\]

For a=0.001 and b=1000, each of the six decades has probability 1/6. On a linear-uniform ruler, the last decade [100,1000] receives 900/999.999 of the mass, about 90%; the first [0.001,0.01] receives only 0.009/999.999. A log axis must carry its actual decade labels; equal drawn distances there do not mean equal differences in C. Zero, negative, equal or inverted endpoints refuse this distribution. A valid mathematical range also needs domain judgment: an enormous interval can waste nearly all trials on useless settings.

Conditional branch probabilities matter too. Choose one of two branches with probability 1/2, then uniformly choose within that branch. If they contain two and eight unique settings, an individual setting has mass 1/4 in the small branch and 1/16 in the large branch. This differs from uniform sampling over their ten-setting union. Declare whether the goal is equal branch opportunity or equal configuration opportunity; naming both “random search” hides that difference.

### What does a trial budget promise?

Mark the sampler’s acceptable region and count attempts separately from their scores.

<!-- Drawing D25: visual-specifications.md#d25. -->

Call a region acceptable before computing the probability: perhaps all recipes within a specified loss tolerance under the declared selection protocol. Let p be the sampling distribution's mass in that region. With T **independent draws with replacement**, the probability of missing every time is (1−p)ᵀ, so

\[
\Pr(\text{at least one acceptable draw})=1-(1-p)^T.
\]

At T=60, p=0.05 gives 0.9539302010; p=0.01 gives 0.4528433576. These are probabilities of visiting a region, not classification accuracies, and do not guarantee identifying its best member from noisy scores. For desired hit probability q, take T≥log(1−q)/log(1−p), then round up. At p=0.02 and q=0.95 this requires 149 draws. If the trials are adaptive, dependent or without replacement, this independence calculation needs replacement by their actual law. Duplicating the same evaluated recipe is not a new independent opportunity to visit the region.

Numerically, evaluate the independent formula as `-expm1(T*log1p(-p))` for interior p, with explicit p=0 and p=1 endpoints. Directly subtracting a power very close to one can lose precision. This implementation detail preserves the same probability argument.

<!-- Drawing D26: visual-specifications.md#d26. -->

On six finite cards, two acceptable, three draws **without replacement**, there are binomial(6,3)=20 equally likely unordered triples and binomial(4,3)=4 all-unacceptable triples. The hit probability is 1−4/20=4/5. Independent replacement draws instead give 1−(4/6)³=19/27≈0.703704. How much does a bigger budget buy? In the finite investigation, mark which of the six cards are acceptable and change the number of draws and the seed. The two probabilities move with the acceptable mass and the budget; the seed changes only which cards were actually drawn, and three draws can still miss. Draw all six without replacement and the hit probability reaches 1 as soon as one card is acceptable.

`parameter_spaces_and_sampling.py` implements these objects before invoking ordinary sampling tools. `cartesian_grid` enumerates complete cards, `conditional_grid` preserves branch structure, `finite_hit` uses exact integer combinations, and `log_uniform` implements the inverse transform with finite positive endpoint checks. The random points printed near the end are the seeded points drawn in the coverage picture above, with their distinct x values counted directly.

<!-- Programme: programmes/parameter_spaces_and_sampling.py -->

Save as `parameter_spaces_and_sampling.py`.

```python
"""Candidate grammars, sampling laws and exact hit probabilities."""

from itertools import product
from math import comb, exp, expm1, log, log1p, isfinite
from fractions import Fraction
import random


def cartesian_grid(parameters):
    names = sorted(parameters)
    if any(not parameters[name] for name in names):
        raise ValueError("Every parameter needs a nonempty list.")
    values = product(*(parameters[name] for name in names))
    return [dict(zip(names, row)) for row in values]


def conditional_grid(branches):
    return [
        card for branch in branches for card in cartesian_grid(branch)
    ]


def independent_hit(mass, draws):
    if not 0 <= mass <= 1 or type(draws) is not int or draws < 0:
        raise ValueError("Need a probability and a draw count >= 0.")
    if draws == 0 or mass == 0:
        return 0.0
    if mass == 1:
        return 1.0
    return -expm1(draws * log1p(-mass))


def finite_hit(size, acceptable, draws):
    counts = (size, acceptable, draws)
    if any(type(value) is not int for value in counts):
        raise ValueError("Sizes and draw counts must be integers.")
    if not 0 <= acceptable <= size or not 0 <= draws <= size:
        raise ValueError("Need 0 <= acceptable, draws <= size.")
    if draws <= size - acceptable:
        misses = comb(size - acceptable, draws)
    else:
        misses = 0
    return 1 - Fraction(misses, comb(size, draws))


def log_uniform(u, low, high):
    if not all(isfinite(value) for value in (u, low, high)):
        raise ValueError("Inputs must be finite.")
    if not 0 <= u <= 1 or not 0 < low < high:
        raise ValueError("Need u in [0, 1] and 0 < low < high.")
    return exp(log(low) + u * (log(high) - log(low)))


def main():
    grid = {"k": [3, 5, 11], "scaler": ["standard", "robust"]}
    branches = [
        {"kernel": ["linear"], "C": [1, 10]},
        {"kernel": ["rbf"], "C": [1, 10], "gamma": [0.1, 1]},
    ]
    print("six cards:")
    for card in cartesian_grid(grid):
        print("  ", card)
    print("conditional cards:")
    for card in conditional_grid(branches):
        print("  ", card)

    rng = random.Random(19)
    print("with replacement", [rng.randrange(6) for _ in range(3)])
    print("without replacement", rng.sample(range(6), 3))
    print(
        "hit probability, 6 cards, 2 acceptable, 3 draws:",
        finite_hit(6, 2, 3), "vs", 1 - Fraction(4, 6) ** 3,
    )
    print("T=60, p=0.05:", independent_hit(0.05, 60))
    print("T=60, p=0.01:", independent_hit(0.01, 60))
    edges = [
        round(log_uniform(i / 6, 0.001, 1000), 8) for i in range(7)
    ]
    print("equal-mass log edges", edges)
    masses = [str(Fraction(1, 2) / n) for n in [2, 8]]
    print("branch-first per-setting mass", masses)

    grid2d = list(product([0.0, 0.5, 1.0], repeat=2))
    samples = [(rng.random(), rng.random()) for _ in range(9)]
    print("grid points (x, y):")
    for start in range(0, 9, 3):
        print("  ", grid2d[start : start + 3])
    print("random points (x, y):")
    for x, y in samples:
        print(f"  ({x:.8f}, {y:.8f})")
    print(
        "distinct x values: grid", len({row[0] for row in grid2d}),
        "random", len({row[0] for row in samples}),
    )

    from sklearn.model_selection import (
        ParameterGrid, ParameterSampler, RandomizedSearchCV,
    )
    from sklearn.neighbors import KNeighborsClassifier
    from scipy.stats import loguniform

    same = list(ParameterGrid(grid)) == cartesian_grid(grid)
    print("ParameterGrid agrees", same)
    agrees = list(ParameterGrid(branches)) == conditional_grid(branches)
    print("conditional ParameterGrid agrees", agrees)
    print("lists only (without replacement):")
    for card in ParameterSampler(grid, n_iter=3, random_state=19):
        print("  ", card)
    distribution = {"n_neighbors": [1, 3], "p": loguniform(1, 2)}
    print("with a distribution (with replacement):")
    for card in ParameterSampler(
        distribution, n_iter=3, random_state=19
    ):
        print(
            f"   n_neighbors {card['n_neighbors']}, p {card['p']:.10f}"
        )
    # Configuration only: proposing candidates needs no data.
    search = RandomizedSearchCV(
        KNeighborsClassifier(), {"n_neighbors": [1, 3, 5]}, n_iter=2,
        cv=3, random_state=19, n_jobs=1, error_score="raise",
    )
    print("configured search: n_iter", search.n_iter)
    print("  space", search.param_distributions)


if __name__ == "__main__":
    main()
```

Output:

```text
six cards:
   {'k': 3, 'scaler': 'standard'}
   {'k': 3, 'scaler': 'robust'}
   {'k': 5, 'scaler': 'standard'}
   {'k': 5, 'scaler': 'robust'}
   {'k': 11, 'scaler': 'standard'}
   {'k': 11, 'scaler': 'robust'}
conditional cards:
   {'C': 1, 'kernel': 'linear'}
   {'C': 10, 'kernel': 'linear'}
   {'C': 1, 'gamma': 0.1, 'kernel': 'rbf'}
   {'C': 1, 'gamma': 1, 'kernel': 'rbf'}
   {'C': 10, 'gamma': 0.1, 'kernel': 'rbf'}
   {'C': 10, 'gamma': 1, 'kernel': 'rbf'}
with replacement [5, 0, 4]
without replacement [0, 4, 1]
hit probability, 6 cards, 2 acceptable, 3 draws: 4/5 vs 19/27
T=60, p=0.05: 0.9539302010130479
T=60, p=0.01: 0.45284335760923855
equal-mass log edges [0.001, 0.01, 0.1, 1.0, 10.0, 100.0, 1000.0]
branch-first per-setting mass ['1/4', '1/16']
grid points (x, y):
   [(0.0, 0.0), (0.0, 0.5), (0.0, 1.0)]
   [(0.5, 0.0), (0.5, 0.5), (0.5, 1.0)]
   [(1.0, 0.0), (1.0, 0.5), (1.0, 1.0)]
random points (x, y):
  (0.39353466, 0.99681694)
  (0.28936495, 0.14825979)
  (0.26107857, 0.26043719)
  (0.32736701, 0.26791084)
  (0.10764394, 0.32549974)
  (0.31106507, 0.56924002)
  (0.20163093, 0.07078772)
  (0.20255203, 0.54244259)
  (0.38856181, 0.73347057)
distinct x values: grid 3 random 9
ParameterGrid agrees True
conditional ParameterGrid agrees True
lists only (without replacement):
   {'scaler': 'robust', 'k': 3}
   {'scaler': 'standard', 'k': 11}
   {'scaler': 'robust', 'k': 5}
with a distribution (with replacement):
   n_neighbors 3, p 1.3476708953
   n_neighbors 1, p 1.1866857765
   n_neighbors 1, p 1.1957184004
configured search: n_iter 2
  space {'n_neighbors': [1, 3, 5]}
```


Read the sampled card IDs separately from the exact probabilities. Seed 19 produces the printed replacement and without-replacement lists, but a seed is not an extra guarantee. The ordinary comparisons use `ParameterGrid`, `ParameterSampler` and a configured `RandomizedSearchCV`; no estimator fit is needed to inspect what they propose. With only lists, `ParameterSampler` samples without replacement; introducing a distribution with `rvs` changes the route to replacement sampling. For a list of dictionaries, branch selection also affects per-setting mass. Check these documented semantics when constructing a space rather than transferring the finite-card formula to every API call. [ParameterSampler documentation](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ParameterSampler.html).

The code is a transparent finite reference. Its grid costs grow with the number of enumerated configurations; it cannot enumerate a continuous space. Exact Python combinations avoid integer overflow but are still unnecessary when a stable analytic form exists. Search quality also depends on metric noise and the choice rule. We now read a complete real selection record, keeping those ingredients visible instead of treating its largest number as the whole experiment.


<a id="6-a-complete-nested-experiment-with-real-observations"></a>
<a id="penguins"></a>
<a id="6-read-a-complete-experiment-from-rows-to-final-refit"></a>
## 6. Read a complete experiment, from rows to final refit

The small examples made every dependency visible. Our real example keeps all 344 Palmer Penguins records and asks how a six-configuration preparation-plus-KNN selection procedure predicts species under a shuffled, stratified row-sampling protocol. That protocol answers a question about birds like those in this file. It does not establish performance on a new island or in a later season: those requests change the information boundary, and the island and year fields alone do not guarantee that a representative assessment of them is feasible. Everything this section reports carries that scope.

One actual row is Adelie, Torgersen, bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g, male, year 2007. The predictor uses the four measurements and sex; species is the target. Island and year remain available for examining scope but are not model inputs in this programme. Each numeric column has two missing values; sex has eleven. The loader keeps these rows. Dropping all incomplete rows would define a different population and experiment.

The complete ordinary route is `cv_penguins.py`. Read its three functions as data loading, construction of one unfitted recipe, and the entire assessment/deployment procedure. Numeric preparation fills with training medians and applies a candidate StandardScaler or RobustScaler; categorical preparation fills a missing marker and one-hot encodes observed training categories, ignoring unknown categories at transform time. KNN uses the resulting mixed feature space. Robust scaling uses training medians and interquartile ranges; choosing it is a recipe choice, not a declaration that every outlier has been removed.

### Follow the first outer fold

Start with the role of every row in the first outer operation, not the aggregate score.

<!-- Drawing D27: visual-specifications.md#d27. -->

The strip has one cell per source row. The first outer operation permits 229 training rows and protects 115 assessment rows. Inside the training rows, the first inner held set has 77 rows, leaving 152 for fitting; the other two have 76 rows each, leaving 153. Inspect any cell to see its source ID and its role in each inner split. The stored inner ID lists are already mapped to original source IDs, so an inner local position is never used as though it named an original row.

Read across a single candidate row: k=11 with StandardScaler receives inner accuracies 0.9740259740, 1 and 0.9868421053. Their equal-fold mean is 0.9869560264. It exceeds the other five candidate means in this outer operation, so its **configuration** wins. Refit that recipe from scratch on all 229 permitted rows, then predict the 115 protected rows once. The saved result has 114 correct.

For comparison, k=3 Standard has mean 0.9782410572 and k=3 Robust has 0.9826270221 in this operation. These are selection evidence from the inner folds. Their difference is not an independently assessed advantage of scaling rules. The candidates share observations and their comparisons are correlated. The outer result belongs to the selected procedure, including its candidate space, tie rule and fitted preparation.

### Read all assessment denominators

<!-- Drawing D28: visual-specifications.md#d28. -->

The three selected outer recipes are 11/Standard, 3/Standard and 3/Robust. Their correct counts are 114/115, 114/115 and 112/114. Summing counts yields 340/344=0.9883720930. Equal weighting of the three fold accuracies gives 0.9883549453. The difference is small here because fold sizes differ by only one; its mathematical cause is the same as the seven-row example. Report the aggregation rule even when the numerical difference is easy to miss.

The majority baseline is also fitted inside each outer training set. It gets 51, 51 and 50 protected rows correct, respectively. This makes the comparison specific: a trivial training-majority rule correctly predicts 152 of the same 344 assessed rows. It does not turn the KNN estimate into a guarantee, and a nontrivial baseline could be more informative for another task.

The second outer search has a three-way best-mean tie: 3/Standard, 3/Robust and 5/Robust all score 0.9825700615. The first enumerated candidate wins. In the third outer search, five candidates share 0.9870129870; the first of those is 3/Robust. A deterministic tie is part of the procedure. Reporting the winner alone as evidence that its scaler or k was uniquely superior would discard the saved comparison.

### Deployment selection begins again

<!-- Drawing D29: visual-specifications.md#d29. -->

For the final fitted object, run the same six-card selector on all 344 development rows. The best final inner mean is 0.9913043478, tied by 3/Standard and 3/Robust; enumeration selects 3/Standard, then refits it on all 344 rows. The k=5 means are 0.9884057971; k=11 means are 0.9854818205. The final selection score is not a fourth outer assessment. No protected future rows have appeared merely because the final object used more development data. Nor do the three outer winners vote on the final recipe: that would be a different rule.

The nested pipeline workload contains 3×(6×3+1)=57 fits for outer search/refit, plus 6×3+1=19 final selection/refit fits: 76 complete pipeline fits. Three majority-baseline fits bring the listed total to 79. These fits are not equal work: the inner, outer and final objects train on different numbers of rows.

<!-- Programme: programmes/cv_penguins.py -->

Save as `cv_penguins.py`.

```python
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import (
    OneHotEncoder, RobustScaler, StandardScaler,
)


def load_data():
    data = pd.read_csv(Path(__file__).with_name("penguins.csv"))
    columns = [
        "bill_length_mm", "bill_depth_mm", "flipper_length_mm",
        "body_mass_g", "sex",
    ]
    return data[columns], data["species"]


def make_model():
    numeric = [
        "bill_length_mm", "bill_depth_mm", "flipper_length_mm",
        "body_mass_g",
    ]
    prepare = ColumnTransformer(
        [
            (
                "numeric",
                Pipeline(
                    [
                        (
                            "impute",
                            SimpleImputer(
                                strategy="median",
                                keep_empty_features=True,
                            ),
                        ),
                        ("scale", StandardScaler()),
                    ]
                ),
                numeric,
            ),
            (
                "category",
                Pipeline(
                    [
                        (
                            "impute",
                            SimpleImputer(
                                strategy="constant",
                                fill_value="not_recorded",
                                keep_empty_features=True,
                            ),
                        ),
                        (
                            "encode",
                            OneHotEncoder(
                                handle_unknown="ignore",
                                sparse_output=False,
                            ),
                        ),
                    ]
                ),
                ["sex"],
            ),
        ]
    )
    return Pipeline(
        [("prepare", prepare), ("classify", KNeighborsClassifier())]
    )


def main():
    X, y = load_data()
    grid = {
        "prepare__numeric__scale": [StandardScaler(), RobustScaler()],
        "classify__n_neighbors": [3, 5, 11],
    }
    outer = StratifiedKFold(n_splits=3, shuffle=True, random_state=41)
    held_out_predictions = np.empty(len(y), dtype=object)
    fold_scores = []
    for fold, (train, test) in enumerate(outer.split(X, y), start=1):
        inner = StratifiedKFold(
            n_splits=3, shuffle=True, random_state=73
        )
        search = GridSearchCV(
            make_model(), grid, cv=inner, scoring="accuracy", n_jobs=1,
            error_score="raise",
        )
        search.fit(X.iloc[train], y.iloc[train])
        prediction = search.predict(X.iloc[test])
        held_out_predictions[test] = prediction
        correct = int(np.sum(prediction == y.iloc[test]))
        fold_scores.append(correct / len(test))
        baseline = DummyClassifier(strategy="most_frequent")
        baseline.fit(np.zeros((len(train), 1)), y.iloc[train])
        base_prediction = baseline.predict(np.zeros((len(test), 1)))
        base_correct = int(np.sum(base_prediction == y.iloc[test]))
        chosen_k = search.best_params_["classify__n_neighbors"]
        chosen_scaler = type(
            search.best_params_["prepare__numeric__scale"]
        ).__name__
        print(
            fold, chosen_k, chosen_scaler, correct, "/", len(test),
            "baseline", base_correct,
        )

    print("outer fold mean", f"{np.mean(fold_scores):.7f}")
    print("outer pooled", f"{np.mean(held_out_predictions == y):.7f}")
    final = GridSearchCV(
        make_model(), grid,
        cv=StratifiedKFold(n_splits=3, shuffle=True, random_state=73),
        scoring="accuracy", n_jobs=1, error_score="raise",
    )
    final.fit(X, y)
    final_k = final.best_params_["classify__n_neighbors"]
    final_scaler = final.best_params_["prepare__numeric__scale"]
    print("final settings", final_k, type(final_scaler).__name__)
    print("final selection score", f"{final.best_score_:.7f}")


if __name__ == "__main__":
    main()
```

Output:

```text
1 11 StandardScaler 114 / 115 baseline 51
2 3 StandardScaler 114 / 115 baseline 51
3 3 RobustScaler 112 / 114 baseline 50
outer fold mean 0.9883549
outer pooled 0.9883721
final settings 3 StandardScaler
final selection score 0.9913043
```


The outer seed is 41 and the inner seed 73. All six candidates use k in {3,5,11}, standard then robust scaling in that enumeration order. Three outer folds assess the complete six-card, three-inner-fold selector. The split IDs, candidate scores and predictions behind the drawings are saved in `nested-experiment.json`.

### A result table is also a decision interface

The Penguins experiment uses one metric and a fixed first-best rule. In practice, a procedure may constrain cost or choose among several metrics. Make that rule explicit before protected evaluation. In a separate constructed table, candidates A/B/C have fold costs (9,11,10)/(2,3,4)/(1,1,1), so their mean costs are 10/3/1. Their three accuracy cells are A=(0.80,0.90,0.70), B=(0.85,0.80,0.90), C=(0.95,0.94,failed). The complete means are 0.80 and 0.85; a mean-cost cap of 5 permits B and refuses C because a required fold failed. B wins at index 1. Cap 2 leaves no eligible candidate. Raising the cap to 10 admits A but B still has the larger score. Changing A's cells to (0.90,0.95,0.85) makes A's mean 0.90 and selects A at that cap. Equal eligible scores use the first input candidate; cost is a feasibility rule, not a secondary ranking rule.

How does the cap change the winner? In the table investigation, move the cost cap and edit the score cells; the decision and its reason sit directly under the controls. Toggle C's third cell between failed and a score: while it is failed, C has no mean at all, rather than a mean of zero or a mean of its two successful folds. The programme below also runs a **different** constructed 24-row classification task through scikit-learn; its metrics belong to that task, not to the table or the Penguins record.

<!-- Programme: programmes/search_results_and_refit.py -->

Save as `search_results_and_refit.py`.

```python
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
```

Output:

```text
cap 5: choose B (index 1)
  A: accuracy 0.80 cost 10 eligible False
  B: accuracy 0.85 cost 3 eligible True
  C: incomplete, not eligible
cap 2: refused (No complete candidate meets the cost cap.)
cap 10: choose B (index 1)
  A: accuracy 0.80 cost 10 eligible True
  B: accuracy 0.85 cost 3 eligible True
  C: incomplete, not eligible
cap 10, A edited: choose A (index 0)
  A: accuracy 0.90 cost 10 eligible True
  B: accuracy 0.85 cost 3 eligible True
  C: incomplete, not eligible
search rows [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]
protected rows [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]
warning: FitFailedWarning
  3 fits failed out of a total of 9.
  cause: The 'n_neighbors' parameter of KNeighborsClassifier must
  be an int in the range [1, inf) or None. Got 0 instead.
warning: UserWarning
  One or more of the test scores are non-finite: [0.91666667
  0.91666667        nan]
k=1 accuracy [1.0, 1.0, 0.75]
    balanced [1.0, 1.0, 0.75]
k=3 accuracy [1.0, 1.0, 0.75]
    balanced [1.0, 1.0, 0.75]
k=0 accuracy [nan, nan, nan]
    balanced [nan, nan, nan]
best_index_ 1 best_params_ {'classify__n_neighbors': 3}
has best_score_ False
selected accuracy 0.9166666667
protected accuracy 1.0
refit scaler mean [11.0]
attempted fits 10 failed fits 3
repaired: index 1 selected accuracy 0.9166666667 fits 7
```


`select_table` first checks complete finite evidence and feasibility, then applies the declared tie order. It averages the decimal scores as exact fractions, so two rows whose decimal means are equal really tie instead of differing in the last floating-point digit. The ordinary route supplies a scoring dictionary and callable `refit` to `GridSearchCV`. That callable returns the chosen row index; `best_index_`, `best_params_` and `best_estimator_` exist, while `best_score_` does not. Read the named metric cells explicitly. The deliberately invalid k=0 candidate fails three fits, yielding NaNs; the programme catches the two warnings and prints them with their cause. `error_score` controls candidate-fit failure handling; final refit can still raise. The repaired call removes that invalid candidate and uses `error_score='raise'`. This is the behaviour of the scikit-learn version in `requirements.txt`, consistent with the [GridSearchCV documentation](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html).

The constructed run makes ten attempted fits including the three failed fits and final refit; its repair makes seven. The protected score is computed from explicit protected predictions after the rule is fixed. Choosing a different cost cap, metric or feasibility rule after seeing that protected score would extend adaptation and require fresh assessment. A metric name also carries direction: search maximizes scores; negative MSE is larger when squared error is smaller. Undo its sign when reporting MSE in squared target units.

We have separated rows, configuration choice, fitted states and assessment. The next difficulty survives even when all those boundaries are correct: what random quantity does the reported error estimate, and how much uncertainty can the same data support?


<a id="7-deeper-branch-what-cross-validation-uncertainty-does-and-does-not-mean"></a>
<a id="risk-and-uncertainty"></a>
<a id="7-deeper-what-error-is-random-and-what-can-its-variation-tell-us"></a>
## 7. Deeper: what error is random, and what can its variation tell us?

A correct information boundary prevents one source of optimism. It does not make every error estimate unbiased for every target, nor make fold scores independent. Begin by deciding which object stays fixed when we imagine repetition.

<!-- Drawing D30: visual-specifications.md#d30. -->

On the left, fix the actual training table D and the fitted predictor \(f_D\). Draw a fresh future pair (X,Y), apply that fixed predictor and average its loss. This is the conditional error of this fitted object,

\[
\operatorname{Err}(D)=\mathbb E_{(X,Y)\text{ fresh}}[\ell(Y,f_D(X))\mid D].
\]

On the right, draw a new training table D of size n, rerun the whole declared fitting or selection recipe, and then draw a fresh pair. Averaging again gives the recipe's expected error, \(\operatorname{Err}_n=\mathbb E_D[\operatorname{Err}(D)]\). A particular fitted object can be better or worse than that recipe average. The second expectation cannot tell us which one happened without further information. If the recipe includes candidate selection, the function \(D\mapsto f_D\) includes that selection.

Cross-validation trains on fewer than n rows and shares training observations across operations. Its interpretation depends on both the target and assumptions about those observations. “Unbiased” without naming the target, training size and randomness is incomplete. A separately sampled test set assesses the particular fixed fitted object conditionally on its training data, provided test observations really follow the intended future law and have not influenced adaptation. Its own finite test uncertainty remains.

### Derive a training-size effect without leakage

<!-- Drawing D31: visual-specifications.md#d31. -->

Take independent targets Y=μ+ε with mean-zero noise of variance σ². There are no useful features. The recipe predicts the training sample mean \(\bar Y_m\). A fresh Y is independent of that sample mean. Expand its squared error:

\[
\mathbb E[(Y-\bar Y_m)^2]
=\mathbb E[(Y-\mu)^2]+\mathbb E[(\bar Y_m-\mu)^2]
=\sigma^2+\frac{\sigma^2}{m}.
\]

The cross-term vanishes because the two centered terms are independent with mean zero. In contrast, each training \(Y_i\) helped form \(\bar Y_m\). Since \(\operatorname{Cov}(Y_i,\bar Y_m)=\sigma^2/m\), its expected training squared error is

\[
\sigma^2+\frac{\sigma^2}{m}-2\frac{\sigma^2}{m}
=\sigma^2(1-1/m).
\]

Read the two analytic curves around the irreducible σ² line. At σ²=4 and m=8, training error averages 7/2 and fresh error 9/2. At m=12, they are 11/3 and 13/3. A valid assessment of the eight-row recipe can therefore be pessimistic for the twelve-row recipe by 9/2−13/3=1/6, even with no information leak. This is an exact property of the mean predictor, not a universal learning-curve shape. Other algorithms can have nonmonotone risk. LOO uses nearly n training rows; larger K can reduce this particular training-size discrepancy while changing computation and dependence. It cannot be chosen solely by repeating “more folds is more accurate.”

### The variance of a mean includes its covariances

<!-- Drawing D32: visual-specifications.md#d32. -->

Let \(Z_1,\dots,Z_K\) be random fold scores or centered fluctuations. Expand the square of their mean around its expectation:

\[
\operatorname{Var}\!\left(\frac1K\sum_k Z_k\right)
=\frac1{K^2}\sum_{j,k}\operatorname{Cov}(Z_j,Z_k).
\]

The diagonal terms are individual variances; the off-diagonal terms describe joint movement. Only under an appropriate zero-covariance assumption does this reduce to a sum of variances divided by K². A standard deviation across the K observed fold numbers does not identify all those covariances.

To see the missing part, construct independent fair signs \(S,E_1,\dots,E_K\), each ±1, and set \(Z_k=aS+bE_k\). S is a common shock; \(E_k\) belongs only to fold k. They have mean zero, so each variance is \(a^2+b^2\), each off-diagonal covariance is \(a^2\), and

\[
\operatorname{Var}(\bar Z)=a^2+b^2/K.
\]

At a²=b²=1/2 and K=4, the matrix has diagonal 1 and every off-diagonal cell 1/2. The mean variance is 1/2+1/8=5/8. An independence calculation with the same individual variance would give 1/4. The common shock moves every fold together and disappears when subtracting the observed fold mean to compute an across-fold spread. It therefore cannot be recovered from that spread alone. The shocks are centred, so their values can be negative.

How much of the variance can averaging remove? In the investigation, keep each score's variance at 1 and move the common share a² (so b² = 1 − a²) and the fold count K; the mean variance and its independence value sit under the controls. At a² = 0 averaging divides the variance by K; at a² = 1 it removes nothing. Try a² = 0.2 with K = 5: the mean variance is 0.36, not 0.20. Here a² is set by hand; nothing in this model estimates it from how much the training sets overlap.

### Overlap does not itself specify a covariance

Consider a recipe that always predicts class 0 and ignores all training data. Give it independent fair binary labels. Each LOO correctness indicator is 1 exactly when that held label is 0. The training sets overlap almost completely, yet their fitted predictions have no training dependency at all.

<!-- Drawing D33: visual-specifications.md#d33. -->

Each correctness indicator is 1 with probability 1/2 and 0 otherwise, independently of the others (a Bernoulli(1/2) variable, with variance 1/4). The mean LOO accuracy averages n of them: expectation 1/2 and variance 1/(4n). Increasing n decreases that variance in this example. “LOO always has high variance because its training sets overlap” cannot be a universal law. An algorithm that responds strongly to shared training rows can behave very differently. Bengio–Grandvalet's impossibility result concerns a universally unbiased variance estimator for the usual K-fold setting across the distributions in their theorem; it does not rule out useful inference under extra structural assumptions. [Original paper](https://jmlr.org/papers/volume5/grandvalet04a/grandvalet04a.pdf).

`risk_and_covariance_exact.py` puts the mean-predictor formulas, common-shock covariance and always-zero counterexample in one complete executable reference. Fractions retain the exact proof values; NumPy's population-normalized covariance is an arithmetic comparison. Enumeration is intentionally bounded to small finite examples.

<!-- Programme: programmes/risk_and_covariance_exact.py -->

Save as `risk_and_covariance_exact.py`.

```python
"""Exact risk formulas and finite shared-shock and LOO distributions."""

from fractions import Fraction
from itertools import product
import numpy as np


def mean_predictor_risk(variance, size):
    if variance < 0 or type(size) is not int or size < 1:
        raise ValueError("Need variance >= 0 and integer size >= 1.")
    return variance * (1 - Fraction(1, size)), variance * (
        1 + Fraction(1, size)
    )


def sign_covariance(folds):
    if type(folds) is not int or not 1 <= folds <= 10:
        raise ValueError("This enumeration supports 1 to 10 folds.")
    signs = list(product([-1, 1], repeat=folds + 1))
    # Z = (S + E_k)/sqrt(2). Keep the numerator for exact products.
    numerator = [
        [row[0] + row[j + 1] for j in range(folds)] for row in signs
    ]
    covariance = [
        [
            sum(Fraction(row[j] * row[k], 2) for row in numerator)
            / len(signs)
            for k in range(folds)
        ]
        for j in range(folds)
    ]
    average_variance = sum(sum(row) for row in covariance) / folds**2
    ordinary = np.cov(np.asarray(numerator).T / np.sqrt(2), bias=True)
    return covariance, average_variance, ordinary


def fixed_zero_loo(n):
    if type(n) is not int or not 1 <= n <= 12:
        raise ValueError("This enumeration supports 1 to 12 rows.")
    accuracies = [
        Fraction(sum(value == 0 for value in labels), n)
        for labels in product([0, 1], repeat=n)
    ]
    mean = sum(accuracies) / len(accuracies)
    variance = sum((v - mean) ** 2 for v in accuracies) / len(
        accuracies
    )
    return mean, variance


def main():
    for size in [8, 12]:
        train, fresh = mean_predictor_risk(Fraction(4), size)
        print(
            f"mean predictor m={size}: training {train}, fresh {fresh},"
            f" gap {fresh - train}"
        )
    covariance, variance, ordinary = sign_covariance(4)
    print("exact covariance, a^2 = b^2 = 1/2, K = 4:")
    for row in covariance:
        print("  " + "  ".join(f"{str(v):>3}" for v in row))
    print(
        "mean variance", variance, "independence value", Fraction(1, 4)
    )
    print("numpy population covariance:")
    for row in ordinary.round(10):
        print("  " + "  ".join(f"{v:.1f}" for v in row))
    changed = Fraction(1, 5) + Fraction(4, 5) / 5
    print("a^2 = 1/5, b^2 = 4/5, K = 5: mean variance", changed)
    for size in [2, 4, 8]:
        mean, variance = fixed_zero_loo(size)
        print(
            f"always-0 LOO n={size}: mean {mean}, variance {variance}"
        )


if __name__ == "__main__":
    main()
```

Output:

```text
mean predictor m=8: training 7/2, fresh 9/2, gap 1
mean predictor m=12: training 11/3, fresh 13/3, gap 2/3
exact covariance, a^2 = b^2 = 1/2, K = 4:
    1  1/2  1/2  1/2
  1/2    1  1/2  1/2
  1/2  1/2    1  1/2
  1/2  1/2  1/2    1
mean variance 5/8 independence value 1/4
numpy population covariance:
  1.0  0.5  0.5  0.5
  0.5  1.0  0.5  0.5
  0.5  0.5  1.0  0.5
  0.5  0.5  0.5  1.0
a^2 = 1/5, b^2 = 4/5, K = 5: mean variance 9/25
always-0 LOO n=2: mean 1/2, variance 1/8
always-0 LOO n=4: mean 1/2, variance 1/16
always-0 LOO n=8: mean 1/2, variance 1/32
```


Repeated folds give more views of the same finite sample, not new independent people. Report their variability descriptively when appropriate; an interval for future error needs a justified inferential method and sampling model. The same distinction will matter when we manufacture new training tables by resampling.

### Bootstrap the statistic you actually mean

<!-- Drawing D34: visual-specifications.md#d34. -->

A bootstrap draw samples n positions with replacement from the n observed units. The result is a multiset: repeats count. For four source rows, [0,0,2,2] has occurrence positions 0,1,2,3 but source IDs 0,0,2,2. Its source multiplicities are [2,0,2,0]; only source IDs 0 and 2 appear, and IDs 1 and 3 are out of bag.

Follow the source-to-copy arrows. Two copies of a row contribute twice to the empirical fitted distribution, including medians, means and neighbour votes. They do not become two independently observed people. A given original row is absent with probability (1−1/n)ⁿ; expected distinct count is n[1−(1−1/n)ⁿ]. For n=4 this is 175/64≈2.734375. The familiar limiting distinct share 1−e⁻¹≈0.632 is an asymptotic expectation, not the number every draw must contain.

The bootstrap statistic must be named as a function T(D). Resampling a simple sample mean and resampling an adaptive select-and-refit rule are different computations. Holding the chosen candidate fixed omits selection variability and describes a different statistic. In either case, whether the resulting bootstrap law approximates the desired sampling law requires assumptions; non-smooth selection, dependent observations and changing data distributions can defeat a naive interpretation. We use the following tiny procedure to expose what rerunning **the whole statistic** actually does.

The source table is x=[0,1,2,3], y=[0,0,1,1]. \(T(D^*)\) is the fraction of class-1 votes at a fixed future query x=1.5 after a declared inner selector and fresh refit. It is not out-of-bag accuracy, resubstitution accuracy or the selected inner score. Three distinct quantities need three distinct labels.

To define the inner selector on a multiset, sort its distinct source IDs and alternate them into two held groups. All copies of a source travel together. For each candidate k=1 then k=2, freshly fit the numeric median and population standard deviation on each permitted inner training multiset, predict held occurrences, and pool correct counts over held occurrences. A candidate is eligible only if k does not exceed the training occurrence count in either fold. Tied scores select the first candidate. Then refit its preparation and KNN reference set on the entire resample and predict the fixed query. Distances tie by source ID then copy ordinal; class vote ties choose class 0. These conventions make the finite statistic reproducible.

For [0,0,2,2], holding source 0 leaves two source-2 copies for training and vice versa. Both eligible candidates score zero across those opposite-label held groups, so k=1 wins. The all-resample refit has mean 1 and population variance 1; the query becomes 0.5 and its nearest source is 2, class 1. Thus T=1. Its resubstitution accuracy is 1, a different value from the grouped inner score 0. Splitting occurrence positions alternately would put a copy of each source into training and validation, producing the misleading inner accuracy 1 for this duplicated-source draw.

Change the draw to [0,1,2,3]. The grouped k=1 score is 3/4 and k=2 score 1/2, so k=1 wins again. The final mean is 1.5 and variance 1.25. Query 1.5 ties sources 1 and 2 at squared standardized distance 1/5; source-ID order selects 1, class 0, so T=0. Permuting the same multiset changes neither fitted values nor T.

The draw [0,0,0,2] leaves only one training occurrence in one fold, making k=2 ineligible while k=1 remains defined. A draw containing only one distinct source cannot form the required two nonempty source-held folds: T is undefined for this declared recipe. Do not silently redraw it. Of the 4⁴=256 ordered four-draw samples, the four constant-source draws are undefined, mass 4/256=1/64. Report that mass before optionally describing the conditional law on the remaining 252. This recipe's exact finite enumeration has T=0 on 188 draws and T=1 on 64. Renormalizing without naming the conditioning would conceal a procedure failure.

Which draws change the statistic? In the investigation, edit the drawn source IDs (or their counts). The selected k, the refit mean and variance and T sit in a readout directly under the editor, above the full source → copies → inner folds → refit → query trace. Try [0,0,0,2], then [1,1,1,1], then a draw of your own.

If the sampling unit is a person with several records, sample whole persons and keep all their source rows/copies together at an inner person boundary. The group extension in the code illustrates that bookkeeping. It does not establish bootstrap validity for every clustered population. Unknown IDs, negative or noninteger multiplicities, misaligned sampling-unit identities and an empty draw are refused.

<!-- Programme: programmes/bootstrap_the_whole_statistic.py -->

Save as `bootstrap_the_whole_statistic.py`.

```python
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
```

Output:

```text
[default] draw [0, 0, 2, 2]
  weights [2, 0, 2, 0] out of bag [1, 3]
  k=1: held correct 0/2 + 0/2, pooled 0.0
  k=2: held correct 0/2 + 0/2, pooled 0.0
  select k=1; refit mean 1.0, variance 1.0
  query 1.5: neighbours [2], T = 1.0, resubstitution 1.0
[changed] draw [0, 1, 2, 3]
  weights [1, 1, 1, 1] out of bag []
  k=1: held correct 1/2 + 2/2, pooled 0.75
  k=2: held correct 1/2 + 1/2, pooled 0.5
  select k=1; refit mean 1.5, variance 1.25
  query 1.5: neighbours [1], T = 0.0, resubstitution 1.0
[permuted] draw [2, 0, 2, 0]
  weights [2, 0, 2, 0] out of bag [1, 3]
  k=1: held correct 0/2 + 0/2, pooled 0.0
  k=2: held correct 0/2 + 0/2, pooled 0.0
  select k=1; refit mean 1.0, variance 1.0
  query 1.5: neighbours [2], T = 1.0, resubstitution 1.0
[k=2 ineligible] draw [0, 0, 0, 2]
  weights [3, 0, 1, 0] out of bag [1, 3]
  k=1: held correct 0/3 + 0/1, pooled 0.0
  k=2: ineligible (k > training copies)
  select k=1; refit mean 0.5, variance 0.75
  query 1.5: neighbours [2], T = 1.0, resubstitution 1.0
[one source] draw [0, 0, 0, 0]
  weights [4, 0, 0, 0] out of bag [1, 2, 3]
  T undefined: fewer than two distinct sampling units
[groups A, B] draw [0, 1, 2, 3]
  weights [1, 1, 1, 1] out of bag []
  k=1: held correct 0/2 + 0/2, pooled 0.0
  k=2: held correct 0/2 + 0/2, pooled 0.0
  select k=1; refit mean 1.5, variance 1.25
  query 1.5: neighbours [1], T = 0.0, resubstitution 1.0
full audit written to bootstrap_audit.json
wrong occurrence split accuracy 1.0
T over 256 ordered draws {'0.0': 188, '1.0': 64, 'undefined': 4}
undefined mass 4/256; defined draws 252
mean statistic 3.0 numpy 3.0
resample IDs [1, 2, 1, 2] counts [0, 2, 2, 0]
```


The programme reuses `fit_knn` and `predict` from §2. Its occurrence bookkeeping keeps multiplicities and group identities; it does not pass repeated IDs through the distinct-index fold validator. `whole_statistic` also refuses assigning different sampling units to copies of the same original source. Read it from eligibility through both inner operations to the final refit. The ordinary `sklearn.utils.resample` comparison checks index multiplicities, and NumPy checks the separate sample-mean statistic. Neither ordinary helper implements the whole adaptive statistic automatically. Each printed block summarizes one draw; `bootstrap_audit.json` holds every inner fit, neighbour and vote behind it. The last block draws whole groups A = {0, 1} and B = {2, 3}, so the two held folds are the two groups.

### A deeper identity for uncertainty about an error estimate

Nested tuning protects an adaptive choice. Bates–Hastie–Tibshirani also study a different use of nested resampling: estimating the mean squared error of an error estimate. 

<!-- Drawing D35: visual-specifications.md#d35. -->

Begin with a probability identity rather than equating the two meanings of “nested.” Let A be a training-only error estimate; let μ be the true conditional error of the fixed trained object; let \(\bar H\) average independent holdout losses. Conditional on training information, A and μ are fixed, \(\mathbb E[\bar H]=\mu\), and the centered holdout term has mean zero. Expand:

\[
\begin{aligned}
\mathbb E[(A-\bar H)^2\mid D]
&=(A-\mu)^2+\operatorname{Var}(\bar H\mid D),\\
\mathbb E[(A-\bar H)^2\mid D]-\operatorname{Var}(\bar H\mid D)
&=(A-\mu)^2.
\end{aligned}
\]

The cross-term is \(-2(A-\mu)\mathbb E[\bar H-\mu\mid D]=0\). With h conditionally independent identically distributed holdout losses of variance v, the variance term is v/h. Dependence requires its actual covariance sum instead.

Take A=1/4 and μ=1/2, with two independent fair zero-one holdout losses. Their mean is 0,1/2,1 with probabilities 1/4,1/2,1/4. The expected squared discrepancy from A is 3/16; holdout-mean variance is 1/8; subtract to obtain 1/16, exactly (1/4−1/2)². The larger discrepancy includes holdout noise, so subtracting it targets uncertainty in A rather than all variation in the comparison. For one observed holdout mean 0, however, (A−0)²−1/8=−1/16. A finite subtraction can be negative even when the target expectation is nonnegative. Clipping it and calling it a valid confidence interval would add an unjustified inference rule.

<!-- Programme: programmes/holdout_mse_identity.py -->

Save as `holdout_mse_identity.py`.

```python
"""A finite conditional holdout identity (not an interval method)."""

from fractions import Fraction as F
from itertools import product
import numpy as np
from math import isfinite


def validate_masses(values, masses):
    """Input contract for finite_expectation."""
    if len(values) != len(masses) or not values:
        raise ValueError("Need aligned nonempty values and masses.")
    if any(not isfinite(v) for v in values + masses):
        raise ValueError("Values and masses must be finite.")
    if any(mass < 0 for mass in masses) or sum(masses) != 1:
        raise ValueError("Masses must be nonnegative and sum to one.")


def finite_expectation(values, masses):
    validate_masses(values, masses)
    return sum(value * mass for value, mass in zip(values, masses))


def holdout_identity(estimate, loss_values, masses, held_size):
    if type(held_size) is not int or not 1 <= held_size <= 8:
        raise ValueError(
            "This enumeration supports 1 to 8 held losses."
        )
    mean = finite_expectation(loss_values, masses)
    means, joint_masses = [], []
    for indices in product(range(len(loss_values)), repeat=held_size):
        means.append(sum(loss_values[i] for i in indices) / held_size)
        probability = F(1)
        for i in indices:
            probability *= masses[i]
        joint_masses.append(probability)
    discrepancy = finite_expectation(
        [(estimate - value) ** 2 for value in means], joint_masses
    )
    holdout_variance = finite_expectation(
        [(mean - value) ** 2 for value in means], joint_masses
    )
    return {
        "means": means, "masses": joint_masses, "true_error": mean,
        "discrepancy": discrepancy,
        "holdout_variance": holdout_variance,
        "difference": discrepancy - holdout_variance,
        "target_mse": (estimate - mean) ** 2,
    }


def main():
    result = holdout_identity(
        F(1, 4), [F(0), F(1)], [F(1, 2), F(1, 2)], 2
    )
    print("holdout means", [str(value) for value in result["means"]])
    print("joint masses", [str(value) for value in result["masses"]])
    for key in [
        "true_error", "discrepancy", "holdout_variance", "difference",
        "target_mse",
    ]:
        print(key, str(result[key]))
    single = F(1, 4) ** 2 - result["holdout_variance"]
    print("subtraction at observed held mean 0", str(single))
    values = np.array([float(value) for value in result["means"]])
    weights = np.array([float(value) for value in result["masses"]])
    weighted = float(np.dot(weights, (0.25 - values) ** 2))
    print("numpy weighted discrepancy", weighted)
    # Perfectly dependent losses have mean 0 or 1, never 1/2.
    halves = [F(1, 2), F(1, 2)]
    dependent = finite_expectation([F(1, 4), F(1, 4)], halves)
    print("held-mean variance: dependent", str(dependent))
    print(
        "                  independent", str(result["holdout_variance"])
    )


if __name__ == "__main__":
    main()
```

Output:

```text
holdout means ['0', '1/2', '1/2', '1']
joint masses ['1/4', '1/4', '1/4', '1/4']
true_error 1/2
discrepancy 3/16
holdout_variance 1/8
difference 1/16
target_mse 1/16
subtraction at observed held mean 0 -1/16
numpy weighted discrepancy 0.1875
held-mean variance: dependent 1/4
                  independent 1/8
```


`holdout_mse_identity.py` checks finite probability masses and expectations directly and compares NumPy weighted sums. Its perfect-dependence example has holdout-mean variance 1/4, exposing why the independence-based subtraction cannot simply be reused. This is the local identity, **not** the paper's full nested uncertainty estimator or interval algorithm.

The paper also distinguishes conditional fitted-model error from recipe-average error. Its particular conditional-independence theorem assumes ordinary least squares with independent, identically distributed (iid) Gaussian errors of constant variance (homoskedastic), squared loss and the stated linear-invariance setting; it is not a theorem that every CV estimate is independent of every fitted model's error. Read those assumptions with the result, and consult the full method before implementing its inference. We cite the July 2022 version: [Bates, Hastie and Tibshirani](https://arxiv.org/pdf/2104.00673).

Dependence and finite selection noise explain why evaluating more configurations cannot remove uncertainty automatically. We next let a search use its previous observations, while keeping every proposal, belief and paid resource distinct from fresh assessment evidence.


<a id="8-deeper-branch-adaptive-search-and-spending-resources"></a>
<a id="adaptive-search"></a>
<a id="8-deeper-can-earlier-trials-guide-the-next-one"></a>
## 8. Deeper: can earlier trials guide the next one?

Grid and independent random proposals do not use previous scores to choose the next setting. Sequential model-based optimization does: collect setting/score observations, fit a model of useful regions, choose another setting, evaluate it under the declared selection protocol, and update the history. This adaptation takes place **inside selection**. Reusing its best selection score as independent assessment would repeat the same problem from §4.

### Expected improvement values a useful tail

Suppose lower loss is better and the best loss observed so far, the **incumbent**, is c=0.20. A rule that scores possible next settings so the search can pick one is called an **acquisition function**; expected improvement is the classic example.

<!-- Drawing D36: visual-specifications.md#d36. -->

At a proposed setting x, the search's model gives a predictive distribution over possible losses Y; here we simply write two such distributions down. Its improvement is \((c-Y)_+=\max(c-Y,0)\); expected improvement is

\[
\operatorname{EI}(x)=\mathbb E[(c-Y)_+\mid x,\text{history}].
\]

Read the loss ruler with the incumbent at 0.20. Candidate A puts all mass at 0.18, giving mean 0.18 and improvement 0.02. Candidate B puts half its mass at 0.05 and half at 0.45, giving mean 0.25 but EI=(0.15+0)/2=0.075. EI prefers B even though its predicted mean is worse. It values the chance of a much better outcome and ignores the magnitude of already-worse outcomes. Moving B's bad branch from 0.45 to 0.90 raises its mean to 0.475 without changing EI. That is a property of this utility, not proof that bad outcomes have no practical cost.

When does a worse mean still win? In the investigation, move the incumbent and drag B's two losses; EI and the mean for each candidate sit under the controls. Push the incumbent below 0.05 and every EI becomes zero. The two distributions are assumed beliefs; nothing here fits or calibrates them. Other acquisition functions balance exploration, constraints and costs differently.

### Reverse the conditioning to model useful settings

<!-- Drawing D37: visual-specifications.md#d37. -->

Where do those predictive distributions come from? A **surrogate** is a cheap model, fitted to the trials so far, of how loss depends on the setting. A conventional surrogate models loss conditional on setting, \(p(y\mid x)\). The Tree-structured Parzen Estimator paper instead models settings conditional on whether their loss lies below a threshold \(y^*\): \(l(x)=p(x\mid y<y^*)\) and \(g(x)=p(x\mid y\ge y^*)\). Let γ be the probability of the better region. The marginal setting density is \(p(x)=\gamma l(x)+(1-\gamma)g(x)\). Here the paper's improvement threshold is \(y^*\), rather than necessarily the best observed c used in the preceding example. Its factorization treats \(p(x\mid y)\) as the same \(l(x)\) throughout \(y<y^*\). Bayes' rule then gives

\[
\begin{aligned}
\operatorname{EI}_{y^*}(x)
&=\int_{-\infty}^{y^*}(y^*-y)p(y\mid x)\,dy\\
&=\frac{l(x)}{p(x)}\int_{-\infty}^{y^*}(y^*-y)p(y)\,dy.
\end{aligned}
\]

For a finite positive integral, that last factor does not depend on x. Comparing settings therefore compares

\[
\frac{l(x)}{\gamma l(x)+(1-\gamma)g(x)}
=\left[\gamma+(1-\gamma)\frac{g(x)}{l(x)}\right]^{-1},
\]

where the ratio form requires l(x)>0. This is why favouring settings relatively common among better trials can guide proposals. The density model and threshold assumptions do the work; it is not a universal identity for arbitrary fitted surrogates. [Original TPE paper, §4](https://papers.nips.cc/paper_files/paper/2011/file/86e8f7ab32cfd12577bc2619bc635690-Paper.pdf).

In a three-setting worked table, choose l masses (0.4,0.2,0.4), g masses (0.1,0.4,0.5) and γ=1/4. Mixture masses are (7/40,7/20,19/40); l/p values are (16/7,4/7,16/19), so A wins. Each density and the mixture sums to one. The acquisition values need not sum to one and can exceed one: they are relative proposal utilities, not probabilities. These masses are chosen by hand; the next subsection fits l and g to an actual trial history.

### Build a finite adaptive search with every policy visible

Our complete scratch reference uses support A,B,C and a deterministic constructed evaluator with losses 1/10,1/5,2/5. Repeating a setting adds a trial to this history, but cannot create new independent noise evidence from that deterministic evaluator. This reference exposes reverse conditioning; it is not the original continuous Parzen-tree estimator or modern Optuna's full sampler.

Every history row carries a unique immutable nonnegative integer trial ID, supported setting and finite nonnegative loss. Editing a loss keeps its trial ID. Before four trials, use the explicit startup sequence A,B,C,C and show uniform prior masses rather than pretending to have fitted a better/other partition. The ordinary reset state contains those four evaluated rows: 0:A/0.1, 1:B/0.2, 2:C/0.4, 3:C/0.4.

After startup, if all observed losses are equal, keep an uninformative uniform prior: l=g=p=(1/3,1/3,1/3), acquisition=(1,1,1), first-support proposal A. Do not assign arbitrary “better” labels to tied equal evidence. Otherwise sort by (loss,trial ID), set

\[
m=\max(1,\min(n-1,\lfloor\gamma n\rfloor)),\qquad \pi=m/n,
\]

and take the first m rows as better, the rest as other. We intentionally use a fixed count and do not expand tied boundaries. Requested γ and realized π are distinct on a finite history. With positive smoothing α, setting j receives

\[
l_j=\frac{c_{Lj}+\alpha}{m+3\alpha},\quad
g_j=\frac{c_{Gj}+\alpha}{n-m+3\alpha},\quad
p_j=\pi l_j+(1-\pi)g_j,\quad a_j=l_j/p_j.
\]

Smoothing makes every supported mass positive. At γ=1/2,α=1, the default better IDs are 0,1 and other IDs 2,3. Their counts are (1,1,0) and (0,0,2), producing l=(2/5,2/5,1/5), g=(1/5,1/5,3/5), p=(3/10,3/10,2/5), acquisition=(4/3,4/3,1/2). First-support tie chooses A. Accepting the proposal appends trial 4:A/0.1, and the whole history model is then recomputed.

At n=5, m=2 and π=2/5. Better IDs are now 0,4; counts (2,0,0) and (0,1,2). The new l=(3/5,1/5,1/5), g=(1/6,1/3,1/2), mixture=(17/50,7/25,19/50), acquisition=(30/17,5/7,10/19). A wins again. A deterministic greedy proposal rule has no exploration guarantee; this outcome is part of its limitations.

An informative edit changes original trial 0's A loss to 1/2. Better IDs become 1,2, with 3,0 in other. Then l=(1/5,2/5,2/5), g=(2/5,1/5,2/5), mixture=(3/10,3/10,2/5), acquisition=(2/3,4/3,1). Proposal B is accepted with the evaluator's fixed 1/5 loss. Changing original B loss from 1/5 to 1/4 instead leaves the default partition, fitted masses and proposal unchanged. It is a genuine null edit for this thresholded reference, even though the numeric history changed.

At the original history with γ=1/4, m=1 and π=1/4: l=(1/2,1/4,1/4), g=(1/6,1/3,1/2), mixture=(1/4,5/16,7/16), acquisition=(2,4/5,4/7).

Which edits move the proposal? In the investigation, edit history losses and move γ; the l/p row and the proposal sit directly under those controls, above the history → membership → mass chain. Press Step to append the proposed trial. Try trial 0's loss at 1/2, then γ = 1/4.

<!-- Programme: programmes/discrete_adaptive_search.py -->

Save as `discrete_adaptive_search.py`.

```python
"""Finite categorical model-based search with every policy explicit."""

from fractions import Fraction as F
from collections import Counter
from math import floor, isfinite

SUPPORT = ("A", "B", "C")
STARTUP = ("A", "B", "C", "C")
EVALUATOR = {"A": F(1, 10), "B": F(1, 5), "C": F(2, 5)}


def validate_inputs(history, gamma, alpha):
    """Input contract for proposal."""
    ids = []
    for row in history:
        if set(row) != {"id", "setting", "loss"}:
            raise ValueError("Each trial needs id, setting and loss.")
        if type(row["id"]) is not int or row["id"] < 0:
            raise ValueError("Trial IDs must be integers >= 0.")
        if row["setting"] not in SUPPORT:
            raise ValueError("Unsupported setting.")
        if not isfinite(row["loss"]) or row["loss"] < 0:
            raise ValueError("Loss must be finite and nonnegative.")
        ids.append(row["id"])
    if len(set(ids)) != len(ids):
        raise ValueError("Trial IDs must be unique.")
    if not F(1, 10) <= gamma <= F(9, 10) or not F(1, 4) <= alpha <= 2:
        raise ValueError(
            "Need gamma in [0.1, 0.9], alpha in [0.25, 2]."
        )


def proposal(history, gamma=F(1, 2), alpha=F(1)):
    gamma, alpha = F(str(gamma)), F(str(alpha))
    validate_inputs(history, gamma, alpha)
    n = len(history)
    uniform = [F(1, 3)] * 3
    if n < 4 or len({row["loss"] for row in history}) == 1:
        startup = n < 4
        return {
            "state": (
                "startup" if startup else "uninformative uniform prior"
            ),
            "better_ids": [], "other_ids": [], "gamma": gamma,
            "pi": None, "alpha": alpha, "l": uniform, "g": uniform,
            "p": uniform, "acquisition": [F(1)] * 3,
            "proposal": STARTUP[n] if startup else SUPPORT[0],
        }
    ordered = sorted(history, key=lambda row: (row["loss"], row["id"]))
    m = max(1, min(n - 1, floor(gamma * n)))
    better, other = ordered[:m], ordered[m:]
    left, right = Counter(row["setting"] for row in better), Counter(
        row["setting"] for row in other
    )
    l = [
        (left[setting] + alpha) / (m + 3 * alpha) for setting in SUPPORT
    ]
    g = [
        (right[setting] + alpha) / (n - m + 3 * alpha)
        for setting in SUPPORT
    ]
    pi = F(m, n)
    p = [pi * a + (1 - pi) * b for a, b in zip(l, g)]
    acquisition = [a / b for a, b in zip(l, p)]
    chosen = max(range(3), key=lambda i: acquisition[i])
    return {
        "state": "fitted categorical history",
        "better_ids": [row["id"] for row in better],
        "other_ids": [row["id"] for row in other], "gamma": gamma,
        "pi": pi, "alpha": alpha,
        "better_counts": [left[setting] for setting in SUPPORT],
        "other_counts": [right[setting] for setting in SUPPORT], "l": l,
        "g": g, "p": p, "acquisition": acquisition,
        "proposal": SUPPORT[chosen],
    }


def accept(history, gamma=F(1, 2), alpha=F(1)):
    current = proposal(history, gamma, alpha)
    trial = {
        "id": max((row["id"] for row in history), default=-1) + 1,
        "setting": current["proposal"],
        "loss": EVALUATOR[current["proposal"]],
    }
    return [dict(row) for row in history] + [trial]


def validate_belief(incumbent, losses, masses):
    """Input contract for expected_improvement."""
    if (
        not isfinite(incumbent)
        or len(losses) != len(masses)
        or not losses
    ):
        raise ValueError("Need a finite incumbent and aligned masses.")
    if any(not isfinite(value) for value in losses + masses):
        raise ValueError("Losses and masses must be finite.")
    if any(mass < 0 for mass in masses) or sum(masses) != 1:
        raise ValueError("Masses must be nonnegative and sum to one.")


def expected_improvement(incumbent, losses, masses):
    validate_belief(incumbent, losses, masses)
    return sum(
        mass * max(incumbent - loss, 0)
        for loss, mass in zip(losses, masses)
    )


def default_history():
    return [
        {"id": i, "setting": setting, "loss": EVALUATOR[setting]}
        for i, setting in enumerate(STARTUP)
    ]


def show_trial(trial):
    print(
        f"appended trial {trial['id']}: {trial['setting']},"
        f" loss {trial['loss']}"
    )


def row(label, values):
    print(f"  {label:<4}" + "".join(f"{str(v):>7}" for v in values))


def show(name, result):
    print(f"[{name}] {result['state']}")
    if result["pi"] is not None:
        print(
            "  better", result["better_ids"], "other",
            result["other_ids"], "pi", result["pi"],
        )
    print("      " + "".join(f"{s:>7}" for s in SUPPORT))
    for key in ["l", "g", "p"]:
        row(key, result[key])
    row("l/p", result["acquisition"])
    print("  propose", result["proposal"])


def main():
    history = default_history()
    show("default history", proposal(history))
    updated = accept(history)
    show_trial(updated[-1])
    show("after step", proposal(updated))
    changed = [dict(row) for row in history]
    changed[0]["loss"] = F(1, 2)
    show("trial 0 loss -> 1/2", proposal(changed))
    show_trial(accept(changed)[-1])
    null = [dict(row) for row in history]
    null[1]["loss"] = F(1, 4)
    show("trial 1 loss -> 1/4", proposal(null))
    show("gamma 1/4", proposal(history, F(1, 4)))
    startup, proposed = [], []
    for _ in range(4):
        proposed.append(proposal(startup)["proposal"])
        startup = accept(startup)
    print("startup proposals", proposed)
    equal = [{**row, "loss": F(1, 5)} for row in history]
    show("all losses equal", proposal(equal))
    for name, losses, masses in [
        ("A", [F(18, 100)], [F(1)]),
        ("B", [F(5, 100), F(45, 100)], [F(1, 2)] * 2),
        ("B, worse tail", [F(5, 100), F(9, 10)], [F(1, 2)] * 2),
    ]:
        ei = expected_improvement(F(1, 5), losses, masses)
        mean = sum(a * b for a, b in zip(losses, masses))
        print(f"EI {name}: {ei}, mean loss {mean}")
    # A fixed worked table of l and g masses, not fitted to any history.
    l = [F(2, 5), F(1, 5), F(2, 5)]
    g = [F(1, 10), F(2, 5), F(1, 2)]
    p = [F(1, 4) * a + F(3, 4) * b for a, b in zip(l, g)]
    print("[worked table, gamma 1/4]")
    print("      " + "".join(f"{s:>7}" for s in SUPPORT))
    row("l", l)
    row("g", g)
    row("p", p)
    row("l/p", [a / b for a, b in zip(l, p)])


if __name__ == "__main__":
    main()
```

Output:

```text
[default history] fitted categorical history
  better [0, 1] other [2, 3] pi 1/2
            A      B      C
  l       2/5    2/5    1/5
  g       1/5    1/5    3/5
  p      3/10   3/10    2/5
  l/p     4/3    4/3    1/2
  propose A
appended trial 4: A, loss 1/10
[after step] fitted categorical history
  better [0, 4] other [1, 2, 3] pi 2/5
            A      B      C
  l       3/5    1/5    1/5
  g       1/6    1/3    1/2
  p     17/50   7/25  19/50
  l/p   30/17    5/7  10/19
  propose A
[trial 0 loss -> 1/2] fitted categorical history
  better [1, 2] other [3, 0] pi 1/2
            A      B      C
  l       1/5    2/5    2/5
  g       2/5    1/5    2/5
  p      3/10   3/10    2/5
  l/p     2/3    4/3      1
  propose B
appended trial 4: B, loss 1/5
[trial 1 loss -> 1/4] fitted categorical history
  better [0, 1] other [2, 3] pi 1/2
            A      B      C
  l       2/5    2/5    1/5
  g       1/5    1/5    3/5
  p      3/10   3/10    2/5
  l/p     4/3    4/3    1/2
  propose A
[gamma 1/4] fitted categorical history
  better [0] other [1, 2, 3] pi 1/4
            A      B      C
  l       1/2    1/4    1/4
  g       1/6    1/3    1/2
  p       1/4   5/16   7/16
  l/p       2    4/5    4/7
  propose A
startup proposals ['A', 'B', 'C', 'C']
[all losses equal] uninformative uniform prior
            A      B      C
  l       1/3    1/3    1/3
  g       1/3    1/3    1/3
  p       1/3    1/3    1/3
  l/p       1      1      1
  propose A
EI A: 1/50, mean loss 9/50
EI B: 3/40, mean loss 1/4
EI B, worse tail: 3/40, mean loss 19/40
[worked table, gamma 1/4]
            A      B      C
  l       2/5    1/5    2/5
  g      1/10    2/5    1/2
  p      7/40   7/20  19/40
  l/p    16/7    4/7  16/19
```


`proposal` checks its inputs with `validate_inputs`, handles startup and all-equal histories, sorts once, counts categories and evaluates all three support utilities. `accept` copies the current rows and appends the declared evaluator result at the next ID. The exact rational tables avoid hiding tie or rounding choices. Its cost is O(n log n+q) for n history rows and q enumerated settings, with O(n+q) state; a real continuous density model has different costs and approximation choices. `expected_improvement` separately computes the two-candidate example from the start of this section, and the last table reproduces the hand-chosen l and g masses above.

### Read the ordinary adaptive route

`cv_optuna.py` imports `load_data` and `make_model` from `cv_penguins.py`. It searches odd k from 1 through 21, distance power p=1 or 2, and uniform or distance voting, with StandardScaler fixed. It maximizes the same three-fold selection accuracy, using a seeded TPESampler with ten startup trials and twenty total trials. Its startup is the library's random proposal policy, separate from our finite A/B/C reference's prescribed sequence.

<!-- Programme: programmes/cv_optuna.py -->

Save as `cv_optuna.py`.

```python
import optuna
from sklearn.model_selection import StratifiedKFold, cross_val_score
from cv_penguins import load_data, make_model

X, y = load_data()
splitter = StratifiedKFold(n_splits=3, shuffle=True, random_state=73)
splits = list(splitter.split(X, y))

def objective(trial):
    model = make_model()
    model.set_params(
        classify__n_neighbors=trial.suggest_int("neighbors", 1, 21, step=2),
        classify__p=trial.suggest_int("distance_power", 1, 2),
        classify__weights=trial.suggest_categorical(
            "weights", ["uniform", "distance"]
        ),
    )
    scores = cross_val_score(
        model, X, y, cv=splits, scoring="accuracy", n_jobs=1,
        error_score="raise",
    )
    return float(scores.mean())

study = optuna.create_study(
    direction="maximize",
    sampler=optuna.samplers.TPESampler(seed=29, n_startup_trials=10),
)
study.optimize(objective, n_trials=20, n_jobs=1)
print("selection score", study.best_value)
print("selected settings", study.best_params)
```

Output:

```text
selection score 0.9884057971014494
selected settings {'neighbors': 1, 'distance_power': 1, 'weights': 'uniform'}
```


This output comes from the environment in `requirements-optuna.txt` (Optuna 5.0.0 with scikit-learn 1.9.1). Another Optuna version can propose a different sequence of trials. Optuna also logs one line per trial to standard error; the two lines shown are the programme's own output.

The run selected k=1, p=1 with uniform weights at 0.9884057971. The grid search in §6 scored k=3 with p=2 and uniform weights, using StandardScaler, at 0.9913043478 on the same three folds of all 344 rows, and that setting lies inside this search space. Twenty trials at this seed therefore did not reach the best setting we already know; that is one seeded run, not a comparison of samplers. The script runs its study at top level, so importing it starts a search; take the reusable functions from `cv_penguins.py`. A seed helps reproduce a sequential run, but parallel completion order and library versions can change an adaptive history. [TPESampler documentation](https://optuna.readthedocs.io/en/stable/reference/samplers/generated/optuna.samplers.TPESampler.html).

### Spend a little resource before paying for every full fit

Adaptive proposals decide **where** to try. Successive halving decides **how much** resource to spend on each candidate before elimination. Resource might mean training rows, epochs or trees, but its relation to loss must be understood. More resource does not ensure that candidates preserve their ranking.

<!-- Drawing D39: visual-specifications.md#d39. -->

Start nine named candidates at resource 10. Pay for all nine loss observations, keep the best three by the declared tie order, pay for those at 30, keep one, then pay for it at 90. The loss table is a constructed example; elimination pays for 9, then 3, then 1 of its cells. Fresh fitting costs 9×10+3×30+1×90=270 nominal resource units; fitting all nine at 90 would cost 810. Eliminated future cells remain **unobserved**, not loss zero.

The two-candidate slow-starter example makes the risk visible. At resource 10, A/B losses are 0.30/0.40, so a factor-two elimination keeps A. A's later losses are 0.25 and 0.24; B's later losses in the table would be 0.20 and 0.10. Both improve, but B's ranking reverses too late. Those B cells belong to a separately labeled hindsight diagnostic and were unavailable to the actual elimination decision.

Can an edit to an unpaid cell change the decision? In the elimination investigation, edit losses in the table: only paid cells move the survivors. A separate allocation view below it changes the starting count, the factor and the first resource, and shows every round's count, resource and fresh work.

If a real training state can resume exactly, the same nine/three/one schedule might pay 90+3×(30−10)+1×(90−30)=210 incremental resource units. A checkbox or a curve cannot establish that saved state exists. Our source includes an actual extendable running-mean object with saved sum/count, consuming 1, then 2, then 6 new observations to reach resources 1,3,9. It agrees with the fresh means. That shows what a real continuation needs: a saved state from which the next value follows exactly. Unless such a state exists, count the fresh ledger.

### Hyperband runs several allocation tradeoffs

A single halving tournament commits to one initial population and resource. Hyperband starts several brackets, trading breadth against initial depth. 

<!-- Drawing D40: visual-specifications.md#d40. -->

For maximum resource R and factor η>1, the original schedule uses

\[
s_{\max}=\lfloor\log_\eta R\rfloor,\quad B=(s_{\max}+1)R,
\quad n_s=\left\lceil\frac{B}{R}\frac{\eta^s}{s+1}\right\rceil,
\quad r_s=R\eta^{-s}.
\]

Within bracket s, round i uses nominal count \(n_i=\lfloor n_s\eta^{-i}\rfloor\) and resource \(r_i=r_s\eta^i\), applying the paper's survivor rounding. These integer rules matter; do not replace them with an arbitrary ceiling scheduler and call it the identical algorithm.

For R=9,η=3, smax=2 and B=27. Bracket s=2 starts nine at one and uses (9,1),(3,3),(1,9), fresh cost 27. Bracket s=1 starts five at three and uses (5,3),(1,9), fresh cost 24. Bracket s=0 starts three at nine, cost 27. Total 78 differs from the nominal three-by-27=81 because of rounding. If real saved state let each round continue, the costs would be 21, 21 and 27, total 69; the programme prints this ledger as `resumed`. At R=27,η=3, starts are (27,1),(12,3),(6,9),(4,27); the complete code prints each round and totals 423 fresh versus 357 conditional continuation. The bracket budget is approximate after rounding. [Hyperband Algorithm 1](https://jmlr.org/papers/volume18/16-558/16-558.pdf).

<!-- Programme: programmes/resource_tournaments.py -->

Save as `resource_tournaments.py`.

```python
"""Paid losses, deterministic elimination and Hyperband rounds."""

from math import ceil, floor, isfinite
from fractions import Fraction as F
from dataclasses import dataclass


def validate_schedule(losses, budgets, factor):
    """Input contract for tournament."""
    if type(factor) is not int or factor <= 1:
        raise ValueError("Need an integer factor > 1.")
    if not budgets or any(
        type(r) is not int or r <= 0 for r in budgets
    ):
        raise ValueError("Resource levels must be positive integers.")
    if any(a >= b for a, b in zip(budgets, budgets[1:])):
        raise ValueError("Resource levels must increase.")
    if not losses:
        raise ValueError("Need at least one candidate.")


def tournament(losses, budgets, factor=3):
    validate_schedule(losses, budgets, factor)
    order = list(losses)
    ordinal = {name: i for i, name in enumerate(order)}
    alive, ledger = order[:], []
    for round_id, resource in enumerate(budgets):
        paid = []
        for candidate in alive:
            value = losses[candidate].get(resource)
            if value is None or not isfinite(value):
                raise ValueError(
                    "Every paid observation must be finite."
                )
            paid.append((candidate, losses[candidate][resource]))
        ranked = sorted(
            alive,
            key=lambda name: (losses[name][resource], ordinal[name]),
        )
        keep = (
            1
            if round_id == len(budgets) - 1
            else ceil(len(alive) / factor)
        )
        survivors = ranked[:keep]
        ledger.append(
            {
                "resource": resource, "paid": paid,
                "survivors": survivors,
                "fresh_cost": len(alive) * resource,
                "continuation_cost_if_real": len(alive)
                * (
                    resource
                    - (budgets[round_id - 1] if round_id else 0)
                ),
            }
        )
        alive = survivors
    return ledger


def hyperband_brackets(maximum=9, factor=3):
    if (
        type(maximum) is not int
        or maximum < 1
        or type(factor) is not int
        or factor <= 1
    ):
        raise ValueError("Need integer R >= 1 and integer factor > 1.")
    smax = 0
    while factor ** (smax + 1) <= maximum:
        smax += 1
    allowance = (smax + 1) * maximum
    brackets = []
    for s in range(smax, -1, -1):
        n = ceil(F(allowance, maximum) * F(factor**s, s + 1))
        start_resource = F(maximum, factor**s)
        rounds = [
            (floor(F(n, factor**i)), start_resource * factor**i)
            for i in range(s + 1)
        ]
        fresh = sum(count * resource for count, resource in rounds)
        continued = sum(
            count * (resource - (rounds[i - 1][1] if i else 0))
            for i, (count, resource) in enumerate(rounds)
        )
        brackets.append(
            {
                "s": s, "n": n, "r": start_resource, "rounds": rounds,
                "fresh": fresh, "continuation_if_real": continued,
            }
        )
    return smax, allowance, brackets


@dataclass
class RunningMean:
    """A real resumable state: running sum and count over a stream."""

    total: float = 0.0
    count: int = 0

    def extend(self, values, budget):
        if type(budget) is not int or not self.count <= budget <= len(
            values
        ):
            raise ValueError("A budget cannot undo consumed values.")
        new = values[self.count : budget]
        if not all(isfinite(value) for value in new):
            raise ValueError("Observed stream values must be finite.")
        self.total += sum(new)
        self.count = budget
        return len(new), self.total / self.count if self.count else None


def show_ledger(ledger):
    for row in ledger:
        paid = [f"{name} {loss:.2f}" for name, loss in row["paid"]]
        print(f"  resource {row['resource']}: paid")
        for start in range(0, len(paid), 5):
            print("    " + ", ".join(paid[start : start + 5]))
        print(
            f"    keep {row['survivors']}; fresh {row['fresh_cost']},"
            f" resumed {row['continuation_cost_if_real']}"
        )


def main():
    budgets = [10, 30, 90]
    trajectories = {
        "A": [0.30, 0.25, 0.24], "B": [0.40, 0.20, 0.10],
        "C": [0.35, 0.22, 0.18], "D": [0.45, 0.30, 0.25],
        "E": [0.50, 0.40, 0.30], "F": [0.55, 0.45, 0.35],
        "G": [0.60, 0.50, 0.40], "H": [0.65, 0.55, 0.45],
        "I": [0.70, 0.60, 0.50],
    }
    losses = {
        name: dict(zip(budgets, values))
        for name, values in trajectories.items()
    }
    ledger = tournament(losses, budgets)
    print("nine candidates, factor 3:")
    show_ledger(ledger)
    fresh = sum(row["fresh_cost"] for row in ledger)
    resumed = sum(row["continuation_cost_if_real"] for row in ledger)
    full = len(losses) * budgets[-1]
    print(
        f"  totals: fresh {fresh}, resumed {resumed}, all at 90: {full}"
    )
    pair = {name: losses[name] for name in ["A", "B"]}
    print("slow starter, factor 2:")
    show_ledger(tournament(pair, budgets, factor=2))
    later = [f"{r}: {losses['B'][r]:.2f}" for r in budgets[1:]]
    print("  never paid, hindsight only: B at", ", ".join(later))
    for maximum in [9, 27]:
        smax, allowance, brackets = hyperband_brackets(maximum)
        print(
            f"Hyperband R={maximum}, eta=3: s_max {smax}, B {allowance}"
        )
        for row in brackets:
            rounds = " ".join(f"({n},{r})" for n, r in row["rounds"])
            print(
                f"  s={row['s']}: {rounds} fresh {row['fresh']},"
                f" resumed {row['continuation_if_real']}"
            )
        fresh = sum(row["fresh"] for row in brackets)
        resumed = sum(row["continuation_if_real"] for row in brackets)
        print(f"  totals: fresh {fresh}, resumed {resumed}")
    state = RunningMean()
    values = [1.0, 3.0, 2.0, 6.0, 4.0, 2.0, 5.0, 1.0, 3.0]
    for budget in [1, 3, 9]:
        increment, mean = state.extend(values, budget)
        fresh_mean = sum(values[:budget]) / budget
        print(
            f"extend to {budget}: {increment} new values, sum"
            f" {state.total}, mean {mean}, fresh mean {fresh_mean}"
        )


if __name__ == "__main__":
    main()
```

Output:

```text
nine candidates, factor 3:
  resource 10: paid
    A 0.30, B 0.40, C 0.35, D 0.45, E 0.50
    F 0.55, G 0.60, H 0.65, I 0.70
    keep ['A', 'C', 'B']; fresh 90, resumed 90
  resource 30: paid
    A 0.25, C 0.22, B 0.20
    keep ['B']; fresh 90, resumed 60
  resource 90: paid
    B 0.10
    keep ['B']; fresh 90, resumed 60
  totals: fresh 270, resumed 210, all at 90: 810
slow starter, factor 2:
  resource 10: paid
    A 0.30, B 0.40
    keep ['A']; fresh 20, resumed 20
  resource 30: paid
    A 0.25
    keep ['A']; fresh 30, resumed 20
  resource 90: paid
    A 0.24
    keep ['A']; fresh 90, resumed 60
  never paid, hindsight only: B at 30: 0.20, 90: 0.10
Hyperband R=9, eta=3: s_max 2, B 27
  s=2: (9,1) (3,3) (1,9) fresh 27, resumed 21
  s=1: (5,3) (1,9) fresh 24, resumed 21
  s=0: (3,9) fresh 27, resumed 27
  totals: fresh 78, resumed 69
Hyperband R=27, eta=3: s_max 3, B 108
  s=3: (27,1) (9,3) (3,9) (1,27) fresh 108, resumed 81
  s=2: (12,3) (4,9) (1,27) fresh 99, resumed 78
  s=1: (6,9) (2,27) fresh 108, resumed 90
  s=0: (4,27) fresh 108, resumed 108
  totals: fresh 423, resumed 357
extend to 1: 1 new values, sum 1.0, mean 1.0, fresh mean 1.0
extend to 3: 2 new values, sum 6.0, mean 2.0, fresh mean 2.0
extend to 9: 6 new values, sum 27.0, mean 3.0, fresh mean 3.0
```


`tournament` handles paid loss lookups, rank ties, survivor identities and both cost ledgers, with its input checks in `validate_schedule`; `hyperband_brackets` computes the separate original bracket arithmetic; `RunningMean` performs a real extension. A missing paid cell stops the tournament with an error. An initial candidate-to-ordinal dictionary gives constant-time tie-key lookup; sorting each round costs \(O(n_i\log n_i)\), after the initial O(n) identity map. Real evaluator training usually dominates. The finite schedule does not implement asynchronous halving, an infinite-horizon optimizer or a general-purpose Hyperband library.

### Audit an ordinary halving execution

`ordinary_halving_audit.py` builds a constructed 90-row, four-feature binary classification task with balanced classes and fixed generation, fold and estimator seeds. It searches nine random-forest depth/leaf recipes with `n_estimators` as resource. That resource is absent from the searched grid. The experimental import enables `HalvingGridSearchCV`; the script prints all result rows rather than assuming the schedule matched a hand picture.

<!-- Programme: programmes/ordinary_halving_audit.py -->

Save as `ordinary_halving_audit.py`.

```python
"""An ordinary halving search; the resource is a tree count."""

from sklearn.experimental import enable_halving_search_cv  # noqa: F401
from sklearn.model_selection import HalvingGridSearchCV, StratifiedKFold
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import make_classification


def main():
    x, y = make_classification(
        n_samples=90, n_features=4, n_informative=3, n_redundant=0,
        n_clusters_per_class=1, flip_y=0, class_sep=1, random_state=19,
    )
    splitter = StratifiedKFold(3, shuffle=True, random_state=7)
    folds = list(splitter.split(x, y))
    estimator = RandomForestClassifier(random_state=11, n_jobs=1)
    # Tree count is the resource, so it is absent from the grid.
    grid = {"max_depth": [1, 2, 3], "min_samples_leaf": [1, 2, 4]}
    search = HalvingGridSearchCV(
        estimator, grid, resource="n_estimators", min_resources=1,
        max_resources=9, factor=3, cv=folds, scoring="accuracy",
        random_state=13, n_jobs=1, error_score="raise", refit=True,
    )
    search.fit(x, y)
    counts = [int(sum(y == label)) for label in [0, 1]]
    print("data", x.shape, "class counts", counts)
    print(
        "fold sizes", [(len(train), len(held)) for train, held in folds]
    )
    print(
        "candidates", search.n_candidates_, "trees", search.n_resources_
    )
    results = search.cv_results_
    print("row iter trees depth leaf  fold accuracies       mean")
    for i, params in enumerate(results["params"]):
        folds_i = [results[f"split{j}_test_score"][i] for j in range(3)]
        cells = " ".join(f"{v:.4f}" for v in folds_i)
        print(
            f"{i:>3} {int(results['iter'][i]):>4}"
            f" {int(results['n_resources'][i]):>5}"
            f" {params['max_depth']:>5} {params['min_samples_leaf']:>4}"
            f"  {cells}  {results['mean_test_score'][i]:.4f}"
        )
    best = search.best_params_
    print(
        "selected row", search.best_index_, "depth", best["max_depth"],
        "leaf", best["min_samples_leaf"], "trees", best["n_estimators"],
    )
    print("selection accuracy", round(float(search.best_score_), 10))
    reached = max(search.n_resources_) == search.max_resources
    print("maximum reached", reached)
    fits = sum(search.n_candidates_) * len(folds)
    trees = sum(
        n * r * len(folds)
        for n, r in zip(search.n_candidates_, search.n_resources_)
    )
    final = search.best_estimator_.n_estimators
    print("candidate fold fits", fits, "plus one final refit")
    print("fresh tree units", trees + final)
    print("warm_start", search.best_estimator_.warm_start)


if __name__ == "__main__":
    main()
```

Output:

```text
data (90, 4) class counts [45, 45]
fold sizes [(60, 30), (60, 30), (60, 30)]
candidates [9, 3, 1] trees [1, 3, 9]
row iter trees depth leaf  fold accuracies       mean
  0    0     1     1    1  0.5000 0.4333 0.5333  0.4889
  1    0     1     1    2  0.5000 0.4333 0.5333  0.4889
  2    0     1     1    4  0.5000 0.4333 0.5333  0.4889
  3    0     1     2    1  0.8667 0.9000 1.0000  0.9222
  4    0     1     2    2  0.8667 0.9000 1.0000  0.9222
  5    0     1     2    4  0.8667 0.9000 1.0000  0.9222
  6    0     1     3    1  0.9667 0.8333 1.0000  0.9333
  7    0     1     3    2  0.9667 0.8667 0.9333  0.9222
  8    0     1     3    4  0.9667 0.9000 1.0000  0.9556
  9    1     3     3    2  0.9667 0.9333 0.9333  0.9444
 10    1     3     3    1  0.9333 0.9333 0.9333  0.9333
 11    1     3     3    4  0.9667 0.8667 1.0000  0.9444
 12    2     9     3    4  0.9667 0.9000 0.9000  0.9222
selected row 12 depth 3 leaf 4 trees 9
selection accuracy 0.9222222222
maximum reached True
candidate fold fits 39 plus one final refit
fresh tree units 90
warm_start False
```


The observed schedule has candidate counts 9,3,1 at tree resources 1,3,9. Its selected depth-3/min-leaf-4 recipe reaches nine trees; its selection accuracy is 0.9222222222. That is selection evidence on this constructed task, without an outer generalization assessment. The 13 candidate-resource rows each have three folds: 39 fits plus final refit. Fresh tree accounting is 3×(9×1+3×3+1×9)+9=90 tree units; with `warm_start=False`, every forest is fitted from scratch. Other legal settings can stop below a requested maximum resource; inspect actual attributes rather than assuming the maximum was reached. [HalvingGridSearchCV documentation](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html).

Search distribution, adaptive history, resource schedule, stopping and refit are all parts of a procedure. The final section before practice turns that procedure into a reproducible record with an explicit computation budget and an honest scope.


<a id="9-run-a-useful-comparison-within-an-honest-budget"></a>
<a id="execution-and-reporting"></a>
<a id="9-how-do-we-execute-and-report-the-whole-procedure"></a>
## 9. How do we execute and report the whole procedure?

A reproducible result contains more than a winner and a seed. Another reader must be able to recover the information boundary, the candidate and decision rules, the fitted-object lifetimes, and the exact meaning of each reported number. Begin with a job ledger whose leaves are actual fits.

<!-- Drawing D41: visual-specifications.md#d41. -->

For O outer folds, M candidates and I inner folds, ordinary nested tuning uses O×(MI+1) complete pipeline fits: MI comparisons and one selected refit per outer fold. Separate final selection and refit adds MI+1. If a majority baseline is fitted in each outer operation, add O baseline fits. The Penguins experiment's O=3, M=6, I=3 gives 57+19+3=79. A changed M=8, I=4, O=5 gives 165+33+5=203, before any early-stopping subset, failed retries or additional search. This expression assumes every candidate is evaluated in every inner fold; halving needs the fit count of each of its resource levels, called **rungs**, instead.

A fit count is not a running time. Fits differ in size: a final all-data refit is more work than one smaller inner fit, and failed candidate fits still consume work, as the search in §6 showed. This lesson measures no running times; every cost it reports is a count of fits or of nominal resource units. In the fit-count investigation, change M, I and O and watch each term of the total.

### Parallelism spends memory as well as cores

Independent candidate/fold jobs can run concurrently, but concurrency does not alter which observations they may use. For a concrete planning model, suppose six independent ready jobs each require two memory units, one coordinator requires one, and capacity is seven. At most floor((7−1)/2)=3 jobs fit concurrently even if six workers are requested. If every job takes the same time, one worker needs six waves, two need three and three need two; unequal job durations, copying, scoring and communication change a real schedule. In the schedule investigation, change the worker count and watch which jobs wait for memory.

Choose one level of parallelism intentionally. Outer workers that each launch many inner workers can oversubscribe cores and multiply data copies. `n_jobs`, `pre_dispatch` and numerical-library thread limits control different sources of concurrency. The programmes in this lesson set `n_jobs=1`, so each search runs its fits one after another and its output is easy to attribute. That is a teaching choice, not an optimum for every machine. For a large job, measure actual memory and time under a representative workload before setting capacity.

Caching can reuse a deterministic transformation only when its inputs, training rows, parameters and fit-relevant metadata are identical and legally available. Two candidate recipes sharing preprocessing on the **same inner training partition** may benefit. A scaler fitted on all rows cannot be called a cache for a smaller fold; its state used forbidden observations. Caching also has serialization and storage costs. Preserve the statistical dependency before optimizing the job graph.

### Read each result column by its role

An ordinary search's `split0_test_accuracy` is accuracy on the first **inner selection-held** split. The API's word `test` does not turn it into a protected outer assessment. `mean_test_accuracy` averages those split scores under the tool's convention; it is not automatically pooled row accuracy or a deployment guarantee. `rank_test_accuracy` ranks that declared metric. A separate balanced-accuracy column does not become the objective unless the rule says so. Timing columns such as `mean_fit_time` measure particular fit and score calls on one machine; the programmes here do not report them.

The cost-capped search in §6 used callable refit and a failed candidate. Read the selected row's named accuracy cells there, because callable refit has no `best_score_`; its cost numbers are made up for the selection rule. The halving audit in §8 prints candidate counts and resources at every iteration because ordinary halving's actual schedule can differ from a hand schedule. Never merge the constructed tasks' scores with the Penguins record or use one experiment's evidence to certify another's implementation.

### A compact report that can be reconstructed

For the Penguins experiment, an acceptable report reads:

> We assess species classification for a shuffled, stratified row-sampling task on 344 offline Palmer Penguins records. Inputs are bill length/depth, flipper length, body mass and sex. Missing measurements remain and are imputed inside each training-only pipeline. Outer StratifiedKFold uses three folds, shuffle and seed 41; inner selection uses three folds, shuffle and seed 73. The six candidates combine k=3/5/11 with standard/robust numeric scaling, using Euclidean uniform KNN and first-enumerated score ties. Three outer assessment results are 114/115, 114/115, 112/114, pooled 340/344=0.9883720930 and equal-fold mean 0.9883549453. Training-majority baselines get 51/115, 51/115, 50/114. Separate final all-development selection ties 3/Standard and 3/Robust at 0.9913043478, selects 3/Standard by enumeration and refits on all 344. The final selection score is not fresh assessment. The workload is 76 pipeline fits plus three baselines. Source, data, split IDs and package versions are published with the lesson. Scope: birds like those sampled in this file, not a new island or a later season.

For a fresh study, also state acquisition and exclusion rules, the independent sampling unit, metric units and aggregation, all adaptive choices, seed and random-number roles, feature schema, target definitions, library versions, failure handling, stopping and resource rules, baseline definitions and protected-data policy. Keep enough split IDs and aligned predictions to reconstruct the reported count. A seed cannot reconstruct a changed dataset order or a different library algorithm by itself. [Setup and files](setup-and-files.md) shows this lesson's own version of that list: every programme, its data and the package versions behind each output.

An experiment is ready for interpretation when those ingredients identify one procedure and the evidence matches its scope. Practice now changes the inputs and asks you to rebuild the reasoning, rather than recalling which method produced the largest familiar number.


<a id="10-practice-identify-the-decision-before-computing-the-score"></a>
<a id="practice"></a>
## 10. Practice: identify the decision before computing the score

For each task, name the permitted information and the quantity being computed before doing arithmetic. A good answer also explains why a tempting alternative computes a different quantity. Every task uses inputs that differ from the worked examples, so the lesson's numbers will not answer it directly. Tasks 1–7 and 11–18 practise the working procedure; tasks 8–10 and 19–22 belong to the deeper branches; task 23 asks for a complete report.

### 1. Unequal folds

Three folds assess 4, 3 and 3 rows and get 3, 1 and 2 correct. Find the unweighted mean fold accuracy and the pooled accuracy. Which gives each row equal weight?

<details><summary>Get a hint</summary>

Average the three fractions for one answer; add correct counts before dividing for the other.

</details>

<details><summary>Show the explained solution</summary>

The fold mean is \((3/4+1/3+2/3)/3=7/12\approx 0.5833\). Pooled accuracy is 6/10 = 0.6 and gives each row equal weight. Equal weighting of folds is a different declared summary.

</details>

### 2. A remainder is still a learner's data

A splitter uses `fold_size = n // k` and slices exactly that many rows for each of k validation folds. What happens at n = 11, k = 3? How does `np.array_split` repair it?

<details><summary>Show the explained solution</summary>

Only nine rows receive a validation turn; two are omitted. Depending on how training indices are constructed, those omitted rows may be permanently in training or dropped altogether. `np.array_split` creates folds of 4, 4 and 3 rows, so every row belongs to one validation fold and the remaining folds form its training set.

</details>

### 3. New patient or known patient?

A wearable model will predict tomorrow's measurements for people who already provided a week of history. A second product must work on entirely new wearers. Describe an assessment boundary for each. What extra question arises if the second product also launches in a future season?

<details><summary>Show the explained solution</summary>

The first task can use each person's available earlier history but must respect prediction time and target availability. The second needs held-out people. A future season introduces a time boundary as well, so a custom group-and-time assessment may be needed. A random visit split does not by itself establish either claimed setting.

</details>

### 4. Coverage of a three-step forward plan

Ten rows arrive in time order with IDs 0–9. A forward plan trains on 0–4 and assesses 5–6, then trains on 0–6 and assesses 7–8, then trains on 0–8 and assesses 9. Write the coverage vector. Can these splits be passed to `cross_val_predict` on all ten rows? Which rows belong in an aligned prediction table for a later stacking step, and what must be true of its feature and target columns?

<details><summary>Get a hint</summary>

Count each row's held turns across the three splits. `cross_val_predict` needs every supplied row held exactly once.

</details>

<details><summary>Show the explained solution</summary>

Coverage is [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]: rows 0–4 are never held out. The splits cannot go to `cross_val_predict` on all ten rows, because five rows lack a held turn. An aligned table keeps rows 5–9 only, with features and targets subset by the same IDs as their predictions. Rows 0–4 have no held-out prediction; filling them with a model fitted on those rows would mislabel in-sample predictions as held-out evidence. Success: the coverage vector, the reason for refusal and the five aligned IDs.

</details>

### 5. Three bits and a third candidate

Three validation labels are independent fair bits, and the features carry no information about them. The candidates are the constant rules 000 and 111, plus a third rule that predicts 100. Selection picks the highest validation accuracy, with ties going to the earlier candidate. Find the expected selected validation accuracy with only the two constants and with all three candidates. What is the expected accuracy of the selected rule on fresh fair bits?

<details><summary>Get a hint</summary>

List the eight label patterns. For each, count how many of the three positions each candidate gets right, take the best, then average.

</details>

<details><summary>Show the explained solution</summary>

With the constants alone, patterns with zero or three ones give a best score of 3/3 (2 patterns), and patterns with one or two ones give 2/3 (6 patterns): \((2\cdot 3+6\cdot 2)/(8\cdot 3)=3/4\). Adding 100 changes the best score on only one pattern: on labels 100 it scores 3/3 instead of 2/3. The best counts now total 19 out of 24, so the expected selected accuracy is \(19/24\). Every rule is fixed before the fresh labels are drawn, so its expected fresh accuracy stays 1/2. The selection score rises because the extra candidate gives choosing another chance to match the observed bits, not because it predicts anything. Success: both fractions, the fresh value and the reason they differ.

</details>

### 6. A threshold chosen on protected rows

In one outer fold of a nested experiment, a classifier's scores on the 50 protected rows are turned into labels with a threshold. Thresholds 0.3, 0.5 and 0.7 give protected accuracies 0.80, 0.86 and 0.84; the report picks 0.5 and quotes 0.86 as that fold's assessment. Which boundary is violated? Why should 0.86 be expected to overstate the accuracy of the procedure "pick the best of three thresholds"? Give two repairs and say which rows choose the threshold in each.

<details><summary>Get a hint</summary>

Ask which rows took part in a choice. Then compare the expected maximum of three noisy scores with the expected score of any one of them.

</details>

<details><summary>Show the explained solution</summary>

The protected rows chose a setting, so 0.86 is a selection score, not an assessment. The reported number is the maximum of three estimates computed on the same 50 rows, and the expected maximum is at least the largest expected value; the noise that favoured 0.5 on these rows will not repeat on fresh rows. Repair one: choose the threshold inside the outer training rows, for example from held-out inner predictions, then apply that fixed threshold once to the protected rows. Repair two: make every threshold decision on development data and assess on a separate final test set that played no part in it. Either way, 0.86 may still be reported, labelled as a selection score. Success: names the violated boundary, explains the upward bias and gives two repairs with the rows that choose.

</details>

### 7. How many independent draws?

A sampler puts probability 0.03 on a region of settings you would accept. How many independent draws give at least a 90% chance of at least one draw landing in it? Does that guarantee a score within 3% of the best possible?

<details><summary>Get a hint</summary>

Solve \((1-0.03)^T\le 0.10\) for T and round up.

</details>

<details><summary>Show the explained solution</summary>

\(T\ge \log(0.10)/\log(0.97)\approx 75.6\), so 76 draws, assuming independent draws from that sampler. The 0.03 is sampling mass, not distance in score, so nothing about being within 3% of the best score follows. The acceptable region must be defined, and its mass justified, before the count means anything. Success: the inequality, the rounded count and the distinction between mass and score.

</details>

### 8. Expected improvement of a continuous belief

The incumbent loss is 0.3. A model's predictive belief for a candidate's loss is uniform between 0.1 and 0.5. Find its expected improvement and its probability of improving on the incumbent. Its mean loss equals the incumbent; is its expected improvement therefore zero?

<details><summary>Get a hint</summary>

Improvement is \(0.3-y\) for \(y<0.3\) and 0 otherwise. The density of a uniform belief on [0.1, 0.5] is \(1/0.4\).

</details>

<details><summary>Show the explained solution</summary>

\(\mathrm{EI}=\int_{0.1}^{0.3}(0.3-y)\,\frac{1}{0.4}\,dy=\frac{0.2^2/2}{0.4}=0.05\). The probability of improvement is \(0.2/0.4=1/2\). The mean is 0.3, yet EI is positive, because EI counts only the improvement below the incumbent and ignores how far the losses above it go. Success: the integral, both values and the reason a zero mean improvement does not give zero EI.

</details>

### 9. Account for the whole schedule

A halving plan starts 27 candidates with budgets 5, 15, 45 and 135 and keeps one third after each stage. Find the nominal from-scratch resource cost, and compare it with giving every candidate 135. If each stage instead resumes genuine saved state, what is the incremental resource cost?

<details><summary>Show the explained solution</summary>

Candidate counts 27, 9, 3 and 1 each consume 135 nominal units per stage, totalling 540, versus 3,645 for all candidates at 135. Resuming costs \(27\cdot 5+9\cdot 10+3\cdot 30+1\cdot 90=405\). Multiply evaluations by the fold count and count scoring and refits separately. Real time need not be linear in this resource.

</details>

### 10. Leave-one-out against a majority vote

Eight rows have labels 0, 0, 0, 0, 1, 1, 1, 1 and no useful features. The rule predicts the majority class of its training rows. What is its leave-one-out accuracy? What happens if one 0 becomes a 1, giving three 0s and five 1s? Its expected accuracy on fresh balanced labels is 1/2; explain why leave-one-out can be so far from it, and what this says about the dependence between the held errors.

<details><summary>Get a hint</summary>

Remove one row and count the classes left behind.

</details>

<details><summary>Show the explained solution</summary>

Removing a 0 leaves three 0s and four 1s, so the rule predicts 1 and is wrong; removing a 1 likewise predicts 0. Every held row is wrong: accuracy 0/8. With three 0s and five 1s, removing a 1 leaves four 1s against three 0s, which is still a majority of 1s, so the five 1s are correct; removing a 0 leaves five 1s, so the three 0s are wrong: 5/8. One label change moves the estimate from 0 to 5/8. All eight errors are determined by the same overall class balance, because each training set differs from the full data only by the held row. They move together, so averaging them does not average away noise, and the estimate does not centre on the fresh accuracy of 1/2. Success: both accuracies and an explanation tied to the shared training rows.

</details>

### 11. Keep the fitted state on its own side

Training values are [1, 5, missing, 9, 10]; held values are [12, missing]. Use training-median filling followed by population standardization. Find the fitted median, mean, variance and scale, and the two held coordinates. Then change only held 12 to 28. What changes, and what stays fixed? Does the held missing value map to 0?

<details><summary>Get a hint</summary>

Fill the training gap before computing the mean and variance. A transform uses the saved state; it does not fit again.

</details>

<details><summary>Show the explained solution</summary>

Observed training values [1, 5, 9, 10] have median 7. Filled training [1, 5, 7, 9, 10] has mean 32/5 = 6.4 and population variance 51.2/5 = 10.24, so the scale is 3.2. Held coordinates are (12 − 6.4)/3.2 = 1.75 and (7 − 6.4)/3.2 = 0.1875. The missing held value does not map to 0 because the median used to fill it differs from the mean used to centre. Changing 12 to 28 changes only its own coordinate, to 6.75; the median, mean, variance, scale and the second coordinate stay fixed. Fitting on all seven values would let held observations move every training coordinate. Success: the four state values, both coordinates and the operation allowed to respond to the edit.

</details>

### 12. Pool counts before a nonlinear metric

Two equally sized held folds have confusion counts (TP, FN, FP, TN) = (2, 0, 1, 1) and (0, 1, 0, 3). With F1 = 2TP/(2TP + FP + FN), defining a zero denominator as zero, compare the mean fold F1 with the pooled F1. Does equal fold size make them equal?

<details><summary>Get a hint</summary>

Compute the ratio in each fold, then separately add the four count columns before taking the ratio.

</details>

<details><summary>Show the explained solution</summary>

The folds give 4/(4 + 1 + 0) = 4/5 and 0/(0 + 0 + 1) = 0, so the mean is 2/5. Pooled counts (2, 1, 1, 4) give 4/(4 + 1 + 1) = 2/3. Equal fold sizes make fold-mean and pooled accuracy agree because accuracy adds correct counts over the same row denominator; F1's denominator depends on the counts themselves, so the identity does not hold. Success: both fractions and the reason equal row counts do not make this aggregation commute.

</details>

### 13. Which unit gets one vote in the report?

Person A has three records, two predicted correctly. Person B has two records, both correct. Person C has one record, predicted incorrectly. Compute row-weighted accuracy and equal-person accuracy. Which should you report for a product meant to serve a uniformly selected new person?

<details><summary>Get a hint</summary>

Compute each person's own accuracy first, then average the people.

</details>

<details><summary>Show the explained solution</summary>

Row accuracy is 4/6 = 2/3. Person accuracies are 2/3, 1 and 0, whose equal-person average is 5/9. For a uniformly selected new person, the equal-person figure matches the request; a request that samples individual records would justify the row figure. New-person **splitting** is needed as well: changing the aggregation cannot repair a split that trained on the assessed person's history. Success: both values, and split unit and reporting weight treated as two separate decisions.

</details>

### 14. Event time and availability time

Six records have event times [0, 2, 3, 4, 7, 10] days, and a prediction is made at day 6. Training may use only records whose event is strictly earlier than 6 and whose label has arrived by day 6, inclusive. Which IDs train when each label arrives 2 days after its event? Which train at a delay of 3 days? Why is "drop the row just before the decision" not a substitute for this rule?

<details><summary>Get a hint</summary>

For each record, test both event < 6 and event + delay ≤ 6.

</details>

<details><summary>Show the explained solution</summary>

At delay 2, arrivals are [2, 4, 5, 6, 9, 12], so IDs 0, 1, 2 and 3 train; ID 3's label arrives exactly at day 6, which the inclusive rule allows. At delay 3, arrivals are [3, 5, 6, 7, 10, 13], so only IDs 0, 1 and 2 train; ID 3 is earlier but its label is not yet available. Dropping one preceding row ignores both the calendar spacing and the arrival time, so it neither defines the horizon nor checks availability. Success: both inequalities and both ID sets.

</details>

### 15. Map local positions back to source identities

An outer training subset has source IDs [2, 4, 7, 8, 11, 13, 14, 19]. An inner splitter returns held local positions [1, 3, 6]. Name the held source IDs and say how to subset targets and groups. What should happen if a local position is 8?

<details><summary>Get a hint</summary>

The splitter indexes the eight-row subset, not the original table.

</details>

<details><summary>Show the explained solution</summary>

Indexing the subset gives source IDs [4, 8, 14]. Targets and groups must use these same source IDs, or be subset to the outer list first and then indexed with the same local positions. Treating 1, 3 and 6 as source IDs would select other rows and could cross the outer boundary. Position 8 lies outside local positions 0–7 and must be refused before any fit. Success: the mapped IDs, consistent metadata and the bounds check.

</details>

### 16. Change the sampling law

Eight unique recipe cards include three acceptable ones. Find the probability that two draws include at least one acceptable card, first drawing without replacement, then drawing independently with replacement. Does a particular pair of misses contradict either probability?

<details><summary>Get a hint</summary>

Without replacement, count the pairs that miss. With replacement, multiply the two miss probabilities.

</details>

<details><summary>Show the explained solution</summary>

Without replacement, 10 of the 28 equally likely pairs contain no acceptable card, so the hit probability is 1 − 10/28 = 9/14. With replacement it is \(1-(5/8)^2=39/64\). A drawn pair is one realization; both laws give a miss positive probability. Using the replacement formula for a without-replacement tool describes a different experiment. Success: both fractions and the distinction between probability and the drawn cards.

</details>

### 17. A branch prior is not a uniform union

A sampler chooses one of two conditional branches with equal probability, then picks uniformly inside it. The first branch has three unique settings and the second six. What is the probability of one setting in each branch? Compare uniform sampling over all nine settings, including the probability each branch then receives.

<details><summary>Get a hint</summary>

Multiply the branch probability by the within-branch probability.

</details>

<details><summary>Show the explained solution</summary>

Branch-first sampling gives each setting (1/2)(1/3) = 1/6 in the small branch and (1/2)(1/6) = 1/12 in the large one. Uniform sampling over the union gives every setting 1/9, so the branches receive 1/3 and 2/3. Neither is intrinsically right: branch-first gives the branches equal opportunity, while the uniform union gives the settings equal opportunity. Success: all four probabilities and what each sampler favours.

</details>

### 18. Select a row with failure and feasibility

Three candidates have accuracy cells and a cost per fold: A [0.70, 0.80, 0.90] at cost 4; B [0.85, failed, 0.95] at cost 1; C [0.80, 0.80, 0.80] at cost 6. The rule requires every fold to succeed and mean cost ≤ cap, then maximizes mean accuracy, with ties going to the earlier candidate. Find the decision at caps 5, 3 and 6. Then B's failed fold is rerun and scores 0.90; what is chosen at cap 5?

<details><summary>Get a hint</summary>

Remove incomplete and infeasible rows before ranking. Compute the means as exact fractions before deciding whether two rows tie.

</details>

<details><summary>Show the explained solution</summary>

B is incomplete, so it is ineligible until repaired. A's mean is 0.80 at cost 4; C's mean is 0.80 at cost 6. Cap 5 admits only A, so A is chosen. Cap 3 admits nothing, so the rule refuses. Cap 6 admits A and C, which tie exactly at 0.80, so the earlier candidate, A, wins; in floating point the two means can differ in the last digit, which is why the comparison should use exact values. After the repair, B has mean 0.90 at cost 1 and wins at cap 5. A failed fold is neither a zero nor a reason to average the two successful folds. Success: all four decisions with reasons, and B's failure kept until it is rerun.

</details>

### 19. Keep the common shock in the mean

Three centred fold scores are \(Z_k=aS+bE_k\) with independent fair signs \(S, E_1, E_2, E_3\), where \(a^2=1/4\) and \(b^2=3/4\). Find each score's variance, each off-diagonal covariance and the variance of the mean. Compare the value you would get by treating the scores as independent.

<details><summary>Get a hint</summary>

The shared S survives averaging. Alternatively, sum all nine covariance cells and divide by 9.

</details>

<details><summary>Show the explained solution</summary>

Each variance is \(a^2+b^2=1\), and each off-diagonal covariance is \(a^2=1/4\). The mean's variance is \(a^2+b^2/K=1/4+1/4=1/2\); summing the cells gives (3·1 + 6·1/4)/9 = 1/2 as well. Treating the scores as independent gives 1/3. The difference comes entirely from the common term, which averaging cannot remove. Success: the matrix entries, both routes to 1/2 and the independence value.

</details>

### 20. Subtract the noise of the comparison

Condition on the training data, with a training-only estimate A = 1/4 and true fitted-model error μ = 1/2. Three independent fair zero-one holdout losses have mean \(\bar H\). Find \(\operatorname{Var}(\bar H)\), the expected squared discrepancy \(\mathbb E[(A-\bar H)^2]\) and their difference. If the observed holdout mean is 0, what does the same subtraction give?

<details><summary>Get a hint</summary>

One fair zero-one loss has variance 1/4, so the mean of three has variance 1/12. The cross-term vanishes because \(\mathbb E[\bar H-\mu]=0\).

</details>

<details><summary>Show the explained solution</summary>

\(\operatorname{Var}(\bar H)=(1/4)/3=1/12\). The discrepancy expands to \((A-\mu)^2+\operatorname{Var}(\bar H)=1/16+1/12=7/48\), so the difference is 1/16, exactly \((A-\mu)^2\). Enumerating \(\bar H=0, 1/3, 2/3, 1\) with probabilities 1/8, 3/8, 3/8, 1/8 gives the same values. For the single observed mean 0, the subtraction is \((1/4)^2-1/12=-1/48\): a nonnegative expected quantity can still produce a negative single estimate. Dependent losses would change \(\operatorname{Var}(\bar H)\), and a holdout used to adapt the model would break the conditioning. Success: the variance, the expansion, the observed value and why this is not a confidence-interval algorithm.

</details>

### 21. Repeat the full bootstrap statistic with new labels

Keep §7's procedure, features x = [0, 1, 2, 3] and query 1.5, but change the labels to y = [0, 1, 1, 0]. For the draw [0, 1, 2, 3], find both candidates' pooled source-grouped inner scores, the selected k and T. Do the same for the draw [0, 0, 2, 2]. Over all 256 ordered draws, how often is T = 1, T = 0 and undefined? Why must the undefined draws be reported rather than redrawn?

<details><summary>Get a hint</summary>

The source groups for [0, 1, 2, 3] are {0, 2} and {1, 3}. T is the final query's fraction of class-1 votes after selection and refit, not an inner accuracy.

</details>

<details><summary>Show the explained solution</summary>

For [0, 1, 2, 3], holding {0, 2} trains on sources 1 and 3 and holding {1, 3} trains on 0 and 2. Pooled over four held rows, k = 1 scores 1/4 and k = 2 scores 1/2, so k = 2 is selected. Refitting on all four rows, the query's two nearest neighbours are sources 1 and 2, both class 1, so T = 1. For [0, 0, 2, 2], source 0 (class 0) and source 2 (class 1) are each held against the other, both candidates score 0, k = 1 wins, and the nearest source to the query is 2, so T = 1. Enumerating all 256 ordered draws gives T = 1 on 238, T = 0 on 14 and undefined on 4 (the constant draws). Redrawing the undefined cases would describe a different statistic, conditioned on success; report the 4/256 alongside the conditional law on the 252 defined draws. Success: the two traces, the three counts and the treatment of undefined draws.

</details>

### 22. Build every Hyperband bracket

Use the original Hyperband integer rules at R = 8 and η = 2. Derive \(s_{\max}\) and B, every bracket's evaluated rounds, its fresh work and its continuation work, and both totals. Why is one halving run not the whole algorithm?

<details><summary>Get a hint</summary>

Use the ceiling for each bracket's initial count and the floor for later rounds. Each bracket draws its own candidates.

</details>

<details><summary>Show the explained solution</summary>

\(s_{\max}=\lfloor\log_2 8\rfloor=3\) and \(B=(3+1)\cdot 8=32\). Bracket s = 3 runs (8,1), (4,2), (2,4), (1,8); s = 2 runs (6,2), (3,4), (1,8); s = 1 runs (4,4), (2,8); s = 0 runs (4,8). Each bracket's fresh work is 32, for 128 in total. Continuation work, paying only increments, is 20, 22, 24 and 32, for 98 in total. Bracket s = 2 starts with \(\lceil 4\cdot 4/3\rceil=6\) candidates, and rounding makes its continuation work differ from its neighbours'. One halving run commits to a single trade between breadth and starting resource; Hyperband hedges across all four. The continuation total needs genuine saved state. Success: every paid round and both ledgers with their assumptions.

</details>

### 23. Transfer the report to a changed request

A field team will measure penguins on the same three islands next season, but their scale is broken, so body mass will not be available when they predict species. Using the Penguins record from this lesson, write a short report saying what that record establishes for this request and what new protocol would be needed. Cover the feature schema, the time boundary, the baseline, ties, the final refit and the protected data. Do not invent a new score.

<details><summary>Get a hint</summary>

Ask whether the recorded procedure can even be run on the inputs the team will have, and which column could stand in for "next season".

</details>

<details><summary>Show one acceptable reasoned answer</summary>

The record's 340/344 assesses a procedure that uses body mass as an input, on shuffled row folds. Neither condition matches the request: the team cannot supply body mass, and next season is a later period that shuffled folds do not represent. The record therefore establishes nothing directly about this deployment.

A new protocol starts from the recipe the team can run: bill length, bill depth, flipper length and sex, with the same training-only imputation, scaling and encoding. Rerun the whole selection, because removing a feature can change which k and scaler win. For the time boundary, use the year column: select within the earlier years and assess on the latest year as protected data, with inner folds drawn only from earlier years. Fit the majority baseline on the same training rows, keep the first-enumerated tie rule and refit the chosen configuration on all development years before deployment. Report the per-year protected counts, the baseline and the selection score separately, and state that one held-out year is a small sample of seasons. Success: the old score kept to its own scope, a feature schema the team can supply, a time-respecting assessment and no invented number. Other designs are acceptable if they justify the unit and the information boundary as clearly.

</details>

### Check your answers with code

<details><summary>Show the answer-checking programme</summary>

`practice_answers.py` recomputes the numerical answers with the helpers from this lesson's programmes, using exact fractions where they matter. Each block is labelled with its task number.

<!-- Programme: programmes/practice_answers.py -->

Save as `practice_answers.py`.

```python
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
```

Output:

```text
Task 1
  fold mean 7/12, pooled 3/5
Task 4
  coverage [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
Task 5
  constants only 3/4
  with 100 added 19/24
Task 7
  T >= 75.5957, so 76 draws
Task 8
  EI 1/20, P(improve) 1/2
Task 9
  fresh 540, all at 135: 3645, resumed 405
Task 10
  labels [0, 0, 0, 0, 1, 1, 1, 1]: LOO 0/8
  labels [0, 0, 0, 1, 1, 1, 1, 1]: LOO 5/8
Task 11
  median 7.0, mean 6.4000, variance 10.2400, scale 3.2000
  held [1.75, 0.1875], after 12 -> 28 [6.75, 0.1875]
Task 12
  fold F1 ['4/5', '0'], mean 2/5, pooled 2/3
Task 13
  row accuracy 2/3, equal-person accuracy 5/9
Task 14
  delay 2: [0, 1, 2, 3], delay 3: [0, 1, 2]
Task 15
  [4, 8, 14]; position 8 refused
Task 16
  without replacement 9/14, with 39/64
Task 17
  branch-first 1/6 and 1/12; uniform union 1/9
Task 18
  cap 5: A; cap 3: refused; cap 6: A; B repaired, cap 5: B
Task 19
  diagonal 1, off-diagonal 1/4, mean variance 1/2, independence 1/3
Task 20
  Var 1/12, discrepancy 7/48, difference 1/16
  observed mean 0 gives -1/48
Task 21
  draw [0, 1, 2, 3]: pooled [0.25, 0.5], k=2, T=1.0
  draw [0, 0, 2, 2]: pooled [0.0, 0.0], k=1, T=1.0
  law {'0.0': 14, '1.0': 238, 'undefined': 4}
Task 22
  s_max 3, B 32
  s=3: (8,1) (4,2) (2,4) (1,8) fresh 32, resumed 20
  s=2: (6,2) (3,4) (1,8) fresh 32, resumed 22
  s=1: (4,4) (2,8) fresh 32, resumed 24
  s=0: (4,8) fresh 32, resumed 32
  totals: fresh 128, resumed 98
```


</details>


<a id="11-readiness-and-what-follows"></a>
## 11. Readiness and what follows

You are ready to carry this procedure forward when you can take an unfamiliar request and name the prediction time, independent unit, permitted training information, selection rule, protected assessment and final refit before choosing a splitter. Test that readiness by tracing one actual held row through the fitted preparation and by explaining which part changes when a training label, protected label or search rule changes. A large familiar score is less useful than a report whose denominator and scope another reader can reconstruct.

For the working route, complete tasks 1–7 and 11–18, then write task 23's report. For the deeper route, work tasks 8–10 and 19–22: derive a covariance sum and a bootstrap statistic, distinguish nested tuning from uncertainty estimation, and account for every paid Hyperband round. Success means reasoned transfer, not memorizing the Penguins winner.

The next [Evaluation Metrics lesson](/learn/path/full-curriculum/evaluation-metrics-precision-recall-f1-auc-roc-ap-r-mae?module=classical-ml) asks what consequences a score summarizes and how thresholds, classes and ranking change its meaning. Bring the protected information boundary with you: choosing a metric after seeing assessment outcomes is still adaptation. [Regularization](/learn/path/full-curriculum/regularization-l1-l2-elastic-net-dropout?module=classical-ml) connects model complexity and analytic/coding criteria such as AIC, BIC and MDL. Those criteria use different assumptions and targets from held-out resampling; they are not interchangeable score names. That lesson also distinguishes a normalized statistical penalty from an estimator’s native parameter: a change in fold training size can change their conversion, so the complete recipe must state its convention. [AutoML & NAS](/learn/path/full-curriculum/automl-neural-architecture-search-nas?module=classical-ml) extends recipe spaces and resource allocation to larger automated procedures. ASHA and BOHB are further scheduler/search directions, not algorithms implemented by this lesson's finite reference.

### Further learning

Choose another explanation for a particular hurdle; none is required to fill a missing step here.

- [ISLP authors: Cross-Validation and the Bootstrap, Python lab](https://islp.readthedocs.io/en/latest/labs/Ch05-resample-lab.html). A worked notebook for the fit/score/resample loop. After §2, trace its training/validation inputs; after §7, compare its bootstrap statistic with ours. Basic regression/Python helps. 
- [ISL authors: Statistical Learning lectures](https://www.youtube.com/playlist?list=PLoROMvodv4rOzrYsAxzQyHb8n_RWNuS1e). Companion video explanations of resampling and model assessment. Use alongside §§2 and 7 when hearing the argument helps.
- [ISLP authors: Python lab videos](https://www.youtube.com/playlist?list=PLoROMvodv4rNHU1-iPeDRH-J0cL-CrIda). A video companion to the written labs. For a direct resampling activity, open the written notebook above; the playlist covers the whole book.
- [Scikit-learn: Nested versus non-nested cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html). A complete ordinary-code example after §4. Locate the search inside the outer fit and explain which score selected a recipe. Its splitter suits that example rather than every deployment.
- [Scikit-learn: Successive Halving Iterations](https://scikit-learn.org/stable/auto_examples/model_selection/plot_successive_halving_iterations.html). After §8, connect surviving candidates to resource rungs and inspect the actual result attributes. The halving API is experimental in scikit-learn, so import it as that example does.

### Technical references

These support particular definitions, algorithms or API contracts.

- [Scikit-learn cross-validation guide](https://scikit-learn.org/stable/modules/cross_validation.html) and [search guide](https://scikit-learn.org/stable/modules/grid_search.html): fit/score boundaries, splitter families, composite estimators, candidate spaces and result interpretation. [`cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html) specifies exactly-once prediction coverage. [Metadata routing](https://scikit-learn.org/stable/metadata_routing.html) is an optional version-sensitive route; the local programs primarily propagate explicit indices.
- [GridSearchCV](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html), [ParameterSampler](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ParameterSampler.html), [HalvingGridSearchCV](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html) and [Optuna TPESampler](https://optuna.readthedocs.io/en/stable/reference/samplers/generated/optuna.samplers.TPESampler.html): the callable-refit/failure, replacement, experimental-resource and startup behaviors used in the complete code routes. Package versions are listed in [Setup and files](setup-and-files.md).
- [Cawley and Talbot, 2010](https://jmlr.org/papers/volume11/cawley10a/cawley10a.pdf): overfitting a finite model-selection criterion and assessing the complete adaptive procedure. Our four-bit proof gives the local exact arithmetic; their paper supplies broader statistical context.
- [Bengio and Grandvalet, 2004](https://jmlr.org/papers/volume5/grandvalet04a/grandvalet04a.pdf): the restricted theorem setting behind the absence of a universally unbiased K-fold variance estimator. This is compatible with inference under additional assumptions.
- [Bates, Hastie and Tibshirani](https://arxiv.org/pdf/2104.00673): fitted-model versus recipe error and the holdout-MSE/nested uncertainty development. We cite the July 2022 version. The local programme implements the finite identity, not their full interval algorithm.
- [Bergstra and Bengio, 2012](https://jmlr.org/papers/volume13/bergstra12a/bergstra12a.pdf): random search and effective-coordinate coverage at a trial budget. [Bergstra and colleagues, 2011](https://papers.nips.cc/paper_files/paper/2011/file/86e8f7ab32cfd12577bc2619bc635690-Paper.pdf): TPE reverse conditioning/EI. [Li and colleagues, Hyperband](https://jmlr.org/papers/volume18/16-558/16-558.pdf): the bracket allocation rules. Their algorithms, our discrete reference and current ordinary APIs have separately stated scopes.
- [ISLP authors' resources](https://www.statlearning.com/resources-python) and [The Elements of Statistical Learning authors' page](https://hastie.su.domains/ElemStatLearn/main.html): canonical treatment and chapter/reference navigation. ESL chapter 7 covers model assessment and selection, including cross-validation and the bootstrap.
- [Palmer Penguins creators](https://allisonhorst.github.io/palmerpenguins/): data context, original collection/citation and CC0 licensing. The lesson's offline CSV and its provenance note are in [Setup and files](setup-and-files.md).

The useful habit is to keep the observation, choice and claim connected. A legal split makes that connection possible; the full report makes it inspectable.
