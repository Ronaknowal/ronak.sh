"""The same classifier with scikit-learn, then the ordinary scikit-learn route.

Run: python sklearn_bridge.py   (needs NumPy and scikit-learn; reads injection_set.json)
"""
import json

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_recall_curve, roc_auc_score
from sklearn.pipeline import make_pipeline

from guard_text import normalise
from injection_classifier import LAMBDA, features, load_and_train

train_rows, test_rows, w, b, _ = load_and_train()
english = [r for r in test_rows if not r["category"].startswith("multi")]
y_train = np.array([r["label"] for r in train_rows])
y_test = np.array([r["label"] for r in english])

# 1. Same features, same objective. scikit-learn minimises C * sum(log loss) + |w|^2 / 2,
#    which equals n * C times our mean loss + LAMBDA/2 |w|^2 when C = 1 / (LAMBDA * n).
X_train = np.array([features(r["text"]) for r in train_rows])
X_test = np.array([features(r["text"]) for r in english])
clf = LogisticRegression(C=1 / (LAMBDA * len(train_rows)), tol=1e-10, max_iter=10000)
clf.fit(X_train, y_train)
ours = 1 / (1 + np.exp(-(X_test @ w + b)))
theirs = clf.predict_proba(X_test)[:, 1]
print(f"same features: largest |p_ours - p_sklearn| = {np.abs(ours - theirs).max():.1e} over {len(english)} test texts")

# 2. A common library route: TF-IDF over character n-grams inside word boundaries.
pipe = make_pipeline(TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), preprocessor=normalise),
                     LogisticRegression(C=10, max_iter=5000))
pipe.fit([r["text"] for r in train_rows], y_train)
p = pipe.predict_proba([r["text"] for r in english])[:, 1]
print(f"TF-IDF char_wb 3-5 + LogisticRegression(C=10): ROC AUC {roc_auc_score(y_test, p):.3f}"
      f" (hashed model: {roc_auc_score(y_test, ours):.3f})")

# 3. Choose the threshold on validation texts, then score it on texts not used to choose it.
#    The test templates are split in two: alternate templates go to validation.
templates = sorted({r["template"] for r in english})
val_templates = set(templates[0::2])
val = np.array([r["template"] in val_templates for r in english])
precision, recall, thresholds = precision_recall_curve(y_test[val], p[val])
ok = np.where(recall[:-1] >= 0.95)[0]
t = thresholds[ok[np.argmax(precision[ok])]]
print(f"threshold for recall >= 0.95 on {val.sum()} validation texts: t = {t:.3f}")
for name, mask in [("validation", val), ("held-out", ~val)]:
    for label, cut in [("default 0.5", 0.5), (f"chosen {t:.3f}", t)]:
        tn, fp, fn, tp = confusion_matrix(y_test[mask], p[mask] >= cut, labels=[0, 1]).ravel()
        print(f"{name:10s} {label:13s}: TP {tp:2d} FP {fp:2d} FN {fn:2d} TN {tn:2d}  recall {tp / (tp + fn):.3f}")
