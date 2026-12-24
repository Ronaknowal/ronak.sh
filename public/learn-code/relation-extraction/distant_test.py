"""The same answers scored on right labels and on labels from the list: test wordings and names, 300 pairs, seed 3000, 1 in 10."""
import numpy as np

import questions as Q
import tables as T
import worlds as W

rows = [r for r in W.make_world(T.TEST, "test", 300, 3000, companion_rate=0.10) if not r["swapped"]]
at = {w["text"]: i for i, w in enumerate(T.TEST)}
place = np.array([at[r["wording"]["text"]] for r in rows])
said, listed = Q.labels(rows, "said"), Q.labels(rows, "listed")


def score(h, y):
    right, given, stated = (h * y).sum(), h.sum(), y.sum()
    return right / max(given, 1e-9), right / stated, 2 * right / (given + stated)


if __name__ == "__main__":
    print(f"{len(rows)} sentences about 300 pairs: {said.sum()} relations stated, {listed.sum()} labels from the list")
    print("\nA perfect reader, scored on the labels from the list (arithmetic, no model)")
    for j, r in enumerate(W.RELATIONS):
        print(f"{r:10} precision {score(said[:, j] * 1.0, listed[:, j])[0]:.2f}  recall {score(said[:, j] * 1.0, listed[:, j])[1]:.2f}")
    print("all        precision {:.2f}  recall {:.2f}  F1 {:.2f}".format(*score(said * 1.0, listed)))
    print(f"\n{'':34}right labels: P    R    F1     from the list: P    R    F1")
    arms = {n: [T.share(p, c) for p, c, *_ in runs] for n, runs in T.load().items()}
    ten = T.worlds()
    for rule in ("right", "distant", "best", "best full weight", "random"):
        if ("1 in 10", "frozen", rule) in ten:
            arms["frozen, hidden: " + rule] = [ten["1 in 10", "frozen", rule][0][0]]           # world 0
    for name, hs in arms.items():
        a, b = (np.mean([score(h[place], y) for h in hs], 0) for y in (said, listed))
        print(f"{name:34}{a[0]:15.2f} {a[1]:4.2f} {a[2]:5.2f}{b[0]:21.2f} {b[1]:4.2f} {b[2]:5.2f}")
