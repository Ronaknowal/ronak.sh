"""What do the intervals hold? Reads runs/boxes-*.json and its neighbours. Run: python -B boxes_report.py"""
import glob
import json
import numpy as np
from scipy.stats import t as student


def read(kind):
    rows = [r for name in glob.glob(f"runs/{kind}-*.json") for r in json.load(open(name))]
    return sorted(rows, key=lambda r: (r["seed"], r.get("group", 0)))


def share(hits):
    """Count and 95% Wilson interval."""
    k, n, z = int(hits.sum()), len(hits), 1.96
    middle, wide = (k + z * z / 2) / (n + z * z), z * np.sqrt(k * (n - k) / n + z * z / 4) / (n + z * z)
    return k, n, middle - wide, middle + wide


def words(s):
    return f"{s[0]} of {s[1]} ({s[0] / s[1]:.0%}; 95% interval {s[2]:.0%} to {s[3]:.0%})"


def others(x):
    """For each box, the mean of all other boxes: a target that does not contain the box itself."""
    return (x.sum() - x) / (len(x) - 1)


def facts():
    rows = read("boxes")
    exact = np.array([r["exact"] for r in rows])
    n = len(exact)
    mean, sd, count = np.array([r["usual"] for r in rows]).T
    half = 1.96 * sd / np.sqrt(count)
    out = {"exact": [exact.mean(), exact.std(ddof=1), exact.min(), exact.max()],
           "usual": {"half": half.mean(), "own": share(abs(mean - exact) < half), "all": share(abs(mean - others(exact)) < half)}}
    for key in ("once_160", "once_640"):
        own, sd, count = np.array([r[key] for r in rows]).T
        error = sd / np.sqrt(count)
        wide = student.ppf(0.975, count - 1) * error
        target = others(exact if key == "once_160" else own)      # large boxes are compared with large boxes
        out[key] = {"cards": int(count[0]), "half": wide.mean(), "error": error.mean(), "real": own.std(ddof=1),
                    "all": share(abs(own - target) < wide)}
    rng = np.random.default_rng(0)
    groups = np.array([rng.choice(n, 10, replace=False) for _ in range(20000)])
    ten = mean[groups]
    wide = student.ppf(0.975, 9) * ten.std(1, ddof=1) / np.sqrt(10)
    rest = (exact.sum() - exact[groups].sum(1)) / (n - 10)
    out["ten"] = {"half": wide.mean(), "all": (abs(ten.mean(1) - rest) < wide).mean()}
    for kind in ("writers", "signs"):
        table = np.array([r["exact"] for r in read(kind)]).reshape(-1, 20)
        within = table.var(1, ddof=1)
        out[kind] = {"spread": np.sqrt(within.mean()), "sets": np.sqrt(within).tolist()}
    return out


if __name__ == "__main__":
    f = facts()
    print("%d boxes. Exact mean of a box: average %.4f, spread %.4f, lowest %.4f, highest %.4f" % (f["usual"]["own"][1], *f["exact"]))
    print(f"usual interval, 600 cards, half-width {f['usual']['half']:.4f}")
    print("  holds the mean of its own box:       ", words(f["usual"]["own"]))
    print("  holds the average of the other boxes:", words(f["usual"]["all"]))
    for key, name in (("once_160", "160 signs, 20 writers"), ("once_640", "640 signs, the same 20 writers")):
        g = f[key]
        print(f"no drawing used twice, {name}: {g['cards']} cards, half-width {g['half']:.4f}")
        print(f"  standard error it reports {g['error']:.4f}, real spread of its mean from box to box {g['real']:.4f}")
        print("  holds the average of the other boxes:", words(g["all"]))
    print(f"ten boxes, t interval over their ten means (20,000 random choices of ten): half-width {f['ten']['half']:.4f}, "
          f"holds the average of the others in {f['ten']['all']:.1%}")
    for kind, name in (("writers", "new writers, same signs"), ("signs", "new scripts and signs, same writers")):
        print(f"{name}: spread of the exact mean {f[kind]['spread']:.4f}; in each of 5 sets of 20 boxes "
              + " ".join(f"{v:.4f}" for v in f[kind]["sets"]))
