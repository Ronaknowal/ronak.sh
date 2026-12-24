"""What the sound programs share: cached clips, joining repeats, counting errors, intervals over voices."""
import os
import pickle
import tempfile
from itertools import groupby
from pathlib import Path

import numpy as np

import nine_sounds as ns

CACHE = Path(os.environ.get("SPEECH_TEXT_CACHE", Path(tempfile.gettempdir()) / "speech-text"))


def load(name):
    """The clips of one part, made once and then kept in the cache folder."""
    CACHE.mkdir(parents=True, exist_ok=True)
    file = CACHE / f"{name}.pkl"
    if not file.exists():
        with open(file.with_suffix(".tmp"), "wb") as f:
            pickle.dump(ns.part(name), f)
        file.with_suffix(".tmp").replace(file)
    with open(file, "rb") as f:                            # our own file: never open a pickle from elsewhere
        return pickle.load(f)


def write_down(names, hold=1):
    """Names per step -> [(name, step at which it is written)]. A name counts once it has lasted `hold` steps.
    Name 0 (quiet or blank) is not written, and allows the same name to come again."""
    out, last, at = [], 0, 0
    for name, run in groupby(names):
        n = len(list(run))
        if n >= hold:
            if name and name != last:
                out.append((int(name), at + hold - 1))
            last = name
        at += n
    return out


def count(true, said):
    """(wrong, missing, extra) with the fewest changes."""
    row = [(j, 0, 0, j) for j in range(len(said) + 1)]
    for i, a in enumerate(true, 1):
        new = [(i, 0, i, 0)]
        for j, b in enumerate(said, 1):
            t, w, m, e = row[j - 1]
            new.append(min((t + (a != b), w + (a != b), m, e), (row[j][0] + 1, row[j][1], row[j][2] + 1, row[j][3]),
                           (new[-1][0] + 1, new[-1][1], new[-1][2], new[-1][3] + 1)))
        row = new
    return row[-1][1:]


def rate(clips, answers):
    """Error rate in per cent over all clips together."""
    wrong = sum(sum(count([s[2] for s in times], a)) for (_, _, times), a in zip(clips, answers))
    return 100 * wrong / sum(len(times) for _, _, times in clips)


def per_voice(clips, answers):
    """Errors and true sounds of every voice."""
    e, n = np.zeros(1 + clips[-1][0]), np.zeros(1 + clips[-1][0])
    for (v, _, times), a in zip(clips, answers):
        e[v] += sum(count([s[2] for s in times], a))
        n[v] += len(times)
    return e, n


def interval(value, voices, seed=0, draws=10_000):
    """95% of the values when the voices are drawn again. `value` takes an array of voice numbers per draw."""
    pick = np.random.default_rng(seed).integers(voices, size=(draws, voices))
    return np.percentile(value(pick), [2.5, 97.5])
