"""Can the nine sounds be told apart without listening to them? Four simple clues, scored on the development part."""
from collections import Counter

import numpy as np

import nine_sounds as ns
from scoring import load, rate, write_down

train, dev = load("training"), load("development")
name = lambda clips: np.concatenate([ns.frame_names(t, len(a)) for _, a, t in clips])
loud = lambda clips: np.concatenate([np.log(np.exp(a).sum(1)) for _, a, _ in clips])


def since_quiet(clips):
    """Frames since the clip was last quieter than its own noise floor + 1.5."""
    out = []
    for _, a, _ in clips:
        e = np.log(np.exp(a).sum(1))
        n = 0
        for q in e < np.percentile(e, 5) + 1.5:
            n = 0 if q else n + 1
            out.append(n)
    return np.array(out, float)


def by_bins(clue, bins):
    """The commonest name in each of `bins` equally full bins of the clue."""
    x, y = clue(train), name(train)
    cuts = np.unique(np.quantile(x, np.linspace(0, 1, bins + 1)[1:-1]))
    best = [np.bincount(y[np.digitize(x, cuts) == b], minlength=10).argmax() if (np.digitize(x, cuts) == b).any() else 0 for b in range(len(cuts) + 1)]
    return np.array(best)[np.digitize(clue(dev), cuts)]


truth = name(dev)
print("one frame at a time            right, all frames   right, frames of a sound")
for label, guess in (("commonest name", np.zeros(len(truth), int)), ("commonest sound", np.full(len(truth), np.bincount(name(train))[1:].argmax() + 1)),
                     ("loudness, 30 bins", by_bins(loud, 30)), ("time since quiet, 30 bins", by_bins(since_quiet, 30))):
    print(f"{label:30s} {100 * (guess == truth).mean():8.1f} %          {100 * (guess == truth)[truth > 0].mean():8.1f} %")
    ends = np.cumsum([len(a) for _, a, _ in dev])
    if "bins" in label:
        print(f"    written down, error rate {rate(dev, [[n for n, _ in write_down(g, 3)] for g in np.split(guess, ends[:-1])]):.1f} %")
length, number = (np.array([f(c) for c in train], float) for f in (lambda c: len(c[1]), lambda c: len(c[2])))
slope, base = np.polyfit(length, number, 1)
guess = np.clip(np.round(slope * np.array([len(c[1]) for c in dev]) + base), 3, 6)
print(f"number of sounds from the clip's length: right in {100 * (guess == [len(c[2]) for c in dev]).mean():.1f} % of clips")
common = {n: Counter(tuple(s[2] for s in c[2]) for c in train if len(c[2]) == n).most_common(1)[0][0] for n in (3, 4, 5, 6)}
print(f"always the commonest string of that length: error rate {rate(dev, [common[int(n)] for n in guess]):.1f} %")
one = [min(range(1, 10), key=lambda k: rate(dev, [[k]] * len(dev)))]
print(f"always the one sound {ns.NAMES[one[0]]!r}: error rate {rate(dev, [one] * len(dev)):.1f} %;  nothing at all: 100.0 %")
