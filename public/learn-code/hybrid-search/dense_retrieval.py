"""Dense retrieval with a bi-encoder (sentence-transformers/all-MiniLM-L6-v2).

Documents are encoded once; each question is encoded at query time and
compared with every document vector by cosine similarity (the vectors are
unit length, so cosine is a dot product). Saves the full question-by-document
similarity table and a two-dimensional projection used by the lesson's drawing.

Run: python dense_retrieval.py
"""
import json
from pathlib import Path

import numpy as np
from sentence_transformers import SentenceTransformer

from hs_data import HERE, document_text, load_corpus, load_queries

MODEL = "sentence-transformers/all-MiniLM-L6-v2"
OUT = HERE / "saved-results"


def main():
    corpus, queries = load_corpus(), load_queries()
    model = SentenceTransformer(MODEL, device="cpu")
    doc_vecs = model.encode([document_text(d) for d in corpus], normalize_embeddings=True)
    query_vecs = model.encode([q["text"] for q in queries], normalize_embeddings=True)
    print("document matrix:", doc_vecs.shape, doc_vecs.dtype, "| query matrix:", query_vecs.shape)

    similarity = query_vecs @ doc_vecs.T          # cosine, shape (questions, documents)
    for q, row in zip(queries, similarity):
        if q["id"] in ("q01", "q03", "q21", "q25"):
            top = np.argsort(-row, kind="stable")[:3]
            print(f"\n{q['id']} {q['text']!r}")
            for i in top:
                print(f"  {corpus[i]['id']}  {row[i]:.3f}  {corpus[i]['title']}")

    # Two principal directions of the document vectors, for a flat picture.
    centre = doc_vecs.mean(axis=0)
    _, _, vt = np.linalg.svd(doc_vecs - centre, full_matrices=False)
    project = lambda m: ((m - centre) @ vt[:2].T).round(4).tolist()

    OUT.mkdir(exist_ok=True)
    with open(OUT / "dense_scores.json", "w", encoding="utf-8") as handle:
        json.dump({
            "model": MODEL,
            "documents": [d["id"] for d in corpus],
            "queries": [q["id"] for q in queries],
            "cosine": similarity.round(6).tolist(),
            "doc_xy": project(doc_vecs),
            "query_xy": project(query_vecs),
        }, handle)
    print("\nsaved", (OUT / "dense_scores.json").relative_to(HERE).as_posix())


if __name__ == "__main__":
    main()
