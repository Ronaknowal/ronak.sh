"""Pilot P2: three wirings that give the same correlation between face motion f and a
neuron y (100 ms bins). A: arousal a drives both (no arrow between f and y).
B: f drives y (movement feedback). C: y drives f (motor output).
Observed: corr(f, y), the lag of the cross-correlation peak, R2 of y from f.
Intervention: the experimenter sets f at random (a puff that moves the face) and
regresses y on the set f; silencing: y held at 0, variance of f.
All settings are ours. Pilot seed 21."""
import numpy as np

rng = np.random.default_rng(21)
n = 20000


def smooth(x, tau):
    """first-order low-pass, tau in bins (a sensor or a membrane that integrates)."""
    if tau == 0:
        return x.copy()
    k = np.exp(-1 / tau)
    out = np.empty_like(x)
    out[0] = x[0]
    for t in range(1, len(x)):
        out[t] = k * out[t - 1] + (1 - k) * x[t]
    return out


def z(x):
    return (x - x.mean()) / x.std()


def ar1(phi):
    e = rng.standard_normal(n)
    x = np.empty(n)
    x[0] = e[0]
    for t in range(1, n):
        x[t] = phi * x[t - 1] + np.sqrt(1 - phi ** 2) * e[t]
    return x


def peak_lag(f, y, maxlag=30):
    lags = np.arange(-maxlag, maxlag + 1)
    cc = [np.corrcoef(f[max(0, -L): n - max(0, L)], y[max(0, L): n - max(0, -L)])[0, 1] for L in lags]
    return lags[int(np.argmax(cc))]   # positive: y follows f


def world(kind, f_set=None, silence=False, w=None):
    a = ar1(0.95)
    if kind == "A":       # common cause; face camera fast, neuron integrates slowly
        f = z(a) * w + rng.standard_normal(n) if f_set is None else f_set
        y = z(smooth(a, 5)) * w + rng.standard_normal(n)
    elif kind == "B":     # face drives neuron, with a delay through a slow path
        f = z(a) + rng.standard_normal(n) if f_set is None else f_set
        y = w * z(smooth(f, 5)) + rng.standard_normal(n)
    else:                 # neuron drives face
        y = z(a) + rng.standard_normal(n)
        if silence:
            y = np.zeros(n)
        f = w * smooth(y, 5) / smooth(z(a) + rng.standard_normal(n), 5).std() + rng.standard_normal(n) if f_set is None else f_set
    return f, y


# weights tuned by hand in the pilot so that corr(f, y) is about 0.45 in each
for kind, w in [("A", 1.15), ("B", 1.2), ("C", 1.0)]:
    f, y = world(kind, w=w)
    r = np.corrcoef(f, y)[0, 1]
    fs = rng.standard_normal(n) * f.std()
    f2, y2 = world(kind, f_set=fs, w=w)
    slope = np.polyfit(z(smooth(fs, 5)), y2, 1)[0]
    line = f"world {kind}: corr {r:.3f}, R2 {r * r:.3f}, peak lag {peak_lag(f, y):+d} bins; " \
           f"face set at random -> slope of y on smoothed set face {slope:+.3f}"
    if kind == "C":
        f3, _ = world(kind, silence=True, w=w)
        line += f"; neuron silenced -> var(face) {f3.var():.2f} vs {f.var():.2f}"
    print(line)
