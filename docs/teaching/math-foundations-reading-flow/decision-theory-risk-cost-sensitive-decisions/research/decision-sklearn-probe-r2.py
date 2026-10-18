"""Design probe for the Decision Theory library route (research evidence, not lesson code).

Question: why does cost-aware threshold tuning pick a threshold far from the derived 1/8?
Part 1 uses make_classification (cluster structure plus flip_y label noise, so logistic
regression is misspecified) and prints a reliability table around the threshold.
Part 2 is a control: data generated from a logistic model, where the probabilities are
well specified, so tuning should land near 1/8 and class weight 7 should mostly shift the
intercept by about log 7.
Requires scikit-learn >= 1.6 (FrozenEstimator). Run outside the repository's public tree:
python -B decision-sklearn-probe-r2.py
"""
import sys

sys.dont_write_bytecode = True
import numpy as np
import sklearn
from sklearn.datasets import make_classification
from sklearn.frozen import FrozenEstimator
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import make_scorer
from sklearn.model_selection import FixedThresholdClassifier, TunedThresholdClassifierCV, train_test_split


def item_loss(y_true, y_pred):
    """Mean loss per item: quarantine (1) costs 10, releasing a fault costs 80."""
    y_true, y_pred = np.asarray(y_true), np.asarray(y_pred)
    return float(np.mean(np.where(y_pred == 1, 10.0, 80.0 * y_true)))


loss_scorer = make_scorer(item_loss, greater_is_better=False)


def compare(label, X, y):
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.5, stratify=y, random_state=0)
    base = LogisticRegression(max_iter=1000).fit(X_train, y_train)
    scores = base.predict_proba(X_test)[:, 1]
    fixed = FixedThresholdClassifier(FrozenEstimator(base), threshold=0.125).fit(X_train, y_train)
    default = FixedThresholdClassifier(FrozenEstimator(base)).fit(X_train, y_train)
    tuned = TunedThresholdClassifierCV(LogisticRegression(max_iter=1000), scoring=loss_scorer, cv=5, thresholds=200).fit(X_train, y_train)
    weighted = LogisticRegression(max_iter=1000, class_weight={0: 1, 1: 7}).fit(X_train, y_train)
    print(f"== {label}: n={len(y)}, fault rate {y.mean():.4f}")
    print("  held-out mean loss: default 0.5 =", round(item_loss(y_test, default.predict(X_test)), 4),
          "| fixed 0.125 =", round(item_loss(y_test, fixed.predict(X_test)), 4),
          "| tuned =", round(item_loss(y_test, tuned.predict(X_test)), 4),
          "| class_weight 1:7 at 0.5 =", round(item_loss(y_test, weighted.predict(X_test)), 4))
    print("  tuned best_threshold_ =", round(float(tuned.best_threshold_), 4))
    print("  reliability near the threshold (held-out):")
    for lo, hi in ((0.05, 0.10), (0.10, 0.15), (0.15, 0.20), (0.20, 0.30)):
        mask = (scores >= lo) & (scores < hi)
        if mask.sum():
            print(f"    scores [{lo:.2f},{hi:.2f}): n={mask.sum()}, mean score {scores[mask].mean():.3f}, fault rate {y_test[mask].mean():.3f}")
    agree = np.mean(weighted.predict(X_test) == fixed.predict(X_test))
    print("  intercept shift from class weight 7:", round(float(weighted.intercept_[0] - base.intercept_[0]), 4),
          "(log 7 =", round(float(np.log(7)), 4), "); max coefficient change:",
          round(float(np.max(np.abs(weighted.coef_ - base.coef_))), 4), "; decision agreement with 1/8 rule:", round(float(agree), 4))


print("sklearn", sklearn.__version__, "numpy", np.__version__)
X, y = make_classification(n_samples=4000, n_features=6, n_informative=4, weights=[0.9, 0.1], random_state=0)
compare("make_classification (misspecified for logistic regression)", X, y)

rng = np.random.default_rng(0)
X2 = rng.normal(size=(40000, 4))
logit = -2.6 + X2 @ np.array([1.0, -0.8, 0.6, 0.4])
y2 = (rng.random(40000) < 1 / (1 + np.exp(-logit))).astype(int)
compare("logistic data (well specified)", X2, y2)
