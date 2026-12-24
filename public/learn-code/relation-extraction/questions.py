"""Everything a model is asked: training, development and test questions, built from the frozen files."""
import json
import os
from pathlib import Path

import numpy as np

import worlds as W
from check_test import load_test
from giveaways import measures

RUNS = Path(os.environ.get("RELATION_RUNS", W.HERE / "runs"))      # answers and vectors go here
PAIRS = json.loads((W.HERE / "pairs.json").read_text(encoding="utf-8"))


def world(part, k=0, **setting):
    use = [w for w in W.load_wordings() if w["part"] == part]
    first, pairs = {"train": (1000, 900), "dev": (2000, 150)}[part]
    return W.make_world(use, part, pairs, first + k, **(setting or dict(companion_rate=0.10)))


def test_questions():
    """150 wordings, each with several name pairs. cell: new, mixed, swapped, or seen:<known fact>."""
    rows = []
    for i, w in enumerate(load_test()):
        p = PAIRS["-".join(w["types"])]
        ask = [("new", x) for x in p["new_names"]] + [("mixed", x) for x in p["known_names_new_pair"]]
        ask += [("seen:" + fact, x) for fact, pairs in p["seen_pair"].items() for x in pairs]
        if w["types"] == ("company", "company"):
            ask += [("swapped", x) for x in p["new_names"]]
        for cell, (a, b) in ask:
            swapped = cell == "swapped"
            rows.append(dict(at=i, cell=cell, types=w["types"], first=a, second=b, wording=w, extra=PAIRS["extra"],
                             swapped=swapped, said=[] if swapped else list(w["labels"])))
    return rows


def labels(rows, key="said"):
    return np.array([[r in x[key] for r in W.RELATIONS] for x in rows], dtype=bool)


def allowed(rows):
    return np.array([[W.TYPES[r] == x["types"] for r in W.RELATIONS] for x in rows])


def gap(row):
    return measures(row["wording"]["text"])["between"]


CUTS = np.round(np.arange(0.10, 0.901, 0.05), 2)


def count(p, y, cut, weight=None):
    """Right, given and stated, one row for each relation."""
    hit = p >= cut
    w = np.ones(len(p)) if weight is None else weight
    return np.stack([w @ (hit & y), w @ hit, w @ y], 1)


def f1(c):
    right, given, stated = np.asarray(c).reshape(-1, 3).sum(0)
    return 2 * right / (given + stated) if given + stated else 0.0


def choose_cut(p, y):
    """Best pooled F1 on development data; ties go to the value nearest 0.5."""
    score = [round(f1(count(p, y, c)), 9) for c in CUTS]
    return float(min((c for c, s in zip(CUTS, score) if s == max(score)), key=lambda c: abs(c - 0.5)))
