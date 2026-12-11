"""Fuse a BM25 ranking and a dense ranking: reciprocal rank fusion (RRF) and a
convex combination of min-max normalised scores. Fusion settings are chosen
on the validation questions; the test questions are scored once afterwards.

Needs saved-results/dense_scores.json from dense_retrieval.py.
Run: python fusion.py
"""
import json

from bm25_scratch import BM25Index
from hs_data import HERE, document_text, load_corpus, load_queries, tokenize
from retrieval_metrics import evaluate

DEPTH = 50   # each channel hands its top 50 documents to the fusion step


def top_list(scores, depth=DEPTH):
    """scores: {doc id: score}. Best first; ties broken by document id."""
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))[:depth]


def rrf(rankings, k=60, weights=None):
    """Reciprocal rank fusion: sum over lists of w / (k + rank), rank from 1.
    A document absent from a list gets nothing from that list."""
    weights = weights or [1.0] * len(rankings)
    fused = {}
    for ranking, weight in zip(rankings, weights):
        for rank, (doc, _) in enumerate(ranking, start=1):
            fused[doc] = fused.get(doc, 0.0) + weight / (k + rank)
    return top_list(fused, depth=len(fused))


def min_max(ranking):
    """Map one list's scores onto [0, 1] using that list's own min and max."""
    values = [score for _, score in ranking]
    low, high = min(values), max(values)
    span = high - low or 1.0
    return {doc: (score - low) / span for doc, score in ranking}


def convex(sparse, dense, alpha):
    """alpha * dense + (1 - alpha) * sparse after min-max on each list.
    A document missing from one list scores 0 for that list."""
    s, d = min_max(sparse), min_max(dense)
    fused = {doc: alpha * d.get(doc, 0.0) + (1 - alpha) * s.get(doc, 0.0) for doc in set(s) | set(d)}
    return top_list(fused, depth=len(fused))


def channel_rankings():
    """{question id: (bm25 list, dense list)}, each list [(doc id, score)]."""
    corpus, queries = load_corpus(), load_queries()
    ids = [d["id"] for d in corpus]
    index = BM25Index([tokenize(document_text(d)) for d in corpus])
    with open(HERE / "saved-results" / "dense_scores.json", encoding="utf-8") as handle:
        dense = json.load(handle)
    assert dense["documents"] == ids
    out = {}
    for q, row in zip(queries, dense["cosine"]):
        assert dense["queries"][len(out)] == q["id"]
        bm25 = {ids[i]: s for i, s in index.score(tokenize(q["text"])).items()}
        out[q["id"]] = (top_list(bm25), top_list(dict(zip(ids, row))))
    return out


def ids_only(ranking):
    return [doc for doc, _ in ranking]


def run(method, lists, queries, **setting):
    runs = {}
    for q in queries:
        sparse, dense = lists[q["id"]]
        if method == "bm25":
            fused = sparse
        elif method == "dense":
            fused = dense
        elif method == "rrf":
            fused = rrf([sparse, dense], **setting)
        else:
            fused = convex(sparse, dense, **setting)
        runs[q["id"]] = ids_only(fused)
    return evaluate(runs, queries)


def show(name, metrics):
    print(f"  {name:<26} recall@5 {metrics['recall']:.3f}   MRR@10 {metrics['mrr']:.3f}   nDCG@10 {metrics['ndcg']:.3f}")


def main():
    lists = channel_rankings()
    validation, test = load_queries("validation"), load_queries("test")

    print(f"Validation questions: {len(validation)}")
    best_k = max(range(1, 101), key=lambda k: (run("rrf", lists, validation, k=k)["ndcg"], -abs(k - 60)))
    alphas = [a / 20 for a in range(21)]
    best_alpha = max(alphas, key=lambda a: (run("convex", lists, validation, alpha=a)["ndcg"], -abs(a - 0.5)))
    for k in (1, 10, 60, 100):
        show(f"RRF k={k}", run("rrf", lists, validation, k=k))
    for a in (0.0, 0.3, 0.5, 0.7, 1.0):
        show(f"convex alpha={a}", run("convex", lists, validation, alpha=a))
    print(f"  chosen on validation nDCG@10: RRF k = {best_k}, convex alpha = {best_alpha}")

    print(f"\nTest questions: {len(test)} (scored once with the chosen settings)")
    systems = [("BM25", "bm25", {}), ("dense (MiniLM)", "dense", {}),
               ("RRF k=60", "rrf", {"k": 60}), (f"RRF k={best_k}", "rrf", {"k": best_k}),
               (f"convex alpha={best_alpha}", "convex", {"alpha": best_alpha})]
    for name, method, setting in systems:
        show(name, run(method, lists, test, **setting))
    for kind in ("identifier", "paraphrase", "mixed"):
        subset = [q for q in test if q["type"] == kind]
        print(f"\n  {kind} questions ({len(subset)})")
        for name, method, setting in systems:
            show(name, run(method, lists, subset, **setting))


if __name__ == "__main__":
    main()
