"""Fine-tune a sentence encoder with InfoNCE, with and without the Matryoshka loss,
then measure retrieval at truncated dimensions.

Run: python finetune_mrl.py   (CPU, 30 to 45 minutes; after build_corpus.py)
Needs torch and sentence-transformers (tested with 2.6.0 and 6.0.0) and the all-MiniLM-L6-v2
weights. Writes truncation.json. Fine-tuned weights are kept in memory only.
Results vary slightly between machines and library versions.
"""
import copy
import json
import random

import numpy as np
import torch
import torch.nn.functional as F
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import MatryoshkaLoss, MultipleNegativesRankingLoss

MODEL = "sentence-transformers/all-MiniLM-L6-v2"
TAU = 0.05                                   # temperature; the library calls 1/TAU = 20 its scale
NEST = [32, 64, 128, 256, 384]               # Matryoshka prefix lengths
DIMS = [16, 32, 64, 128, 256, 384]           # truncations to evaluate
BATCH, EPOCHS, LR = 32, 3, 2e-5

data = json.load(open("stdlib_docs.json", encoding="utf-8"))
train, val, test = (data["pairs"][s] for s in ("train", "val", "test"))
torch.set_num_threads(4)


def embed(model, texts, grad=False):
    """Mean-pooled, unnormalised sentence vectors (the model's Normalize layer is skipped
    so that truncation happens before normalising)."""
    feats = model.tokenize(texts)
    with torch.set_grad_enabled(grad):
        out = model[0](feats)                # transformer: token vectors
        out = model[1](out)                  # pooling: mean over real tokens
    return out["sentence_embedding"]


def info_nce(q, p, dims):
    """Sum over prefix lengths of the in-batch InfoNCE loss on normalised prefixes."""
    total = 0.0
    for m in dims:
        S = F.normalize(q[:, :m], dim=-1) @ F.normalize(p[:, :m], dim=-1).T / TAU
        total = total + F.cross_entropy(S, torch.arange(len(q)))
    return total


def recall(model, rows, dims, k=10):
    """Share of queries whose own passage ranks in the top k among the split's passages."""
    q = embed(model, [r["query"] for r in rows]).numpy()
    p = embed(model, [r["passage"] for r in rows]).numpy()
    result = {}
    for m in dims:
        Q = q[:, :m] / np.linalg.norm(q[:, :m], axis=1, keepdims=True)
        P = p[:, :m] / np.linalg.norm(p[:, :m], axis=1, keepdims=True)
        rank = (Q @ P.T > (Q * P).sum(1, keepdims=True)).sum(1)
        result[m] = {"r1": float(np.mean(rank == 0)), "r10": float(np.mean(rank < k))}
    return result


def fit(nest, seed=0):
    torch.manual_seed(seed)
    random.seed(seed)
    model = SentenceTransformer(MODEL, device="cpu")
    opt = torch.optim.AdamW(model.parameters(), lr=LR)
    best, best_val = None, -1.0
    for epoch in range(1, EPOCHS + 1):
        order = list(range(len(train)))
        random.shuffle(order)
        model.train()
        for start in range(0, len(order) - BATCH + 1, BATCH):
            rows = [train[i] for i in order[start:start + BATCH]]
            q = embed(model, [r["query"] for r in rows], grad=True)
            p = embed(model, [r["passage"] for r in rows], grad=True)
            loss = info_nce(q, p, nest)
            opt.zero_grad()
            loss.backward()
            opt.step()
        model.eval()
        v = recall(model, val, [nest[0], 384])          # choose the epoch on validation only
        score = v[384]["r10"] + v[nest[0]]["r10"]
        small = f", {v[nest[0]]['r10']:.3f} at {nest[0]}" if nest[0] != 384 else ""
        print(f"  epoch {epoch}: last batch loss {loss.item():.3f}; validation recall@10 "
              f"{v[384]['r10']:.3f} at 384 dims{small}", flush=True)
        if score > best_val:
            best, best_val = copy.deepcopy(model.state_dict()), score
    model.load_state_dict(best)
    return model.eval()


# The hand-written loss matches the library's losses on the same batch.
base = SentenceTransformer(MODEL, device="cpu").eval()
rows = train[:BATCH]
feats = [base.tokenize([r["query"] for r in rows]), base.tokenize([r["passage"] for r in rows])]
q, p = embed(base, [r["query"] for r in rows]), embed(base, [r["passage"] for r in rows])
with torch.no_grad():
    mnrl = MultipleNegativesRankingLoss(base, scale=1 / TAU)
    lib_plain = mnrl(feats, None).item()
    lib_mrl = MatryoshkaLoss(base, mnrl, matryoshka_dims=NEST)(feats, None).item()
print(f"one batch of {BATCH}: InfoNCE by hand {info_nce(q, p, [384]).item():.4f}, "
      f"MultipleNegativesRankingLoss {lib_plain:.4f}")
print(f"                 Matryoshka sum by hand {info_nce(q, p, NEST).item():.4f}, MatryoshkaLoss {lib_mrl:.4f}")

results = {"base": recall(base, test, DIMS)}
print("\nfine-tuning with InfoNCE at 384 dimensions only:")
results["infonce"] = recall(fit([384]), test, DIMS)
print("fine-tuning with the Matryoshka loss over", NEST, ":")
results["matryoshka"] = recall(fit(NEST), test, DIMS)

print(f"\ntest recall@10 ({len(test)} queries, {len(test)} passages); recall@1 in brackets")
print("dims   " + "".join(f"{name:>20}" for name in results))
for m in DIMS:
    print(f"{m:>4}   " + "".join(f"{results[n][m]['r10']:>12.3f} ({results[n][m]['r1']:.3f})" for n in results))

json.dump({"dims": DIMS, "nest": NEST, "queries": len(test), "results": results},
          open("truncation.json", "w"), indent=1)
