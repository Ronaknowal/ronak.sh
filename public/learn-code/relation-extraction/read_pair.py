"""Seven ways to answer the same questions, all trained on right labels in the first world. Saves every answer."""
import numpy as np
from scipy.sparse import csr_matrix
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

import learners as L
import questions as Q
import worlds as W


def by_row(features, train, dev, test, scale=False):
    """Logistic model for each relation within its types; C and cut-off by development F1."""
    x, xd, xt = features
    if scale:
        s = StandardScaler().fit(x)
        x, xd, xt = (s.transform(v) for v in (x, xd, xt))
        _, d, vt = np.linalg.svd(x, full_matrices=False)       # same model in the space the training rows span
        x, xd, xt = (v @ vt[d > 1e-5 * d[0]].T for v in (x, xd, xt))
    y, yd, may, mayd, mayt = Q.labels(train), Q.labels(dev), Q.allowed(train), Q.allowed(dev), Q.allowed(test)
    best = None
    for c in L.STRENGTHS:
        pd, pt = np.zeros(yd.shape), np.zeros(mayt.shape)
        for j in range(y.shape[1]):
            m = LogisticRegression(C=c, max_iter=10000, tol=L.TIGHT).fit(x[may[:, j]], y[may[:, j], j])
            pd[:, j], pt[:, j] = m.predict_proba(xd)[:, 1] * mayd[:, j], m.predict_proba(xt)[:, 1] * mayt[:, j]
        cut = Q.choose_cut(pd, yd)
        score = Q.f1(Q.count(pd, yd, cut))
        if best is None or score > best["dev"] + 1e-9:
            best = dict(test=pt, cut=cut, dev=score, C=c)
    return best


def names_seen(row):
    a, b = W.asked(row)
    out = {"types=" + "-".join(row["types"]): 1.0, f"first={a}": 1.0, f"second={b}": 1.0, f"pair={a}|{b}": 1.0}
    return out | {f"first word={w}": 1.0 for w in a.split()} | {f"second word={w}": 1.0 for w in b.split()}


if __name__ == "__main__":
    train, dev, test = Q.world("train"), Q.world("dev"), Q.test_questions()
    at = [L.place(r) for r in test]
    arms = {}
    one = tuple(np.ones((len(r), 1)) for r in (train, dev, test))
    arms["types only"] = by_row(one, train, dev, test)

    cuts = np.unique(np.quantile([Q.gap(r) for r in train], (0.25, 0.5, 0.75)))
    ranges = tuple(np.eye(len(cuts) + 1)[np.searchsorted(cuts, [Q.gap(r) for r in rows], side="left")] for rows in (train, dev, test))
    arms["types and words between"] = by_row(ranges, train, dev, test)
    print("ranges of the gap end at", cuts.astype(int).tolist())

    v = DictVectorizer().fit([names_seen(r) for r in train])
    arms["names only"] = by_row(tuple(csr_matrix(v.transform([names_seen(r) for r in rows])) for rows in (train, dev, test)), train, dev, test)

    known, none = {}, set()
    for w in W.load_wordings():
        if w["part"] == "train":
            k = w["types"], L.words_between(dict(wording=w, swapped=False))
            none.add(k) if not w["labels"] else known.setdefault(k, w["labels"][0])
    p = np.zeros((len(test), len(W.RELATIONS)))
    for i, r in enumerate(test):
        k = r["types"], L.words_between(r)
        if k in known and k not in none:
            p[i, W.RELATIONS.index(known[k])] = 1
    arms["word patterns"] = dict(test=p, cut=0.5, dev=np.nan, C=np.nan)
    print(len(known), "different stretches between names state a relation in training,", len(set(known) & none), "of them also occur without one")

    vectors = np.load(Q.RUNS / "vectors.npz")
    for name, options in (("words", {f"1 to {n}": L.word_features(n) for n in (2, 3)}), ("frozen, names hidden", {"": L.frozen_features(vectors["hidden"])})):
        b = L.choose(options, train, dev, "right")
        arms[name] = dict(test=b["p"][at], cut=b["cut"], dev=b["dev"], C=b["C"])
        print(name, b["option"], end="; ")
    arms["frozen, names shown"] = by_row((vectors["train"], vectors["dev"], vectors["test"]), train, dev, test, scale=True)
    print("\narm, C, cut-off, development F1")
    for name, a in arms.items():
        print(f"  {name:24} {a['C']:6} {a['cut']:.2f} {a['dev']:.3f}")
    np.savez(Q.RUNS / "arms.npz", names=list(arms), cuts=[a["cut"] for a in arms.values()], test=np.stack([a["test"] for a in arms.values()]))
