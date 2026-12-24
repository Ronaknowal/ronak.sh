"""Scores for beats and for chord names, with their inputs checked."""
import numpy as np


def times(values, name):
    """Beat times as an array: finite numbers, zero or later, strictly rising. An empty list is allowed."""
    try:
        t = np.asarray(values)
    except ValueError as error:
        raise ValueError(f"{name}: not a plain list of numbers") from error
    if t.size == 0 and t.ndim == 1:
        return np.zeros(0)
    if t.ndim != 1 or t.dtype.kind not in "iuf":
        raise ValueError(f"{name}: one flat list of numbers is needed")
    t = t.astype(float)
    if not np.isfinite(t).all() or t[0] < 0 or np.any(np.diff(t) <= 0):
        raise ValueError(f"{name}: times must be finite, not negative, and rising")
    return t


def beat_f(true, found, tolerance=0.070):
    """F: pair each beat at most once, within the tolerance; 2 * pairs / (true + found)."""
    true, found = times(true, "true beats"), times(found, "found beats")
    if not np.isscalar(tolerance) or isinstance(tolerance, (str, bool)) or not 0 <= tolerance < np.inf:
        raise ValueError("tolerance: a number of seconds, zero or more")
    if len(true) + len(found) == 0:
        raise ValueError("no beats at all: the score is not defined")
    i = j = pairs = 0
    while i < len(true) and j < len(found):
        if abs(true[i] - found[j]) <= tolerance + 1e-9:      # both lists rise, so the first possible pair is safe
            pairs, i, j = pairs + 1, i + 1, j + 1
        elif found[j] < true[i]:
            j += 1
        else:
            i += 1
    return 2 * pairs / (len(true) + len(found))


def longest_run(true, found, share=0.175):
    """Longest stretch of right beats, as a share of the longer list.

    Right: within 17.5% of a beat of an unused true beat, and the step from the beat
    before (for the first beat, to the next) agrees within 17.5% too.
    """
    true, found = times(true, "true beats"), times(found, "found beats")
    if len(true) < 2 or len(found) < 2:
        return 0.0
    used, run, best = set(), 0, 0
    for m, t in enumerate(found):
        near = int(np.abs(true - t).argmin())
        first = m == 0 or near == 0
        i, j = (min(near, len(true) - 2), min(m, len(found) - 2)) if first else (near - 1, m - 1)
        step, mine = true[i + 1] - true[i], found[j + 1] - found[j]
        right = near not in used and abs(t - true[near]) < share * step and abs(mine / step - 1) < share
        if right:
            used.add(near)
        run = run + 1 if right else 0
        best = max(best, run)
    return best / max(len(true), len(found))


def longest_run_any_level(true, found):
    """The same, best over: every beat, between the beats, twice as many, every second (two ways)."""
    true = times(true, "true beats")
    if len(true) < 4:
        return longest_run(true, found)
    double = np.interp(np.arange(0, len(true) - 0.5, 0.5), np.arange(len(true)), true)
    return max(longest_run(t, found) for t in (true, double[1::2], double, true[::2], true[1::2]))


def overlap(true, found):
    """Chords as (start, end, name) in seconds: share of the true time that carries the right name."""
    total = right = 0.0
    for rows in (true, found):
        for a, b, _ in rows:
            if not (np.isfinite(a) and np.isfinite(b) and a < b):
                raise ValueError("every chord needs a start before its end")
    ordered = sorted(found, key=lambda row: row[0])
    if any(after[0] < before[1] - 1e-9 for before, after in zip(ordered, ordered[1:])):
        raise ValueError("found chords must not overlap each other")
    for a, b, name in true:
        total += b - a
        right += sum(max(0.0, min(b, d) - max(a, c)) for c, d, other in found if other == name)
    if total == 0:
        raise ValueError("no labelled time")
    return right / total


if __name__ == "__main__":
    true = 0.5 + 0.5 * np.arange(16)
    answers = [("exact", true), ("twice as many", 0.5 + 0.25 * np.arange(31)), ("every second", true[::2]),
               ("between the beats", true[:-1] + 0.25), ("all 60 ms late", true + 0.06), ("all 80 ms late", true + 0.08),
               ("one missing", np.delete(true, 7)), ("click every 0.52 s", np.arange(0.5, 8.1, 0.52))]
    print("answer               F     longest run   any level")
    for name, found in answers:
        print(f"{name:19s} {beat_f(true, found):.2f}  {longest_run(true, found):9.2f}  {longest_run_any_level(true, found):10.2f}")

    chords = [(0, 2, "C"), (2, 4, "Am"), (4, 6, "F")]
    guess = [(0, 2.5, "C"), (2.5, 4, "Am"), (4, 5, "Dm"), (5, 6, "F")]
    print("\nchord overlap:", round(overlap(chords, guess), 3), "  always C:", round(overlap(chords, [(0, 6, "C")]), 3))
    for bad in ([1, 0.5], [0.5, float("nan")], "0.5, 1.0", [[0.5, 1.0]], None, [-1, 2]):
        try:
            print("accepted", bad, beat_f(true, bad))
        except ValueError as error:
            print("refused:", error)
