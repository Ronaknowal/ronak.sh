"""One rule lies behind all wishes of an evening. What does a singer get who missed the soundcheck?

Dials (volume, sharpness, fading) are chosen on settings evenings (seed 31) and scored on others (seed 32).
"""
import json

import numpy as np
from club import (add, best_volume, bleed_matrix, correct, law_adding, law_correcting, law_least_squares,
                  least_squares, missing, nearest, notebook, read, rule_evenings)

D, NEW = 8, 4
SHARP = np.geomspace(0.25, 32, 22)


def draw(seed, pairs, evenings=4000, **world):
    x, v, _ = rule_evenings(np.random.default_rng([seed, pairs]), evenings, pairs + NEW, D, **world)
    return x[:, :pairs], v[:, :pairs], x[:, pairs:], v[:, pairs:]


def notebook_dials(x, v, q, truth):
    """Best sharpness and volume."""
    rows = []
    for sharp in SHARP:
        answer = notebook(x, v, q, sharp)
        volume = best_volume(answer, truth)
        rows.append((missing(volume * answer, truth), float(sharp), volume))
    return min(rows)[1:]


def whitener(voices):
    """A key map that makes the given voices round: no wishes, no training."""
    size, axes = np.linalg.eigh(np.einsum("...nd,...nc->...dc", voices, voices) / voices.shape[-2])
    return np.einsum("...ij,...j,...kj->...ik", axes, 1 / np.sqrt(size), axes)


def corrected(x, v, q, keymap):
    """Correct with mapped voices. keymap: one for all evenings, or one for each."""
    keymap = np.broadcast_to(keymap, (len(x), D, D))
    seen = lambda z: np.einsum("eij,enj->eni", keymap, z)
    return read(correct(seen(x), v), seen(q))


def rule_table():
    print("Share of the wish still missing for a singer never heard (silence: 1)")
    print("pairs   adding (law)     correcting (law)  least squares (law)  soft notebook  nearest line")
    out = {}
    for pairs in (4, 8, 16, 32):
        x, v, q, truth = draw(31, pairs)
        sharp, volume = notebook_dials(x, v, q, truth)
        loud = best_volume(nearest(x, v, q), truth)
        x, v, q, truth = draw(32, pairs)
        got = [missing(D / (pairs + D - 1) * read(add(x, v), q), truth), missing(read(correct(x, v), q), truth),
               missing(read(least_squares(x, v), q), truth)]
        law = [law_adding(pairs, D), law_correcting(pairs, D), law_least_squares(pairs, D)]
        soft, near = missing(volume * notebook(x, v, q, sharp), truth), missing(loud * nearest(x, v, q), truth)
        out[pairs] = dict(drawn=got, law=law, notebook=soft, nearest=near, sharpness=sharp, volume=volume)
        print(f"{pairs:5d}   " + "   ".join(f"{g:.3f} ({w:.3f})" for g, w in zip(got, law)) + f"{soft:16.3f}{near:14.3f}")
    return out


def change_table():
    print("\nThe rule changes after 16 pairs. Missing after 2, 4, 8 and 16 pairs of the new rule")
    after, fades = (2, 4, 8, 16), (0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95)

    def world(seed, k):
        old, new = draw(seed, 16), draw(seed + 10, k)
        return np.concatenate([old[0], new[0]], 1), np.concatenate([old[1], new[1]], 1), new
    names = ("correcting", "adding, best volume", "least squares, all pairs", "least squares, best fading", "least squares, told the moment")
    rows, chosen = {name: [] for name in names}, []
    for k in after:
        def faded(x, v, fade):
            return least_squares(x, v, weights=fade ** np.arange(16 + k)[::-1], penalty=1e-6)
        x, v, new = world(31, k)
        volume = best_volume(read(add(x, v), new[2]), new[3])
        fade = min(fades, key=lambda f: missing(read(faded(x, v, f), new[2]), new[3]))
        chosen.append(fade)
        x, v, new = world(33, k)
        desks = (correct(x, v), volume * add(x, v), least_squares(x, v), faded(x, v, fade), least_squares(new[0], new[1]))
        for name, desk in zip(names, desks):
            rows[name].append(missing(read(desk, new[2]), new[3]))
    for name in names:
        print(f"  {name:32s}" + "".join(f"{e:7.3f}" for e in rows[name]))
    law = [(2 - (1 - 1 / D) ** 16) * (1 - 1 / D) ** k for k in after]
    print(f"  {'correcting, by the law':32s}" + "".join(f"{e:7.3f}" for e in law), "\n  fading chosen for each:", *chosen)
    return dict(rows=rows, law=law, fading=chosen)


def noise_table():
    print("\nWishes with noise of spread 1. Missing for each write strength")
    out = {}
    for pairs in (16, 64):
        x, v, q, truth = draw(34, pairs, noise=1.0)
        score = lambda desk: missing(read(desk, q), truth) - 1  # the new wish is noisy too: take its 1 off
        row = {b: score(correct(x, v, b)) for b in (1.0, 0.5, 0.3, 0.2, 0.1)}
        row["least squares"], row["ridge"] = score(least_squares(x, v)), score(least_squares(x, v, penalty=D))
        out[pairs] = {str(k): e for k, e in row.items()}
        print(f"  {pairs} pairs: " + "  ".join(f"{k}: {e:.2f}" for k, e in row.items()))
    return out


def bleed_table():
    print("\nMicrophones that bleed (.6), 16 pairs, correcting. Who undoes the bleed?")
    x, v, q, truth = draw(35, 16, bleed=0.6)
    exact = np.linalg.inv(bleed_matrix(0.6, D))
    out = {"raw voices": missing(read(correct(x, v), q), truth), "exact map": missing(corrected(x, v, q, exact), truth)}
    past = rule_evenings(np.random.default_rng(36), 20, 1600, D, bleed=0.6)[0]
    for n in (16, 64, 160, 1600):
        out[f"map from {n} past voices"] = float(np.mean([missing(corrected(x, v, q, whitener(p[:n])), truth) for p in past]))
    own = lambda x, v, q: corrected(x, v, q, whitener(x))
    out["map from this evening's 16 voices"] = missing(own(x, v, q), truth)
    out["least squares"] = missing(read(least_squares(x, v), q), truth)
    for bleed in (0.0, -0.6):
        x, v, q, truth = draw(37, 16, bleed=bleed)
        out[f"this evening's voices, bleed {bleed:g}"] = missing(own(x, v, q), truth)
        out[f"map made for .6, bleed {bleed:g}"] = missing(corrected(x, v, q, exact), truth)
    for pairs in (8, 10, 12, 32):
        x, v, q, truth = draw(38, pairs, bleed=0.6)
        out[f"this evening's {pairs} voices"] = missing(own(x, v, q), truth)
    for name, e in out.items():
        print(f"  {name:36s}{e:7.3f}")
    return out


if __name__ == "__main__":
    result = dict(rule=rule_table(), change=change_table(), noise=noise_table(), bleed=bleed_table())
    json.dump(result, open("runs/rule_evening.json", "w"), indent=1)
