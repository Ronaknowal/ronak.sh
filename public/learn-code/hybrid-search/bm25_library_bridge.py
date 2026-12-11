"""Compare the scratch BM25 with rank_bm25's BM25Okapi on the same tokens.

BM25Okapi uses the Robertson-Sparck Jones IDF and replaces every negative IDF
by epsilon times the mean IDF (epsilon = 0.25 by default); its default k1 is
1.5. The scratch index defaults to Lucene's IDF and k1 = 1.2. With matched k1
and the same IDF values the two scorers agree to floating-point rounding.

Run: python bm25_library_bridge.py
"""
from rank_bm25 import BM25Okapi

from bm25_scratch import MINI, BM25Index
from hs_data import document_text, load_corpus, tokenize


def compare(name, docs, query, labels):
    library = BM25Okapi(docs, k1=1.2, b=0.75)
    scratch = BM25Index(docs, k1=1.2, b=0.75, idf="rsj")
    lib_scores = library.get_scores(query)
    # Give the scratch index the library's floored IDF values for the same terms.
    scratch.idf = lambda term: library.idf.get(term, 0.0)
    ours = scratch.score(query)
    gap = max(abs(lib_scores[i] - ours.get(i, 0.0)) for i in range(len(docs)))
    print(f"{name}: query {query}")
    print("  library IDF :", {t: round(library.idf[t], 3) for t in query if t in library.idf})
    print(f"  largest score difference with the same IDF values: {gap:.2e}")
    lucene = BM25Index(docs, k1=1.2, b=0.75, idf="lucene")
    order_lib = sorted(range(len(docs)), key=lambda i: (-lib_scores[i], i))[:4]
    order_lucene = [i for i, _ in lucene.search(query, k=4)]
    print("  top 4 with BM25Okapi (floored RSJ IDF):", [labels[i] for i in order_lib])
    print("  top 4 with Lucene IDF                  :", [labels[i] for i in order_lucene])


if __name__ == "__main__":
    compare("mini corpus", [tokenize(t) for t in MINI], tokenize("fuse trips the controller"),
            [f"m{i + 1}" for i in range(len(MINI))])
    corpus = load_corpus()
    compare("knowledge base", [tokenize(document_text(d)) for d in corpus],
            tokenize("who can take off another person's padlock"), [d["id"] for d in corpus])
