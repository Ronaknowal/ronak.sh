"""Two checks made after the main test; see the end of test-plan.md.
python recheck.py threads     scores the reruns with other thread counts (needs the extra trainings listed in README.md)
python recheck.py baseline    tunes the simple baselines on development pictures (under a minute; no training needed)
python recheck.py --saved     prints both tables from recheck-threads.npz and recheck-baseline.npz
Needs scikit-learn."""
import sys
import numpy as np
from agree import LABELLED, TEST
from compare import few, fit, linear, nearest
from fruit import draw, PROPERTIES

EXTRA = ["colour-0", "colour-0-threads1", "colour-0-threads4"] + [f"colour-{s}-threads1" for s in range(1, 7)] + ["plain-1-threads1", "mirror-3-threads1"]
STRENGTHS = (.01, .1, 1, 10, 100)


def share(guesses, y):
    return np.mean([(g == y).mean() for g in guesses])


def simple(unlabelled):
    """The simple descriptions of a picture that compete, as functions."""
    grey = lambda p: p.mean(1).reshape(len(p), -1)
    centre = grey(unlabelled).mean(0)
    axes = np.linalg.svd(grey(unlabelled) - centre, full_matrices=False)[2]
    out = {"raw pixels": lambda p: p.reshape(len(p), -1), "grey pixels": grey}
    for k in (8, 16, 32, 64):
        out[f"grey, {k} components"] = lambda p, k=k: (grey(p) - centre) @ axes[:k].T
    return out


def few_with(a, ya, b, C):
    """The ten draws of compare.py, with another strength."""
    rows = []
    for d in range(10):
        r = np.random.default_rng(d)
        i = np.r_[r.choice(np.flatnonzero(ya == 0), 8, False), r.choice(np.flatnonzero(ya == 1), 8, False)]
        rows.append(fit(a[i], ya[i], b, C))
    return rows


def score_threads():
    (A, ya, _), (B, yb, _) = draw(*LABELLED), draw(*TEST)
    threads = np.zeros((len(EXTRA), 3, 3))
    for m, name in enumerate(EXTRA):
        z = np.load(f"features/{name}.npz")
        for k, test in enumerate((nearest, linear, few)):
            for t in range(3):
                threads[m, k, t] = share(test(z["labelled"], ya[:, t], z["test"]), yb[:, t])
    np.savez("recheck-threads.npz", threads=threads)


def score_baseline():
    (A, ya, _), (B, yb, _) = draw(*LABELLED), draw(*TEST)
    (D, yd, _), (V, yv, _) = draw(1000, 400), draw(2000, 401)
    ways = simple(draw(4000, 100)[0])
    kind = 1
    tuned = np.array([[share(few_with(f(D), yd[:, kind], f(V), C), yv[:, kind]) for C in STRENGTHS] for f in ways.values()])
    way, c = np.unravel_index(tuned.argmax(), tuned.shape)
    f = list(ways.values())[way]
    np.savez("recheck-baseline.npz", tuned=tuned, ways=list(ways), best=[way, c],
             test=share(few_with(f(A), ya[:, kind], f(B), STRENGTHS[c]), yb[:, kind]))


if __name__ == "__main__":
    if "threads" in sys.argv:
        score_threads()
    elif "baseline" in sys.argv:
        score_baseline()
    if "--saved" not in sys.argv:
        sys.exit()
    z = np.load("recheck-threads.npz")
    print("1. The same trainings with other thread counts. No ending: 2 threads, as in the main test")
    print(f"{'':20}{'nearest':^24}{'linear, 1,000 labels':^24}{'linear, 16 labels':^24}\n{'':20}" + " ".join(f"{p:>6}" for p in PROPERTIES * 3))
    for name, row in zip(EXTRA, z["threads"]):
        print(f"{name:20}" + " ".join(f"{v:6.3f}" for v in row.ravel()))
    z = np.load("recheck-baseline.npz")
    print("\n2. Simple baselines for kind with 16 labels, on development pictures, by strength C")
    print(f"{'':24}" + "".join(f"{C:>7}" for C in STRENGTHS))
    for name, row in zip(z["ways"], z["tuned"]):
        print(f"{name:24}" + "".join(f"{v:7.3f}" for v in row))
    way, c = z["best"]
    print(f"best: {z['ways'][way]}, C = {STRENGTHS[c]}. Scored once on the test pictures: {z['test']:.3f}")
