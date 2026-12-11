"""The same learned router with scikit-learn, checked against the from-scratch version.

scikit-learn's LogisticRegression with its default L2 penalty (C = 1.0) minimises the
objective that learned_router.fit_logistic minimises, so the two should agree.

Run:  python router_sklearn.py     (needs numpy and scikit-learn)
"""
import numpy as np
import sklearn
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from learned_router import FEATURES, fit_logistic, raw_features, sigmoid, standardiser
from routing_data import load

train, test = load("train"), load("test")
X_train = np.array([raw_features(r) for r in train])
y_train = np.array([r["small_correct"] for r in train])
X_test = np.array([raw_features(r) for r in test])

model = make_pipeline(StandardScaler(), LogisticRegression(C=1.0))
model.fit(X_train, y_train)
clf = model[-1]
p_lib = model.predict_proba(X_test)[:, 1]          # column 1 is the class "small model right"

scale = standardiser(train)
w, b = fit_logistic([scale(r) for r in train], [r["small_correct"] for r in train])
p_own = np.array([sigmoid(b + sum(wi * xi for wi, xi in zip(w, scale(r)))) for r in test])

print(f"scikit-learn {sklearn.__version__}, numpy {np.__version__}")
print(f"intercept  library {clf.intercept_[0]:+.4f}   from scratch {b:+.4f}")
for name, a, c in zip(FEATURES, clf.coef_[0], w):
    print(f"{name:18s} library {a:+.4f}   from scratch {c:+.4f}")
print(f"largest probability difference on the test half: {np.max(np.abs(p_lib - p_own)):.2e}")
for theta in (0.5, 0.7):
    same = np.mean((p_lib < theta) == (p_own < theta))
    print(f"theta = {theta}: the two routers make the same choice for {same:.1%} of test requests")
