"""Kind scores from the features that runs.py saved. python score.py <folder> <seed>  -> <folder>/scores-<seed>.json

Every table of features meets the same ruler (ssl_eval.py) and the same labelled prints:
20 draws of 5 and of 20 prints of each kind, 5 draws of 100.
"""
import glob
import json
import os
import sys

import numpy as np

import prints
import ssl_eval
from runs import BOXES, grey_prints

folder, seed = sys.argv[1], int(sys.argv[2])
DRAWS = {5: 20, 20: 20, 100: 5}


def kinds_of(n, part):
    return np.random.default_rng([10 * seed + part, 0]).integers(0, 8, n)


y, truth = kinds_of(1600, 2), kinds_of(1500, 3)
rows = {n: ssl_eval.few_label_draws(y, np.arange(len(y)), n, repeats, seed) for n, repeats in DRAWS.items()}
kept, result = {}, {}


def kind(name, probe, test, sizes=DRAWS):
    out = {"blank columns": int(ssl_eval.blank_columns(probe).sum())}
    for n in sizes:
        said = ssl_eval.few_label_probe(probe, y, test, rows[n])
        kept[f"{name}|{n}"] = said.astype(np.int8)
        out[str(n)] = (said == truth).mean(1).round(5).tolist()
    result[name] = out
    print(name, {n: round(float(np.mean(v)), 3) for n, v in out.items()}, flush=True)


def pairs(name, probe, test, labels=20, repeats=10):
    """Tell two kinds with the same usual paint apart: four pairs, guessing gives a half."""
    shares = []
    for paint in range(4):
        two = np.flatnonzero(prints.CUSTOM == paint); a, b = np.isin(y, two), np.isin(truth, two)
        draws = ssl_eval.few_label_draws(y[a], np.arange(a.sum()), labels, repeats, seed)
        shares.append((ssl_eval.few_label_probe(probe[a], y[a], test[b], draws) == truth[b]).mean(1))
    result[name]["pairs"] = np.mean(shares, 0).round(5).tolist()


def by_hand(name, probe, test):
    kind(f"{name}: edges", prints.edges(probe), prints.edges(test))
    kind(f"{name}: pixels", probe.reshape(len(probe), -1), test.reshape(len(test), -1), (5, 20))


for name, (inside, repair) in BOXES.items():
    file = f"{folder}/{name.replace(' ', '-')}.npz"
    if not os.path.exists(file): continue
    z = np.load(file); r = z["seeds"].tolist().index(seed)
    steps = sorted(int(k.split("_")[-1]) for k in z.files if k.startswith("h_probe"))
    result[f"{name}: exam"] = {str(t): (z[f"exam_{t}"][r] == np.arange(4)).mean(0).tolist() for t in steps}
    k = z["votes_k"][r]
    result[f"{name}: votes"] = {cue: float((z["votes"][r] == k[:, i]).mean()) for i, cue in enumerate(("thing", "light", "date"))}
    result[f"{name}: alone"] = {cue: float((z[f"alone_{cue}"][r] == np.arange(4)).mean()) for cue in ("thing", "light", "date")}
    for t in steps:
        kind(f"{name}: step {t}", z[f"h_probe_{t}"][r], z[f"h_test_{t}"][r], DRAWS if t in (0, 1000) else (20,))
    f = prints.REPAIRS[repair]
    if name in ("as scanned", "date covered", "light levelled", "both", "plain", "plain, covered"):
        by_hand(name, f(prints.make(1600, 10 * seed + 2, **inside)[0]), f(prints.make(1500, 10 * seed + 3, **inside)[0]))

if os.path.exists(f"{folder}/last-digit.npz"):
    z = np.load(f"{folder}/last-digit.npz"); r = z["seeds"].tolist().index(seed)
    result["last digit: exam"] = float((z["said"][r] == z["true"][r]).mean())
    kind("last digit", z["h_probe"][r], z["h_test"][r])
for custom in (0, .5, .9):
    file = f"{folder}/colour-{custom}.npz"
    if not os.path.exists(file): continue
    z = np.load(file); r = z["seeds"].tolist().index(seed); logits, paint = z["logits"][r].astype(float), z["true"][r]
    p = np.exp(logits - logits.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
    result[f"colour {custom}: exam"] = {"share": float((logits.argmax(1) == paint).mean()), "loss": float(-np.log(p[np.arange(len(p)), paint]).mean())}
    name = f"colour {custom}"
    kind(f"{name}: untrained", z["h_probe_0"][r], z["h_test_0"][r]); pairs(f"{name}: untrained", z["h_probe_0"][r], z["h_test_0"][r])
    kind(name, z["h_probe"][r], z["h_test"][r]); pairs(name, z["h_probe"][r], z["h_test"][r])
    a, b = grey_prints(1600, 10 * seed + 2, custom)[0], grey_prints(1500, 10 * seed + 3, custom)[0]
    kind(f"{name}: edges", prints.edges(a), prints.edges(b)); pairs(f"{name}: edges", prints.edges(a), prints.edges(b))
json.dump(result, open(f"{folder}/scores-{seed}.json", "w"))
np.savez_compressed(f"{folder}/answers-{seed}.npz", y=y, truth=truth, **kept)
