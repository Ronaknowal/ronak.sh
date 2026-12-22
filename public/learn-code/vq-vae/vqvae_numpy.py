"""A VQ-VAE for the digits written with NumPy alone: forward pass, backward pass with the
straight-through copy, a finite-difference check, and Adam training."""
import numpy as np

from vq_common import decode, encode, init_params, load_digit_splits, nearest_rows, perplexity, quarters

BETA = 0.25


def forward(p, x):
    """Everything the backward pass needs, and the loss averaged over the batch."""
    q = quarters(x)                                   # (n, 4, 16)
    h = np.tanh(q @ p["W1"] + p["b1"])                # (n, 4, 32)
    z_e = h @ p["W2"] + p["b2"]                       # (n, 4, 2)
    index, _ = nearest_rows(z_e, p["E"])              # (n, 4)
    z_q = p["E"][index]                               # the chosen rows
    g = np.tanh(z_q.reshape(len(x), -1) @ p["V1"] + p["c1"])
    r = 1.0 / (1.0 + np.exp(-(g @ p["V2"] + p["c2"])))
    gap = ((z_e - z_q) ** 2).sum(-1).sum(-1)          # |z_e - e|^2 summed over the four quarters
    rec = ((x - r) ** 2).sum(1)
    loss = (rec + gap + BETA * gap).mean()            # codebook term + commitment term: same value
    return loss, dict(q=q, h=h, z_e=z_e, index=index, z_q=z_q, g=g, r=r)


def backward(p, x, c):
    n = len(x)
    d_logit = 2.0 * (c["r"] - x) / n * c["r"] * (1.0 - c["r"])
    grads = {"V2": c["g"].T @ d_logit, "c2": d_logit.sum(0)}
    d_hidden = (d_logit @ p["V2"].T) * (1.0 - c["g"] ** 2)
    zq_flat = c["z_q"].reshape(n, -1)
    grads["V1"], grads["c1"] = zq_flat.T @ d_hidden, d_hidden.sum(0)
    d_zq = (d_hidden @ p["V1"].T).reshape(c["z_q"].shape)   # gradient arriving at the decoder input
    # Straight-through: the encoder receives d_zq as it is, plus the commitment term's own gradient.
    d_ze = d_zq + 2.0 * BETA * (c["z_e"] - c["z_q"]) / n
    # The codebook term moves each chosen row towards the encoder outputs it was chosen for.
    grads["E"] = np.zeros_like(p["E"])
    np.add.at(grads["E"], c["index"].ravel(), (2.0 * (c["z_q"] - c["z_e"]) / n).reshape(-1, 2))
    grads["W2"] = np.einsum("npi,npo->io", c["h"], d_ze)
    grads["b2"] = d_ze.sum((0, 1))
    d_pre = (d_ze @ p["W2"].T) * (1.0 - c["h"] ** 2)
    grads["W1"] = np.einsum("npi,npo->io", c["q"], d_pre)
    grads["b1"] = d_pre.sum((0, 1))
    return grads, d_zq


def terms(p, x):
    """Batch averages of the reconstruction term and of |z_e - e|^2, the value shared by the
    codebook and commitment terms."""
    _, c = forward(p, x)
    return ((x - c["r"]) ** 2).sum(1).mean(), ((c["z_e"] - c["z_q"]) ** 2).sum(-1).sum(-1).mean()


def finite_difference(p, x, name, where, part, eps=1e-6):
    """Central difference of one term (0: reconstruction, 1: |z_e - e|^2) in one weight."""
    old = p[name][where]
    p[name][where] = old + eps
    up = terms(p, x)[part]
    p[name][where] = old - eps
    down = terms(p, x)[part]
    p[name][where] = old
    return (up - down) / (2 * eps)


def adam(p, steps, train, val, rng, lr=2e-3, batch=100, check_every=500):
    m = {k: np.zeros_like(v) for k, v in p.items()}
    v = {k: np.zeros_like(w) for k, w in p.items()}
    best, best_p = np.inf, None
    for t in range(1, steps + 1):
        x = train[rng.integers(0, len(train), batch)]
        _, cache = forward(p, x)
        grads, _ = backward(p, x, cache)
        for k in p:
            m[k] = 0.9 * m[k] + 0.1 * grads[k]
            v[k] = 0.999 * v[k] + 0.001 * grads[k] ** 2
            p[k] -= lr * (m[k] / (1 - 0.9 ** t)) / (np.sqrt(v[k] / (1 - 0.999 ** t)) + 1e-8)
        if t % check_every == 0:
            score = forward(p, val)[0]
            if score < best:
                best, best_p = score, {k: w.copy() for k, w in p.items()}
    return best_p


if __name__ == "__main__":
    pixels, labels, tr, va, te = load_digit_splits()
    K = 16
    p = init_params(K, seed=1)

    # 1. Gradient check on one batch of 8 images.
    x = pixels[tr[:8]]
    _, cache = forward(p, x)
    grads, d_zq = backward(p, x, cache)
    print("gradient check on 8 images: each backward gradient against a central difference of the term it comes from")
    print(f"  decoder V2[3, 10], reconstruction term:  backward {grads['V2'][3, 10]: .8f}   difference {finite_difference(p, x, 'V2', (3, 10), 0): .8f}")
    row = int(cache["index"][0, 0])
    print(f"  codebook row {row}, second number, codebook term:  backward {grads['E'][row, 1]: .8f}   difference {finite_difference(p, x, 'E', (row, 1), 1): .8f}")
    via_zq = np.einsum("npi,npo->io", cache["h"], d_zq)[7, 1]
    print(f"  encoder W2[7, 1], commitment term:  backward {grads['W2'][7, 1] - via_zq: .8f}   difference {BETA * finite_difference(p, x, 'W2', (7, 1), 1): .8f}")
    print(f"  encoder W2[7, 1], reconstruction term:  straight-through {via_zq: .8f}   difference {finite_difference(p, x, 'W2', (7, 1), 0): .8f}")

    # 2. Training.
    rng = np.random.default_rng(2)
    p = adam(p, 6000, pixels[tr], pixels[va], rng)
    print("\nafter 6,000 Adam steps (weights with the best validation loss, checked every 500)")
    for name, idx in [("train", tr), ("validation", va), ("test", te)]:
        z_e = encode(p, pixels[idx])
        index, d2 = nearest_rows(z_e, p["E"])
        r = decode(p, p["E"][index])
        print(f"  {name:10s} pixel error {((pixels[idx] - r) ** 2).mean():.4f}   "
              f"squared distance to the chosen row {d2.sum(1).mean():.4f}")
    index, _ = nearest_rows(encode(p, pixels[tr]), p["E"])
    used = np.bincount(index.ravel(), minlength=K)
    print(f"  rows used by the training quarters: {int((used > 0).sum())} of {K}, perplexity {perplexity(index, K):.2f}")
    print(f"  distinct four-index codes among the {len(tr)} training images: {len({tuple(r) for r in index})}")
