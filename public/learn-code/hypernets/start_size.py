"""How large is the answer of a written network before any training?

The writer's last signal has H = 32 numbers with mean square q. Its output weights are drawn at the usual size
(variance 2/H), at the repaired size, or small beside a shared table of the usual size."""
import numpy as np


def answer(g, m, layers, q, start, tables, n=64, H=32):
    """mean square of the answer for each of `tables` fresh starts; every written table has m inputs"""
    signal = np.maximum(0, g.normal(size=(tables, H)))
    signal *= np.sqrt(q / (signal ** 2).mean(1, keepdims=True))
    y = g.normal(size=(tables, n, m))
    for layer in range(layers):
        want = (2 if layer < layers - 1 else 1) / m
        variance = {"usual": 2 / H, "repaired": want / (H * q), "shared": 0.1 * want / H}[start]
        W = np.zeros((tables, m, m))                      # signal times fresh output weights = normal numbers of this size
        W += g.normal(size=W.shape) * np.sqrt(variance * (signal ** 2).sum(1))[:, None, None]
        if start == "shared":
            W += g.normal(size=W.shape) * np.sqrt(want)
        y = y @ W
        if layer < layers - 1:
            y = np.maximum(0, y)
    return (y ** 2).mean((1, 2))


if __name__ == "__main__":
    g, q = np.random.default_rng(1), 1 / 3
    print("mean square of the answer, q = 1/3, 4,000 starts each; law for the usual start: 2 (m q)^L")
    print("width m  layers L   law      usual start            median   repaired  shared")
    for m in (8, 32):
        for L in (1, 2, 3):
            u = answer(g, m, L, q, "usual", 4000)
            print(f"{m:5d} {L:8d} {2*(m*q)**L:9.1f} {u.mean():9.1f} +- {u.std()/4000**.5:<8.1f} {np.median(u):8.1f}"
                  f" {answer(g, m, L, q, 'repaired', 4000).mean():9.2f} {answer(g, m, L, q, 'shared', 4000).mean():7.2f}")
