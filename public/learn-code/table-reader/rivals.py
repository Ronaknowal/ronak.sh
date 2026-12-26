"""Ordinary methods, fitted to each cart alone. Each returns the chance of sweet for the asked melons [carts, m]."""
import numpy as np


def squash(z):
    return 1 / (1 + np.exp(-np.clip(z, -30, 30)))


def share_of_sweet(x, y, asked):
    return np.repeat((y.sum(1, keepdims=True) + 1) / (y.shape[1] + 2), asked.shape[1], 1)


def near(x, y, asked, width, doubt):
    """Every cut melon votes, near ones more; doubt is the weight of an undecided vote."""
    vote = np.exp(-((asked[:, :, None] - x[:, None]) ** 2).sum(-1) / 2 / width ** 2)
    return ((vote * y[:, None]).sum(-1) + doubt / 2) / (vote.sum(-1) + doubt)


def logistic(x, y, asked, pull, bends=False):
    """Logistic regression with a ridge; bends adds squares and the product of the two measures."""
    def features(v):
        a, b = v[..., 0], v[..., 1]
        return np.stack([np.ones_like(a), a, b] + ([a * a, b * b, a * b] if bends else []), -1)
    F = features(x)
    ridge = np.diag([.05] + [pull] * (F.shape[-1] - 1))
    w = np.zeros((len(x), F.shape[-1]))
    for _ in range(40):
        p = squash((F @ w[..., None])[..., 0])
        slope = np.einsum("cnk,cn->ck", F, p - y) + w @ ridge
        bend = np.einsum("cnk,cn,cnl->ckl", F, p * (1 - p), F) + ridge
        step = np.linalg.solve(bend, slope[..., None])[..., 0]
        w -= step * np.minimum(1, 5 / np.maximum(1e-9, np.linalg.norm(step, axis=1, keepdims=True)))
        if np.abs(step).max() < 1e-5:
            break
    return squash((features(asked) @ w[..., None])[..., 0])


def process(x, y, asked, lengths, size):
    """Gaussian process for yes/no answers (Laplace). One length per measure. Returns the chances and the log fit."""
    L = np.array(lengths, float)

    def kernel(u, v):
        return size ** 2 * (np.exp(-(((u[:, :, None] - v[:, None]) / L) ** 2).sum(-1) / 2) + .25)
    K, f, I = kernel(x, x), np.zeros(y.shape), np.eye(x.shape[1])[None]
    for _ in range(60):
        p = squash(f)
        w = p * (1 - p)
        r = np.sqrt(w)
        b = w * f + y - p
        a = b - r * np.linalg.solve(I + r[..., None] * K * r[:, None], (r * (K @ b[..., None])[..., 0])[..., None])[..., 0]
        step = np.clip((K @ a[..., None])[..., 0] - f, -4, 4)
        f = f + step
        if np.abs(step).max() < 1e-4:
            break
    p = squash(f)
    r = np.sqrt(p * (1 - p))
    B = I + r[..., None] * K * r[:, None]
    to = kernel(asked, x)
    half = r[..., None] * np.swapaxes(to, 1, 2)
    spread = 1.25 * size ** 2 - np.einsum("cnm,cnm->cm", half, np.linalg.solve(B, half))
    middle = (to @ (y - p)[..., None])[..., 0]
    fit = -.5 * (f * (y - p)).sum(1) + np.where(y == 1, -np.logaddexp(0, -f), -np.logaddexp(0, f)).sum(1) - .5 * np.linalg.slogdet(B)[1]
    return squash(middle / np.sqrt(1 + np.pi / 8 * np.maximum(spread, 0))), fit


ONE_MEASURE = [((.6, 50), 8), ((50, .6), 8), ((.25, 50), 5), ((50, .25), 5)]


def five_parts(x, y, asked, length, size):
    """One smooth process, and four that look at one measure only."""
    parts = [process(x, y, asked, (length, length), size)] + [process(x, y, asked, l, s) for l, s in ONE_MEASURE]
    return np.array([p for p, _ in parts]), np.array([e for _, e in parts])


def weigh(parts, smooth, trust):
    """Processes weighed by fit; smooth is the share of the smooth one before any melon is cut."""
    p, fit = parts
    log = trust * fit + np.log([smooth] + [(1 - smooth) / 4] * 4)[:, None]
    w = np.exp(log - log.max(0))
    return np.einsum("kc,kcm->cm", w / w.sum(0), p)
