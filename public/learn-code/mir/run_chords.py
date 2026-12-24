"""Chord names frame by frame and steadied, on made-up music. About 3 minutes.

python run_chords.py answers.json     every named frame is saved there
"""
import json
import sys

import numpy as np
from chroma_chords import HOP, PATTERNS, chroma, closeness, pieces_of, steady, tuning
from make_music import CHORDS, FS, chord_name, piece
from run_beats import interval

COSTS = (0.05, 0.1, 0.2, 0.4, 0.8, 1.6)


def prepare(seed, chord_beats=4, cents=0.0, correct=False):
    s = piece(np.random.default_rng(seed), chord_beats=chord_beats, cents=cents)
    score = closeness(chroma(s["x"], tuning(s["x"]) if correct else 0.0))
    t = np.arange(score.shape[1]) * HOP / FS
    inside = (t >= s["chords"][0][0]) & (t < s["chords"][-1][1])
    true = np.array([next(c for a, b, c in s["chords"] if a <= x < b) for x in t[inside]])
    return score, inside, true, s


if __name__ == "__main__":
    rows, names = [], []
    for i in range(30):
        score, inside, true, _ = prepare([9510, i])
        rows.append([np.mean(steady(score, c)[inside] == true) for c in COSTS])
        names += true.tolist()
    mean = np.mean(rows, axis=0)
    cost, common = COSTS[int(mean.argmax())], int(np.bincount(names, minlength=24).argmax())
    print("validation overlap by switch cost:", dict(zip(COSTS, mean.round(3).tolist())))
    print(f"chosen: switch cost {cost}; commonest chord of the validation pieces: {chord_name(common)}\n", flush=True)

    answers = []
    sets = [("4 beats", 9610, 60, 4, 0, False), ("2 beats", 9611, 30, 2, 0, False), ("1 beat", 9612, 30, 1, 0, False),
            ("in tune", 9613, 30, 4, 0, False), ("in tune, corrected", 9613, 30, 4, 0, True),
            ("40 cents sharp", 9613, 30, 4, 40, False), ("40 cents, corrected", 9613, 30, 4, 40, True)]
    print("chord lasts / set        frame by frame   steadied    difference, 95% interval   ahead/level/behind   pieces: true, raw, steadied   always one name   commonest inside")
    kept = {}
    for name, seed, count, chord_beats, cents, correct in sets:
        rows = []
        for i in range(count):
            score, inside, true, s = prepare([seed, i], chord_beats, cents, correct)
            raw, calm = score.argmax(axis=0)[inside], steady(score, cost)[inside]
            rows.append([np.mean(raw == true), np.mean(calm == true), pieces_of(true), pieces_of(raw), pieces_of(calm),
                         np.mean(true == common), np.bincount(true).max() / len(true)])
            answers.append(dict(set=name, piece=i, key=s["key"], true=true.tolist(), raw=raw.tolist(), steadied=calm.tolist()))
        r = kept[name] = np.array(rows, float)
        d = r[:, 1] - r[:, 0]
        m, lo, hi = interval(d)
        a = r.mean(axis=0)
        print(f"{name:22s}   {a[0]:.3f}            {a[1]:.3f}       {m:+.3f}  [{lo:+.3f}, {hi:+.3f}]      "
              f"{(d > 1e-9).sum()}/{(abs(d) <= 1e-9).sum()}/{(d < -1e-9).sum()}             {a[2]:.0f}, {a[3]:.0f}, {a[4]:.0f}                       {a[5]:.3f}             {a[6]:.3f}", flush=True)
    d = kept["40 cents, corrected"][:, 1] - kept["40 cents sharp"][:, 1]
    print("\n40 cents sharp, steadied, corrected minus not: {:+.3f}  [{:+.3f}, {:+.3f}]".format(*interval(d)), f" ahead {(d > 1e-9).sum()}, behind {(d < -1e-9).sum()}")
    if len(sys.argv) > 1:
        json.dump(dict(cost=cost, common=common, answers=answers), open(sys.argv[1], "w"))

    alike = np.rint(3 * PATTERNS @ PATTERNS.T).astype(int)
    for kind in ("raw", "steadied"):
        wrong, even = np.zeros(4), np.zeros(4)
        for a in (a for a in answers if a["set"] == "4 beats"):
            others = [(a["key"] + step) % 12 + 12 * minor for step, minor in CHORDS]
            for t, g in zip(a["true"], a[kind]):
                if t != g:
                    wrong[alike[t, g]] += 1
                    for c in others:
                        even[alike[t, c]] += (c != t) / 5
        print(f"wrong frames, 4 beats, {kind}: {int(wrong.sum())}; share by notes in common 0, 1, 2:", (wrong[:3] / wrong.sum()).round(2),
              " if drawn evenly from the key's other chords:", (even[:3] / even.sum()).round(2))
