"""The converter's step, worked out exactly: rounding error against the step's size and the noise in
front of the converter, and what averaging many trials can recover below one step.
Everything is in units of one step. Noise is Gaussian with standard deviation sigma (in steps).
Expectations over the noise are computed from the normal distribution, not by drawing."""
import json
import math
import numpy as np

SQ12 = math.sqrt(12.0)


def Phi(z):
    return 0.5 * (1.0 + np.vectorize(math.erf)(np.asarray(z, float) / math.sqrt(2.0)))


def phi(z):
    z = np.asarray(z, float)
    return np.exp(-0.5 * z * z) / math.sqrt(2 * math.pi)


def cells(mu, sigma, reach=8):
    """Codes k near mu, with alpha, beta = standardised edges of the cell [k - 1/2, k + 1/2]."""
    k = np.arange(math.floor(mu - reach * sigma) - 1, math.ceil(mu + reach * sigma) + 2)
    return k, (k - 0.5 - mu) / sigma, (k + 0.5 - mu) / sigma


def moments(mu, sigma):
    """For input y = mu + sigma z rounded to the nearest whole number, e = round(y) - y:
    returns E[e], E[e^2]."""
    if sigma == 0:
        e = round(mu) - mu
        return e, e * e
    k, a, b = cells(mu, sigma)
    P = Phi(b) - Phi(a)
    M1 = phi(a) - phi(b)                       # E[z; a < z < b]
    M2 = P + a * phi(a) - b * phi(b)           # E[z^2; a < z < b]
    d = k - mu
    return float((d * P - sigma * M1).sum()), float((d * d * P - 2 * d * sigma * M1 + sigma ** 2 * M2).sum())


def slow_sine(sigma, amplitude=3.0, points=2000):
    """A slow sine of `amplitude` steps (one period, `points` instants) plus noise:
    r.m.s. error over 1/sqrt(12), and the correlation of the error with the sine."""
    v = amplitude * np.sin(2 * np.pi * (np.arange(points) + 0.5) / points + 0.3)
    m = np.array([moments(x, sigma) for x in v])
    e2, ev = m[:, 1].mean(), (m[:, 0] * v).mean()
    return math.sqrt(e2) * SQ12, ev / math.sqrt(e2 * (v * v).mean())


def error_histogram(sigma, bins=20, amplitude=3.0, points=400, sub=8):
    """Share of samples whose error falls in each of `bins` equal bins between -1/2 and +1/2."""
    v = amplitude * np.sin(2 * np.pi * (np.arange(points) + 0.5) / points + 0.3)
    edges = np.linspace(-0.5, 0.5, bins + 1)
    if sigma == 0:
        h, _ = np.histogram(np.round(v) - v, edges)
        return (h / points).tolist()
    u = (edges[:-1, None] + (np.arange(sub)[None, :] + 0.5) / (sub * bins)).ravel()   # points inside each bin
    k = np.arange(-int(amplitude + 10 * sigma) - 2, int(amplitude + 10 * sigma) + 3)
    dens = np.zeros_like(u)
    for x in v:                    # density of e = k - y at u: sum over k of the normal density at k - u
        dens += (phi((k[None, :] - u[:, None] - x) / sigma) / sigma).sum(1)
    dens /= points
    return (dens.reshape(bins, sub).mean(1) / bins).tolist()


def bump():
    t = np.arange(200)
    return 0.3 * np.exp(-0.5 * ((t - 100) / 20) ** 2)


def averaged(sigma, trials):
    """A bump 0.3 steps high under noise sigma, rounded in every trial and averaged over `trials`.
    Returns the expected average and the expected r.m.s. error of the average over the bump's size."""
    g = bump()
    mean, var = [], []
    for x in g:
        if sigma == 0:
            mean.append(round(x)); var.append(0.0); continue
        k, a, b = cells(x, sigma)
        P = Phi(b) - Phi(a)
        m = float((k * P).sum())
        mean.append(m); var.append(float((k * k * P).sum()) - m * m)
    mean, var = np.array(mean), np.array(var)
    err = math.sqrt(((mean - g) ** 2 + var / trials).mean()) / math.sqrt((g ** 2).mean())
    return mean, err


if __name__ == "__main__":
    out = {"sine": {}, "hist": {}, "avg": {}, "floor": {}}
    print("a slow sine of 3 steps plus noise: r.m.s. error / (step / sqrt 12), correlation with the sine")
    for s in (0.0, 0.05, 0.1, 0.2, 0.3, 0.5, 1.0):
        r, c = slow_sine(s)
        out["sine"][str(s)] = [r, c]
        print(f"  noise {s:4.2f} steps: {r:.4f}   {c:+.4f}")
    for s in (0.0, 0.1, 0.5):
        out["hist"][str(s)] = error_histogram(s)
    print("\na bump 0.3 steps high, averaged over trials: expected error of the average / size of the bump")
    for s in (0.0, 0.1, 0.2, 0.3, 0.5, 1.0):
        row = [averaged(s, n)[1] for n in (1, 100, 1000, 10000)]
        out["avg"][str(s)] = row
        print(f"  noise {s:3.1f} steps: " + "  ".join(f"{n:5d} trials {e:.3f}" for n, e in zip((1, 100, 1000, 10000), row)))
    rng = np.random.default_rng(1)
    g = bump()
    tr = np.round(g + 0.5 * rng.standard_normal((10000, len(g)))).mean(0)
    mc = math.sqrt(((tr - g) ** 2).mean() / (g ** 2).mean())
    out["avg_check"] = mc
    print(f"  check by drawing (noise 0.5 steps, 10,000 trials, one run, seed 1): {mc:.3f}")
    print("\nfloor with a step: sqrt(floor^2 + step^2 / 12)")
    for floor, step in ((1.0, 1.0), (10.0, 0.195), (10.0, 12.5), (10.0, 25.0)):
        tot = math.sqrt(floor ** 2 + step ** 2 / 12)
        out["floor"][f"{floor}|{step}"] = tot
        print(f"  floor {floor:5.2f}, step {step:6.3f}: {tot:.4f} (+{100 * (tot / floor - 1):.3f} %)")
    json.dump(out, open("quantize.json", "w"), indent=1)
