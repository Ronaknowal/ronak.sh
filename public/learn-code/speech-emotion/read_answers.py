"""Every score of sections 6 and 7, counted from the saved answers."""
import csv

import numpy as np

WORLDS = ["nothing", "speaker", "sentence", "room"]
SPLITS = ["clip", "speaker", "sentence", "room"]


def bits(text):
    return np.array(list(text), int)


def average_recall(true, answer):
    """Each setting counts the same, however many clips it has."""
    return np.mean([(answer[true == c] == c).mean() for c in (0, 1)])


def interval(values, seed=1):
    """95% interval for a mean, drawing whole worlds or whole speakers again."""
    rng = np.random.default_rng(seed)
    draws = rng.choice(values, (10000, len(values))).mean(axis=1)
    return np.percentile(draws, [2.5, 97.5])


def split_scores(path="split-answers.csv"):
    scores = {}
    for row in csv.DictReader(open(path)):
        key = row["method"], row["goes_with"], row["split"]
        scores.setdefault(key, []).append(average_recall(bits(row["true"]), bits(row["answer"])))
    return {k: np.array(v) for k, v in scores.items()}


if __name__ == "__main__":
    s = split_scores()
    for method in ("nearest five", "logistic"):
        print(f"{method}: mean of {len(s[method, 'nothing', 'clip'])} worlds\ngoes with    random clips   new speakers   new sentences   new rooms")
        for w in WORLDS:
            print(f"{w:10s}" + "".join(f"{s[method, w, split].mean():15.2f}" for split in SPLITS))
    print("\nrules, random clips     nothing  speaker  sentence  room")
    for rule in ("commonest", "length", "level"):
        print(f"{rule:22s}" + "".join(f"{s[rule, w, 'clip'].mean():9.2f}" for w in WORLDS))
    print(f"{'name of the cause':22s}{'-':>9s}" + "".join(f"{s[w, w, 'clip'].mean():9.2f}" for w in WORLDS[1:]))
    print("\nnearest five, split on the cause against random clips")
    for w in WORLDS[1:]:
        drop = s["nearest five", w, "clip"] - s["nearest five", w, w]
        extra = drop - (s["nearest five", "nothing", "clip"] - s["nearest five", "nothing", w])
        low, high = interval(extra)
        lowest = sum(np.argmin([s["nearest five", w, split][i] for split in SPLITS]) == SPLITS.index(w) for i in range(len(drop)))
        print(f"{w:10s} lower in {(drop > 0).sum()} of {len(drop)} worlds, by {drop.mean():.2f}; lowest of the four in {lowest}\n"
              f"           beyond the 'nothing' world {extra.mean():.2f}, interval {low:.2f} to {high:.2f}; above zero in {(extra > 0).sum()}")

    rows = list(csv.DictReader(open("habit-answers.csv")))
    print("\nhabit   baseline   false flags   speakers with one   raised caught   false-flag share, interval")
    for habit in ("0", "3", "6"):
        for base in ("none", "usual", "raised"):
            part = [r for r in rows if r["habit_dB"] == habit and r["baseline"] == base]
            false = np.array([bits(r["usual_clips"]).sum() for r in part])
            caught = sum(bits(r["raised_clips"]).sum() for r in part)
            low, high = interval(false / 8)
            print(f"{habit} dB    {base:8s} {false.sum():5d} of {8 * len(part)} {(false > 0).sum():10d} of {len(part)}"
                  f" {caught:12d} of {8 * len(part)} {false.mean() / 8:9.2f}, {low:.2f} to {high:.2f}")
