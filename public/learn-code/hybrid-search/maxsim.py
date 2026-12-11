"""Late-interaction scoring (MaxSim) from scratch on token vectors.

ColBERT keeps one vector per token. A document's score for a query is the sum,
over query tokens, of the best cosine similarity with any document token.
This programme uses the token vectors of all-MiniLM-L6-v2, a model trained for
pooled sentence vectors, not for late interaction; it demonstrates the
computation and how to evaluate it, not ColBERT's trained quality.

Needs saved-results/dense_scores.json. Run: python maxsim.py
"""
import json

import torch
from sentence_transformers import SentenceTransformer

from fusion import channel_rankings, convex, ids_only
from hs_data import HERE, document_text, load_corpus, load_queries
from rerank import choose_alpha
from retrieval_metrics import evaluate

MODEL = "sentence-transformers/all-MiniLM-L6-v2"


def token_vectors(model, text):
    """Unit-length contextual vectors for every token except [CLS] and [SEP]."""
    out = model.encode(text, output_value="token_embeddings", convert_to_tensor=True)
    tokens = model.tokenizer.convert_ids_to_tokens(model.tokenizer(text)["input_ids"])
    keep = [i for i, t in enumerate(tokens) if t not in ("[CLS]", "[SEP]")]
    vectors = torch.nn.functional.normalize(out[keep], dim=-1)
    return [tokens[i] for i in keep], vectors


def maxsim(query_vectors, doc_vectors):
    """Similarity matrix (query tokens x document tokens), row maxima, their sum."""
    sim = query_vectors @ doc_vectors.T
    best = sim.max(dim=1)
    return sim, best.values, best.indices, float(best.values.sum())


def main():
    corpus, queries = load_corpus(), load_queries()
    model = SentenceTransformer(MODEL, device="cpu")
    doc_tokens = {d["id"]: token_vectors(model, document_text(d)) for d in corpus}

    # One worked pair for the lesson's matrix drawing.
    q_tokens, q_vecs = token_vectors(model, "hlc-agent eating too much RAM")
    d_tokens, d_vecs = token_vectors(model, "hlc-agent memory use grows steadily when debug logging is left on.")
    sim, best, where, total = maxsim(q_vecs, d_vecs)
    print("query tokens   :", q_tokens)
    print("document tokens:", d_tokens)
    for token, value, index in zip(q_tokens, best.tolist(), where.tolist()):
        print(f"  {token:<8} best match {d_tokens[index]!r:<12} cosine {value:.3f}")
    print(f"  MaxSim score = {total:.3f}")

    lists = channel_rankings()
    alpha = choose_alpha(lists)
    runs = {}
    for q in queries:
        shortlist = ids_only(convex(*lists[q["id"]], alpha=alpha))
        _, qv = token_vectors(model, q["text"])
        head = sorted(shortlist[:20], key=lambda d: -maxsim(qv, doc_tokens[d][1])[3])
        runs[q["id"]] = head + shortlist[20:]
    print(f"\nMaxSim reranking of the fused top 20 (convex alpha = {alpha})")
    for split in ("validation", "test"):
        m = evaluate(runs, load_queries(split))
        print(f"  {split:<10} recall@5 {m['recall']:.3f}   MRR@10 {m['mrr']:.3f}   nDCG@10 {m['ndcg']:.3f}")

    with open(HERE / "saved-results" / "maxsim_example.json", "w", encoding="utf-8") as handle:
        json.dump({"query_tokens": q_tokens, "doc_tokens": d_tokens,
                   "similarity": sim.round(decimals=3).tolist(), "total": round(total, 3)}, handle)


if __name__ == "__main__":
    main()
