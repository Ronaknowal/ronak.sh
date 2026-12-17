"""Shared parts of the temporal-graph programmes: reading the edit log, splitting it by time,
choosing negatives and ranking. Needs NumPy only.

An event is one row of edit-stream.csv: (editor, page, day, four edit-text numbers).
Editors are nodes 0-29 and page k is node 30 + k, so both kinds share one memory table.
"""
import csv
from pathlib import Path

import numpy as np

EDITORS, PAGES = 30, 20
NUM_NODES = EDITORS + PAGES


def load_stream(folder=Path(__file__).parent):
    """Editors, pages (0-19), times and edit-text rows, sorted by time."""
    with (folder / "edit-stream.csv").open(encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    src = np.array([int(r["editor"]) for r in rows])
    page = np.array([int(r["page"]) for r in rows])
    t = np.array([float(r["day"]) for r in rows])
    text = np.array([[float(r[f"text{k}"]) for k in range(4)] for r in rows])
    assert np.all(np.diff(t) >= 0), "events must be sorted by time"
    return src, page, t, text


def chronological_split(t, val=0.15, test=0.15):
    """Index ranges of the training, validation and test events: cut at two time quantiles."""
    val_time, test_time = np.quantile(t, [1 - val - test, 1 - test])
    a, b = int((t <= val_time).sum()), int((t <= test_time).sum())
    return np.arange(a), np.arange(a, b), np.arange(b, len(t))


def shuffled_split(n, seed=0, val=0.15, test=0.15):
    """The invalid split: shuffle the events first, then cut by count."""
    order = np.random.default_rng(seed).permutation(n)
    a, b = int(round(n * (1 - val - test))), int(round(n * (1 - test)))
    return np.sort(order[:a]), np.sort(order[a:b]), np.sort(order[b:])


def negatives(editor, true_page, train_pairs, event_id, q=5):
    """Two negative sets of q pages for one test event (the true page is never among them).

    random: pages drawn uniformly.
    historical: pages this editor edited during training but not now; topped up with
    random pages when the editor has fewer than q such pages.
    """
    rng = np.random.default_rng(1000 + int(event_id))
    others = np.array([p for p in range(PAGES) if p != true_page])
    random_neg = rng.choice(others, size=q, replace=False)
    seen = np.array([p for p in others if (editor, p) in train_pairs])
    hist = rng.choice(seen, size=min(q, len(seen)), replace=False) if len(seen) else np.array([], int)
    rest = np.array([p for p in others if p not in set(hist.tolist())])
    fill = rng.choice(rest, size=q - len(hist), replace=False) if len(hist) < q else np.array([], int)
    return random_neg, np.concatenate([hist, fill]).astype(int), len(hist)


def rank(true_score, negative_scores):
    """1 + number of negatives scored higher + half the number tied with the true page."""
    neg = np.asarray(negative_scores)
    return 1 + np.sum(neg > true_score) + 0.5 * np.sum(neg == true_score)


def mrr(ranks):
    return float(np.mean(1.0 / np.asarray(ranks)))
