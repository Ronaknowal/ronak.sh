"""Rules that were told the times: the nearest mean, and a linear rule on a window of frames.

Everything is chosen on the development part. The test part is then scored once, at every setting, for the page's lab.
"""
import csv
import json
import time

import numpy as np

import nine_sounds as ns
from scoring import CACHE, count, interval, load, per_voice, rate, write_down

AHEAD, BACK, HOLD = (0, 20, 40, 80, 160), 8, range(1, 9)          # ms, frames, frames
RIDGE = (1e-5, 1e-4, 1e-3, 1e-2, 1e-1)                            # times the number of training frames
mean = sd = None


def window(a, ahead):
    """Each row: the frame, 8 frames before it and ahead / 10 frames after it. Ends repeat the edge frame."""
    a = np.pad((a - mean) / sd, ((BACK, ahead // 10), (0, 0)), mode="edge")
    return np.lib.stride_tricks.sliding_window_view(a, BACK + 1 + ahead // 10, axis=0).reshape(len(a) - BACK - ahead // 10, -1)


def fit(clips, ahead):
    XX = XY = None
    for i in range(0, len(clips), 100):
        X = np.concatenate([window(a, ahead) for _, a, _ in clips[i:i + 100]]).astype("f8")
        X = np.c_[X, np.ones(len(X))]
        Y = np.eye(10)[np.concatenate([ns.frame_names(t, len(a)) for _, a, t in clips[i:i + 100]])]
        XX, XY = (X.T @ X, X.T @ Y) if XX is None else (XX + X.T @ X, XY + X.T @ Y)
    n = XX[-1, -1]
    return {r: np.linalg.solve(XX + r * n * np.diag(np.r_[np.ones(len(XX) - 1), 0]), XY) for r in RIDGE}


def score(clips, W, ahead):
    return [window(a, ahead) @ W[:-1] + W[-1] for _, a, _ in clips]


def smooth(names, width):
    """The commonest name in a window centred on each frame."""
    votes = np.eye(10)[names]
    votes = np.stack([np.convolve(v, np.ones(width), "same") for v in votes.T], 1)
    return (votes + 1e-3 * np.eye(10)[names]).argmax(1)


def answers(scores, hold):
    return [write_down(s.argmax(1), hold) for s in scores]


def only(said):
    return [[n for n, _ in a] for a in said]


if __name__ == "__main__":
    began = time.time()
    train, dev, test = load("training"), load("development"), load("test")
    everything = np.concatenate([a for _, a, _ in train])
    mean, sd = everything.mean(0), everything.std(0)
    np.savez(CACHE / "bands.npz", mean=mean, sd=sd)
    labels = np.concatenate([ns.frame_names(t, len(a)) for _, a, t in train])
    rows, table, kept = [], {}, {}

    centres = np.stack([((everything[labels == k] - mean) / sd).mean(0) for k in range(10)])
    near = lambda clips: [(((a - mean) / sd)[:, None] - centres).__pow__(2).sum(2).argmin(1) for _, a, _ in clips]
    found = near(dev)
    width = min(range(1, 16, 2), key=lambda w: rate(dev, only([write_down(smooth(f, w)) for f in found])))
    said = only([write_down(smooth(f, width)) for f in near(test)])
    e, n = per_voice(test, said)
    low, high = interval(lambda p: 100 * e[p].sum(1) / n[p].sum(1), len(e))
    print(f"nearest mean, one frame, commonest name of {width} frames:  error rate {rate(test, said):.1f} %  ({low:.1f} to {high:.1f})")
    rows += [["nearest mean", 0, width, i, " ".join(ns.NAMES[k] for k in s)] for i, s in enumerate(said)]

    print("\nwindow rule       settings from development        test, 95% over 40 voices       t and k only   wait")
    weights = {}
    for ahead in AHEAD:
        W = fit(train, ahead)
        tried = {(r, h): rate(dev, only(answers(s, h))) for r in RIDGE for s in [score(dev, W[r], ahead)] for h in HOLD}
        r, hold = min(tried, key=tried.get)
        scores = score(test, W[r], ahead)
        weights[f"w{ahead}"] = W[r]
        for h in HOLD:
            said = answers(scores, h)
            table[f"{ahead}-{h}"] = round(rate(test, only(said)), 1)
            kept[f"{ahead}-{h}"] = said[:120]
        said = answers(scores, hold)
        e, n = per_voice(test, only(said))
        low, high = interval(lambda p: 100 * e[p].sum(1) / n[p].sum(1), len(e))
        stops = [([s[2] if s[2] in (7, 8) else 0 for s in t], [k if k in (7, 8) else 0 for k in o]) for (_, _, t), o in zip(test, only(said))]
        wrong = sum(sum(count([k for k in a if k], [k for k in b if k])) for a, b in stops) / sum(sum(k > 0 for k in a) for a, _ in stops)
        print(f"{ahead:4d} ms ahead   ridge {r:g}, hold {hold}, dev {tried[r, hold]:5.1f} %    {rate(test, only(said)):5.1f} %  ({low:.1f} to {high:.1f})"
              f"          {100 * wrong:5.1f} %     {12.5 + ahead + 10 * (hold - 1):.1f} ms")
        rows += [["window rule", ahead, hold, i, " ".join(ns.NAMES[k] for k in s)] for i, s in enumerate(only(said))]
        table[f"chosen-{ahead}"] = hold
    np.savez(CACHE / "window_rule.npz", **weights)
    with open("window_rule.csv", "w", newline="") as f:
        csv.writer(f).writerows([["way", "ahead_ms", "hold_or_width", "test_clip", "answer"], *rows])
    first = [i for i, c in enumerate(test) if i % 20 == 0][:6]
    json.dump(dict(rates=table, clips=[dict(clip=i, seconds=round((len(test[i][1]) - 1) / 100, 2), truth=test[i][2],
              said={k: v[i] for k, v in kept.items()}) for i in first]), open(CACHE / "lab1.json", "w"))
    print(f"\n{time.time() - began:.0f} s")
