"""python -B rivals.py : every plain method on the same 20,000 exam prompts for each number of receipts.
Each setting is searched on 20,000 other prompts of the same size. NumPy, about a minute. Writes runs/rivals.json."""
import json, os, sys
import numpy as np
from taxi import *

sys.stdout.reconfigure(encoding="utf-8")
N = 20000
EXAM_K = (1, 2, 3, 4, 6, 8, 12, 16)
TRAINED_K = range(1, 13)                 # the networks see 0 to 12 receipts in training
SIZES = [round(0.05 * i, 2) for i in range(1, 61)]
STRENGTHS = [0.003, 0.01, 0.03, 0.1, 0.25, 0.5, 1, 2, 4, 8, 16]
CG_STRENGTHS = [0, 0.1, 0.25, 0.5, 1, 2, 4, 8, 16, 32]
mse = lambda g, t: float(((g - t) ** 2).mean())


def search(fn, grid, data):
    """Scores along the list on the search prompts, and the best entry."""
    X, y, xq, fare, _ = data
    scores = [mse(np.clip(fn(X, y, xq, g), -1e6, 1e6), fare) for g in grid]
    return grid[int(np.argmin(scores))], scores


def exam(K): return draw(30000 + K, N, K)
def practice(K): return draw(31000 + K, N, K)


def settings():
    """Everything that is chosen, on the search prompts only."""
    s = {"per_K": {}, "lists": dict(sizes=SIZES, strengths=STRENGTHS, cg_strengths=CG_STRENGTHS)}
    pooled_F, pooled_f = [], []
    for K in sorted(set(EXAM_K) | set(TRAINED_K)):
        data = practice(K); X, y, xq, fare, _ = data
        F = step_features(X, y, xq, 4)
        if K in TRAINED_K: pooled_F.append(F); pooled_f.append(fare)
        if K not in EXAM_K: continue
        row = {}
        row["k"], row["k_scores"] = search(lambda X, y, xq, k: nearest(X, y, xq, k), list(range(1, K + 1)), data)
        for J in (1, 2, 4):
            row[f"size{J}"], row[f"size{J}_scores"] = search(lambda X, y, xq, a: steps(X, y, xq, a, J), SIZES, data)
        row["own_sizes"] = np.linalg.lstsq(F, fare, rcond=None)[0].tolist()
        for J in (2, 3):
            row[f"cg{J}"], row[f"cg{J}_scores"] = search(lambda X, y, xq, lam: conjugate(X, y, xq, J, lam), CG_STRENGTHS, data)
        row["ridge"], row["ridge_scores"] = search(ridge, STRENGTHS, data)
        s["per_K"][K] = row
    F, f = np.concatenate(pooled_F), np.concatenate(pooled_f)
    s["one_set_four_steps"] = np.linalg.lstsq(F, f, rcond=None)[0].tolist()
    s["one_size_one_step"] = float((F[:, 0] * f).sum() / (F[:, 0] ** 2).sum())
    return s


def guesses(X, y, xq, K, s):
    """All methods on given prompts with the chosen settings. Returns a dict of fares."""
    r = s["per_K"][K] if K in s["per_K"] else s["per_K"][str(K)]
    F = step_features(X, y, xq, 4)
    return {
        "say 0": np.zeros(len(xq)),
        "nearest receipt": nearest(X, y, xq, 1),
        "mean of the k nearest": nearest(X, y, xq, r["k"]),
        "one step": steps(X, y, xq, r["size1"], 1),
        "one step, one size for every K": s["one_size_one_step"] * F[:, 0],
        "two steps of one size": steps(X, y, xq, r["size2"], 2),
        "four steps of one size": steps(X, y, xq, r["size4"], 4),
        "four steps, each its own size": F @ np.array(r["own_sizes"]),
        "four steps, one set of sizes for every K": F @ np.array(s["one_set_four_steps"]),
        "conjugate gradient, 2 steps": conjugate(X, y, xq, 2, r["cg2"]),
        "conjugate gradient, 3 steps": conjugate(X, y, xq, 3, r["cg3"]),
        "least squares": least_squares(X, y, xq),
        "ridge, strength searched": ridge(X, y, xq, r["ridge"]),
        "ridge, known noise (the limit)": ridge(X, y, xq, RIDGE),
    }


if __name__ == "__main__":
    s = settings(); out = {"settings": s, "share": {}, "median": {}}
    for K in EXAM_K:
        X, y, xq, fare, _ = exam(K); g = guesses(X, y, xq, K, s)
        out["share"][K] = {m: missing(v, fare) for m, v in g.items()}
        out["median"][K] = {m: missing_median(v, fare) for m, v in g.items()}
    names = list(out["share"][8])
    for what in ("share", "median"):
        print(("Share of the fare difference still missing: MEAN over" if what == "share" else "\nThe same, MEDIAN over") + f" {N:,} exam prompts (saying 0 scores 1 in the mean)")
        print(f"{'receipts K':42s}" + "".join(f"{K:>9}" for K in EXAM_K))
        for m in names:
            print(f"{m:42s}" + "".join(f"{out[what][K][m]:9.3f}" if out[what][K][m] < 1000 else f"{out[what][K][m]:9.0f}" for K in EXAM_K))
    print("\nChosen on the search prompts")
    for key, label in (("k", "k of the nearest"), ("size1", "size of one step"), ("size2", "size of two steps"), ("size4", "size of four steps"), ("cg2", "strength, conjugate gradient 2"), ("cg3", "strength, conjugate gradient 3"), ("ridge", "ridge strength")):
        print(f"{label:42s}" + "".join(f"{s['per_K'][K][key]:>9}" for K in EXAM_K))
    print("four steps, own sizes at K = 8: weights on v, Sv, S²v, S³v:", " ".join(f"{c:.3f}" for c in s["per_K"][8]["own_sizes"]))
    print("one set for every K:", " ".join(f"{c:.3f}" for c in s["one_set_four_steps"]), "  one size of one step for every K:", f"{s['one_size_one_step']:.3f}")
    edge = [f"{key} at K={K}" for K in EXAM_K for key, grid in (("size1", SIZES), ("size2", SIZES), ("size4", SIZES), ("cg2", CG_STRENGTHS), ("cg3", CG_STRENGTHS), ("ridge", STRENGTHS)) if s["per_K"][K][key] in (grid[0], grid[-1])]
    out["at_edge"] = edge
    print("settings at an end of their list:", edge if edge else "none")

    # the law of one step on 200,000 prompts per K, best size computed exactly
    out["law"] = {}
    print("\nOne step: law 1 - K/(K + d + 1 + noise) against 200,000 drawn prompts (best size worked out exactly on them)")
    print(f"{'K':>3} {'law: share':>11} {'drawn':>7} {'law: size':>10} {'drawn':>7}")
    for K in (2, 4, 8, 16):
        X, y, xq, fare, _ = draw(29100 + K, 200000, K); g = steps(X, y, xq, 1.0, 1)
        a, b, v = float((g ** 2).mean()), float((g * fare).mean()), float((fare ** 2).mean())
        size, share = law_one_step(K)
        out["law"][K] = dict(law_share=share, drawn_share=1 - b * b / (a * v), law_size=size, drawn_size=b / a)
        print(f"{K:>3} {share:>11.3f} {1 - b * b / (a * v):>7.3f} {size:>10.3f} {b / a:>7.3f}")

    # least squares has no mean at K = d and d + 1: four more batches
    out["least_squares_batches"] = {}
    print("\nLeast squares on four more batches of 20,000: mean / median")
    for K in (3, 4, 8):
        rows = []
        for b in range(4):
            X, y, xq, fare, _ = draw(29200 + 10 * K + b, N, K); g = least_squares(X, y, xq)
            rows.append([missing(g, fare), missing_median(g, fare)])
        out["least_squares_batches"][K] = rows
        print(f"  K = {K}: " + "   ".join(f"{m:.3g} / {md:.3f}" for m, md in rows))

    # traffic towns, 8 receipts: plain step, step with the best matrix
    K = 8; Xs, ys, xqs, fs, _ = draw(31500 + K, N, K, RHO); X, y, xq, fare, _ = draw(30500 + K, N, K, RHO)
    size, _ = search(lambda X, y, xq, a: steps(X, y, xq, a, 1), SIZES, (Xs, ys, xqs, fs, None))
    S, v = moments(Xs, ys); G = np.linalg.lstsq(np.einsum("nd,ne->nde", xqs, v).reshape(N, -1), fs, rcond=None)[0].reshape(D, D)
    S, v = moments(X, y)
    out["traffic"] = dict(size=size, matrix=G.tolist(), one_step=missing(steps(X, y, xq, size, 1), fare), matrix_step=missing(np.einsum("nd,de,ne->n", xq, G, v), fare),
                          ridge=missing(ridge(X, y, xq), fare))
    print(f"\nTraffic towns, 8 receipts: one step (size {size}) {out['traffic']['one_step']:.3f}; step with the best matrix {out['traffic']['matrix_step']:.3f}; ridge {out['traffic']['ridge']:.3f}")
    print("best matrix:"); print(np.round(G, 3))
    os.makedirs("runs", exist_ok=True)
    json.dump(out, open("runs/rivals.json", "w", encoding="utf8"), indent=1)
