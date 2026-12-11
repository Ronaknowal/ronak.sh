"""Compare four retrievers on the labelled questions: BM25, dense, hybrid (RRF) and
hybrid followed by a cross-encoder reranker.

Run: python retrieve_eval.py
Needs sentence-transformers with the all-MiniLM-L6-v2 and ms-marco-MiniLM-L-6-v2 weights.
Writes ranks.json, which the retrieval figures on the lesson page read.
"""
import json
import time

import numpy as np
from sentence_transformers import CrossEncoder, SentenceTransformer

from rag_common import (BM25, bootstrap_interval, by_section, evidence_spans, group_ranks, index_text,
                        load_corpus, load_questions, ndcg_at, rank, recall_at, reciprocal_rank,
                        relevance, rrf)

RERANK_DEPTH = 20
docs = load_corpus()
by_id = {d["id"]: d for d in docs}
all_questions = load_questions()
questions = [q for q in all_questions if q["evidence"]]
chunks = [c for d in docs for c in by_section(d)]
texts = [index_text(c) for c in chunks]

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")
chunk_vectors = encoder.encode(texts, normalize_embeddings=True, batch_size=64)
bm25 = BM25(texts)
timing = {"embed query": [], "dense search": [], "BM25 search": [], "fusion": [], "rerank 20": []}


def retrieve(question):
    """Four rankings of chunk indices for one question, timing each stage."""
    t0 = time.perf_counter()
    q = encoder.encode([question], normalize_embeddings=True)[0]
    t1 = time.perf_counter()
    dense = rank(list(chunk_vectors @ q))
    t2 = time.perf_counter()
    lexical = rank(bm25.scores(question))
    t3 = time.perf_counter()
    hybrid = rrf([lexical, dense])
    t4 = time.perf_counter()
    head = hybrid[:RERANK_DEPTH]
    scores = reranker.predict([(question, texts[i]) for i in head])
    reranked = [head[j] for j in np.argsort(-scores, kind="stable")] + hybrid[RERANK_DEPTH:]
    t5 = time.perf_counter()
    for key, dt in zip(timing, (t1 - t0, t2 - t1, t3 - t2, t4 - t3, t5 - t4)):
        timing[key].append(1000 * dt)
    return {"BM25": lexical, "dense": dense, "hybrid (RRF)": hybrid, "hybrid + rerank": reranked}


per_method = {}
for q in questions:
    groups = evidence_spans(q, by_id)
    rel = relevance(chunks, groups)
    for method, ranking in retrieve(q["question"]).items():
        m = per_method.setdefault(method, {"first": [], "r1": [], "r3": [], "r5": [], "r10": [], "rr": [], "ndcg": []})
        first = group_ranks(ranking, rel, len(groups))
        m["first"].append(first)
        for k in (1, 3, 5, 10):
            m[f"r{k}"].append(recall_at(first, k))
        m["rr"].append(reciprocal_rank(first))
        m["ndcg"].append(ndcg_at(ranking, rel, len(groups), 10))

print(f"{len(chunks)} chunks (one per section, title prefixed); {len(questions)} answerable questions\n")
print(f"{'method':<17}{'R@1':>6}{'R@3':>6}{'R@5':>6}{'R@10':>6}{'MRR':>7}{'nDCG@10':>9}   95% interval: R@5, MRR")
for method, m in per_method.items():
    lo5, hi5 = bootstrap_interval(m["r5"])
    lor, hir = bootstrap_interval(m["rr"])
    print(f"{method:<17}" + "".join(f"{np.mean(m[k]):>6.3f}" for k in ("r1", "r3", "r5", "r10"))
          + f"{np.mean(m['rr']):>7.3f}{np.mean(m['ndcg']):>9.3f}   [{lo5:.2f}, {hi5:.2f}], [{lor:.2f}, {hir:.2f}]")

print("\nQuestions whose evidence is not in the dense top 5:")
for q, first in zip(questions, per_method["dense"]["first"]):
    if recall_at(first, 5) < 1:
        print(f"  {q['id']} {q['kind']:<11} ranks {first}  {q['question']}")

# Can the best dense score tell an unanswerable question from an answerable one?
best = {q["id"]: float(np.max(chunk_vectors @ encoder.encode([q["question"]], normalize_embeddings=True)[0]))
        for q in all_questions}
answerable = sorted(best[q["id"]] for q in questions)
print("\nBest dense similarity: answerable questions range "
      f"{answerable[0]:.3f}-{answerable[-1]:.3f} (median {np.median(answerable):.3f}); unanswerable:")
for q in all_questions:
    if not q["evidence"]:
        below = sum(s < best[q["id"]] for s in answerable)
        print(f"  {best[q['id']]:.3f}  above {below} of {len(answerable)} answerable  {q['question']}")

print("\nMean time per question on this CPU (ms): "
      + ", ".join(f"{k} {np.mean(v):.1f}" for k, v in timing.items()))

examples = {}
for qid in ("q10", "q44"):
    q = next(x for x in questions if x["id"] == qid)
    rel = relevance(chunks, evidence_spans(q, by_id))
    qv = encoder.encode([q["question"]], normalize_embeddings=True)[0]
    sets = {"BM25": bm25.scores(q["question"]), "dense": list(chunk_vectors @ qv)}
    examples[qid] = {name: [{"chunk": f"{chunks[i]['doc']}#{chunks[i]['text'].split(chr(10))[0]}",
                             "score": round(float(s[i]), 3), "relevant": bool(rel[i])}
                            for i in rank(s)[:5]] for name, s in sets.items()}
    print(f"\n{qid}: {q['question']}")
    for name, top in examples[qid].items():
        print(f"  {name:<6}" + "; ".join(f"{t['chunk']} {t['score']}{' *' if t['relevant'] else ''}" for t in top[:3]))

with open("ranks.json", "w", encoding="utf-8") as f:
    json.dump({"questions": [{"id": q["id"], "kind": q["kind"], "question": q["question"]} for q in questions],
               "chunks": len(chunks),
               "first": {m: v["first"] for m, v in per_method.items()},
               "examples": examples}, f, separators=(",", ":"))
print("\nsaved ranks.json")
