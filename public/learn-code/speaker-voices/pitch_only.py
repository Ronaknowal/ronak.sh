"""Who spoke when, by measured pitch alone. Added after the main test had been scored.

Same conversations, pieces, linkage and score as diarize.py, true speech times given.
In voices.py a voice moves by about 1 semitone from stretch to stretch inside a conversation,
and by about 3 from clip to clip in the verification test."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")
import csv
from pathlib import Path
import numpy as np
from der import score
from diarize import PARTS, average_linkage, cut_tree, pieces, rate, stretches, true_speech, write_out
from verify import measure_pitch
from voices import conversation

HERE, CUTS = Path(__file__).parent, np.arange(.5, 12.01, .5)


class Pitch:
    def __init__(self, seed, number):
        sound, self.truth = conversation(seed, number)
        self.on = true_speech(self.truth, len(sound) // 160)
        self.cut = pieces(self.on)
        pitch = np.array([measure_pitch(sound[a * 160:b * 160]) for a, b, _ in self.cut])
        self.joins = average_linkage(np.abs(pitch[:, None] - pitch[None]))

    def score(self, **how):
        label = cut_tree(self.joins, len(self.cut), **how)
        return score(self.truth, stretches(write_out(self.on, self.cut, label))) | {"found": int(label.max() + 1)}


if __name__ == "__main__":
    talks = [Pitch(7401, q) for q in range(24)]
    curve = [rate([t.score(height=c) for t in talks]) for c in CUTS]
    i = int(np.argmin(curve))
    print("Generated voices with fixed settings: these rates say nothing about real people.")
    print(f"Development: best cut {CUTS[i]} semitones, DER {100 * curve[i]:.1f}%; one step lower {100 * curve[max(i - 1, 0)]:.1f}%, higher {100 * curve[min(i + 1, len(CUTS) - 1)]:.1f}%")
    talks = [Pitch(7501, q) for q in range(36)]
    rows = {"count unknown": [t.score(height=CUTS[i]) for t in talks], "count given": [t.score(count=2 + q % 3) for q, t in enumerate(talks)]}
    print("\n36 test conversations           missed  confused    DER    JER")
    with open(HERE / "pitch_recordings.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["arm", "recording", "voices", "found", *PARTS, "jer"])
        for arm, x in rows.items():
            t = np.sum([[r[p] for p in PARTS] for r in x], 0)
            print(f"pitch alone, {arm:16s}{100 * t[0] / t[3]:8.1f}% {100 * t[2] / t[3]:8.1f}% {100 * rate(x):5.1f}% {100 * np.mean([r['jer'] for r in x]):5.1f}%")
            w.writerows([arm, q, 2 + q % 3, r["found"], *(round(r[p], 4) for p in PARTS), round(r["jer"], 4)] for q, r in enumerate(x))
    print("by number of voices, count unknown: " + ", ".join(f"{v}: {100 * rate(rows['count unknown'][v - 2::3]):.1f}%" for v in (2, 3, 4)))
    wrong = {"pitch": np.array([[sum(r[p] for p in PARTS[:3]), r["speech"]] for r in rows["count unknown"]])}
    for r in csv.DictReader(open(HERE / "diarize_recordings.csv")):
        if r["arm"] == "count unknown" and float(r["tolerance"]) == 0:
            wrong.setdefault(r["method"], []).append([sum(float(r[p]) for p in PARTS[:3]), float(r["speech"])])
    wrong = {k: np.array(v) for k, v in wrong.items()}
    def gaps(i):
        e = {k: 100 * v[i, 0].sum() / v[i, 1].sum() for k, v in wrong.items()}
        return e["plain"] - e["pitch"], e["LDA"] - e["pitch"], np.mean([e[f"network {k}"] for k in range(3)]) - e["pitch"]
    rng = np.random.default_rng(0)
    draws = [gaps(np.concatenate([rng.choice(np.arange(v, 36, 3), 12) for v in range(3)])) for _ in range(1000)]
    low, high = np.percentile(draws, (2.5, 97.5), axis=0)
    print("\nDER minus that of pitch alone, count unknown, in points: value, 95% interval over recordings")
    for k, (name, value) in enumerate(zip(("plain", "LDA", "network, mean of three"), gaps(np.arange(36)))):
        print(f"{name:24s}{value:6.1f}   {low[k]:6.1f} to {high[k]:5.1f}")
