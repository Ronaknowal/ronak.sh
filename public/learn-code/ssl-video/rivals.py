"""The rules that need no training, the exact ceilings, and what a tube leaves.

Mended after an earlier draft: one world split by display (probe / validation /
test), the ridge penalty chosen on separate validation displays, the share of the
most used answer beside every score, and two rivals added later — the raw film
with its own average over pictures taken off, and the hand-made movement rule with
the cut-out of the place where it found the engine.
"""
import os, sys, time
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "sm-shared"))
import films as W
import ssl_eval

import sys as _s
EXAM_WORLD = int(_s.argv[1]) if len(_s.argv) > 1 else 302


def flat(f):
    return W.patches(f).reshape(len(f), -1)


def found_engine(f):
    """Take away what each pixel is most of the time, then find the brightest
    4 x 2 block of each picture. Returns its column and row in each picture, the
    steps between them, a one-of-seven code for each step, and the cut-out itself."""
    lit = f - np.median(f, axis=1, keepdims=True)
    win = np.lib.stride_tricks.sliding_window_view(
        lit, (W.ENGINE_H, W.ENGINE_W), (2, 3))
    total = win.sum((-1, -2))
    n, frames, rows, cols = total.shape
    k = total.reshape(n, frames, -1).argmax(2)
    row, col = k // cols, k % cols
    cut = np.stack([[win[i, t, row[i, t], col[i, t]] for t in range(frames)]
                    for i in range(n)]).reshape(n, -1)
    step = np.diff(col, axis=1).astype(float)
    hot = (np.clip(step, -2, 4)[..., None] == np.arange(-2, 5)).reshape(n, -1).astype(float)
    return np.concatenate([col.astype(float), row.astype(float), step, hot], 1), cut


def tube_ceiling():
    """What a rule that sees one film can never fill under a tube: the dust and the
    grain, as shares of what one grey tone misses."""
    f, clean, _, _, _ = W.make(EXAM_WORLD - 1, 60, 5)
    p = W.patches(f)
    grey = p.reshape(len(p), -1).mean(1)[:, None, None, None]
    miss = ((p - grey) ** 2).mean()
    dust, grain = W.DUST ** 2, W.GRAIN ** 2
    print(f"one grey tone misses {miss:.4f}; the dust is {dust / miss:.3f} of it and "
          f"the grain {grain / miss:.3f}")
    print(f"  a place-by-place hole can in principle be filled to "
          f"{1 - grain / miss:.3f} (only the grain is unwinnable)")
    print(f"  a tube cannot be filled beyond {1 - (dust + grain) / miss:.3f}: its dust "
          f"appears in no picture of that film")


def ceilings():
    steps = {k: np.array(v) for k, v in W.RUNS.items()}
    print("exact ceilings for the timetable exam (4 timetables, chance .25)")
    for k in range(1, W.FRAMES + 1):
        seen = {}
        for name, s in steps.items():
            seen.setdefault(tuple(s[: k - 1]), []).append(name)
        right = sum(1 / len(v) for v in seen.values() for _ in v) / len(steps)
        print(f"  first {k} picture(s): {right:.3f}")
    ends = {}
    for name, s in steps.items():
        ends.setdefault(int(s.sum()), []).append(name)
    print(f"  the two end pictures only: "
          f"{sum(1 / len(v) for v in ends.values() for _ in v) / len(steps):.3f}"
          f"   (every timetable moves the engine {W.TOTAL} pixels: built in)")


def main():
    t0 = time.process_time()
    pics, _, engine, run, display = W.make(EXAM_WORLD, 160, 20)
    probe = np.flatnonzero(display < 40)
    val = np.flatnonzero((display >= 40) & (display < 60))
    test = np.flatnonzero(display >= 60)
    ssl_eval.check_groups(probe=np.unique(display[probe]), val=np.unique(display[val]),
                          test=np.unique(display[test]))
    print(f"exam world {EXAM_WORLD}: {len(probe)} labelled films of 40 displays, "
          f"{len(val)} validation films of 20 other displays, {len(test)} test films "
          f"of 100 other displays")

    places, cut = found_engine(pics)
    brightest = np.sort(cut.reshape(len(pics), W.FRAMES, -1), 2)[:, :, -4:].mean(1)
    rules = {
        "the whole film, raw": flat(pics),
        "one picture, raw": flat(pics[:, :1]),
        "the two end pictures, raw": flat(pics[:, [0, -1]]),
        "the first two pictures, raw": flat(pics[:, :2]),
        "raw, minus the film's average": flat(pics - pics.mean(1, keepdims=True)),
        "found engine: places and steps": places,
        "found engine, with its cut-out": np.concatenate([places, cut, brightest], 1),
    }
    print(f"{'rule':34s} {'engine':>16s} {'timetable':>16s} {'columns':>8s} {'blank':>6s}")
    for name, table in rules.items():
        cells = []
        for y in (engine, run):
            said = ssl_eval.linear_probe(table[probe], y[probe], table[test],
                                         val=table[val], y_val=y[val])
            most = np.bincount(said, minlength=4).max() / len(said)
            cells.append(f"{(said == y[test]).mean():.3f} ({most:.2f})")
        print(f"{name:34s} {cells[0]:>16s} {cells[1]:>16s} {table.shape[1]:8d} "
              f"{int(ssl_eval.blank_columns(table[probe]).sum()):6d}")
    print("  (in brackets: the share of films given the most used answer; above .9 "
          "a score is not a measurement of the features)")
    print()
    ceilings()
    print()
    tube_ceiling()
    print(f"processor {time.process_time() - t0:.1f}s")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
