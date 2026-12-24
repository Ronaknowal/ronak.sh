"""Do vectors learned without labels help when only a few texts have labels?"""
import collections
import glob
import json

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegressionCV
from sklearn.naive_bayes import ComplementNB

from news_corpus import Corpus, load_news, unit


def text_vectors(texts, vectors, corpus):
    """Average of a text's word vectors, with frequent words counting less."""
    weight = 1e-3 / (1e-3 + corpus.share)
    out = np.zeros((len(texts), vectors.shape[1]), np.float32)
    for row, text in enumerate(texts):
        ids = [corpus.id[w] for w in text if w in corpus.id]
        if ids:
            out[row] = weight[ids] @ vectors[ids]
    return unit(out)


def triples(text):
    return {tuple(text[i:i + 3]) for i in range(len(text) - 2)}


def has_near_copy(tests, trains, at_least=0.5):
    """True where a training text shares at least half of all three-word runs with the test text."""
    wanted, where = [triples(t) for t in tests], collections.defaultdict(list)
    for i, runs in enumerate(wanted):
        for run in runs:
            where[run].append(i)
    found = np.zeros(len(tests), bool)
    for text in trains:
        runs = triples(text)
        shared = collections.Counter(i for run in runs for i in where.get(run, ()))
        for i, n in shared.items():
            found[i] |= n / (len(wanted[i]) + len(runs) - n) >= at_least
    return found


def tuned():
    """Logistic regression; its strength is chosen by cross-validation inside the labelled texts."""
    return LogisticRegressionCV(Cs=[0.1, 1, 10, 100], cv=4, max_iter=2000)


if __name__ == "__main__":
    texts, y = load_news()
    tests, y_test = load_news("test")
    corpus = Corpus(texts)
    copied = has_near_copy(tests, texts)
    print(f"{len(tests):,} test texts, {copied.mean():.1%} have a near-copy in the training texts")

    # Ten draws of labelled texts for each size, the same number from every topic.
    picks = {}
    for labels in (40, 200, 1000):
        for draw in range(10):
            rng = np.random.default_rng(draw)
            picks[labels, draw] = np.concatenate([rng.choice(np.nonzero(y == c)[0], labels // 4, replace=False) for c in range(4)])
    used = np.unique(np.concatenate(list(picks.values())))            # only these need a vector
    place = {i: row for row, i in enumerate(used)}
    chosen = [texts[i] for i in used]

    tfidf_all = TfidfVectorizer(analyzer=lambda t: t, sublinear_tf=True, min_df=5).fit(texts)
    wide, wide_test = tfidf_all.transform(texts), tfidf_all.transform(tests)
    svd = TruncatedSVD(100, random_state=0).fit(wide)
    dense = {"TF-IDF + SVD": (unit(svd.transform(wide[used])), unit(svd.transform(wide_test)))}
    files = {"counts + SVD words": ["vectors/svd-w5.npz"], "skip-gram": sorted(glob.glob("vectors/skipgram-*.npz")),
             "GloVe": sorted(glob.glob("vectors/glove-*.npz"))}
    for name, paths in files.items():
        for i, path in enumerate(paths):
            z = np.load(path)
            W = unit(z["W"] + z["U"] if name == "GloVe" else z["W"])
            dense[name, i] = text_vectors(chosen, W, corpus), text_vectors(tests, W, corpus)
    W = unit(np.random.default_rng(0).normal(size=(len(corpus.words), 100)))
    dense["random vectors"] = text_vectors(chosen, W, corpus), text_vectors(tests, W, corpus)

    saved = []
    for labels in (40, 200, 1000):
        scores = collections.defaultdict(list)
        for draw in range(10):
            pick, answers = picks[labels, draw], {}
            rows = [place[i] for i in pick]
            own = TfidfVectorizer(analyzer=lambda t: t, sublinear_tf=True).fit([texts[i] for i in pick])
            few, few_test = own.transform([texts[i] for i in pick]), own.transform(tests)
            answers["TF-IDF, labelled texts only"] = tuned().fit(few, y[pick]).predict(few_test)
            answers["naive Bayes, labelled texts only"] = ComplementNB().fit(few, y[pick]).predict(few_test)
            answers["TF-IDF, weights from all texts"] = tuned().fit(wide[pick], y[pick]).predict(wide_test)
            for key, (train, test) in dense.items():
                if isinstance(key, tuple) and key[1] != draw % len(files[key[0]]):
                    continue                                          # draw 0 uses seed 0, draw 1 seed 1, ...
                name = key[0] if isinstance(key, tuple) else key
                answers[name] = tuned().fit(train[rows], y[pick]).predict(test)
            for name, answer in answers.items():
                right = answer == y_test
                scores[name].append((right.mean(), right[~copied].mean()))
        print(f"\n{labels} labelled texts{'':<14}all test texts   no near-copy   lowest and highest of 10 draws")
        best = np.array(scores["skip-gram"])[:, 0]
        for name, values in scores.items():
            values = np.array(values)
            print(f"{name:<34}{values[:, 0].mean():.3f}{'':<12}{values[:, 1].mean():.3f}          "
                  f"{values[:, 0].min():.3f} {values[:, 0].max():.3f}   skip-gram ahead by {(best - values[:, 0]).min():+.3f} to {(best - values[:, 0]).max():+.3f}", flush=True)
            saved.append(dict(labels=labels, method=name, all=values[:, 0].tolist(), clean=values[:, 1].tolist()))
    json.dump(saved, open("vectors/classify.json", "w"), default=float)
