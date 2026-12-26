"""The best possible outputs in a world small enough to search completely. No pictures, no networks.

Suitcases have three yes/no properties. Two photographs of a case show the same colour with
correlation .9, the same shape with .8 and the same belt with .6. An output may be ANY function
of what a photograph shows: a weighted sum of the seven functions below. So an output is a column
of seven weights, and the outputs of a whole network are a table W with 7 rows and d columns.
"""
import itertools
import json
import pathlib

import numpy as np
from scipy.optimize import minimize

SAME = dict(colour=.9, shape=.8, belt=.6)
KINDS = np.array(list(itertools.product([1, -1], repeat=3)))                        # 8 kinds of suitcase
PARTS = [c for n in (1, 2, 3) for c in itertools.combinations(range(3), n)]
FUNCTIONS = [" x ".join(list(SAME)[i] for i in c) for c in PARTS]
VALUES = np.stack([KINDS[:, list(c)].prod(1) for c in PARTS], 1).astype(float)      # kind x function, +1 or -1
RHO = np.array([np.prod([list(SAME.values())[i] for i in c]) for c in PARTS])       # agreement of each function


WIDTHS, OFFS = (2, 4, 8, 16, 32, 64), (.0005, .001, .002, .005, .01, .02, .05, .1, .2, .5, 1)


def shared_correlations():
    """The same numbers without assuming the products: from the joint table of the two photographs."""
    joint = np.prod([(1 + r * np.outer(KINDS[:, i], KINDS[:, i])) / 4 for i, r in enumerate(SAME.values())], 0)
    return np.linalg.svd(joint * 8, compute_uv=False)[1:]


def directions(W):
    s = np.linalg.svd(W, compute_uv=False)
    p = s / max(s.sum(), 1e-300)
    p = p[p > 1e-12]
    return float(np.exp(-(p * np.log(p)).sum()))


def barlow(w, d, off):
    """Loss (not divided by d) and slope. Columns are standardised, so only their direction counts."""
    W = w.reshape(7, d)
    size = np.sqrt((W ** 2).sum(0))
    U = W / size
    R = RHO[:, None] * U
    E = U.T @ R - np.eye(d)
    K = np.full((d, d), float(off)); np.fill_diagonal(K, 1)
    G = 4 * R @ (K * E)
    G -= U * (U * G).sum(0)
    return (K * E ** 2).sum(), (G / size).ravel()


def vicreg(w, d, agree, vary, unlike):
    W = w.reshape(7, d)
    std = np.sqrt((W ** 2).sum(0) + 1e-4)
    E = (W.T @ W) * (1 - np.eye(d))
    loss = agree * 2 * ((1 - RHO)[:, None] * W ** 2).sum() + vary * np.maximum(0, 1 - std).sum() + unlike * 2 * (E ** 2).sum()
    G = agree * 4 * (1 - RHO)[:, None] * W - vary * (std < 1) * W / std + unlike * 8 * W @ E
    return loss / d, G.ravel() / d


def best(loss, d, *weights, starts=12, seed=0, small=1.):
    rng = np.random.default_rng(seed)
    found = [minimize(loss, small * rng.normal(size=7 * d), (d, *weights), jac=True, method="L-BFGS-B",
                      options=dict(maxiter=4000, ftol=1e-13, gtol=1e-9)) for _ in range(starts)]
    found.sort(key=lambda o: o.fun)
    near = sum(o.fun < found[0].fun * 1.01 + 1e-9 for o in found)
    return found[0].x.reshape(7, d), float(found[0].fun), int(near)


if __name__ == "__main__":
    print("agreement of each function", dict(zip(FUNCTIONS, RHO.round(3).tolist())))
    print("from the joint table      ", np.sort(shared_correlations())[::-1].round(3).tolist())
    out = {"functions": FUNCTIONS, "rho": RHO.round(4).tolist(), "barlow": [], "grid": [], "cards": {}}
    print("\nBarlow's loss: width, strictness, directions, share of the outputs spent on each function")
    for d in WIDTHS:
        for strict in (.01, .03, .1, .3, 1, 3, 10):
            W, loss, near = best(barlow, d, strict / (d - 1), starts=30 if d < 16 else 12 if d < 64 else 6)
            U = W / np.sqrt((W ** 2).sum(0))
            use = (U ** 2).sum(1) / d
            out["barlow"].append(dict(d=d, strict=strict, loss=round(loss / d, 5), rank=round(directions(U), 3), use=use.round(3).tolist(), near=near))
            print(f"d {d:2d}  strictness {strict:<4}  directions {directions(U):.1f}   {use.round(2).tolist()}  starts at the best value {near}", flush=True)
    for d in WIDTHS:                                                                # for the page's width laboratory
        for off in OFFS:
            W, loss, near = best(barlow, d, off, starts=30 if d < 16 else 12 if d < 64 else 6)
            U = W / np.sqrt((W ** 2).sum(0))
            out["grid"].append(dict(d=d, off=off, loss=round(loss / d, 5), rank=round(directions(U), 3), use=((U ** 2).sum(1) / d).round(3).tolist(), near=near))
    print("\nVICReg with four outputs: agreement, variance, covariance switched on (25) or off")
    for on in itertools.product([0, 1], repeat=3):
        W, loss, near = best(vicreg, 4, *(25. * np.array(on)), starts=20, small=.5)
        spread = np.sqrt((W ** 2).sum(0))
        same = (RHO[:, None] * W ** 2).sum(0) / np.maximum((W ** 2).sum(0), 1e-12)
        out["cards"]["".join(map(str, on))] = dict(W=(W + 0.).round(4).tolist(), loss=round(loss, 5), rank=round(directions(W), 2) if spread.max() > 1e-3 else 0)
        print(on, f"loss {loss:.3f}  spread {spread.round(2).tolist()}  agreement {same.round(2).tolist()}  directions {out['cards'][''.join(map(str, on))]['rank']}")
        for name, row in zip(FUNCTIONS, W):
            if np.abs(row).max() > .05:
                print(f"      {name:22s}", row.round(2).tolist())
    (pathlib.Path(__file__).parent / "exact.json").write_text(json.dumps(out) + "\n")
