"""Checks: exact values, slopes against finite differences, the closed case, the shares."""
import numpy as np
import nets
from scales import *

V, S = 900 * FIT_NOISE, SPREAD ** 2


def size(v):
    return float(np.sqrt((v * WEIGHT).sum()))


assert abs(size(S) - 46.9) < 0.05 and abs(size(V) - 24.49) < 0.01 and abs(size(S * V / (S + V)) - 21.28) < 0.01
# training score: honest best, stored mean, share of -1/3
assert abs(size(S * V / (S + V) + V / 3) - 25.55) < 0.01 and abs(size(V / 12) - 7.07) < 0.01
w = make_world(7, 5000, 0)
photos = w["photos"]
m, s, q = own_line(photos.mean(2)), own_line(photos[:, :, 0]), own_line(photos[:, :, 1:].mean(2))
assert typical_miss(m - (s - m) / 3, q) < 1e-9
assert abs(typical_miss(m, q) - 7.07) < 0.15
assert abs(typical_miss(m - (own_line(w["past_examples"]) - m) / 3, w["line"]) - 18.26) < 0.4
# best share of a by-heart start when each task is shifted
r = np.random.default_rng(8)
for tau in (0, 0.3, 1, 3):
    h = tau * SPREAD * r.normal(size=(len(m), 2))
    x, y = s + h - m, q + h - m
    T = tau ** 2 * S
    assert np.abs((x * y).mean(0) / (x * x).mean(0) - (T - V / 4) / (T + 3 * V / 4)).max() < 0.03
assert abs(typical_miss(exact_best(make_world(1, 10, 0.5, new=40000))[0], make_world(1, 10, 0.5, new=40000)["new_line"]) - 19.2) < 0.2


class Double:                                    # the same program in double precision
    float32 = np.float64

    def __getattr__(self, name):
        return getattr(np, name)


def slopes(kind):
    def check(p, g, now):
        if now["t"] > 1:
            return
        L, judge = now["line"], now["judge"]

        def loss():
            if kind == "reader":
                out = nets.forward(p, now["x"])[2]
            else:
                f = nets.forward(p, now["c"])[2]
                out = f + p[6] * (now["own"] - f)
            return ((out @ L.T - judge) ** 2).mean((1, 2))[0]
        for k, q in enumerate(p):
            flat, slope = q[0].reshape(-1), g[k][0].reshape(-1)
            for j in np.random.default_rng(k).integers(0, flat.size, 6):
                old = flat[j]
                flat[j] = old + 1e-5; up = loss()
                flat[j] = old - 1e-5; down = loss()
                flat[j] = old
                worst.append(abs((up - down) / 2e-5 - slope[j]))
    return check


worst = []
nets.np = Double()
for kind in ("reader", "start"):
    nets.train(kind, make_world(9, 20, 0.5), [dict(rate=0.003, tau=0.5)], [1], 1, slopes(kind))
nets.np = np
print("all checks passed; largest slope gap %.0e" % max(worst))
