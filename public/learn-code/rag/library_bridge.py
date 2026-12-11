"""The same retrieval steps with ordinary libraries: rank_bm25, sentence-transformers'
semantic_search and CrossEncoder.rank, and a FAISS flat index.

Run: python library_bridge.py
Tested with rank_bm25 0.2.2, sentence-transformers 6.0.0 and faiss-cpu 1.15.0.
"""
import math

import faiss
import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import CrossEncoder, SentenceTransformer, util

from rag_common import BM25, by_section, index_text, load_corpus, load_questions, rank, terms

docs = load_corpus()
questions = [q for q in load_questions() if q["evidence"]]
chunks = [c for d in docs for c in by_section(d)]
texts = [index_text(c) for c in chunks]

# 1. BM25. Same tokens and the same k1 and b; the libraries differ in their IDF.
ours = BM25(texts, k1=1.5, b=0.75)
library = BM25Okapi([terms(t) for t in texts], k1=1.5, b=0.75)
same_top5 = same_order = 0
for q in questions:
    a = rank(ours.scores(q["question"]))
    b = rank(list(library.get_scores(terms(q["question"]))))
    same_top5 += set(a[:5]) == set(b[:5])
    same_order += a[:5] == b[:5]
print(f"BM25: same top-5 set for {same_top5} of {len(questions)} questions, same top-5 order for {same_order}")
n = len(texts)
for term in ("the", "returns", "rl-204"):
    df = sum(term in tf for tf in ours.tf)
    raw = math.log((n - df + 0.5) / (df + 0.5))
    print(f"  '{term}' in {df} of {n} chunks: Lucene IDF {ours.idf[term]:.3f}, "
          f"rank_bm25 IDF {library.idf[term]:.3f} (raw log ratio {raw:.3f})")

# 2. Dense search: semantic_search is the matrix product and top-k of section 4.
encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
C = encoder.encode(texts, normalize_embeddings=True, convert_to_tensor=True)
Q = encoder.encode([q["question"] for q in questions], normalize_embeddings=True, convert_to_tensor=True)
hits = util.semantic_search(Q, C, top_k=5)
manual = np.argsort(-(Q.numpy() @ C.numpy().T), axis=1, kind="stable")[:, :5]
agree = sum([h["corpus_id"] for h in hits[i]] == list(manual[i]) for i in range(len(questions)))
print(f"\nsemantic_search: same top 5 as the NumPy product for {agree} of {len(questions)} questions")

index = faiss.IndexFlatIP(C.shape[1])
index.add(C.numpy())
scores, ids = index.search(Q.numpy(), 5)
gap = np.max(np.abs(scores - np.sort(Q.numpy() @ C.numpy().T, axis=1)[:, ::-1][:, :5]))
print(f"FAISS IndexFlatIP: same top 5 for {sum((ids == manual).all(1))} of {len(questions)}; "
      f"largest score difference {gap:.1e}")

# 3. Reranking: CrossEncoder.rank scores (question, chunk) pairs jointly.
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")
q = next(x for x in questions if x["id"] == "q09")
candidates = [int(i) for i in manual[questions.index(q)]]
ranked = reranker.rank(q["question"], [texts[i] for i in candidates])
print(f"\n{q['question']}")
for r in ranked:
    c = chunks[candidates[r["corpus_id"]]]
    print(f"  {r['score']:7.3f}  {c['doc']} / {c['text'].splitlines()[0]}")
