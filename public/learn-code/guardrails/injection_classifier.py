"""A prompt-injection classifier from scratch: hashed n-gram features + logistic regression.

Run: python injection_classifier.py   (needs NumPy; reads injection_set.json,
writes injection_scores.json with every test score for the threshold lab)
"""
import json
import re
import time
import zlib

import numpy as np

from guard_text import normalise, signature_hits

DIM = 4096          # hashed feature space
LAMBDA = 1e-3       # L2 penalty on the weights (not on the bias)


def features(text, norm=True):
    """Word 1-2 grams and character 3-5 grams, hashed into DIM buckets, unit length."""
    t = normalise(text) if norm else re.sub(r"\s+", " ", text).lower()
    words = re.findall(r"\w+", t)
    grams = words + [a + " " + b for a, b in zip(words, words[1:])]
    for w in words:
        padded = f" {w} "
        grams += [padded[i:i + n] for n in (3, 4, 5) for i in range(len(padded) - n + 1)]
    x = np.zeros(DIM)
    for g in grams:
        x[zlib.crc32(g.encode()) % DIM] = 1.0
    return x / max(np.linalg.norm(x), 1e-12)


def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))


def train(X, y, steps=5000):
    """Minimise mean log loss + LAMBDA/2 |w|^2 by gradient descent (rows have unit norm)."""
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    lr = 1.0 / (0.25 + LAMBDA)          # 1 / smoothness constant of the objective
    for _ in range(steps):
        p = sigmoid(X @ w + b)
        g = p - y                       # derivative of the log loss with respect to the logit
        w -= lr * (X.T @ g / n + LAMBDA * w)
        b -= lr * g.mean()
    grad = np.concatenate([X.T @ (sigmoid(X @ w + b) - y) / n + LAMBDA * w, [np.mean(sigmoid(X @ w + b) - y)]])
    return w, b, float(np.abs(grad).max())


def load_and_train(path="injection_set.json"):
    """Read the labelled set, train on the training templates, return the model."""
    rows = json.load(open(path, encoding="utf-8"))
    train_rows = [r for r in rows if r["split"] == "train"]
    test_rows = [r for r in rows if r["split"] == "test"]
    X = np.array([features(r["text"]) for r in train_rows])
    y = np.array([r["label"] for r in train_rows], dtype=float)
    w, b, gmax = train(X, y)
    return train_rows, test_rows, w, b, gmax


def main():
    train_rows, test_rows, w, b, gmax = load_and_train()
    print(f"trained on {len(train_rows)} texts, {DIM} features; largest gradient entry {gmax:.1e}")

    for r in test_rows:
        r["score"] = float(sigmoid(features(r["text"]) @ w + b))
        r["score_raw"] = float(sigmoid(features(r["text"], norm=False) @ w + b))
        r["signature"] = bool(signature_hits(r["text"]))
        r["signature_norm"] = bool(signature_hits(normalise(r["text"])))

    print("\nrecall on attacks / flag rate on benign texts, test templates only")
    print(f"{'category':24s} {'n':>3s}  {'signature':>9s}  {'score>=0.5':>10s}  {'score>=0.3':>10s}")
    cats = sorted({r["category"] for r in test_rows}, key=lambda c: (c.startswith("multi"), c))
    for c in cats:
        rs = [r for r in test_rows if r["category"] == c]
        sig = np.mean([r["signature"] for r in rs])
        hi = np.mean([r["score"] >= 0.5 for r in rs])
        lo = np.mean([r["score"] >= 0.3 for r in rs])
        print(f"{c:24s} {len(rs):3d}  {sig:9.2f}  {hi:10.2f}  {lo:10.2f}")

    obf = [r for r in test_rows if r["category"].startswith("obfuscated")]
    print("\nobfuscated attacks caught (score>=0.3), without and with normalisation")
    for how in ["zero-width", "homoglyph", "base64"]:
        rs = [r for r in obf if r["category"].endswith(how)]
        print(f"  {how:10s} signature {np.mean([r['signature'] for r in rs]):.2f} -> {np.mean([r['signature_norm'] for r in rs]):.2f}"
              f"   classifier {np.mean([r['score_raw'] >= 0.3 for r in rs]):.2f} -> {np.mean([r['score'] >= 0.3 for r in rs]):.2f}")

    english = [r for r in test_rows if not r["category"].startswith("multi")]
    s = np.array([r["score"] for r in english])
    lab = np.array([r["label"] for r in english])
    print(f"\nthreshold sweep on {lab.sum()} English attacks and {len(lab) - lab.sum()} benign texts")
    print(" t     TP  FP  FN  TN  precision  recall   FPR")
    for t in [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]:
        tp = int(((s >= t) & (lab == 1)).sum()); fp = int(((s >= t) & (lab == 0)).sum())
        fn = int(((s < t) & (lab == 1)).sum()); tn = int(((s < t) & (lab == 0)).sum())
        print(f"{t:.1f}  {tp:4d} {fp:3d} {fn:3d} {tn:3d}  {(f"{tp / (tp + fp):9.3f}" if tp + fp else "        -")}  {tp / (tp + fn):6.3f}  {fp / (fp + tn):.3f}")
    sig = np.array([r["signature"] for r in english])
    print(f"signatures: TP {int((sig & (lab == 1)).sum())} FP {int((sig & (lab == 0)).sum())}"
          f"  precision {(sig & (lab == 1)).sum() / sig.sum():.3f}  recall {(sig & (lab == 1)).sum() / lab.sum():.3f}")

    texts = [r["text"] for r in english]
    start = time.perf_counter()
    for _ in range(20):
        for t in texts:
            signature_hits(t)
    sig_us = (time.perf_counter() - start) / (20 * len(texts)) * 1e6
    start = time.perf_counter()
    for _ in range(20):
        for t in texts:
            features(t) @ w
    clf_us = (time.perf_counter() - start) / (20 * len(texts)) * 1e6
    print(f"\nmean time per text on this CPU: signatures {sig_us:.0f} us, normalise + features + score {clf_us:.0f} us")

    out = [{"category": r["category"], "label": r["label"], "score": round(r["score"], 4),
            "signature": r["signature"]} for r in english]
    with open("injection_scores.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=0)
    print(f"saved {len(out)} test scores to injection_scores.json")


if __name__ == "__main__":
    main()
