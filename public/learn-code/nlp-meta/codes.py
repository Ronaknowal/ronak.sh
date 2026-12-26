"""The code: a handful of numbers per shop that mix frozen ways of reading.

A note is described as before:        Z = [f @ E, 1]              (d + 1 numbers)
The reader holds m + 1 ways of reading: R[0] and R[1..m]           (each (d + 1) x C)
A shop's code is z (m numbers). Its scores are
    Z @ (R[0] + z[0] R[1] + ... + z[m-1] R[m])
The scores are linear in z, so a new shop's code is a ridge solve in m unknowns, pulled towards a starting code.
This is NOT prompt tuning of a language model: nothing here is a pretrained model, and nothing reads word order.

Plans
  code each       every past shop has its own code, learned together with the reader (no adapting inside)
  practise code   inside the training: solve the code on K bags of a shop, judge it on other bags
  fixed_random    control: R[1..m] stay at their random starting values; only E, R[0] and the codes are learned

NumPy only, one thread. Slopes are written by hand and tested against finite differences (test_codes.py).
"""
import os
for _name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_name, "1")
import numpy as np
import shops, reader, plans

C, V = shops.C, shops.V
DEFAULT = dict(d=16, m=6, steps=1200, batch=256, meta_shops=4, K=(2, 5, 10, 20), Q=20, rate=.01, decay=1e-3, log_pull=0.0)


def design(Z, R):
    """Phi[n, c, k] = (Z @ R[k+1])[n, c]: what one unit of code number k adds to each score."""
    return np.stack([Z @ R[k] for k in range(1, len(R))], 2)


def solve_code(Zs, Ys, R, start, pull):
    """Ridge solve of the code on the support bags, pulled towards `start`."""
    Phi = design(Zs, R).reshape(-1, len(R) - 1)
    r = (Ys - Zs @ R[0]).reshape(-1)
    A = Phi.T @ Phi + pull * np.eye(Phi.shape[1])
    b = Phi.T @ r + pull * start
    return np.linalg.solve(A, b), Phi, r, A


def layer_of(R, z):
    """The last layer a code stands for."""
    return R[0] + np.tensordot(z, R[1:], 1)


def scores(Z, R, z):
    return Z @ layer_of(R, z)


def practise_code_loss(Zs, Ys, Zq, Yq, R, start, pull):
    """Solve the code on the support bags, judge it on the query bags.
    Returns the loss and its slopes at Zs, Zq, R, the starting code and log(pull)."""
    m = len(R) - 1
    z, Phi_s, r, A = solve_code(Zs, Ys, R, start, pull)
    e = scores(Zq, R, z) - Yq
    g = 2 * e / e.size                                    # slope at the query scores
    Phi_q = design(Zq, R)                                 # (Q, C, m)
    g_z = np.tensordot(Phi_q, g, ([0, 1], [0, 1]))        # slope at the solved code
    v = np.linalg.solve(A, g_z)
    d_Phi_s = (-Phi_s @ (np.outer(v, z) + np.outer(z, v)) + np.outer(r, v)).reshape(len(Zs), C, m)
    d_r = (Phi_s @ v).reshape(len(Zs), C)
    d_Phi_q = g[:, :, None] * z[None, None, :]
    at_R = np.zeros_like(R)
    at_Zq = g @ R[0].T
    at_Zs = -d_r @ R[0].T
    at_R[0] = Zq.T @ g - Zs.T @ d_r
    for k in range(m):
        at_R[k + 1] = Zs.T @ d_Phi_s[:, :, k] + Zq.T @ d_Phi_q[:, :, k]
        at_Zs += d_Phi_s[:, :, k] @ R[k + 1].T
        at_Zq += d_Phi_q[:, :, k] @ R[k + 1].T
    for_start = pull * v
    for_log_pull = pull * float(v @ (start - z))
    return float((e ** 2).mean()), at_Zs, at_Zq, at_R, for_start, for_log_pull


def code_each_loss(Z, y, w, R, codes):
    """Squared error when note n is read with the code of its own shop w[n]; slopes at Z, R and the codes."""
    m = len(R) - 1
    zrow = codes[w]                                             # (n, m)
    parts = [Z @ R[k] for k in range(m + 1)]                    # (n, C) each
    pred = parts[0] + sum(zrow[:, k:k + 1] * parts[k + 1] for k in range(m))
    e = pred - y
    g = 2 * e / e.size
    at_R = np.zeros_like(R)
    at_codes = np.zeros_like(codes)
    at_R[0] = Z.T @ g
    at_Z = g @ R[0].T
    for k in range(m):
        gk = zrow[:, k:k + 1] * g
        at_R[k + 1] = Z.T @ gk
        at_Z += gk @ R[k + 1].T
        np.add.at(at_codes[:, k], w, (parts[k + 1] * g).sum(1))
    return float((e ** 2).mean()), at_Z, at_R, at_codes


def train(plan, shop_list, seed, sizes, settings=None, fixed_random=False):
    """Returns dict(E, R, codes (one per past shop, or None), start, pull)."""
    st = dict(DEFAULT, **(settings or {}))
    d, D, m = st["d"], st["d"] + 1, st["m"]
    Ks = st["K"] if isinstance(st["K"], (tuple, list)) else (st["K"],)
    books = plans._books(shop_list, seed, sizes)
    E = plans.start(seed, d)
    rng0 = np.random.default_rng([seed, 13])
    R = np.concatenate([np.zeros((1, D, C)), rng0.normal(size=(m, D, C)) * .1])
    codes = rng0.normal(size=(len(books), m)) * .1
    start = np.zeros(m)
    log_pull = np.array([st["log_pull"]])
    arrays = [E, R, codes, start, log_pull]
    adam = reader.Adam(arrays, [None] * 5)
    rng = np.random.default_rng([seed, 12])
    allF = np.concatenate([f for f, _ in books])
    allY = np.concatenate([y for _, y in books])
    whose = np.concatenate([np.full(len(f), i) for i, (f, _) in enumerate(books)])
    for step in range(st["steps"]):
        slopes = [np.zeros_like(q) for q in arrays]
        if plan == "code each":
            take = rng.choice(len(allF), min(st["batch"], len(allF)), replace=False)
            f, y, w = allF[take], allY[take], whose[take]
            Z = reader.describe(E, f)
            _, at_Z, slopes[1], slopes[2] = code_each_loss(Z, y, w, R, codes)
            slopes[0] = f.T @ at_Z[:, :-1]
        elif plan == "practise code":
            pull = float(np.exp(log_pull[0]))
            picked = rng.choice(len(books), min(st["meta_shops"], len(books)), replace=False)
            for i in picked:
                f, y = books[i]
                K = int(Ks[rng.integers(len(Ks))])
                rows = rng.choice(len(f), K + st["Q"], replace=False)
                s_rows, q_rows = rows[:K], rows[K:]
                Zs, Zq = reader.describe(E, f[s_rows]), reader.describe(E, f[q_rows])
                _, at_Zs, at_Zq, at_R, for_start, for_pull = practise_code_loss(Zs, y[s_rows], Zq, y[q_rows], R, start, pull)
                share = 1 / len(picked)
                slopes[0] += share * (f[s_rows].T @ at_Zs[:, :-1] + f[q_rows].T @ at_Zq[:, :-1])
                slopes[1] += share * at_R
                slopes[3] += share * for_start
                slopes[4] += share * np.array([for_pull])
        else:
            raise ValueError(plan)
        if fixed_random:
            slopes[1][1:] = 0.0
        adam.step(slopes, st["rate"], {})
        E -= st["rate"] * st["decay"] * E
    if plan == "code each":
        start = codes.mean(0)
    return dict(E=E, R=R, codes=codes if plan == "code each" else None, start=start, pull=float(np.exp(log_pull[0])))
