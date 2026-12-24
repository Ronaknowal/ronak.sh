"""Best path, rigid grid and fixed click on made-up music. About 5 minutes.

python run_beats.py answers.json      every found beat is saved there
"""
import json
import sys

import numpy as np
from beat_path import best_path, rigid_grid, while_playing
from make_music import FS, piece
from onset_tempo import RATE, find_period, onset_curve
from scores import beat_f, longest_run, longest_run_any_level

WEIGHTS, STRETCHES = (5, 20, 50, 100, 300), (0.01, 0.02, 0.04)


def slowing(u):
    return 1 + u / 3


def swinging(u):
    return 1 + 0.3 * np.sin(6 * np.pi * u)


def song(seed, kind):
    bend = {"steady": None, "uneven": None, "slowing": slowing, "swinging": swinging}[kind]
    return piece(np.random.default_rng(seed), bend=bend, groups=(2, 2, 3) if kind == "uneven" else (1,))


def path(o, period, w):
    """The best path, cut to the part that sounds, as the grid and the click are."""
    return while_playing(best_path(o, period, w)[0], o) / RATE


def click(true, seconds, o):
    """120 per minute; the start is chosen with the true beats in hand, so this is generous."""
    options = [while_playing(np.arange(s, seconds, 0.5) * RATE, o) / RATE for s in np.arange(0, 0.5, 0.01)]
    return max(options, key=lambda c: beat_f(true, c))


def interval(d, seed=1):
    rng = np.random.default_rng(seed)
    means = np.array([rng.choice(d, len(d)).mean() for _ in range(10000)])
    return [float(d.mean()), *map(float, np.percentile(means, [2.5, 97.5]))]


def choose():
    rows = []
    for i in range(40):
        s = song([9500, i], "steady" if i < 20 else ("slowing", "swinging")[i % 2])
        o = onset_curve(s["x"])
        p = find_period(o)
        rows.append([beat_f(s["beats"], path(o, p, w)) for w in WEIGHTS]
                    + [beat_f(s["beats"], rigid_grid(o, p, r) / RATE) for r in STRETCHES])
    mean = np.mean(rows, axis=0)
    print("validation F, path, w =", dict(zip(WEIGHTS, mean[:5].round(3).tolist())))
    print("validation F, grid, period within", dict(zip(STRETCHES, mean[5:].round(3).tolist())), flush=True)
    return WEIGHTS[int(mean[:5].argmax())], STRETCHES[int(mean[5:].argmax())]


if __name__ == "__main__":
    w, stretch = choose()
    print(f"chosen: w = {w}, period within {stretch}\n")
    sets = {"steady": (9600, 100), "moving": (9601, 80), "uneven": (9602, 40)}
    answers = []
    for name, (seed, count) in sets.items():
        for i in range(count):
            kind = name if name != "moving" else ("slowing", "swinging")[i % 2]
            s = song([seed, i], kind)
            o, true = onset_curve(s["x"]), s["beats"]
            p, plain = find_period(o), find_period(o, None)
            found = dict(path=path(o, p, w), grid=rigid_grid(o, p, stretch) / RATE,
                         click=click(true, len(s["x"]) / FS, o))
            answers.append(dict(set=name, kind=kind, piece=i, bpm=round(s["bpm"], 3), period=p, period_no_preference=plain,
                                true=true.round(4).tolist(), **{k: np.round(v, 4).tolist() for k, v in found.items()}))
    if len(sys.argv) > 1:
        json.dump(dict(w=w, stretch=stretch, answers=answers), open(sys.argv[1], "w"))

    print("mean score          path  grid  click      path minus grid, 95% interval     path ahead / level / behind")
    for name in ("steady", "moving", "slowing", "swinging", "uneven"):
        rows = [a for a in answers if name in (a["set"], a["kind"])]
        f = {k: np.array([beat_f(a["true"], a[k]) for a in rows]) for k in ("path", "grid", "click")}
        d = f["path"] - f["grid"]
        m, lo, hi = interval(d)
        print(f"F, {name:9s} ({len(rows):3d})  {f['path'].mean():.3f} {f['grid'].mean():.3f} {f['click'].mean():.3f}"
              f"      {m:+.3f}  [{lo:+.3f}, {hi:+.3f}]           {(d > 1e-9).sum()} / {(abs(d) <= 1e-9).sum()} / {(d < -1e-9).sum()}")
        for title, measure in (("longest run", longest_run), ("any level", longest_run_any_level)):
            print(f"   {title:13s}   ", " ".join(f"{np.mean([measure(a['true'], a[k]) for a in rows]):.3f}" for k in ("path", "grid", "click")))

    print("\nsteady pieces: found tempo / true tempo, within 4%")
    rows = [a for a in answers if a["set"] == "steady"]
    for title, key in (("with the preference", "period"), ("without", "period_no_preference")):
        for low, high in ((60, 86.5), (86.5, 124.8), (124.8, 180.1)):
            r = np.array([60 * RATE / a[key] / a["bpm"] for a in rows if low <= a["bpm"] < high])
            n = [int((abs(r / q - 1) < 0.04).sum()) for q in (1, 0.5, 2)]
            print(f"  {title:20s} {low:5.1f} to {high:5.1f} ({len(r)}): right {n[0]}  half {n[1]}  double {n[2]}  other {len(r) - sum(n)}")
