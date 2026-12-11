"""Measure chunking choices on the help centre: how many evidence sentences each choice
splits, and how often the evidence is retrieved.

Run: python chunking.py   (needs sentence-transformers and the all-MiniLM-L6-v2 weights)
Writes chunking_grid.json, which the chunking figure on the lesson page reads.
"""
import json

import numpy as np
from sentence_transformers import SentenceTransformer

from rag_common import (BM25, by_section, evidence_spans, fixed_words, group_ranks, index_text,
                        load_corpus, load_questions, rank, recall_at, relevance, sentence_pack)

BUDGET = 200          # words of retrieved text the prompt can hold
docs = load_corpus()
by_id = {d["id"]: d for d in docs}
questions = [q for q in load_questions() if q["evidence"]]
groups = [evidence_spans(q, by_id) for q in questions]
n_groups = sum(len(g) for g in groups)

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
query_vectors = encoder.encode([q["question"] for q in questions], normalize_embeddings=True)
cache = {}


def embed(texts):
    missing = [t for t in dict.fromkeys(texts) if t not in cache]
    if missing:
        for t, v in zip(missing, encoder.encode(missing, normalize_embeddings=True, batch_size=64)):
            cache[t] = v
    return np.array([cache[t] for t in texts])


def within_budget(ranking, chunks, budget=BUDGET):
    """Best-ranked chunks, in order, until the next one would pass the word budget."""
    chosen, used = [], 0
    for i in ranking:
        n = len(chunks[i]["text"].split())
        if chosen and used + n > budget:
            break
        chosen.append(i)
        used += n
    return chosen


def evaluate(chunks, with_title=True):
    texts = [index_text(c, with_title) for c in chunks]
    vectors, bm25 = embed(texts), BM25(texts)
    split = sum(not any(rel for rel in relevance(chunks, [g])) for gs in groups for g in gs)
    out = {"chunks": len(chunks), "words": round(float(np.mean([len(c["text"].split()) for c in chunks])), 1),
           "split": split, "first": []}
    for name in ("dense", "bm25"):
        at5, budget = [], []
        for qi, q in enumerate(questions):
            scores = vectors @ query_vectors[qi] if name == "dense" else bm25.scores(q["question"])
            ranking = rank(list(scores))
            rel = relevance(chunks, groups[qi])
            first = group_ranks(ranking, rel, len(groups[qi]))
            at5.append(recall_at(first, 5))
            covered = set().union(*(rel[i] for i in within_budget(ranking, chunks)))
            budget.append(len(covered) / len(groups[qi]))
            if name == "dense":
                out["first"].append(first)
        out[f"{name}_recall5"] = round(float(np.mean(at5)), 3)
        out[f"{name}_budget"] = round(float(np.mean(budget)), 3)
    return out


words = sum(len(d["text"].split()) for d in docs)
print(f"{len(docs)} documents, {words:,} words; {len(questions)} answerable questions, "
      f"{n_groups} evidence sentences needed in all\n")

print("Fixed windows of words (dense retrieval, title prefixed)")
print(f"{'size':>5} {'overlap':>8} {'chunks':>7} {'split':>6} {'recall@5':>9} {'recall@200w':>12}")
grid = []
for size in (20, 30, 40, 50, 60, 80, 100, 120, 160, 200):
    for overlap in (0, 10, 20, 30):
        if overlap >= size:
            continue
        r = evaluate([c for d in docs for c in fixed_words(d, size, overlap)])
        grid.append({"size": size, "overlap": overlap, **r})
        print(f"{size:>5} {overlap:>8} {r['chunks']:>7} {r['split']:>6} {r['dense_recall5']:>9.3f} {r['dense_budget']:>12.3f}")

print("\nStrategies (recall@5 and recall within 200 words; dense | BM25)")
whole = [{"doc": d["id"], "title": d["title"], "start": 0, "end": len(d["text"]), "text": d["text"]} for d in docs]
strategies = {
    "sentences packed to 30 words": lambda d: sentence_pack(d, 30),
    "sentences packed to 60 words": lambda d: sentence_pack(d, 60),
    "one chunk per section": by_section,
    "whole document": None,
}
rows = []
for name, chunker in strategies.items():
    chunks = whole if chunker is None else [c for d in docs for c in chunker(d)]
    for with_title in (True, False):
        r = evaluate(chunks, with_title)
        label = f"{name}{', title prefixed' if with_title else ''}"
        rows.append({"strategy": label, **{k: v for k, v in r.items() if k != "first"}})
        print(f"{label:<45} {r['chunks']:>3} chunks, {r['words']:>5} words each  "
              f"{r['dense_recall5']:.3f} {r['dense_budget']:.3f} | {r['bm25_recall5']:.3f} {r['bm25_budget']:.3f}")

tokens = [len(encoder.tokenizer(c["text"])["input_ids"]) for c in whole]
print(f"\nLongest document: {max(tokens)} word pieces; the encoder truncates input at "
      f"{encoder.max_seq_length} word pieces.")

with open("chunking_grid.json", "w", encoding="utf-8") as f:
    json.dump({"budget": BUDGET, "questions": [q["id"] for q in questions], "grid": grid,
               "strategies": rows}, f, separators=(",", ":"))
print("saved chunking_grid.json")
