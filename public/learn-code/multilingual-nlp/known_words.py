"""How many known word pairs does it take to carry a topic classifier into a constructed second language?

python known_words.py --choose    settings, chosen with texts of language A only
python known_words.py --score     every condition on the test rows; saves answers.npz
python known_words.py --table     the tables, from answers.npz alone
"""
import os
os.environ.update(OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1")
import itertools
import json
import sys

import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import svds
from sklearn.feature_selection import chi2
from sklearn.linear_model import LogisticRegression

from news_twin import Language, load_news, random_order

PAIRS, WRONG, LABELS = (0, 20, 50, 100, 300, 600), (0, 25, 50, 75, 100), (20, 100, 500, 2000)
TEXTS = (("real", 30000), ("real", 5000), ("real", 1000), ("random", 30000))      # word order and articles in B
SPLITS, DRAWS = 5, 5


# --- the method ---------------------------------------------------------------------------
def unit(x):
    return x / np.maximum(np.linalg.norm(x, axis=1, keepdims=True), 1e-9)


def word_vectors(numbers, size, window, length):
    """Count neighbours, keep the surprise (positive PMI), shorten each row with an SVD."""
    a, b = [], []
    flat = np.array([i for t in numbers for i in t + [-1] * window])   # texts never touch
    for gap in range(1, window + 1):
        left, right = flat[:-gap], flat[gap:]
        both = (left >= 0) & (right >= 0)
        a += [left[both], right[both]]
        b += [right[both], left[both]]
    a, b = np.concatenate(a), np.concatenate(b)
    table = csr_matrix((np.ones(len(a)), (a, b)), shape=(size, size)).tocoo()
    row, col = np.bincount(a, minlength=size), np.bincount(b, minlength=size) ** 0.75
    pmi = np.log(table.data * col.sum() / (row[table.row] * col[table.col]))
    keep = pmi > 0
    pmi = csr_matrix((pmi[keep], (table.row[keep], table.col[keep])), shape=(size, size))
    u, s, _ = svds(pmi, k=length, v0=np.ones(size))
    return (u * np.sqrt(s))[:, ::-1]                       # strongest direction first


def centred(x):
    """Length 1 for every word, then the mean of the language becomes the zero point."""
    x = unit(x)
    return unit(x - x.mean(0))


def rotation(b_rows, a_rows):
    """The turn (or mirror) that brings the listed B words closest to their partners in A."""
    u, _, vt = np.linalg.svd(b_rows.T @ a_rows)
    return u @ vt


def presence(numbers, size):
    """One row per text, one column per word: 1 if the text contains the word."""
    cells = [(i, w) for i, t in enumerate(numbers) for w in set(t) if w >= 0]
    i, w = np.array(cells).T
    return csr_matrix((np.ones(len(i)), (i, w)), shape=(len(numbers), size))


def text_vectors(words, x):
    return unit(words @ x)


def fit(x, y, penalty, weight=None):
    return LogisticRegression(C=penalty, max_iter=2000).fit(x, y, sample_weight=weight)


# --- one split into A and B ---------------------------------------------------------------
class Split:
    """All parts of one split. `twin` texts and labels are language B; nothing in B is spelled out."""

    def __init__(self, a_text, b_text, a_lab, a_y, targets, size, window, length, seed, order="real"):
        rng = np.random.default_rng([seed, 77])
        full = Language(b_text, size, rng)
        if order == "random":
            b_text = random_order(b_text, rng)
        self.a, self.b = Language(a_text, size), Language(b_text, size, np.random.default_rng([seed, 77]))
        self.size, self.y = size, a_y
        self.xa = centred(word_vectors(self.a.numbers(a_text), size, window, length))
        self.xb = centred(word_vectors(self.b.numbers(b_text), size, window, length))
        self.lab = presence(self.a.numbers(a_lab), size)
        self.target_a = [presence(self.a.numbers(t), size) for t in targets]
        self.target_b = [presence(self.b.numbers(t), size) for t in targets]
        self.known = [w for w in full.words if w in self.a.id]     # words that can be on the list

    def pairs(self, n, draw, wrong=0):
        """The first n words of a random list, with their partners. A share of the partners is wrong."""
        rng = np.random.default_rng([draw, 5])
        return self.numbered(rng.permutation(self.known), n, wrong, rng)

    def picked(self, n, how):
        """A list made on purpose: the most frequent words, or those that tell A's topics apart best."""
        words = self.known
        if how == "telling":
            score = chi2(self.lab, self.y)[0]
            words = sorted(words, key=lambda w: -score[self.a.id[w]])
        return self.numbered(words, n)

    def numbered(self, words, n, wrong=0, rng=None):
        listed = [w for w in words if w in self.b.id][:n]
        b = np.array([self.b.id[w] for w in listed], int)
        a = np.array([self.a.id[w] for w in listed], int)
        bad = round(n * wrong / 100)
        if bad:
            a[:bad] = (a[:bad] + rng.integers(1, self.size, bad)) % self.size
        return b, a

    def bridge(self, b, a):
        """B's word vectors, brought into A's space. Without pairs they stay as they are."""
        return self.xb @ rotation(self.xb[b], self.xa[a]) if len(b) else self.xb


def listed_words(split, b, a, penalty, target):
    """The rival: a classifier that sees only the listed words."""
    model = fit(split.lab[:, a], split.y, penalty)
    return model.predict(split.target_b[target][:, b])


def rank_groups(size, width):
    """Word k of the frequency list goes into group k // width."""
    k = np.arange(size)
    return csr_matrix((np.ones(size), (k, k // width)), shape=(size, size // width + 1))


def lengths(texts):
    n = np.minimum([len(t) for t in texts], 99) // 5
    return np.eye(20)[n]


# --- choosing the settings inside A -------------------------------------------------------
def draw_split(pool, seed):
    """30,000 articles for A, 30,000 others for B, 4,000 labelled in A, 2,000 labelled in B."""
    rows, topic = pool
    o = np.random.default_rng([seed, 1]).permutation(len(rows))
    cut = np.split(o[:66_000], [30_000, 60_000, 64_000])
    return [([rows[i] for i in c], topic[c]) for c in cut]


def choose():
    news = load_news()
    print("articles kept:", {k: len(v[0]) for k, v in news.items()})
    (a_text, _), _, (a_lab, a_y), _ = draw_split(news["pool"], 0)
    dev, dev_y = news["dev"]
    half, best = len(a_text) // 2, []                      # the second half of A plays the twin
    for size, window in itertools.product((1000, 2000, 4000), (2, 5, 10)):
        s = Split(a_text[:half], a_text[half:], a_lab, a_y, [dev], size, window, 200, seed=100)
        whole = s.xa, s.xb
        for length in (50, 100, 200):
            s.xa, s.xb = (centred(x[:, :length]) for x in whole)
            for penalty in (0.1, 1, 10, 100):
                model = fit(text_vectors(s.lab, s.xa), a_y, penalty)
                score = np.mean([model.score(text_vectors(s.target_b[0], s.bridge(*s.pairs(100, d))), dev_y) for d in range(DRAWS)])
                best.append((round(score, 4), size, window, length, penalty))
        print("size", size, "window", window, "best so far", max(best), flush=True)
    top = max(best)
    s = Split(a_text[:half], a_text[half:], a_lab, a_y, [dev], top[1], top[2], top[3], seed=100)
    pens = (0.01, 0.03, 0.1, 0.3, 1, 3, 10)
    rival = max((round(np.mean([np.mean(listed_words(s, *s.pairs(100, d), c, 0) == dev_y) for d in range(DRAWS)]), 4), c) for c in pens)
    ranks = max((round(fit(s.lab @ g, a_y, c).score(s.target_b[0] @ g, dev_y), 4), w, c)
                for w in (1, 5, 20, 50, 100) for g in [rank_groups(top[1], w)] for c in pens)
    words = max((round(fit(s.lab, a_y, c).score(s.target_a[0], dev_y), 4), c) for c in pens)
    # A few labels in the pretend twin: 100 of them, alone and added to A's labels.
    few, own = {}, text_vectors(s.target_b[0], s.xb)
    for c in pens + (100,):                                # tuned on the first 1,000 development rows, scored on the rest
        few["words", c] = np.mean([fit(s.target_b[0][k:k + 100], dev_y[k:k + 100], c).score(s.target_b[0][1000:], dev_y[1000:]) for k in range(0, 500, 100)])
        few["vectors", c] = np.mean([fit(own[k:k + 100], dev_y[k:k + 100], c).score(own[1000:], dev_y[1000:]) for k in range(0, 500, 100)])
    alone = max((round(v, 4), *k) for k, v in few.items())
    a_x, both = text_vectors(s.lab, s.xa), []
    for w in (1, 5, 20, 80):
        got = []
        for d in range(DRAWS):
            b_x, k = text_vectors(s.target_b[0], s.bridge(*s.pairs(100, d))), slice(100 * d, 100 * d + 100)
            m = fit(np.vstack([a_x, b_x[k]]), np.r_[a_y, dev_y[k]], top[4], np.r_[np.ones(len(a_y)), np.full(100, w)])
            got.append(m.score(b_x[1000:], dev_y[1000:]))
        both.append((round(np.mean(got), 4), w))
    out = dict(size=top[1], window=top[2], length=top[3], penalty=top[4], rival_penalty=rival[1], rank_width=ranks[1],
               rank_penalty=ranks[2], word_penalty=words[1], few_kind=alone[1], few_penalty=alone[2], few_weight=max(both)[1])
    print("rotation", top, "| listed words", rival, "| ranks", ranks, "| all words", words, "| labels alone", alone, "| both", max(both))
    json.dump(out, open("settings.json", "w"), indent=1)
    json.dump(dict(rotation=sorted(best, reverse=True), both=both, few=[[*k, round(v, 4)] for k, v in few.items()]), open("choice.json", "w"))


# --- scoring ------------------------------------------------------------------------------
def score():
    c = json.load(open("settings.json"))
    news = load_news()
    test, y = news["test"]
    said, partner = {}, []                                 # condition -> predictions, splits x draws x articles
    def note(key, split, draw, answer):
        said.setdefault(key, np.full((SPLITS, DRAWS, len(y)), -1, np.int8))[split, draw] = answer
    for k in range(SPLITS):
        (a_text, _), (b_text, _), (a_lab, a_y), (b_lab, b_y) = draw_split(news["pool"], k)
        for order, amount in TEXTS:
            s = Split(a_text, b_text[:amount], a_lab, a_y, [test, b_lab], c["size"], c["window"], c["length"], k, order)
            model = fit(text_vectors(s.lab, s.xa), a_y, c["penalty"])
            carry = lambda b, a: model.predict(text_vectors(s.target_b[0], s.bridge(b, a)))
            main = (order, amount) == TEXTS[0]
            for n, d in itertools.product(PAIRS, range(DRAWS)):
                b, a = s.pairs(n, d)
                note(f"rotation|{order}|{amount}|{n}", k, d, carry(b, a))
                if n:
                    note(f"listed|{order}|{amount}|{n}", k, d, listed_words(s, b, a, c["rival_penalty"], 0))
                if main and n:                             # is the nearest A word the true partner?
                    free = np.array([i for i, w in enumerate(s.b.words) if w in s.a.id and i not in set(b)])
                    near = np.argsort(-s.bridge(b, a)[free] @ s.xa.T, 1)[:, :10]
                    true = np.array([s.a.id[s.b.words[i]] for i in free])[:, None]
                    partner.append((k, d, n, float((near[:, :1] == true).mean()), float((near == true).any(1).mean())))
            if not main:
                continue
            for how, n in itertools.product(("frequent", "telling"), PAIRS[1:]):
                b, a = s.picked(n, how)
                note(f"{how}|rotation|{n}", k, 0, carry(b, a))
                note(f"{how}|listed|{n}", k, 0, listed_words(s, b, a, c["rival_penalty"], 0))
            for share, d in itertools.product(WRONG, range(DRAWS)):
                b, a = s.pairs(300, d, share)
                note(f"wrong|rotation|{share}", k, d, carry(b, a))
                note(f"wrong|listed|{share}", k, d, listed_words(s, b, a, c["rival_penalty"], 0))
            g = rank_groups(s.size, c["rank_width"])
            once = {"ranks": fit(s.lab @ g, a_y, c["rank_penalty"]).predict(s.target_b[0] @ g),
                    "length": fit(lengths(a_lab), a_y, 1).predict(lengths(test)),
                    "most common topic": np.full(len(y), np.bincount(a_y).argmax()),
                    "translated": model.predict(text_vectors(s.target_a[0], s.xa)),
                    "translated words": fit(s.lab, a_y, c["word_penalty"]).predict(s.target_a[0])}
            for key, answer in once.items():
                note(key, k, 0, answer)
            for n, d in itertools.product(LABELS, range(DRAWS)):
                pick = np.random.default_rng([k, d, 6]).permutation(len(b_y))[:n]
                rows, own = s.target_b, [text_vectors(t, s.xb) for t in s.target_b]
                view = rows if c["few_kind"] == "words" else own
                note(f"labels|{n}", k, d, fit(view[1][pick], b_y[pick], c["few_penalty"]).predict(view[0]))
                moved = [text_vectors(t, s.bridge(*s.pairs(100, d))) for t in s.target_b]
                m = fit(np.vstack([text_vectors(s.lab, s.xa), moved[1][pick]]), np.r_[a_y, b_y[pick]], c["penalty"],
                        np.r_[np.ones(len(a_y)), np.full(n, c["few_weight"])])
                note(f"both|{n}", k, d, m.predict(moved[0]))
        print("split", k + 1, "of", SPLITS, "done", flush=True)
    saved = {}
    for key, answer in said.items():                       # how many draws got each article right, per split
        used = (answer[0] >= 0).all(1)
        saved[key] = (answer[:, used] == y).sum(1).astype(np.uint8)
        saved["draws|" + key] = used.sum()
        saved["topics|" + key] = np.array([[(answer[:, used][:, :, y == t] == a).mean() for a in range(4)] for t in range(4)])
    np.savez_compressed("answers.npz", topic=y.astype(np.int8), partner=np.array(partner), **saved)


# --- tables -------------------------------------------------------------------------------
def table():
    f = np.load("answers.npz")
    y, names = f["topic"], [k[6:] for k in f.files if k.startswith("draws|")]
    right = {k: f[k] / f["draws|" + k] for k in names}     # splits x articles: share of the draws that were right
    rng = np.random.default_rng(3)
    sample = rng.integers(0, len(y), (1000, len(y)))       # test articles drawn again; the five splits stay fixed
    def line(label, r):
        means = r.mean(1)
        print(f"{label:<34} {100 * r.mean():5.1f}   splits {100 * means.min():5.1f} to {100 * means.max():5.1f}")
    def lead(label, one, two):
        gap = one - two
        low, high = np.quantile(gap.mean(0)[sample].mean(1), [0.025, 0.975])
        print(f"{label:<34} {100 * gap.mean():+6.1f}  [{100 * low:+.1f}, {100 * high:+.1f}]  {100 * gap.mean(1).min():+.1f} to {100 * gap.mean(1).max():+.1f}")
    print(f"{len(y):,} test articles, topics {np.bincount(y).tolist()}\n")
    for k in names:
        line(k, right[k])
    print("\nlead over the listed words, in points (95% interval over test articles; lowest and highest split)")
    for order, amount in TEXTS:
        for n in PAIRS[1:]:
            lead(f"{order:<7}{amount:>6} articles {n:>4} pairs", right[f"rotation|{order}|{amount}|{n}"], right[f"listed|{order}|{amount}|{n}"])
    for how, n in itertools.product(("frequent", "telling"), PAIRS[1:]):
        lead(f"{how:<9} words, a list of {n:>4}", right[f"{how}|rotation|{n}"], right[f"{how}|listed|{n}"])
    print("\nlead of 100 pairs and A's labels over B's labels alone, then the same with B's labels added")
    for n in LABELS:
        lead(f"{n:>5} labels in B: pairs alone", right["rotation|{}|{}|100".format(*TEXTS[0])], right[f"labels|{n}"])
        lead(f"{n:>5} labels in B: both", right[f"both|{n}"], right[f"labels|{n}"])
    print("\nnearest A word is the true partner, unlisted words only")
    p = f["partner"]
    for n in PAIRS[1:]:
        some = p[p[:, 2] == n]
        print(f"{n:>4} pairs: first {100 * some[:, 3].mean():5.1f}%   among the first ten {100 * some[:, 4].mean():5.1f}%")
    print("\nby topic, 300 pairs (rows: true topic; columns: answer; %)")
    for name, row in zip("world sport business science".split(), f["topics|rotation|{}|{}|300".format(*TEXTS[0])]):
        print(f"{name:<9}", " ".join(f"{100 * v:5.1f}" for v in row))


if __name__ == "__main__":
    {"--choose": choose, "--score": score, "--table": table}[sys.argv[1]]()
