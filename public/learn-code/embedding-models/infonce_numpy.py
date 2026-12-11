"""InfoNCE with in-batch negatives in NumPy: the loss, its gradient and the temperature.

Run: python infonce_numpy.py   (needs NumPy and vectors.npz from embed_corpus.py)
"""
import json

import numpy as np

data = json.load(open("stdlib_docs.json", encoding="utf-8"))
vec = np.load("vectors.npz")
train = data["pairs"]["train"]
Q_all = vec["train_query"].astype(np.float32)
P_all = vec["train_passage"].astype(np.float32)


def info_nce(Q, P, tau):
    """Mean loss over the batch and its gradient with respect to Q.

    Q, P: (B, d) unit vectors; row i of P is the positive for row i of Q and every
    other row of P is a negative for it. Columns beyond B (extra hard negatives) are allowed.
    """
    S = Q @ P.T / tau                                   # (B, B') scaled similarities
    S_max = S.max(axis=1, keepdims=True)                # subtract the row max: stable exp
    E = np.exp(S - S_max)
    softmax = E / E.sum(axis=1, keepdims=True)          # each row sums to 1
    B = len(Q)
    loss = np.mean(np.log(E.sum(axis=1)) + S_max[:, 0] - S[np.arange(B), np.arange(B)])
    G = softmax.copy()
    G[np.arange(B), np.arange(B)] -= 1.0                # dL/dS = (softmax - one-hot) / B
    G /= B
    return loss, softmax, (G @ P) / tau                 # chain rule through S = Q P^T / tau


# A batch of four pairs from one module, plus a hard negative: the passage of a near-twin
# function that is not the answer to any query in the batch.
module = "ipaddress.py"
where = {r["name"]: i for i, r in enumerate(train) if r["module"] == module}
batch = [where[n] for n in ("v4_int_to_packed", "summarize_address_range", "collapse_addresses", "is_private")]
hard = where["v6_int_to_packed"]
Q, P = Q_all[batch], np.vstack([P_all[batch], P_all[hard]])
print(f"batch: {len(batch)} queries, {len(P)} passages (4 positives + 1 hard negative) from {module}")
for k, i in enumerate(batch):
    print(f"  q{k + 1}: {train[i]['query'][:70]}")
print(f"  hard negative: {train[hard]['passage'][:70]}...")
print()
print("cosine similarities (rows: queries, columns: p1..p4, hard):")
for k, row in enumerate(Q @ P.T):
    print(f"  q{k + 1}  " + "  ".join(f"{x:6.3f}" for x in row))
print()
for tau in (1.0, 0.1, 0.05):
    loss, sm, _ = info_nce(Q, P, tau)
    print(f"tau={tau:<4}  loss {loss:.3f}   softmax on the right passage: "
          + " ".join(f"{sm[i, i]:.3f}" for i in range(len(Q))))

# The analytic gradient agrees with finite differences.
tau = 0.05
loss, _, grad = info_nce(Q, P, tau)
rng = np.random.default_rng(0)
Q64, P64, eps = Q.astype(np.float64), P.astype(np.float64), 1e-6
worst = 0.0
for _ in range(20):
    i, j = rng.integers(len(Q)), rng.integers(Q.shape[1])
    up, down = Q64.copy(), Q64.copy()
    up[i, j] += eps
    down[i, j] -= eps
    numeric = (info_nce(up, P64, tau)[0] - info_nce(down, P64, tau)[0]) / (2 * eps)
    worst = max(worst, abs(numeric - grad[i, j]))
print(f"\ngradient check at tau={tau}: largest |analytic - numeric| over 20 entries = {worst:.1e}")

# A whole training batch: in-batch negatives grow with the batch size.
for B in (8, 32, 128):
    idx = rng.choice(len(Q_all), size=B, replace=False)
    loss, sm, _ = info_nce(Q_all[idx], P_all[idx], 0.05)
    print(f"random batch of {B:>3}: {B - 1:>3} negatives per query, loss {loss:.3f}, "
          f"chance level log(B) = {np.log(B):.3f}")
