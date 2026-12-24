"""Compare the nine finished runs on the 500 test scenes, in pairs.

python compare.py            table, intervals and objects from the counts of every scene, in compare-counts.npz
python compare.py --score    make that file again from runs/skips-1.pt ... runs/mix-3.pt (see README.md)
"""
import sys

import numpy as np

from scenes import CLASSES, IGNORE, SPOON, THINGS
from scores import overlap, panoptic_counts, quality

ARMS = {"skips": "skips, cross-entropy", "zeros": "zeros for skips, cross-entropy", "mix": "skips, cross-entropy + Dice"}
K, SMALL = len(CLASSES), 30


def boundary(b):
    return b[:, 0] / b[:, 1]


def drop_small(y):
    """Connected pieces under 30 pixels become table. No true object can be that small in these scenes."""
    from objects import pieces
    ids = pieces(y)
    return np.where((ids > 0) & (np.bincount(ids.ravel())[ids] < SMALL), 0, y)


def unmatched_sizes(true, true_ids, pred):
    """Size of every connected piece without a partner, by the rules of panoptic_counts in scores.py."""
    from objects import pieces
    ids, void, sizes = pieces(pred), true == IGNORE, []
    for j in np.unique(ids[ids > 0]):
        p = ids == j
        same = true == pred[p][0]
        objects = [same & (true_ids == i) for i in np.unique(true_ids[p & same])]
        partner = any((t & p).sum() > 0.5 * (t | (p & ~void)).sum() for t in objects)
        if not partner and (p & void).sum() <= 0.5 * p.sum():
            sizes.append(int(p.sum()))
    return sizes


def score():
    """Run every network once over the test scenes and keep the counts of each scene."""
    import torch
    from label_pixels import EncoderDecoder, per_scene, predict, scenes
    from objects import pieces
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    X, Y, ids = scenes(500, 7, "scene-cache")
    kept = {"device": device}
    for arm in ARMS:
        for run in (1, 2, 3):
            net = EncoderDecoder(skips=arm != "zeros")
            net.load_state_dict(torch.load(f"runs/{arm}-{run}.pt", map_location="cpu", weights_only=True))
            P = predict(net.to(device).eval(), X, device)
            m, b = per_scene(Y, P)
            kept[f"pixels {arm}-{run}"], kept[f"bands {arm}-{run}"] = m.astype(np.uint16), b.astype(np.uint16)
            if arm == "skips" and run == 1:
                first = P
    count = lambda maps: np.stack([panoptic_counts(y, i, p, pieces(p), K) for y, i, p in zip(Y, ids, maps)])
    kept["objects true"], kept["objects skips-1"] = count(Y), count(first)
    kept["objects dropped"] = count([drop_small(p) for p in first[:40]])
    kept["unmatched sizes"] = np.concatenate([unmatched_sizes(y, i, p) for y, i, p in zip(Y[:40], ids, first)])
    np.savez_compressed("compare-counts.npz", **kept)


if __name__ == "__main__":
    if "--score" in sys.argv:
        score()
    kept = np.load("compare-counts.npz")
    M = {(a, r): kept[f"pixels {a}-{r}"].astype(int) for a in ARMS for r in (1, 2, 3)}
    B = {(a, r): kept[f"bands {a}-{r}"].astype(int) for a in ARMS for r in (1, 2, 3)}
    n = len(M["skips", 1])
    print(n, "test scenes, scored on", kept["device"])
    print(f"{'':32s}accuracy  mean IoU |  mask IoU: " + "  ".join(f"{c:>6s}" for c in CLASSES) + " | mean boundary IoU, 2 px")
    for (arm, run), counts in M.items():
        m, iou = counts.sum(0), overlap(counts.sum(0))[0]
        print(f"{ARMS[arm]:30s} {run} {np.trace(m) / m.sum():.3f}     {iou.mean():.3f}    |           " +
              "  ".join(f"{v:6.3f}" for v in iou) + f" |  {boundary(B[arm, run].sum(0)).mean():.3f}")

    draws = np.random.default_rng(0).integers(n, size=(2000, n))
    scores = {"mean boundary IoU, 2 px": lambda arm, run, w: boundary(np.tensordot(w, B[arm, run], 1)).mean(),
              "spoon mask IoU": lambda arm, run, w: overlap(np.tensordot(w, M[arm, run], 1))[0][SPOON],
              "mean mask IoU": lambda arm, run, w: overlap(np.tensordot(w, M[arm, run], 1))[0].mean()}
    print("\nDifferences in pairs of runs; interval: 95%, test scenes drawn again 2,000 times")
    for other, name, tag in (("zeros", "mean boundary IoU, 2 px", "main"), ("mix", "spoon mask IoU", "main"),
                             ("zeros", "mean mask IoU", ""), ("zeros", "spoon mask IoU", ""), ("mix", "mean mask IoU", ""), ("mix", "mean boundary IoU, 2 px", "")):
        f = scores[name]
        gaps = lambda w: [f("skips", k, w) - f(other, k, w) for k in (1, 2, 3)]
        runs = gaps(np.ones(n))
        low, high = np.percentile([np.mean(gaps(np.bincount(d, minlength=n))) for d in draws], [2.5, 97.5])
        print(f"skips - {other:5s} {name:24s} runs " + " ".join(f"{v:+.3f}" for v in runs) +
              f"   mean {np.mean(runs):+.3f}   [{low:+.3f}, {high:+.3f}]  {tag}".rstrip())

    def objects(name, counts):
        total = counts.sum(0)[list(THINGS)]
        sq, rq, pq = (v.mean() for v in quality(total))
        print(f"{name:32s} SQ {sq:.3f}  RQ {rq:.3f}  PQ {pq:.3f}   pairs {total[:, 1].sum():.0f}, unmatched {total[:, 2].sum():.0f}, missed {total[:, 3].sum():.0f}")

    print("\nObjects as connected pieces: PQ, mean of cup, plate and spoon")
    objects("true class maps", kept["objects true"])
    objects("skips, run 1", kept["objects skips-1"])
    print("The same on the first 40 scenes")
    objects("true class maps", kept["objects true"][:40])
    objects("skips, run 1", kept["objects skips-1"][:40])
    objects("without pieces under 30 pixels", kept["objects dropped"])
    size = kept["unmatched sizes"]
    print(f"unmatched pieces of run 1: {len(size)}, of them {(size <= 3).sum()} with at most 3 pixels; middle size {np.median(size):.0f}")
