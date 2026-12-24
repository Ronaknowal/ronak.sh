"""Logistic models on merged rows: a wording that occurs 40 times is one row with weight 40. The answer is the same."""
import collections
import os
import re

os.environ.setdefault("OMP_NUM_THREADS", "4")

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

import questions as Q
import worlds as W
from check_test import load_test

STRENGTHS = (0.1, 1, 10, 100)
TIGHT = 1e-8          # at the usual 1e-4 some answers still depend on where the solver stops
KEY = [(w["text"], s, w["types"], w["part"]) for w in W.load_wordings() + load_test()
       for s in ((False, True) if w["types"] == ("company", "company") else (False,))]      # same order as vectors.py
AT = {(t, s): i for i, (t, s, *_) in enumerate(KEY)}
PART = np.array([k[3] for k in KEY])
MAY = np.array([[W.TYPES[r] == k[2] for r in W.RELATIONS] for k in KEY])


def place(row):
    return AT[row["wording"]["text"], row["swapped"]]


def into_span(x):
    """Rotate into the space the training wordings span: the same model with fewer numbers."""
    x = x.astype(float)            # single precision is too coarse for the solver
    train = x[PART == "train"]
    size, u = np.linalg.eigh(train @ train.T)
    big = size > 1e-10 * size[-1]
    return x @ (train.T @ u[:, big] / np.sqrt(size[big]))


def word_features(longest):
    """Word runs of the sentence with each name replaced by first or second and its type."""
    texts = []
    for text, swapped, types, _ in KEY:
        a, b = ("firstslot" + types[0], "secondslot" + types[1])
        if swapped:
            a, b = b, a
        texts.append(W.fill(text, a, b, {"{P}": "otherperson", "{C}": "othercompany", "{L}": "othercity"}))
    v = TfidfVectorizer(ngram_range=(1, longest), token_pattern=r"[A-Za-z']+|\d+", sublinear_tf=True)
    v.fit([t for t, p in zip(texts, PART) if p == "train"])
    return into_span(v.transform(texts).toarray())


def frozen_features(vectors):
    """Standardise with the training wordings, then rotate."""
    train = vectors[PART == "train"]
    return into_span((vectors - train.mean(0)) / (train.std(0) + 1e-6))


def weights(rows, key):
    """yes[i, r] and no[i, r]: how many rows of wording i carry label r, and how many do not."""
    yes, no = np.zeros((2, len(KEY), len(W.RELATIONS)))
    for row in rows:
        i = place(row)
        for j, r in enumerate(W.RELATIONS):
            if MAY[i, j]:
                (yes if r in row[key] else no)[i, j] += 1
    return yes, no


def fit(x, yes, no, strength):
    p = np.zeros(yes.shape)
    for j in range(yes.shape[1]):
        a, b = np.flatnonzero(yes[:, j]), np.flatnonzero(no[:, j])
        m = LogisticRegression(C=strength, solver="newton-cholesky", max_iter=200, tol=TIGHT)
        m.fit(np.concatenate([x[a], x[b]]), np.r_[np.ones(len(a)), np.zeros(len(b))], np.r_[yes[a, j], no[b, j]])
        p[:, j] = m.predict_proba(x)[:, 1] * MAY[:, j]
    return p


def tally(p, yes, no, cut):
    hit = p >= cut
    return np.stack([(yes * hit).sum(0), ((yes + no) * hit).sum(0), yes.sum(0)], 1)


def choose_cut(p, yes, no):
    score = [round(Q.f1(tally(p, yes, no, c)), 9) for c in Q.CUTS]
    best = float(min((c for c, s in zip(Q.CUTS, score) if s == max(score)), key=lambda c: abs(c - 0.5)))
    return best, max(score)


def bags(rows):
    """(pair, relation) of the list -> the wordings of the pair's sentences, in order."""
    out = collections.defaultdict(list)
    for row in rows:
        for r in row["listed"]:
            out[row["pair"], W.RELATIONS.index(r)].append(place(row))
    return out


def keep(p, pairs, full, rng=None):
    """yes-weights after keeping one sentence of each listed pair: the best by p, or one at random."""
    yes = np.zeros(MAY.shape)
    for (_, j), at in pairs.items():
        i = at[int(np.argmax(p[at, j]))] if rng is None else at[rng.integers(len(at))]
        yes[i, j] += len(at) if full else 1
    return yes


def learn(x, train, rule, strength, seed=0):
    """rule: right, distant, best, best full weight, random. Returns answers for every wording."""
    yes, no = weights(train, "said" if rule == "right" else "listed")
    if rule == "random":
        yes = keep(None, bags(train), False, np.random.default_rng(seed))
    p = fit(x, yes, no, strength)
    if rule.startswith("best"):
        for _ in range(3):
            p = fit(x, keep(p, bags(train), rule == "best full weight"), no, strength)
    return p


def choose(options, train, dev, rule, seed=0):
    """Pick features and strength on development data with the labels this rule would have. Ties: the first option."""
    yes, no = weights(dev, "said" if rule == "right" else "listed")
    right = weights(dev, "said")
    best = None
    for name, x in options.items():
        for c in STRENGTHS:
            p = learn(x, train, rule, c, seed)
            cut, score = choose_cut(p, yes, no)
            if best is None or score > best["dev"] + 1e-9:
                best = dict(p=p, cut=cut, dev=score, option=name, C=c, right_cut=choose_cut(p, *right)[0])
    return best


def words_between(row):
    """The words between the two names and which name comes first."""
    text = row["wording"]["text"]
    m = re.search(r"\{([AB])\}(.*)\{[AB]\}", text)
    return (m[1] == "A") != row["swapped"], " ".join(re.findall(r"[\w'{}]+|,", m[2].lower()))
