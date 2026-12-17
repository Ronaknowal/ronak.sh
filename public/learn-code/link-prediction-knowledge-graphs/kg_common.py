"""Shared parts of the knowledge-graph programmes: the triples, the split,
negative sampling and filtered ranking. Needs NumPy only.

A triple (h, r, t) is stored as three integers: head entity, relation, tail entity.
"""
import json
from collections import defaultdict
from pathlib import Path

import numpy as np

RELATIONS = ["capital_of", "has_capital", "city_in", "part_of", "on_continent", "borders"]
PATTERN = {"capital_of": "1-to-1", "has_capital": "inverse of capital_of", "city_in": "many-to-1",
           "part_of": "many-to-1", "on_continent": "city_in then part_of", "borders": "symmetric"}


def load_graph(folder=Path(__file__).parent):
    """Entities, relation names and the 186 true triples of geography-kg.json."""
    data = json.loads((folder / "geography-kg.json").read_text(encoding="utf-8"))
    countries = data["countries"]
    entities = (list(data["continents"]) + [c["name"] for c in countries]
                + [c["capital"] for c in countries] + [c["city"] for c in countries])
    e = {name: i for i, name in enumerate(entities)}
    r = {name: i for i, name in enumerate(RELATIONS)}
    triples = []
    for c in countries:
        country, capital, city, continent = e[c["name"]], e[c["capital"]], e[c["city"]], e[c["continent"]]
        triples += [(capital, r["capital_of"], country), (country, r["has_capital"], capital),
                    (capital, r["city_in"], country), (city, r["city_in"], country),
                    (country, r["part_of"], continent),
                    (capital, r["on_continent"], continent), (city, r["on_continent"], continent)]
    for a, b in data["borders"]:
        triples += [(e[a], r["borders"], e[b]), (e[b], r["borders"], e[a])]
    return entities, np.array(triples)


def split_triples(triples, n_entities, n_val=18, n_test=28, seed=3):
    """Random transductive split: every entity keeps at least one training triple,
    so each one has a learned embedding when it is tested."""
    rng = np.random.default_rng(seed)
    order = list(rng.permutation(len(triples)))
    held, train = [], []
    seen = np.zeros(n_entities, dtype=int)
    for i in order:                       # count how often each entity appears
        h, _, t = triples[i]
        seen[h] += 1
        seen[t] += 1
    for i in order:
        h, _, t = triples[i]
        if len(held) < n_val + n_test and seen[h] > 1 and seen[t] > 1:
            held.append(i)                # hold out only if both ends stay in training
            seen[h] -= 1
            seen[t] -= 1
        else:
            train.append(i)
    return triples[sorted(train)], triples[held[:n_val]], triples[held[n_val:]]


def known_answers(*parts):
    """For filtered ranking: every true tail of (h, r, ?) and every true head of (?, r, t)."""
    tails, heads = defaultdict(set), defaultdict(set)
    for part in parts:
        for h, r, t in part:
            tails[(h, r)].add(t)
            heads[(r, t)].add(h)
    return tails, heads


def rank(scores, answer, others):
    """Rank of `answer` among all candidates (higher score is better).
    `others` are true answers removed before ranking (empty set: raw ranking).
    Ties count half, so a model that gives everything the same score is not rewarded."""
    keep = np.ones(len(scores), dtype=bool)
    keep[list(others - {answer})] = False
    s, target = scores[keep], scores[answer]
    return 1 + (s > target).sum() + 0.5 * ((s == target).sum() - 1)


def evaluate(score_tails, score_heads, test, tails, heads):
    """Filtered and raw MRR and Hits@k over head and tail queries, per relation.
    score_tails(h, r) and score_heads(r, t) return one score per entity."""
    rows = defaultdict(lambda: {"filtered": [], "raw": []})
    for h, r, t in test:
        for scores, answer, others in ((score_tails(h, r), t, tails[(h, r)]),
                                       (score_heads(r, t), h, heads[(r, t)])):
            rows[RELATIONS[r]]["filtered"].append(rank(scores, answer, others))
            rows[RELATIONS[r]]["raw"].append(rank(scores, answer, set()))
            rows["all"]["filtered"].append(rows[RELATIONS[r]]["filtered"][-1])
            rows["all"]["raw"].append(rows[RELATIONS[r]]["raw"][-1])
    summary = {}
    for name, got in rows.items():
        f, w = np.array(got["filtered"]), np.array(got["raw"])
        summary[name] = {"queries": len(f), "mrr": float((1 / f).mean()), "raw_mrr": float((1 / w).mean()),
                         "hits1": float((f <= 1).mean()), "hits3": float((f <= 3).mean()),
                         "hits10": float((f <= 10).mean())}
    return summary


def corrupt(batch, n_entities, k, rng):
    """k negatives per positive: replace the head or the tail (each with chance 1/2)
    by a uniformly drawn entity. A negative can by chance be a true triple."""
    neg = np.repeat(batch, k, axis=0)
    new = rng.integers(0, n_entities, len(neg))
    head = rng.random(len(neg)) < 0.5
    neg[head, 0] = new[head]
    neg[~head, 2] = new[~head]
    return neg
