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
