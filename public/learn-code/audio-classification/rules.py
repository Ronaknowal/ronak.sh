"""Turn step scores into events, then score a list of events. No library needed beyond NumPy."""
import numpy as np


def runs(on):
    """[(first step, step after the last)] for every unbroken stretch of True."""
    edge = np.diff(np.concatenate([[0], np.asarray(on, int), [0]]))
    return list(zip(np.where(edge == 1)[0].tolist(), np.where(edge == -1)[0].tolist()))


def smooth(on, width):
    """Median filter of an on/off row: each step takes the majority of `width` steps around it."""
    if width < 1 or width % 2 == 0:
        raise ValueError("width must be an odd number of steps")
    count = np.convolve(np.asarray(on, int), np.ones(width, int), mode="full")[width // 2:][: len(on)]
    return count > width // 2


def close_gaps(found, longest):
    out = []
    for a, b in found:
        if out and a - out[-1][1] <= longest:
            out[-1] = (out[-1][0], b)
        else:
            out.append((a, b))
    return out


def drop_short(found, shortest):
    return [(a, b) for a, b in found if b - a >= shortest]


def to_events(scores, thresholds, kinds, width=1, gap=0, shortest=1, step=5, hop=320, fs=16_000):
    """scores: (steps, kinds). Returns (kind, onset, offset) in seconds, by the outer edges of the steps."""
    events = []
    for k, kind in enumerate(kinds):
        found = runs(smooth(scores[:, k] >= thresholds[k], width))
        for a, b in drop_short(close_gaps(found, gap), shortest):
            events.append((kind, max(0.0, (step * a - 0.5) * hop / fs), (step * b - 0.5) * hop / fs))
    return sorted(events, key=lambda e: e[1])


# ---------- scoring ----------
def segment_counts(truth, found, seconds, block=1.0):
    """Correct, false and missed (kind, block) pairs; then substitutions, deletions and insertions."""
    def cells(events):
        return {(e[0], j) for e in events for j in range(int(np.ceil(seconds / block)))
                if e[1] < (j + 1) * block and e[2] > j * block}
    t, f = cells(truth), cells(found)
    sub = dele = ins = 0
    for j in {j for _, j in t ^ f}:
        extra, missed = sum(c[1] == j for c in f - t), sum(c[1] == j for c in t - f)
        sub += min(extra, missed)
        dele += max(0, missed - extra)
        ins += max(0, extra - missed)
    return dict(correct=len(t & f), false=len(f - t), missed=len(t - f), substitutions=sub, deletions=dele, insertions=ins)


def fits(true, found, tolerance=0.2, offset=True):
    kind, a, b = true[:3]
    late = max(tolerance, 0.5 * (b - a))
    return kind == found[0] and abs(found[1] - a) <= tolerance + 1e-9 and (not offset or abs(found[2] - b) <= late + 1e-9)


def event_counts(truth, found, tolerance=0.2, offset=True):
    """The largest one-to-one matching between true and found events (augmenting paths)."""
    partner = {}

    def place(i, seen):
        for j, f in enumerate(found):
            if j not in seen and fits(truth[i], f, tolerance, offset):
                seen.add(j)
                if j not in partner or place(partner[j], seen):
                    partner[j] = i
                    return True
        return False

    correct = sum(place(i, set()) for i in range(len(truth)))
    return dict(correct=correct, false=len(found) - correct, missed=len(truth) - correct)


def rates(c):
    """Precision, recall, F1. None where the score is not defined."""
    hit, false, missed = c["correct"], c["false"], c["missed"]
    p = hit / (hit + false) if hit + false else None
    r = hit / (hit + missed) if hit + missed else None
    f = 2 * hit / (2 * hit + false + missed) if hit + false + missed else None
    return p, r, f
