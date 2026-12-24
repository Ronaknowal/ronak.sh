"""Do the names give the relation away? A model that sees only the two names and their types, on the first training world.

pairs left out: a pair's sentences are all in training or all in the test part. sentences left out: pairs may be in both.
"""
import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression

import giveaways as G
import pairs as P
import worlds as W

rows = W.make_world([w for w in W.load_wordings() if w["part"] == "train"], **P.TRAIN_WORLD)
right = np.array([[r in x["said"] for r in W.RELATIONS] for x in rows])
types = np.array([W.TYPE_PAIRS.index(x["types"]) for x in rows])


def seen(row, names):
    out = {"types=" + "-".join(row["types"]): 1.0}
    if names:
        a, b = W.asked(row)
        out |= {f"first={a}": 1.0, f"second={b}": 1.0, f"pair={a}|{b}": 1.0}
        out |= {f"first word={w}": 1.0 for w in a.split()} | {f"second word={w}": 1.0 for w in b.split()}
    return out


rng = np.random.default_rng(7)
key = np.array([abs(r["pair"]) for r in rows])
by_pair = (rng.permutation(key.max() + 1) % 5)[key]
by_sentence = rng.permutation(len(rows)) % 5
for split, folds in (("pairs left out", by_pair), ("sentences left out", by_sentence)):
    for arm in ("types only", "names only"):
        x = DictVectorizer().fit_transform([seen(r, arm == "names only") for r in rows])
        p = np.zeros(right.shape)
        for j, r in enumerate(W.RELATIONS):
            mine = types == W.TYPE_PAIRS.index(W.TYPES[r])
            for k in range(5):
                a, b = mine & (folds != k), mine & (folds == k)
                p[b, j] = LogisticRegression(C=1.0, max_iter=2000).fit(x[a], right[a, j]).predict_proba(x[b])[:, 1]
        c = G.best(p, right)
        print(f"{split:18} {arm:11} F1 {G.f1((p >= c) & (p > 0), right):.2f}   ranking {G.ranking(p, right, rows).mean():.2f}")
