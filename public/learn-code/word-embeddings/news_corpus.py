"""Read the news texts, split them into words and give every word a number."""
import collections
import html
import re
import sys

import numpy as np
import pandas as pd
from huggingface_hub import hf_hub_download

LETTERS = re.compile(r"[a-z]+")
REVISION = "eb185aade064a813bc0b7f42de02595523103ca4"  # the exact version of the data set


def words_of(text):
    """The recipe: repair broken entities, drop tags, lower the case, keep runs of a-z."""
    text = text.replace("\\", " ").replace("#39;", "'").replace("quot;", '"').replace("#36;", "$")
    text = re.sub(r"&lt;.*?&gt;|<[^>]*>", " ", text)
    text = re.sub(r"'s\b", " ", html.unescape(text).lower())
    return [sys.intern(w) for w in LETTERS.findall(text)]     # one copy of each word in memory


def load_news(split="train"):
    """Lists of words and topic labels. Texts that are equal after the recipe are kept once."""
    path = hf_hub_download("fancyzhx/ag_news", f"data/{split}-00000-of-00001.parquet",
                           repo_type="dataset", revision=REVISION)
    table = pd.read_parquet(path)
    first_seen = {}
    for text, label in zip(table.text, table.label):
        words = words_of(text)
        first_seen.setdefault(" ".join(words), (words, label))
    texts, labels = zip(*first_seen.values())
    return list(texts), np.array(labels)


class Corpus:
    """All texts as one long row of word numbers. Number 0 is the most frequent word."""

    def __init__(self, texts, min_count=5):
        count = collections.Counter(w for t in texts for w in t)
        kept = [(w, n) for w, n in count.items() if n >= min_count]
        kept.sort(key=lambda item: (-item[1], item[0]))
        self.words = [w for w, _ in kept]
        self.id = {w: i for i, w in enumerate(self.words)}
        self.count = np.array([n for _, n in kept], dtype=np.float64)
        self.share = self.count / self.count.sum()
        numbered = [[self.id[w] for w in t if w in self.id] for t in texts]
        self.token = np.array([i for t in numbered for i in t], dtype=np.int64)
        self.text = np.repeat(np.arange(len(numbered)), [len(t) for t in numbered])


def unit(rows):
    """Scale every row to length 1, so that a dot product is a cosine."""
    return rows / np.maximum(np.linalg.norm(rows, axis=1, keepdims=True), 1e-9)


if __name__ == "__main__":
    texts, _ = load_news()
    corpus = Corpus(texts)
    print("texts kept:", f"{len(texts):,}")
    print("words in a row:", f"{len(corpus.token):,}")
    print("different words seen 5 times or more:", f"{len(corpus.words):,}")
    for word in "said coffee nurse".split():
        print(f"{word:>7} number {corpus.id[word]:>6,}  seen {int(corpus.count[corpus.id[word]]):>6,} times")
