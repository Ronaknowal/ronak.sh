"""Cosine, dot product and Euclidean distance on unit vectors, and what happens without normalising.

Run: python similarity.py   (NumPy only; needs stdlib_docs.json and vectors.npz)
"""
import json

import numpy as np

data = json.load(open("stdlib_docs.json", encoding="utf-8"))
vec = np.load("vectors.npz")
X = vec["docs"].astype(np.float32)
test = data["pairs"]["test"]
example = next(i for i, r in enumerate(test) if r["module"].endswith("saxutils.py") and r["name"] == "escape")
q = vec["test_query"][example].astype(np.float32)
print(f"query: {test[example]['query']}")

cos = X @ q / (np.linalg.norm(X, axis=1) * np.linalg.norm(q))
dot = X @ q
l2 = np.linalg.norm(X - q, axis=1)
top = lambda score, sign: np.argsort(sign * score)[:5]
print(f"vector lengths: min {np.linalg.norm(X, axis=1).min():.4f}, max {np.linalg.norm(X, axis=1).max():.4f}")
print(f"top 5 by cosine:     {top(cos, -1)}")
print(f"top 5 by dot:        {top(dot, -1)}")
print(f"top 5 by -distance:  {top(l2, +1)}")
for i in top(cos, -1)[:3]:
    print(f"  {cos[i]:.3f}  {data['docs'][i]['module']} {data['docs'][i]['name']}: {data['docs'][i]['text'][:50]}...")
print(f"largest |L2^2 - (2 - 2 cos)| over the corpus: {np.abs(l2 ** 2 - (2 - 2 * cos)).max():.1e}")

# Unnormalised vectors: give one document a vector three times as long.
best = top(cos, -1)
far = np.argsort(-cos)[200]                  # the 201st most similar document
X_raw = X.copy()
X_raw[far] *= 3.0
dot_raw = X_raw @ q
print(f"\ndocument {far} (cosine {cos[far]:.3f}, rank 201) stored with length 3:")
print(f"  by dot product it now ranks {int((dot_raw > dot_raw[far]).sum()) + 1} with score {dot_raw[far]:.3f}")
cos_raw = X_raw @ q / (np.linalg.norm(X_raw, axis=1) * np.linalg.norm(q))
print(f"  by cosine it still ranks {int((cos_raw > cos_raw[far]).sum()) + 1}; same top 5 by cosine as before: "
      f"{bool((np.argsort(-cos_raw)[:5] == best).all())}")
