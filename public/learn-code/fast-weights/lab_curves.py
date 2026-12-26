"""The two curves of the last lab that have no short formula: the notebook read by likeness, and the best fit to all pairs.

For each noise, with and without a new rule after 16 pairs, for 1 to 40 pairs. The dials of the notebook are
chosen on half of the evenings and scored on the other half. The fit uses the penalty that suits the noise.
"""
import json

import numpy as np
from club import best_volume, least_squares, missing, notebook, read, rule_evenings

D, NEW, HALF, LAST = 8, 4, 1500, 40


def curves(noise, change, seed):
    rng = np.random.default_rng([41, seed])
    x, clean, _ = rule_evenings(rng, 2 * HALF, LAST + NEW, D)
    first = LAST if change is None else change
    x2, clean2, _ = rule_evenings(rng, 2 * HALF, LAST + NEW, D)
    v = clean + noise * rng.normal(size=clean.shape)
    v2 = clean2 + noise * rng.normal(size=clean.shape)
    book, fit = [], []
    for pairs in range(1, LAST + 1):
        old, new = min(pairs, first), max(0, pairs - first)
        voices = np.concatenate([x[:, :old], x2[:, :new]], 1)
        wishes = np.concatenate([v[:, :old], v2[:, :new]], 1)
        source = (x2, clean2) if new else (x, clean)
        q, truth = source[0][:, LAST:], source[1][:, LAST:]
        a, b = slice(0, HALF), slice(HALF, None)
        best = (9, 0, 0)
        for sharp in np.geomspace(0.25, 32, 12):
            answer = notebook(voices[a], wishes[a], q[a], sharp)
            volume = best_volume(answer, truth[a])
            best = min(best, (missing(volume * answer, truth[a]), sharp, volume))
        book.append(round(missing(best[2] * notebook(voices[b], wishes[b], q[b], best[1]), truth[b]), 3))
        desk = least_squares(voices[b], wishes[b], penalty=max(1e-9, D * noise ** 2))
        fit.append(round(missing(read(desk, q[b]), truth[b]), 3))
    return dict(notebook=book, fit=fit)


if __name__ == "__main__":
    out = {f"{noise:g}-{'new' if change else 'same'}": curves(noise, change, i)
           for i, (noise, change) in enumerate((n, c) for n in (0, 0.5, 1) for c in (None, 16))}
    json.dump(out, open("runs/lab_curves.json", "w"))
    print("Missing after 16 and 40 pairs")
    for name, c in out.items():
        print(f"  {name:9s} notebook {c['notebook'][15]:.3f} {c['notebook'][39]:.3f}   best fit {c['fit'][15]:.3f} {c['fit'][39]:.3f}")
