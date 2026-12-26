"""Training the shared reader under each plan, and reading a new shop's bags with a few sorted bags."""
import os
for _name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_name, "1")
import numpy as np
import shops, reader

C, V = shops.C, shops.V
DEFAULT = dict(d=16, steps=1200, batch=256, meta_shops=4, K=(2, 5, 10, 20), Q=20,
               rate=.01, decay=1e-3, own_decay=1e-3, log_pull=0.0)


def start(seed, d):
    """The same starting reader for every plan of one world."""
    rng = np.random.default_rng([seed, 11])
    return rng.normal(size=(V, d)) * (1 / np.sqrt(V))


def _books(shop_list, seed, sizes):
    out = []
    for s, n in zip(shop_list, sizes):
        counts, dest = shops.book(s, seed, n)
        out.append((shops.frequencies(counts), reader.one_hot(dest)))
    return out


def layer_each_loss(Z, y, w, bar, own):
    """Squared error when note n is read with the shared layer plus the correction of its own shop w[n]."""
    mine = own[w]                                                # (n, D, C)
    e = Z @ bar + np.einsum("nd,ndc->nc", Z, mine) - y
    g = 2 * e / e.size
    at_own = np.zeros_like(own)
    np.add.at(at_own, w, Z[:, :, None] * g[:, None, :])
    at_Z = g @ bar.T + np.einsum("nc,ndc->nd", g, mine)
    return float((e ** 2).mean()), at_Z, Z.T @ g, at_own


def train(plan, shop_list, seed, sizes, settings=None, only=None):
    """Returns (E, stored layer, pull). `only` is the index of the single shop for the 'one shop' plan."""
    st = dict(DEFAULT, **(settings or {}))
    d, D = st["d"], st["d"] + 1
    Ks = st["K"] if isinstance(st["K"], (tuple, list)) else (st["K"],)
    books = _books(shop_list, seed, sizes)
    if plan == "one shop":
        books = [books[only]]
    E = start(seed, d)
    bar = np.zeros((D, C))
    log_pull = np.array([st["log_pull"]])
    own = np.zeros((len(books), D, C))
    arrays = [E, bar, log_pull, own]
    adam = reader.Adam(arrays, [None, None, None, "own"] if plan == "layer each" else [None, None, None, None])
    rng = np.random.default_rng([seed, 12])
    allF = np.concatenate([f for f, _ in books])
    allY = np.concatenate([y for _, y in books])
    whose = np.concatenate([np.full(len(f), i) for i, (f, _) in enumerate(books)])
    for step in range(st["steps"]):
        slopes = [np.zeros_like(q) for q in arrays]
        if plan in ("one answer", "one shop"):
            take = rng.choice(len(allF), min(st["batch"], len(allF)), replace=False)
            Z = reader.describe(E, allF[take])
            _, at_Z, for_layer = reader.plain_loss(Z, allY[take], bar)
            slopes[0] = allF[take].T @ at_Z[:, :-1]
            slopes[1] = for_layer
        elif plan == "layer each":
            take = rng.choice(len(allF), min(st["batch"], len(allF)), replace=False)
            f, y, w = allF[take], allY[take], whose[take]
            Z = reader.describe(E, f)
            _, at_Z, slopes[1], slopes[3] = layer_each_loss(Z, y, w, bar, own)
            slopes[0] = f.T @ at_Z[:, :-1]
        elif plan == "practise":
            pull = float(np.exp(log_pull[0]))
            picked = rng.choice(len(books), min(st["meta_shops"], len(books)), replace=False)
            for i in picked:
                f, y = books[i]
                K = int(Ks[rng.integers(len(Ks))])              # practise with mixed numbers of bags
                rows = rng.choice(len(f), K + st["Q"], replace=False)
                s_rows, q_rows = rows[:K], rows[K:]
                Zs, Zq = reader.describe(E, f[s_rows]), reader.describe(E, f[q_rows])
                _, at_Zs, at_Zq, for_bar, for_pull = reader.practise_loss(Zs, y[s_rows], Zq, y[q_rows], bar, pull)
                share = 1 / len(picked)
                slopes[0] += share * (f[s_rows].T @ at_Zs[:, :-1] + f[q_rows].T @ at_Zq[:, :-1])
                slopes[1] += share * for_bar
                slopes[2] += share * np.array([for_pull])
        else:
            raise ValueError(plan)
        adam.step(slopes, st["rate"], {"own": st["own_decay"]})
        E -= st["rate"] * st["decay"] * E
    return E, bar, float(np.exp(log_pull[0]))


def read_new_shop(E, bar, lam, support, exam):
    """support/exam are (counts, destinations). Fit the last layer on the support bags, score the exam."""
    sc, sd = support
    ec, ed = exam
    Zs = reader.describe(E, shops.frequencies(sc)) if E is not None else _plain(sc)
    Zq = reader.describe(E, shops.frequencies(ec)) if E is not None else _plain(ec)
    layer, _, _ = reader.pulled_layer(Zs, reader.one_hot(sd), bar, lam)
    return float(((Zq @ layer).argmax(1) == ed).mean())


def _plain(counts):
    f = shops.frequencies(counts)
    return np.concatenate([f, np.ones((len(f), 1))], 1)


def zero_layer(E, d=None):
    D = (E.shape[1] if E is not None else V) + 1
    return np.zeros((D, C))
