"""Summaries of the saved runs. "python report.py tune" shows the choice of the settings instead."""
import json
import sys

import numpy as np

from compare import RUNS, path

DRAWS = 10_000


def middle(x):
    """Mean of the middle half of the runs."""
    x = np.sort(np.asarray(x, float), -1)
    cut = x.shape[-1] // 4
    return x[..., cut:x.shape[-1] - cut].mean(-1)


def with_interval(x):
    """Middle-half mean and its 95% bootstrap interval over runs."""
    x = np.asarray(x, float)
    again = x[np.random.default_rng(1).integers(len(x), size=(DRAWS, len(x)))]
    return (middle(x), *np.percentile(middle(again), (2.5, 97.5)))


def show(x, sign=""):
    m, low, high = with_interval(x)
    return f"{m:{sign}.3f} [{low:{sign}.3f}, {high:{sign}.3f}]"


def verdict(x):
    """The words were fixed before the runs: 0.05 is the smallest difference that counts."""
    m, low, high = with_interval(x)
    if low <= 0 <= high:
        return "not settled"
    return "small" if abs(m) < 0.05 else "helps" if m > 0 else "hurts"


def load(phase, set_name, arm):
    return json.loads(path(phase, set_name, arm).read_text())["runs"]


def column(set_name, arm, what="last", phase="final"):
    runs = load(phase, set_name, arm)
    if what == "last":
        return np.array([r["checks"][-1] for r in runs])
    if what == "speed":
        return np.array([np.mean(r["checks"]) for r in runs])
    if what == "seeing":
        return np.array([r["right_unseen"] - r["guess_unseen"] for r in runs])
    return np.array([r[what] for r in runs], float)


FIRST_WEIGHTS, SMALL_WEIGHTS = ("0.1", "0.3", "1"), ("0.001", "0.003")


def matching_arm(weights=FIRST_WEIGHTS):
    """The weight of the matching task with the highest mean on the tuning seeds."""
    def score(arm):
        rows = load("tune", "stored", arm)
        return max(np.mean([r["checks"][-1] for r in rows if r["step_size"] == s])
                   for s in sorted({r["step_size"] for r in rows}))
    return max((f"shift + matching {w}" for w in weights
                if path("tune", "stored", f"shift + matching {w}").exists()), key=score)


def tuning():
    print("mean share of the best return at the last update, tuning seeds 0 to 3")
    for file in sorted(RUNS.glob("tune-*.json")):
        saved = json.loads(file.read_text())
        rows = saved["runs"]
        sizes = sorted({r["step_size"] for r in rows})
        print(f"{saved['set']:9s}{saved['arm']:22s}" + "".join(
            f"   {z:g}: {np.mean([r['checks'][-1] for r in rows if r['step_size'] == z]):.3f}" for z in sizes))


def final():
    matching = matching_arm()
    stored = ["true state", "untrained", "plain", "shift", "shift, batch 64", "DrQ", matching, "mirror",
              "mirror and exchange"]
    print("Middle-half mean over ten runs with a 95% interval over runs. Share of the best return.\n")
    print("1,000 stored steps, 3,000 updates")
    print("arm                    step size  last update            mean of the checks     camera moved"
          "           silent units of 82")
    for arm in stored:
        size = load("final", "stored", arm)[0]["step_size"]
        moved = "-" if arm == "true state" else show(column("stored", arm, "moved_camera"))
        silent = "-" if arm == "true state" else f"{np.median(column('stored', arm, 'silent_units')):.0f}"
        print(f"{arm:23s}{size:<11g}{show(column('stored', arm)):23s}"
              f"{show(column('stored', arm, 'speed')):23s}{moved:23s}{silent:>5s}")
    print("\npictures that the run never met (mirror arms: nor their mirror image): share of right buttons")
    print("arm                    right                  right minus guessing")
    for arm in stored:
        x = column("stored", arm, "seeing")
        low, high = with_interval(x)[1:]
        word = "sees" if low > 0 else "worse than guessing" if high < 0 else "not settled"
        print(f"{arm:23s}{show(column('stored', arm, 'right_unseen')):23s}{show(x, '+'):26s}{word}")
    guess, unseen = column("stored", "plain", "guess_unseen"), column("stored", "plain", "unseen")
    print(f"guessing: {guess.mean():.3f}; unmet pictures per run: {unseen.min():.0f} to {unseen.max():.0f} of 600")
    guess, unseen = column("stored", "mirror", "guess_unseen"), column("stored", "mirror", "unseen")
    print(f"mirror arms: guessing {guess.mean():.3f}; unmet {unseen.min():.0f} to {unseen.max():.0f}")

    print("\npaired differences, last update")
    pairs = [("shift", "plain"), ("mirror and exchange", "mirror"), ("mirror and exchange", "plain"),
             ("mirror", "plain"), ("DrQ", "shift"), ("DrQ", "shift, batch 64"), ("shift, batch 64", "shift"),
             (matching, "shift"), ("untrained", "plain")]
    for a, b in pairs:
        x = column("stored", a) - column("stored", b)
        print(f"{a:22s} minus {b:16s} {show(x, '+'):26s} {verdict(x)}")

    x = column("stored", "shift, batch 64") - column("stored", "true state")
    print(f"looked at afterwards: shift, batch 64 minus true state {show(x, '+')} {verdict(x)}")
    x = column("stored", "shift", "moved_camera") - column("stored", "shift")
    print(f"looked at afterwards: shift, camera moved minus still {show(x, '+')} {verdict(x)}")

    small = matching_arm(FIRST_WEIGHTS + SMALL_WEIGHTS)
    size = load("after", "stored", small)[0]["step_size"]
    a, b = column("stored", small, phase="after"), column("stored", "shift", phase="after")
    print("\nrun after the review, seeds 4000 to 4009: the weight that did best of all on the tuning seeds")
    print(f"{small}, step size {size:g}: {show(a)}   shift: {show(b)}")
    print(f"difference {show(a - b, '+')} {verdict(a - b)}")

    print("\nencoder swap: encoder kept, new head, same stored steps, no changed pictures")
    for arm in ("untrained", "plain", "shift", "mirror and exchange"):
        name = "stored" if arm == "untrained" else "swap"
        print(f"{arm:23s}{show(column(name, arm)):23s}", end="")
        if arm != "plain":
            x = column(name, arm) - column("swap", "plain")
            print(f"minus plain {show(x, '+'):26s} {verdict(x)}", end="")
        print()

    print("\namount of data, settings chosen at 1,000 steps")
    for name, steps in (("stored-500", 500), ("stored", 1000), ("stored-3000", 3000)):
        a, b = column(name, "shift"), column(name, "plain")
        print(f"{steps:5d} steps: plain {show(b)}   shift {show(a)}   difference {show(a - b, '+')} {verdict(a - b)}")

    for (few, steps), (many, more) in ((("stored-500", 500), ("stored", 1000)), (("stored", 1000), ("stored-3000", 3000))):
        x = column(few, "shift") - column(many, "plain")
        print(f"shift with {steps} minus plain with {more}: {show(x, '+')} {verdict(x)}")

    print("\nwhile playing, 6,000 steps")
    print("arm                    step size  last update            mean of the checks     camera moved")
    for arm in ("true state", "plain", "shift"):
        size = load("final", "playing", arm)[0]["step_size"]
        moved = "-" if arm == "true state" else show(column("playing", arm, "moved_camera"))
        print(f"{arm:23s}{size:<11g}{show(column('playing', arm)):23s}{show(column('playing', arm, 'speed')):23s}{moved}")
    for arm in ("true state", "plain", "shift"):
        checks = np.array([r["checks"] for r in load("final", "playing", arm)])
        print(f"{arm:11s} after 1,000 to 6,000 steps: " + "  ".join(f"{middle(c):.3f}" for c in checks.T))
    for what, name in (("last", "last update"), ("speed", "mean of the checks"), ("moved_camera", "camera moved")):
        x = column("playing", "shift", what) - column("playing", "plain", what)
        print(f"shift minus plain, {name:20s}{show(x, '+'):26s} {verdict(x)}")


if __name__ == "__main__":
    tuning() if sys.argv[1:] == ["tune"] else final()
