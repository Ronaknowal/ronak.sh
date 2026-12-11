"""Recall@k, reciprocal rank and nDCG@k for one ranked list, from scratch.

ranked: document ids, best first.  relevant: {document id: grade}, grade >= 1.
Run: python retrieval_metrics.py   (checks nDCG against scikit-learn)
"""
import math


def recall_at_k(ranked, relevant, k):
    """Share of the relevant documents that appear in the first k results."""
    found = sum(1 for doc in ranked[:k] if doc in relevant)
    return found / len(relevant)


def reciprocal_rank(ranked, relevant, k=10):
    """1 / rank of the first relevant result within the first k, else 0."""
    for rank, doc in enumerate(ranked[:k], start=1):
        if doc in relevant:
            return 1 / rank
    return 0.0


def dcg(gains):
    """Graded gain discounted by log2(rank + 1); rank 1 is undiscounted."""
    return sum(gain / math.log2(rank + 1) for rank, gain in enumerate(gains, start=1))


def ndcg_at_k(ranked, relevant, k=10):
    """DCG of the first k results divided by the DCG of the ideal ordering."""
    gains = [relevant.get(doc, 0) for doc in ranked[:k]]
    ideal = sorted(relevant.values(), reverse=True)[:k]
    return dcg(gains) / dcg(ideal)


def evaluate(runs, queries, k_recall=5, k_ndcg=10):
    """Mean recall@k, MRR@10 and nDCG@10 over queries. runs: {query id: ranked ids}."""
    totals = {"recall": 0.0, "mrr": 0.0, "ndcg": 0.0}
    for q in queries:
        ranked, relevant = runs[q["id"]], q["relevant"]
        totals["recall"] += recall_at_k(ranked, relevant, k_recall)
        totals["mrr"] += reciprocal_rank(ranked, relevant)
        totals["ndcg"] += ndcg_at_k(ranked, relevant, k_ndcg)
    return {name: value / len(queries) for name, value in totals.items()}


if __name__ == "__main__":
    ranked = ["D7", "D2", "D9", "D4", "D1"]
    relevant = {"D2": 2, "D4": 1, "D8": 1}
    print("recall@5 =", round(recall_at_k(ranked, relevant, 5), 4))
    print("RR       =", round(reciprocal_rank(ranked, relevant), 4))
    print("nDCG@5   =", round(ndcg_at_k(ranked, relevant, 5), 4))
    try:
        from sklearn.metrics import ndcg_score
    except ImportError:
        print("scikit-learn not installed; skipping the library check")
    else:
        ids = sorted(set(ranked) | set(relevant))
        true = [[relevant.get(i, 0) for i in ids]]
        # Give the ranked documents descending scores and the rest zero.
        score = [[len(ranked) - ranked.index(i) if i in ranked else 0 for i in ids]]
        print("scikit-learn ndcg_score(k=5) =", round(ndcg_score(true, score, k=5), 4))
