"""An own baseline from ordinary days, used on days when the whole voice is a little louder or quieter.
Saves every answer in other-days-answers.csv. Needs all ten world files."""
import csv
import glob

import numpy as np
from habit import clips
from sklearn.linear_model import LogisticRegression
from splits import read, scaled
from voices import new_speaker

DAYS = (-6, -3, 0, 3, 6)                                   # dB louder than on the days of the baseline


def another_day(person, shift):
    """Level, slope and pitch move together, as in the habit of voices.py."""
    return {**person, "level": person["level"] + shift, "slope": person["slope"] - 0.35 * shift / 6,
            "pitch": person["pitch"] * 2 ** (shift / 6 * 3 / 12)}


def from_own_baseline(worlds):
    """The model of habit.py that sees each clip minus its speaker's own usual values."""
    X, Y = [], []
    for path in worlds:
        names, both = read(path)
        rng = np.random.default_rng([int(path[6:-4]), 9])
        for s in np.unique(names[:, 0]):
            rows = np.flatnonzero(names[:, 0] == s)
            y = rng.integers(0, 2, len(rows) - 5)
            X.append(both[y, rows[5:]] - np.median(both[0, rows[:5]], axis=0)), Y.append(y)
    return scaled(LogisticRegression()).fit(np.concatenate(X), np.concatenate(Y))


if __name__ == "__main__":
    worlds = sorted(glob.glob("world-*.csv"))
    if len(worlds) != 10:
        raise SystemExit(f"Needs the ten worlds 1001 to 1010, found {len(worlds)}. See README.md.")
    model, rng, rows = from_own_baseline(worlds), np.random.default_rng(2002), []
    for s in range(40):
        person = new_speaker(rng)
        base = np.median(clips(rng, person, 0, 5), axis=0)
        for shift in DAYS:
            usual, raised = (model.predict(clips(rng, another_day(person, shift), r, 8) - base) for r in (0, 1))
            rows.append([shift, s, "".join(map(str, usual)), "".join(map(str, raised))])
    with open("other-days-answers.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["shift_dB", "speaker", "usual_clips", "raised_clips"])      # 1 = marked raised
        out.writerows(rows)
    print("40 speakers, 8 usual and 8 raised clips on each kind of day")
    print("day against baseline   false flags   speakers   raised missed   speakers")
    for shift in DAYS:
        false = np.array([r[2].count("1") for r in rows if r[0] == shift])
        missed = np.array([r[3].count("0") for r in rows if r[0] == shift])
        day = "the same" if shift == 0 else f"{abs(shift)} dB {'louder' if shift > 0 else 'quieter'}"
        print(f"{day:20s} {false.sum():6d} of 320 {(false > 0).sum():4d} of 40 {missed.sum():8d} of 320 {(missed > 0).sum():4d} of 40")
