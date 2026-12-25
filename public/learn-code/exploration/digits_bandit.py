"""Name a digit, hear only right or wrong: a bandit with context.

Data: the 1,797 digits bundled with scikit-learn (UCI). Half of them chooses each rule's setting, the other half scores it,
in 30 random orders. Then the halves change places. One pass, so every picture is met once.
python digits_bandit.py            about 5 minutes; writes results/digits.npz and digits.json
"""
import json
import os
os.environ.setdefault("OMP_NUM_THREADS", "1"); os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np
from sklearn.datasets import load_digits
from bandits import interval

K = 10
pictures, digit = load_digits(return_X_y=True)
blocks = pictures.reshape(-1, 4, 2, 4, 2).mean((2, 4)).reshape(-1, 16) / 16       # 16 mean ink values
features = np.c_[np.ones(len(blocks)), blocks]
order = np.random.default_rng(0).permutation(len(digit))
halves = order[:898], order[898:]

GRIDS = {"LinUCB": [0, 0.1, 0.25, 0.5, 1, 2], "linear Thompson": [0.05, 0.1, 0.25, 0.5, 1, 2],
         "constant epsilon": [0, 0.02, 0.05, 0.1, 0.2, 0.4], "decaying epsilon": [0.5, 1, 2, 5, 10, 20, 40]}


def one_pass(rule, setting, rows, seed, keep_sums=False):
    """One learner meets the pictures `rows` in a random order. Returns 1 (right) or 0 (wrong) for each."""
    rng = np.random.default_rng(seed)
    rows, d = rng.permutation(rows), features.shape[1]
    inverse = np.tile(np.eye(d), (K, 1, 1))                 # inverse of gram_a = I + sum of x x'
    xr, weights, right = np.zeros((K, d)), np.zeros((K, d)), []
    on_time, pulls = np.zeros(K), np.zeros(K)
    for t, i in enumerate(rows):
        x = features[i]
        guess = weights @ x                                 # estimated chance that each name is right
        width = np.sqrt(np.einsum("i,aij,j->a", x, inverse, x))
        if rule == "LinUCB":
            score = guess + setting * width
        elif rule == "linear Thompson":
            score = guess + setting * width * rng.standard_normal(K)
        elif rule in ("constant epsilon", "decaying epsilon"):
            epsilon_t = setting if rule == "constant epsilon" else min(1, setting * K / (t + 1))
            score = guess + 1e-9 * rng.random(K) if rng.random() >= epsilon_t else rng.random(K)
        elif rule == "never looks":                         # Thompson sampling without the picture
            score = rng.beta(1 + on_time, 1 + pulls - on_time)
        else:                                               # told every label
            score = guess
        a = int(np.argmax(score + 1e-12 * rng.random(K)))
        reward = float(a == digit[i])
        right.append(reward)
        on_time[a] += reward
        pulls[a] += 1
        for arm in range(K) if rule == "told every label" else [a]:
            u = inverse[arm] @ x
            inverse[arm] -= np.outer(u, u) / (1 + x @ u)     # one more row in gram_a, without solving again
            xr[arm] += float(arm == digit[i]) * x
            weights[arm] = inverse[arm] @ xr[arm]
    return (right, rows, xr, weights) if keep_sums else np.array(right)


if __name__ == "__main__":
    right, rows, xr, weights = one_pass("told every label", None, halves[0], 0, keep_sums=True)
    x = features[rows]
    solved = np.linalg.solve(np.eye(17) + x.T @ x, xr.T).T
    print(f"largest difference between the running weights and numpy.linalg.solve: {np.abs(solved - weights).max():.0e}")
    saved, out = {}, {}
    for title, (choose, score) in {"chosen on 898, scored on 899": halves, "halves exchanged": halves[::-1]}.items():
        print(f"\n{title}\nrule              setting   right, all   right, last 200   LinUCB minus this rule, all (95% interval over 30 orders)")
        settings, tried = {}, {}
        for rule, grid in GRIDS.items():
            tried[rule] = [float(np.mean([one_pass(rule, s, choose, seed).mean() for seed in range(10)])) for s in grid]
            settings[rule] = grid[int(np.argmax(tried[rule]))]
        settings |= {"told every label": None, "never looks": None}
        runs = {rule: np.array([one_pass(rule, s, score, 100 + seed) for seed in range(30)]) for rule, s in settings.items()}
        out[title] = {"tried": tried}
        for rule, x in runs.items():
            saved[f"{title}/{rule}"] = x.astype(np.int8)
            d = runs["LinUCB"].mean(1) - x.mean(1)
            low, high = interval(d)
            shown = "" if settings[rule] is None else f"{settings[rule]:g}" + (" (edge)" if settings[rule] in (GRIDS[rule][0], GRIDS[rule][-1]) else "")
            out[title][rule] = {"setting": settings[rule], "all": x.mean(), "low": x.mean(1).min(), "high": x.mean(1).max(), "last": x[:, -200:].mean(),
                                "curve": x.reshape(30, -1)[:, :880].reshape(30, 22, 40).mean((0, 2)).tolist(), "minus": [d.mean(), low, high]}
            print(f"{rule:17} {shown:9} {x.mean():.3f}        {x[:, -200:].mean():.3f}" + ("" if rule == "LinUCB" else f"            {d.mean():.3f} ({low:.3f} to {high:.3f})"))
        counts = np.bincount(digit[score])
        print(f"always the commonest digit: {counts.max() / len(score):.3f}")
    np.savez_compressed("results/digits.npz", **saved)
    json.dump(out, open("results/digits.json", "w"), indent=1, default=float)
