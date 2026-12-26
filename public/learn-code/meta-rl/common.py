"""Tools shared by the programs of this lesson: softmax, Adam with one setting per row, a slope check, intervals."""
import numpy as np


def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def climb(p, slope, steps, rate, fixed=()):
    """Adam, upwards. Every array in p has one row for each run; `rate` is one number or one per run."""
    rate = np.asarray(rate, float)
    m = {k: np.zeros_like(v) for k, v in p.items()}
    s = {k: np.zeros_like(v) for k, v in p.items()}
    for t in range(1, steps + 1):
        g = slope(p)
        for k in p:
            if k in fixed:
                continue
            m[k] = .9 * m[k] + .1 * g[k]
            s[k] = .999 * s[k] + .001 * g[k] ** 2
            r = rate.reshape(rate.shape + (1,) * (p[k].ndim - 1)) if rate.ndim else rate
            p[k] = p[k] + r * (m[k] / (1 - .9 ** t)) / (np.sqrt(s[k] / (1 - .999 ** t)) + 1e-8)
    return p


def check_slope(value, slope, p, h=1e-5):
    """Largest gap between worked-out slopes and slopes found by moving each number a little (one run)."""
    g, worst = slope(p), 0.
    for k in p:
        for i in np.ndindex(p[k].shape):
            up, down = ({a: x.copy() for a, x in p.items()} for _ in range(2))
            up[k][i] += h
            down[k][i] -= h
            worst = max(worst, abs((value(up)[0] - value(down)[0]) / (2 * h) - g[k][i]))
    return worst


T95 = {9: 2.262, 19: 2.093, 39: 2.023}                   # 97.5% points of the t distribution


def interval(x):
    x = np.asarray(x, float)
    return x.mean(), T95[len(x) - 1] * x.std(ddof=1) / np.sqrt(len(x))


def wilson(k, n, z=1.96):
    a, b, c = k / n + z * z / (2 * n), z * np.sqrt(k / n * (1 - k / n) / n + z * z / (4 * n * n)), 1 + z * z / n
    return max(0., (a - b) / c), min(1., (a + b) / c)
