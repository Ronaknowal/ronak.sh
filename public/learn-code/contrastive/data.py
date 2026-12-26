"""Make and store the drawers. data.py socks 110 111 ... | data.py digits 110 ..."""

import sys, numpy as np

V = 10


def rows(x):
    return x.reshape(len(x), -1).astype(np.float32) * 3 - 0.8


def socks(s):
    from socks import Drawer

    r = np.random.default_rng(s + 1)
    W, tr, va, te = Drawer(3000, s), Drawer(1200, s + 5000), Drawer(600, s + 7000), Drawer(1500, s + 9000)
    shots = lambda w: np.stack([rows(w.view(np.arange(w.pairs), r)[0]) for _ in range(V)], 1).astype(np.float16)
    bank, lab = shots(W), shots(tr)
    a, la = va.view(np.arange(600), r)
    b, lb = te.view(np.arange(1500), r)
    b2, _ = te.view(np.arange(1500), r)
    f = lambda w: np.stack([w.design, w.colour, w.pattern], 1)
    return dict(
        bank=bank,
        kind=W.design,
        lab=lab,
        val=rows(a),
        test=rows(b),
        test2=rows(b2),
        ylab=f(tr),
        yval=f(va),
        ytest=f(te),
        lval=la,
        ltest=lb,
    )


def digits(s):
    from sklearn.datasets import load_digits
    from scipy.ndimage import affine_transform

    X, y = load_digits(return_X_y=True)
    X = X.reshape(-1, 8, 8) / 16
    r = np.random.default_rng(s + 1)

    def view(ix):
        o = np.empty((len(ix), 8, 8), np.float32)
        c = np.array([3.5, 3.5])
        for i, j in enumerate(ix):
            a, sx, sy, sh = r.uniform(-0.26, 0.26), *r.uniform(0.8, 1.2, 2), r.uniform(-0.25, 0.25)
            A = np.array([[np.cos(a) * sy, -np.sin(a)], [np.sin(a) + sh, np.cos(a) * sx]])
            o[i] = affine_transform(X[j], A, offset=c - A @ c + r.uniform(-1, 1, 2), order=1)
        return (
            (o * r.uniform(0.7, 1.2, (len(ix), 1, 1)) + r.normal(0, 0.05, o.shape)).reshape(-1, 64).astype(np.float32)
        )

    bank = np.stack([view(np.arange(1200)) for _ in range(20)], 1)
    P = X.reshape(-1, 64).astype(np.float32)
    f = lambda a: np.stack([y[a]] * 3, 1)
    return dict(
        bank=bank.astype(np.float16),
        kind=y[:1200],
        lab=bank[:, :10].astype(np.float16),
        val=P[1200:1400],
        test=P[1400:],
        test2=view(np.arange(1400, 1797)),
        ylab=f(slice(0, 1200)),
        yval=f(slice(1200, 1400)),
        ytest=f(slice(1400, None)),
        lval=np.zeros(200),
        ltest=np.zeros(397),
    )


if __name__ == "__main__":
    for s in map(int, sys.argv[2:]):
        np.savez(f"data/{sys.argv[1]}{s}.npz", **globals()[sys.argv[1]](s))
        print(s, flush=True)
