"""Lexical vectors shared by every retriever in this bundle.

Real systems usually embed text with a neural model. These TF-IDF vectors keep the
programmes offline and exactly reproducible; they match words, not meanings.
"""
import math
import re
from collections import Counter

STOP = set("a an and the of to in on for its it is was by that which who what with from "
           "each this before after until at as be are".split())


def terms(text):
    """Lower-case word stems: drop stopwords and a plural or verb 's' on longer words."""
    out = []
    for word in re.findall(r"[a-z0-9]+", text.lower()):
        if word in STOP:
            continue
        if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
            word = word[:-1]
        out.append(word)
    return out


class TfIdf:
    """Smoothed TF-IDF with unit-length vectors: idf = ln((1 + N) / (1 + df)) + 1."""

    def __init__(self, docs):
        self.ids = list(docs)
        counts = {i: Counter(terms(docs[i])) for i in self.ids}
        df = Counter(t for c in counts.values() for t in c)
        n = len(self.ids)
        self.idf = {t: math.log((1 + n) / (1 + d)) + 1 for t, d in df.items()}
        self.vectors = {i: self._unit(counts[i]) for i in self.ids}

    def _unit(self, count):
        v = {t: c * self.idf[t] for t, c in count.items() if t in self.idf}
        norm = math.sqrt(sum(x * x for x in v.values())) or 1.0
        return {t: x / norm for t, x in v.items()}

    def rank(self, query):
        """All document ids with cosine similarity to the query, best first (ties by id)."""
        q = self._unit(Counter(terms(query)))
        scores = {i: sum(w * self.vectors[i].get(t, 0.0) for t, w in q.items()) for i in self.ids}
        return sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))


def words(text):
    """Budget unit used throughout: whitespace-separated words, not model tokens."""
    return len(text.split())
