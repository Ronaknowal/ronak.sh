"""Read the news texts, remove copies, and build a constructed second language from other articles."""
import collections
import html
import re
import sys

import numpy as np
import pandas as pd
from huggingface_hub import hf_hub_download

REVISION = "eb185aade064a813bc0b7f42de02595523103ca4"  # the exact version of the data set
WORDS = re.compile(r"[a-z]+")


def words_of(text):
    """Repair broken signs, drop tags, lower the case, keep runs of the letters a to z."""
    text = text.replace("\\", " ").replace("#39;", "'").replace("quot;", '"').replace("#36;", "$")
    text = re.sub(r"&lt;.*?&gt;|<[^>]*>", " ", text)
    words = WORDS.findall(re.sub(r"'s\b", " ", html.unescape(text).lower()))
    return [sys.intern(w) for w in words]                  # one copy of each word in memory


def near_copies(rows, run=5, share=0.5):
    """True for a text that has half or more of its 5-word runs in earlier texts."""
    seen, copy = set(), np.zeros(len(rows), bool)
    for i, words in enumerate(rows):
        runs = {hash(tuple(words[k:k + run])) for k in range(max(1, len(words) - run + 1))}
        copy[i] = len(runs & seen) >= share * len(runs)
        seen |= runs
    return copy


def load_news():
    """Three groups of articles that never mix: a pool for training, development rows, test rows."""
    path = hf_hub_download("fancyzhx/ag_news", "data/train-00000-of-00001.parquet",
                           repo_type="dataset", revision=REVISION)
    table = pd.read_parquet(path)
    order = np.random.default_rng(9).permutation(len(table))
    rows = [words_of(t) for t in table.text.to_numpy()[order]]
    topic = table.label.to_numpy()[order]
    good = ~near_copies(rows) & np.array([len(r) >= 5 for r in rows])
    part = {"pool": range(0, 110_000), "dev": range(110_000, 112_000), "test": range(112_000, 120_000)}
    return {name: ([rows[i] for i in span if good[i]], topic[[i for i in span if good[i]]])
            for name, span in part.items()}


class Language:
    """The word list of one language. A twin hides every word behind a number drawn at random."""

    def __init__(self, texts, size, rng=None):
        count = collections.Counter(w for t in texts for w in t)
        symbol = {w: w for w in count}
        if rng is not None:                      # ties in frequency are broken by the symbol, not the spelling
            symbol = dict(zip(sorted(count), rng.permutation(len(count))))
        self.words = sorted(count, key=lambda w: (-count[w], symbol[w]))[:size]
        self.id = {w: i for i, w in enumerate(self.words)}

    def numbers(self, texts):
        return [[self.id.get(w, -1) for w in t] for t in texts]


def random_order(texts, rng):
    """Deal all words out again: same words, same lengths, no real neighbours."""
    flat = np.array([w for t in texts for w in t], dtype=object)
    rng.shuffle(flat)
    cut = np.cumsum([len(t) for t in texts])[:-1]
    return [list(t) for t in np.split(flat, cut)]
