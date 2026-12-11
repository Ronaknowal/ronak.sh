"""Embed every question in faq_pairs.json with a sentence encoder; save embeddings.json.

Run: python embed_queries.py
Needs sentence-transformers (tested with 6.0.0) and the all-MiniLM-L6-v2 weights
(about 90 MB; downloaded from the Hugging Face Hub on first use unless already cached).
The other semantic programmes read embeddings.json and need only NumPy.
"""
import json

from sentence_transformers import SentenceTransformer

MODEL = "sentence-transformers/all-MiniLM-L6-v2"
data = json.load(open("faq_pairs.json", encoding="utf-8"))
texts = [s["question"] for s in data["stored"]] + [q["question"] for q in data["queries"]]

model = SentenceTransformer(MODEL, device="cpu")
# normalize_embeddings=True returns unit vectors, so a dot product is the cosine similarity.
vectors = model.encode(texts, normalize_embeddings=True, batch_size=64)
print(f"{len(texts)} questions -> vectors of shape {vectors.shape}, dtype {vectors.dtype}")

rounded = [[round(float(x), 6) for x in v] for v in vectors]
n_stored = len(data["stored"])
out = {"model": MODEL, "dimension": int(vectors.shape[1]),
       "stored": rounded[:n_stored], "queries": rounded[n_stored:]}
with open("embeddings.json", "w", encoding="utf-8") as f:
    json.dump(out, f)
print("saved embeddings.json (6 decimal places)")
