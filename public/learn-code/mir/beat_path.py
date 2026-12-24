"""The best beat path, and a rigid grid to compare it with."""
import numpy as np
from make_music import lesson_song
from onset_tempo import RATE, find_period, onset_curve


def best_path(o, period, w):
    """Frames of the beats. Steps run from half the period to twice the period."""
    o = np.asarray(o, float)
    if o.ndim != 1 or len(o) == 0 or not np.isfinite(o).all() or not period >= 2 or not w >= 0:
        raise ValueError("needed: a finite curve, a period of at least 2 frames, and w of at least 0")
    steps = np.arange(max(1, round(period / 2)), round(2 * period) + 1)
    cost = w * np.log2(steps / period) ** 2
    best, came_from = o.copy(), np.full(len(o), -1)
    for m in range(steps[0], len(o)):
        reach = steps[steps <= m]
        total = best[m - reach] - cost[:len(reach)]
        i = int(total.argmax())
        if total[i] > 0:                              # otherwise it is better to start here
            best[m] += total[i]
            came_from[m] = m - reach[i]
    m, beats = int(best.argmax()), []
    while m >= 0:                                     # walk back
        beats.append(m)
        m = int(came_from[m])
    return np.array(beats[::-1]), best, came_from


def while_playing(beats, o, slack=4):
    """Drop beats before the first or after the last clear onset: nobody plays there."""
    clear = np.flatnonzero(np.asarray(o) > 1)
    return beats if len(clear) == 0 else beats[(beats >= clear[0] - slack) & (beats <= clear[-1] + slack)]


def rigid_grid(o, period, stretch=0.02):
    """Equal steps. The period may move by `stretch`; period and start give the highest average of the curve."""
    best = (-1.0, None)
    for p in np.arange(period * (1 - stretch), period * (1 + stretch) + 1e-9, 0.02):
        count = int((len(o) - 1 - p) / p) + 1
        starts = np.arange(0, int(p))
        at = starts[:, None] + p * np.arange(count)
        low = at.astype(int)
        value = ((1 - at + low) * o[low] + (at - low) * o[np.minimum(low + 1, len(o) - 1)]).mean(axis=1)
        i = int(value.argmax())
        if value[i] > best[0]:
            best = (value[i], np.arange(starts[i], len(o) - 1, p))
    return while_playing(best[1], o)


if __name__ == "__main__":
    o = [5, 0, 0, 0, 4, 0, 3, 0, 0, 0, 0, 0, 5]
    for w in (0, 2, 6):
        beats, best, came_from = best_path(o, 4, w)
        print(f"w = {w}: beats {beats}, total {best.max():.2f}")
    print("best:", best.round(2))
    print("from:", came_from)

    song = lesson_song()
    o = onset_curve(song["x"])
    period = find_period(o)
    beats = best_path(o, period, 5)[0] / RATE
    print(f"\nthe song: period {period} frames, {len(beats)} beats found, {len(song['beats'])} true")
    late = [1000 * (beats[np.abs(beats - t).argmin()] - t) for t in song["beats"]]
    print(f"found minus true, ms: from {min(late):.0f} to {max(late):.0f}")
