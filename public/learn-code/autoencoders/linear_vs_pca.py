"""A linear autoencoder trained by gradient descent, compared with PCA on the same data.

Part 1 uses six points in the plane and a one-number code, small enough to check by hand.
Part 2 uses the digits and a two-number code.
The comparison: same reconstruction error and the same subspace, but not the same axes.
"""
import numpy as np

from ae_common import load_digit_splits


def train_linear_ae(x, k, steps, lr, seed):
    """Encoder h = (x - b) @ W_enc, decoder r = h @ W_dec + b, squared error, Adam.

    The learning rate falls linearly to zero so the last steps settle on the minimum.
    """
    rng = np.random.default_rng(seed)
    d = x.shape[1]
    p = {"enc": rng.normal(0, 0.3, (d, k)), "dec": rng.normal(0, 0.3, (k, d)), "b": np.zeros(d)}
    m = {key: np.zeros_like(v) for key, v in p.items()}
    s = {key: np.zeros_like(v) for key, v in p.items()}
    for t in range(1, steps + 1):
        xc = x - p["b"]
        h = xc @ p["enc"]
        r = h @ p["dec"] + p["b"]
        d_r = 2.0 * (r - x) / x.size
        g = {"dec": h.T @ d_r, "enc": xc.T @ (d_r @ p["dec"].T)}
        g["b"] = d_r.sum(axis=0) - (d_r @ p["dec"].T @ p["enc"].T).sum(axis=0)
        for key in p:
            m[key] = 0.9 * m[key] + 0.1 * g[key]
            s[key] = 0.999 * s[key] + 0.001 * g[key] ** 2
            p[key] -= lr * (1 - t / steps) * (m[key] / (1 - 0.9 ** t)) / (np.sqrt(s[key] / (1 - 0.999 ** t)) + 1e-10)
    return p


def reconstruct(p, x):
    return (x - p["b"]) @ p["enc"] @ p["dec"] + p["b"]


def degrees(a, b):
    cos = abs(a @ b) / (np.linalg.norm(a) * np.linalg.norm(b))
    return np.degrees(np.arccos(np.clip(cos, -1.0, 1.0)))


print("Part 1: six points, one-number code")
points = np.array([[-3.0, -1.0], [-2.0, -2.0], [-1.0, 0.0], [1.0, 1.0], [2.0, 0.0], [3.0, 2.0]])
mean = points.mean(axis=0)
_, sing, vt = np.linalg.svd(points - mean, full_matrices=False)
u = vt[0] * np.sign(vt[0][0])
p = train_linear_ae(points, k=1, steps=20000, lr=0.01, seed=0)
dec, enc = p["dec"][0], p["enc"][:, 0]
print("PCA direction u =", np.round(u, 4))
print("decoder vector v =", np.round(dec, 4), " length", round(float(np.linalg.norm(dec)), 4),
      f" angle to u {degrees(dec, u):.4f} degrees")
print("encoder vector w =", np.round(enc, 4), "  w . v =", round(float(enc @ dec), 4))
scores = (points - mean) @ u
codes = (points - p["b"]) @ enc
print("PCA scores:", np.round(scores, 3))
print("AE codes:  ", np.round(codes, 3))
slope, offset = np.polyfit(scores, codes, 1)
print(f"code = {slope:.4f} x score {offset:+.4f}, largest misfit {np.abs(slope * scores + offset - codes).max():.1e}")
pca_error = np.mean((points - (mean + np.outer(scores, u))) ** 2)
ae_error = np.mean((points - reconstruct(p, points)) ** 2)
print(f"squared error per number: PCA {pca_error:.6f}  linear AE {ae_error:.6f}")

print()
print("Part 2: digits, two-number code")
pixels, labels, train_rows, val_rows, test_rows = load_digit_splits()
x_train, x_test = pixels[train_rows], pixels[test_rows]
mean = x_train.mean(axis=0)
_, sing, vt = np.linalg.svd(x_train - mean, full_matrices=False)
pcs = vt[:2]                                         # top two principal directions, rows
pca_test = np.mean((x_test - (mean + (x_test - mean) @ pcs.T @ pcs)) ** 2)
p = train_linear_ae(x_train, k=2, steps=30000, lr=0.002, seed=1)
ae_test = np.mean((x_test - reconstruct(p, x_test)) ** 2)
print(f"test error: PCA with 2 components {pca_test:.5f}  linear AE with 2 code numbers {ae_test:.5f}")

q_dec, _ = np.linalg.qr(p["dec"].T)                  # orthonormal basis of the decoder's span
cosines = np.linalg.svd(q_dec.T @ pcs.T, compute_uv=False)
print("principal angles between the two subspaces (degrees):", np.round(np.degrees(np.arccos(np.clip(cosines, -1, 1))), 2))
c1, c2 = p["dec"]
print("decoder rows: lengths", np.round(np.linalg.norm(p["dec"], axis=1), 3),
      " angle between them", round(float(degrees(c1, c2)), 1), "degrees")
print("angle from decoder row 1 to PC1:", round(float(degrees(c1, pcs[0])), 1),
      " to PC2:", round(float(degrees(c1, pcs[1])), 1), "degrees")

codes = (x_test - p["b"]) @ p["enc"]
scores = (x_test - mean) @ pcs.T
design = np.hstack([scores, np.ones((len(scores), 1))])
fitted, *_ = np.linalg.lstsq(design, codes, rcond=None)
A, c = fitted[:2], fitted[2]
fit = np.abs(design @ fitted - codes).max()
print("codes = scores @ A + c with A =", np.round(A, 3).tolist(), " c =", np.round(c, 3).tolist(),
      f" largest misfit {fit:.1e}")

print()
print("Part 3: any invertible 2 x 2 matrix gives another equally good autoencoder")
M = np.array([[2.0, 1.0], [0.0, 1.0]])
q = {"enc": p["enc"] @ M, "dec": np.linalg.inv(M) @ p["dec"], "b": p["b"]}
print(f"test error after replacing W_enc by W_enc M and W_dec by M^-1 W_dec: {np.mean((x_test - reconstruct(q, x_test)) ** 2):.5f}")
print("first test image's code before and after:", np.round(codes[0], 3), np.round(((x_test - q['b']) @ q['enc'])[0], 3))
