"""Rerank the fused shortlist with a cross-encoder and measure how quality and
latency change with the shortlist size K.

The fused list is the convex combination chosen on validation in fusion.py.
For each K the cross-encoder reorders the top K fused documents; positions
after K keep their fused order. Timings are wall-clock on this machine's CPU
and change from run to run.

Needs saved-results/dense_scores.json. Run: python rerank.py
"""
import json
import statistics
import time

import torch
from sentence_transformers import CrossEncoder, SentenceTransformer

from bm25_scratch import BM25Index
from fusion import channel_rankings, convex, ids_only, run
from hs_data import HERE, document_text, load_corpus, load_queries, tokenize
from retrieval_metrics import evaluate

RERANKER = "cross-encoder/ms-marco-MiniLM-L-6-v2"
DEPTHS = [1, 2, 3, 5, 8, 10, 15, 20, 30, 40, 50]
REPEATS = 5


def choose_alpha(lists):
    validation = load_queries("validation")
    alphas = [a / 20 for a in range(21)]
    # Highest validation nDCG@10; ties go to the alpha closest to 0.5.
    return max(alphas, key=lambda a: (run("convex", lists, validation, alpha=a)["ndcg"], -abs(a - 0.5)))


def rerank(model, question, shortlist, texts):
    scores = model.predict([(question, texts[doc]) for doc in shortlist], batch_size=64)
    order = sorted(range(len(shortlist)), key=lambda i: (-float(scores[i]), i))
    return [shortlist[i] for i in order]


def fastest_ms(fn):
    """Fastest of REPEATS runs: the least disturbed by other work on the machine."""
    times = []
    for _ in range(REPEATS):
        start = time.perf_counter()
        fn()
        times.append(1000 * (time.perf_counter() - start))
    return min(times)


def main():
    torch.set_num_threads(4)
    corpus, queries = load_corpus(), load_queries()
    texts = {d["id"]: document_text(d) for d in corpus}
    lists = channel_rankings()
    alpha = choose_alpha(lists)
    fused = {q["id"]: ids_only(convex(*lists[q["id"]], alpha=alpha)) for q in queries}
    model = CrossEncoder(RERANKER, device="cpu")
    print(f"fusion: convex alpha = {alpha}; reranker: {RERANKER}; torch threads = {torch.get_num_threads()}")

    # The cross-encoder scores each pair on its own, so score the fused top 50
    # once per question; reranking the top K sorts the first K of those scores.
    scores = {}
    for q in queries:
        shortlist = fused[q["id"]][:max(DEPTHS)]
        values = model.predict([(q["text"], texts[d]) for d in shortlist], batch_size=64)
        scores[q["id"]] = dict(zip(shortlist, (float(v) for v in values)))

    example = "q33"
    head = fused[example][:20]
    print(f"\n{example} {next(q['text'] for q in queries if q['id'] == example)!r}")
    print("  fused top 5:   ", head[:5])
    print("  reranked top 5:", sorted(head, key=lambda d: (-scores[example][d], head.index(d)))[:5])

    result = {"alpha": alpha, "depths": DEPTHS, "validation": {}, "test": {}, "latency_ms": {}}
    for depth in DEPTHS:
        runs = {}
        for q in queries:
            head = fused[q["id"]][:depth]
            head = sorted(head, key=lambda d: (-scores[q["id"]][d], head.index(d)))
            runs[q["id"]] = head + fused[q["id"]][depth:]
        for split in ("validation", "test"):
            result[split][depth] = evaluate(runs, load_queries(split))

    # Time each stage on the validation questions: the fastest of REPEATS runs
    # per question, then the median across questions.
    timed = load_queries("validation")
    index = BM25Index([tokenize(texts[d["id"]]) for d in corpus])
    encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
    stage = {"bm25": [], "dense query": [], "fusion": []}
    for q in timed:
        stage["bm25"].append(fastest_ms(lambda: index.score(tokenize(q["text"]))))
        stage["dense query"].append(fastest_ms(lambda: encoder.encode([q["text"]], normalize_embeddings=True)))
        stage["fusion"].append(fastest_ms(lambda: convex(*lists[q["id"]], alpha=alpha)))
    result["stages_ms"] = {name: statistics.median(v) for name, v in stage.items()}
    for depth in DEPTHS:
        per_question = [fastest_ms(lambda: rerank(model, q["text"], fused[q["id"]][:depth], texts)) for q in timed]
        result["latency_ms"][depth] = statistics.median(per_question)

    print("\nStage medians (ms):", {k: round(v, 2) for k, v in result["stages_ms"].items()})
    print("\n   K  rerank ms   validation nDCG@10  recall@5    test nDCG@10  recall@5  MRR@10")
    for depth in DEPTHS:
        v, t = result["validation"][depth], result["test"][depth]
        print(f"  {depth:>2}  {result['latency_ms'][depth]:8.1f}   {v['ndcg']:17.3f}  {v['recall']:8.3f}"
              f"   {t['ndcg']:13.3f}  {t['recall']:8.3f}  {t['mrr']:6.3f}")
    with open(HERE / "saved-results" / "rerank_depth.json", "w", encoding="utf-8") as handle:
        json.dump(result, handle, indent=1)


if __name__ == "__main__":
    main()
