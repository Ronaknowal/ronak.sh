"""People whose usual voice is already loud. Saves every answer in habit-answers.csv. Needs all ten world files."""
import csv
import glob

import numpy as np
from sklearn.linear_model import LogisticRegression
from splits import read, scaled
from voices import measure, new_room, new_sentence, new_speaker, speak


def clips(rng, person, raised, count):
    return np.array([measure(speak(rng, person, new_sentence(rng), new_room(rng), raised)[0]) for _ in range(count)])


if __name__ == "__main__":
    worlds = sorted(glob.glob("world-*.csv"))
    if len(worlds) != 10:
        raise SystemExit(f"Needs the ten worlds 1001 to 1010, found {len(worlds)}. See README.md.")
    X, Y, own = [], [], []
    for path in worlds:                # training: the setting is a coin toss
        names, both = read(path)
        rng = np.random.default_rng([int(path[6:-4]), 9])
        for s in np.unique(names[:, 0]):
            rows = np.flatnonzero(names[:, 0] == s)
            y = rng.integers(0, 2, len(rows) - 5)
            x = both[y, rows[5:]]
            X.append(x), Y.append(y), own.append(x - np.median(both[0, rows[:5]], axis=0))
    Y = np.concatenate(Y)
    absolute = scaled(LogisticRegression()).fit(np.concatenate(X), Y)
    relative = scaled(LogisticRegression()).fit(np.concatenate(own), Y)

    rng = np.random.default_rng(2001)
    with open("habit-answers.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["habit_dB", "speaker", "baseline", "usual_clips", "raised_clips"])   # 1 = marked raised
        for habit in (0, 3, 6):
            for s in range(20):
                person = new_speaker(rng, habit)
                quiet, loud = (np.median(clips(rng, person, r, 5), axis=0) for r in (0, 1))
                test = [clips(rng, person, r, 8) for r in (0, 1)]
                for name, model, base in (("none", absolute, 0), ("usual", relative, quiet), ("raised", relative, loud)):
                    out.writerow([habit, s, name] + ["".join(map(str, model.predict(x - base))) for x in test])
    print("scored 60 speakers")
