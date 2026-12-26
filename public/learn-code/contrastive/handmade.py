"""What a person can write down for this world, without training. One rule, fixed before the final drawers.
Colour: the angle of the leg's hue, vote of the 9 (5 labels) or 25 (50 labels) nearest labelled pairs.
Pattern: how strongly the leg's brightness repeats down the rows and across the picture; ridge reader.
The design is right when both answers are right. The labelled pairs show their ten photographs."""

import sys, json, numpy as np, ssl_eval as E


def split(rows):
    x = ((rows.astype(float) + 0.8) / 3).reshape(-1, 16, 16, 3)
    p = np.clip(x[:, 2:8, 4:8].mean((1, 2)), 0.02, None)
    a = (2 * p[:, 0] - p[:, 1] - p[:, 2]) / p.sum(1)
    b = (p[:, 1] - p[:, 2]) / p.sum(1) * 3**0.5
    n = np.hypot(a, b) + 0.02
    leg = x[:, 1:12, 3:9].mean(3)
    leg = leg - leg.mean((1, 2), keepdims=True)
    leg /= leg.std((1, 2), keepdims=True) + 0.05
    return (
        np.c_[a / n, b / n, a, b],
        np.c_[
            np.abs(np.fft.rfft(leg.mean(2), n=22, axis=1))[:, 1:],
            np.abs(np.fft.fft2(leg, s=(16, 12)))[:, :9].reshape(len(x), -1),
        ],
    )


def joined(d, seed):
    n, V = d["lab"].shape[:2]
    c, p = split(d["lab"].reshape(n * V, -1))
    c, p = c.reshape(n, V, -1), p.reshape(n, V, -1)
    cv, pv = split(d["val"])
    ct, pt = split(d["test"])
    y, t = d["ylab"], d["ytest"]

    def read(rows, k):
        say = lambda col: np.repeat(y[rows, col], V)
        C = E.knn_probe(c[rows].reshape(len(rows) * V, -1), say(1), ct, k * V, scale=False)
        P = E.linear_probe(p[rows].reshape(len(rows) * V, -1), say(2), pt, pv, d["yval"][:, 2])
        return C == t[:, 1], P == t[:, 2]

    few = [read(r, 9) for r in E.few_label_draws(y[:, 0], np.arange(n), 5, 5, seed)]
    C, P = read(np.arange(n), 25)
    return dict(
        seed=seed,
        kind="handmade",
        h5=float(np.mean([a & b for a, b in few])),
        hall=float(np.mean(C & P)),
        colour=float(C.mean()),
        pattern=float(P.mean()),
    )


if __name__ == "__main__":
    for s in map(int, sys.argv[1:]):
        print(json.dumps(joined(np.load(f"data/socks{s}.npz"), s)), flush=True)
