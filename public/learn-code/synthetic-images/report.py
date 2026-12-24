"""Every number of the result section, from the saved answers. No network is trained here.

python report.py result    needs answers.npz, floors.npz and optdigits.tes
python report.py blocks    the main differences, with whole stretches of neighbouring test rows picked together
python report.py choices   what development digits had chosen; needs chosen.json"""
import json
import sys
from pathlib import Path

import numpy as np

from real import load

HERE = Path("runs") if Path("runs/answers.npz").exists() else Path(".")


def interval(right, rng, times=4000):
    """right: [draws, digits]. Draws and test digits are picked again together."""
    d, n = right.shape
    means = [right[rng.integers(d, size=d)][:, rng.integers(n, size=n)].mean() for _ in range(times)]
    return np.percentile(means, [2.5, 97.5])


def result():
    truth = load("tes")[1]
    kept, floor = np.load(HERE / "answers.npz"), np.load(HERE / "floors.npz")
    right = {str(a): kept["test"][i] == truth for i, a in enumerate(kept["arms"])}
    near = {str(a): floor["answers"][i] == truth for i, a in enumerate(floor["names"])}
    rng = np.random.default_rng(0)

    print("share right for each digit, mean of 20 networks")
    print(f"{'':10}" + "".join(f"{d:6}" for d in range(10)))
    for a, r in right.items():
        print(f"{a:10}" + "".join(f"{r[:, truth == d].mean():6.2f}" for d in range(10)))

    print("\ncommonest mix-ups, written -> read, number per network")
    for i, a in enumerate(kept["arms"]):
        table = np.zeros((10, 10))
        for answers in kept["test"][i]:
            np.add.at(table, (truth, answers), 1 / len(kept["test"][i]))
        np.fill_diagonal(table, 0)
        top = np.argsort(-table, axis=None)[:4]
        print(f"{a:10}" + "   ".join(f"{t // 10} -> {t % 10}: {table.flat[t]:.1f}" for t in top))

    print("\nshare right over all 1,797 digits: mean, lowest and highest draw")
    for group in (right, {"nearest, " + a: r for a, r in near.items()}):
        for a, r in group.items():
            each = r.mean(1)
            print(f"{a:36}{each.mean():.3f}   {each.min():.3f} to {each.max():.3f}")
    print(f"{'always the same digit':36}{np.bincount(truth).max() / len(truth):.3f}")

    print("\ndifferences in points, paired by draw: mean, 95% interval, draws in which the first was ahead")
    everything = right | {"nearest, " + a: r for a, r in near.items()}
    for a, b in (("E", "B"), ("E", "B+look"), ("B+look", "B"), ("D", "A"), ("B", "A"), ("C", "A"), ("C", "B"), ("E", "C"), ("E", "D"), ("E", "B+200"),
                 ("C", "C first"), ("B", "nearest, changed copies"), ("E", "nearest, changed copies and drawn"), ("C", "nearest, 50 real")):
        gap = everything[a].astype(float) - everything[b]
        low, high = interval(gap, rng)
        ahead = int((gap.mean(1) > 0).sum())
        print(f"{a + ' - ' + b:42}{100 * gap.mean():+6.1f}   {100 * low:+.1f} to {100 * high:+.1f}   {ahead} of {len(gap)}")

    print("\nE - B in points, digit by digit")
    gap = right["E"].astype(float) - right["B"]
    print("  ".join(f"{d}: {100 * gap[:, truth == d].mean():+.1f}" for d in range(10)))

    print("\ntested on 1,000 drawn digits as well (label = number modulo 10)")
    label = np.arange(1000) % 10
    print(f"{'trained on':12}{'second program':>16}{'first program':>16}{'real':>8}")
    for i, a in enumerate(kept["arms"]):
        print(f"{a:12}{(kept['drawn_test'][i] == label).mean():16.3f}{(kept['first_test'][i] == label).mean():16.3f}{right[str(a)].mean():8.3f}")


def blocks(pieces=14):
    """The rows do not name their writers, but neighbours look alike. So whole stretches of the file are picked again, not single digits."""
    x, truth = load("tes")
    distance = ((x[:, None].astype(int) - x[None])**2).sum(-1)
    same = truth[:, None] == truth[None]
    piece = np.arange(len(truth)) * pieces // len(truth)
    near = piece[:, None] == piece[None]
    np.fill_diagonal(same, False)
    print(f"{len(truth)} rows in {pieces} stretches of about {len(truth) // pieces}")
    print(f"mean squared distance of two pictures of one digit: {distance[same & near].mean():.0f} in one stretch, {distance[same & ~near].mean():.0f} in two")
    kept = np.load(HERE / "answers.npz")
    right = {str(a): kept["test"][i] == truth for i, a in enumerate(kept["arms"])}
    rng = np.random.default_rng(0)
    print("difference in points: mean, 95% interval over draws and stretches, stretches in which the first was ahead")
    for a, b in (("E", "B"), ("B+look", "B"), ("E", "B+look"), ("E", "B+200")):
        gap = right[a].astype(float) - right[b]
        total = np.stack([gap[:, piece == q].sum(1) for q in range(pieces)], 1)       # [draws, stretches]
        size = np.bincount(piece)
        means = []
        for _ in range(4000):
            d, q = rng.integers(len(gap), size=len(gap)), rng.integers(pieces, size=pieces)
            means.append(total[d][:, q].sum() / size[q].sum() / len(gap))
        low, high = np.percentile(means, [2.5, 97.5])
        print(f"{a + ' - ' + b:14}{100 * gap.mean():+6.1f}   {100 * low:+.1f} to {100 * high:+.1f}   {int((total.sum(0) > 0).sum())} of {pieces}")


def choices():
    kept = json.load(open(HERE / "chosen.json"))
    print("arm   steps  width  strength  share   rate    right on development (mean of 5 draws)   settings within half a point of the best")
    for arm, c in kept["chosen"].items():
        print(f"{arm:5}{c['steps']:6}{c['width']:7}{c['strength']:9}{c['share']:8}{c['rate']:9}{c['develop']:12.3f}{'':30}{c['near']}")
    print("\nshare by share, best setting for each share: mean over 5 draws")
    for arm in "DE":
        rows = kept["tables"][arm]
        shares = sorted({r[3] for r in rows})
        print(arm, "  ".join(f"w {s}: {max(np.mean(r[5:]) for r in rows if r[3] == s):.3f}" for s in shares))
        alone = [min(((-max(r[5 + d] for r in rows if r[3] == s)), s) for s in shares)[1] for d in range(5)]
        print(f"  share that a single draw would have chosen: {alone}")
    print("\nstrength of the changes in B:", "  ".join(f"{s}: {max(np.mean(r[5:]) for r in kept['tables']['B'] if r[2] == s):.3f}" for s in sorted({r[2] for r in kept['tables']['B']})))


if __name__ == "__main__":
    {"result": result, "blocks": blocks, "choices": choices}[sys.argv[1]]()
