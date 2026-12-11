"""Turn text into unit vectors: tokens -> encoder -> token vectors -> mean pooling -> normalise.

Run: python embed_corpus.py   (after build_corpus.py)
Needs torch, transformers and sentence-transformers (tested with 2.6.0, 5.5.4, 6.0.0) and the
all-MiniLM-L6-v2 weights, about 90 MB, downloaded on first use unless already cached.
Writes vectors.npz (float16) so the other programmes need only NumPy (and FAISS for one).
"""
import json

import numpy as np
import torch
from sentence_transformers import SentenceTransformer
from transformers import AutoModel, AutoTokenizer

MODEL = "sentence-transformers/all-MiniLM-L6-v2"
data = json.load(open("stdlib_docs.json", encoding="utf-8"))
test = data["pairs"]["test"]

# 1. The mechanism by hand, for one query.
tokenizer = AutoTokenizer.from_pretrained(MODEL)
encoder = AutoModel.from_pretrained(MODEL).eval()


def embed_by_hand(texts, pooling="mean"):
    batch = tokenizer(texts, padding=True, truncation=True, max_length=256, return_tensors="pt")
    with torch.no_grad():
        tokens = encoder(**batch).last_hidden_state            # (batch, tokens, 384)
    if pooling == "cls":
        pooled = tokens[:, 0]                                  # the [CLS] position only
    else:
        mask = batch["attention_mask"].unsqueeze(-1).float()   # 1 for real tokens, 0 for padding
        pooled = (tokens * mask).sum(1) / mask.sum(1)          # average over real tokens
    return torch.nn.functional.normalize(pooled, dim=-1).numpy()


example = next(i for i, r in enumerate(test) if r["module"].endswith("saxutils.py") and r["name"] == "escape")
query = test[example]["query"]
pieces = tokenizer.tokenize(query)
print(f"query: {query}")
print(f"{len(pieces)} word pieces: {pieces}")
with torch.no_grad():
    batch = tokenizer([query], return_tensors="pt")
    hidden = encoder(**batch).last_hidden_state
print(f"encoder output: {tuple(hidden.shape)} = (batch, tokens incl. [CLS] and [SEP], dimensions)")
v = embed_by_hand([query])[0]
print(f"after mean pooling and normalising: shape {v.shape}, length {np.linalg.norm(v):.4f}")

# Its cosine with four passages: its own, two near-twins from the same module, one unrelated.
names = {(r["module"], r["name"]): i for i, r in enumerate(test)}
for key in [("xml/sax/saxutils.py", "escape"), ("xml/sax/saxutils.py", "unescape"),
            ("xml/sax/saxutils.py", "quoteattr"), ("email/_parseaddr.py", "quote")]:
    row = test[names[key]]
    print(f"  cosine {float(embed_by_hand([row['passage']])[0] @ v):.3f}  {key[1]:<9} {row['passage'][:60]}...")

# 2. The library route gives the same vector.
model = SentenceTransformer(MODEL, device="cpu")
print(f"SentenceTransformer modules: {[type(m).__name__ for m in model]}; max_seq_length {model.max_seq_length}")
lib = model.encode([query], normalize_embeddings=True)[0]
print(f"library vs by hand: cosine {float(lib @ v):.6f}, largest difference {np.abs(lib - v).max():.1e}")

# 3. Pooling matters: retrieve each test passage from its summary line, mean vs CLS pooling.
queries = [r["query"] for r in test]
passages = [r["passage"] for r in test]
for pooling in ("mean", "cls"):
    Q = np.vstack([embed_by_hand(queries[i:i + 64], pooling) for i in range(0, len(queries), 64)])
    P = np.vstack([embed_by_hand(passages[i:i + 64], pooling) for i in range(0, len(passages), 64)])
    rank = (Q @ P.T > (Q * P).sum(1, keepdims=True)).sum(1)   # how many passages beat the right one
    print(f"{pooling:>4} pooling: right passage first for {np.mean(rank == 0):.1%} of {len(test)} test "
          f"queries, in the top 10 for {np.mean(rank < 10):.1%}")

# 4. Encode everything once and save as float16.
enc = lambda texts: model.encode(texts, normalize_embeddings=True, batch_size=64).astype(np.float16)
arrays = {"docs": enc([d["text"] for d in data["docs"]])}
for split, rows in data["pairs"].items():
    arrays[f"{split}_query"] = enc([r["query"] for r in rows])
    arrays[f"{split}_passage"] = enc([r["passage"] for r in rows])
np.savez_compressed("vectors.npz", **arrays)
print()
print("saved vectors.npz:", ", ".join(f"{k} {v.shape[0]:,}" for k, v in arrays.items()))
