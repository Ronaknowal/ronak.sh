"""Leave the detector on: 12 new homes, 30 minutes each, with sounds that no label names.

python all_day.py          all twelve homes
python all_day.py 0 3      only homes 0, 1 and 2, kept for the full run
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.stats import chi2

import sets
from clip_labels import AFTER, best_threshold
from network import listen, standardise, trained
from rules import to_events
from sounds import FS, HOP, KINDS, background, fade, log_mel, make_home, make_sound, record

MINUTES, HOMES, PIECE, MARGIN = 30, 12, 60, 2        # the last two in seconds
CLOCK = 1000                                          # second of the endless background at which listening starts
OTHERS = ["dish", "oven beep", "humming", "tap"]     # nobody labelled these, and the network never met them


def other_sound(name, rng):
    seconds = {"dish": 0.5, "oven beep": 1.0, "humming": rng.uniform(2, 6), "tap": rng.uniform(10, 40)}[name]
    n = round(seconds * FS)
    t = np.arange(n) / FS
    if name == "dish":
        x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.08) for f in rng.uniform(3500, 6500, 3))
    elif name == "oven beep":
        x = np.sin(2 * np.pi * rng.uniform(2100, 2500) * t) * fade(n)
    elif name == "humming":
        f = rng.uniform(140, 260) * (1 + 0.15 * np.sin(2 * np.pi * rng.uniform(0.3, 0.8) * t))
        phase = 2 * np.pi * np.cumsum(f) / FS
        x = sum(np.sin(h * phase) / h for h in range(1, 9)) * fade(n, 0.1)
    else:
        x = np.diff(rng.standard_normal(n + 1)) * fade(n, 0.3)
    return x / np.sqrt(np.mean(x ** 2)), seconds


def half_hour(number):
    """The home, what happens in it, and the ready-made sounds."""
    rng = np.random.default_rng([3303, number])
    home, events, sounds = make_home(rng), [], []
    for name in KINDS * 2 + OTHERS * 5:
        if name in KINDS:
            seconds = float(np.exp(rng.uniform(np.log(0.4), np.log(7))))
            samples = make_sound(name, seconds, home, rng)
        else:
            samples, seconds = other_sound(name, rng)
        while True:
            onset = float(rng.uniform(5, MINUTES * 60 - 45))
            if all(e[0] != name or onset > e[2] + 1 or onset + seconds < e[1] - 1 for e in events):
                break
        level = float(rng.uniform(-15, 10))
        events.append((name, onset, onset + seconds, level))
        sounds.append((samples, onset, onset + seconds, level))
    return home, events, sounds


def step_scores(home, sounds, net, mean, spread):
    """Sixty seconds at a time with a margin on both sides; the margins are cut off, so the row has no seams."""
    scale, rows, per_second = np.sqrt(np.mean(background(home, 0, 10) ** 2)), [], FS // HOP
    for first in range(0, MINUTES * 60, PIECE):
        a, b = first - MARGIN, first + PIECE + MARGIN
        near = [(x, on + CLOCK, off + CLOCK, db) for x, on, off, db in sounds if on < b and off + 1 > a]
        mel = log_mel(record(home, near, None, a + CLOCK, b + CLOCK, scale))
        p = listen(net, standardise(mel[None], mean, spread)[0], "timed labels")[0][0]
        rows.append(p[MARGIN * per_second // 5: -MARGIN * per_second // 5])
    return np.concatenate(rows)


def touch(a, b):
    return a[1] < b[2] and b[1] < a[2]


def rate(count, hours):
    """Alarms per hour with the exact 95% interval for a count of separate, steady alarms."""
    low = chi2.ppf(0.025, 2 * count) / 2 if count else 0
    high = chi2.ppf(0.975 if count else 0.95, 2 * count + 2) / 2
    return f"{count / hours:5.2f}   {low / hours:.2f} to {high / hours:.2f}"


if __name__ == "__main__":
    first, last = (int(v) for v in sys.argv[1:3]) if len(sys.argv) > 2 else (0, HOMES)
    files = [Path("trained") / f"day-{number}.json" for number in range(first, last)]
    if not all(file.exists() for file in files):                   # homes already heard are read from ./trained
        net, mean, spread = trained("A", "timed labels", 0)
        val = sets.validation()
        v = listen(net, standardise(val["mel"], mean, spread)[0], "timed labels")[0]
        limits = [best_threshold(v[..., k].ravel(), val["steps"][..., k].ravel()) for k in range(6)]
        strict = [1 - (1 - t) / 10 for t in limits]                # a tenth of the distance to 1
    results = []
    for number, file in zip(range(first, last), files):
        if not file.exists():
            home, events, sounds = half_hour(number)
            p = step_scores(home, sounds, net, mean, spread)
            out = {}
            for name, t in (("validation", limits), ("strict", strict)):
                found = to_events(p, t, KINDS, **AFTER)
                wrong = [f for f in found if not any(e[0] == f[0] and touch(e, f) for e in events)]
                out[name] = dict(
                    heard={k: sum(e[0] == k and any(f[0] == k and touch(e, f) for f in found) for e in events) for k in KINDS},
                    false={k: sum(f[0] == k for f in wrong) for k in KINDS},
                    during={o: sum(any(e[0] == o and touch(e, f) for e in events) for f in wrong) for o in OTHERS},
                    silent=sum(not any(touch(e, f) for e in events) for f in wrong))
            file.write_text(json.dumps(out))
        results.append(json.loads(file.read_text()))

    hours = len(results) * MINUTES / 60
    print(f"{len(results)} new homes, {MINUTES} minutes each: {hours:g} hours. In every home: each kind twice, and {len(OTHERS) * 5} sounds nobody labelled.")
    for name, title in (("validation", "thresholds from validation clips"), ("strict", "stricter thresholds, a tenth of the distance to 1")):
        r = [x[name] for x in results]
        print(f"\n{title}\nkind      heard   false alarms   per hour, 95% interval    most in one home")
        for k in KINDS:
            wrong = sum(x["false"][k] for x in r)
            print(f"{k:8s} {sum(x['heard'][k] for x in r):2d}/{2 * len(r)} {wrong:10d}       {rate(wrong, hours):27s} {max(x['false'][k] for x in r):4d}")
        print("false alarms by home:", " ".join(str(sum(x["false"].values())) for x in r))
        print("false motors by home:", " ".join(str(x["false"]["motor"]) for x in r))
        print("during silence, by home:", " ".join(str(x["silent"]) for x in r))
        print("while this sounded:  ", ", ".join(f"{o} {sum(x['during'][o] for x in r)}" for o in OTHERS), "| nothing at all", sum(x["silent"] for x in r))
