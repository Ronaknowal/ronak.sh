"""BM25 from scratch: an inverted index, two IDF variants and a scorer that
touches only the documents in the query terms' posting lists.

Run: python bm25_scratch.py
"""
import math
from collections import Counter, defaultdict

from hs_data import document_text, load_corpus, tokenize


class BM25Index:
    def __init__(self, documents, k1=1.2, b=0.75, idf="lucene"):
        """documents: list of token lists. idf: 'lucene' or 'rsj'."""
        self.k1, self.b, self.idf_kind = k1, b, idf
        self.doc_len = [len(tokens) for tokens in documents]
        self.n_docs = len(documents)
        self.avgdl = sum(self.doc_len) / self.n_docs
        # Inverted index: term -> list of (document number, term frequency).
        self.postings = defaultdict(list)
        for doc_id, tokens in enumerate(documents):
            for term, tf in sorted(Counter(tokens).items()):
                self.postings[term].append((doc_id, tf))

    def idf(self, term):
        n = len(self.postings.get(term, ()))
        ratio = (self.n_docs - n + 0.5) / (n + 0.5)
        # Robertson-Sparck Jones: negative once a term is in more than half
        # the documents. Lucene adds 1 inside the log, so it stays positive.
        return math.log(ratio) if self.idf_kind == "rsj" else math.log(1 + ratio)

    def term_weight(self, tf, doc_len):
        """Saturating, length-normalised term frequency."""
        norm = self.k1 * (1 - self.b + self.b * doc_len / self.avgdl)
        return tf * (self.k1 + 1) / (tf + norm)

    def score(self, query_tokens):
        """Return {document number: score} for documents sharing a query term.
        A term repeated in the query counts once per occurrence."""
        scores = defaultdict(float)
        for term in query_tokens:
            weight = self.idf(term)
            for doc_id, tf in self.postings.get(term, ()):
                scores[doc_id] += weight * self.term_weight(tf, self.doc_len[doc_id])
        return dict(scores)

    def search(self, query_tokens, k=10):
        ranked = sorted(self.score(query_tokens).items(), key=lambda item: (-item[1], item[0]))
        return ranked[:k]


MINI = [
    "E-1047 overcurrent: the fuse trips.",
    "Replace the fuse. Use the correct fuse rating; a wrong fuse trips again.",
    "The encoder cable carries the encoder signal to the controller.",
    "Check the fuse, the cable and the supply before you restart the controller "
    "after a fault, and write the fault in the log.",
]


def trace_mini():
    docs = [tokenize(text) for text in MINI]
    query = tokenize("fuse trips the controller")
    print("Mini corpus:", [len(d) for d in docs], "tokens; avgdl =", f"{sum(map(len, docs)) / len(docs):.2f}")
    for kind in ("lucene", "rsj"):
        index = BM25Index(docs, idf=kind)
        print(f"\nIDF = {kind}, k1 = 1.2, b = 0.75")
        for term in query:
            n = len(index.postings.get(term, ()))
            print(f"  {term:<11} n = {n}  idf = {index.idf(term):+.3f}  postings = {index.postings.get(term, [])}")
        for doc_id, value in index.search(query, k=4):
            print(f"  m{doc_id + 1}  score = {value:+.3f}")


def search_knowledge_base(questions):
    corpus = load_corpus()
    index = BM25Index([tokenize(document_text(d)) for d in corpus])
    for question in questions:
        print(f"\nQuery: {question!r} -> tokens {tokenize(question)}")
        hits = index.search(tokenize(question), k=3)
        if not hits:
            print("  no document shares a token with the query")
        for doc_id, value in hits:
            print(f"  {corpus[doc_id]['id']}  {value:6.3f}  {corpus[doc_id]['title']}")


if __name__ == "__main__":
    trace_mini()
    search_knowledge_base(["TX-4891-C firmware rollback", "my badge no longer opens the building door"])
