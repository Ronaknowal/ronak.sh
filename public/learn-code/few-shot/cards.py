"""Scores of many cards at once. Every rule here gives each class one number (small = near)
that depends only on the query and that class's own examples. A tie counts as wrong."""
from math import comb
import numpy as np


def class_distances(features, support, query, rule="mean"):
    """One card. support [N, K] and query [N, Q] hold rows -> squared distances [N, Q, N]."""
    examples, asked = features[support], features[query]
    if rule == "mean":
        return ((asked[:, :, None] - examples.mean(1)[None, None]) ** 2).sum(-1)
    if rule == "nearest":
        return ((asked[:, :, None, None] - examples[None, None]) ** 2).sum(-1).min(-1)
    raise ValueError(f"unknown rule {rule!r}")


def losing_rivals(distances):
    """For each query, how many rival classes are strictly farther than its own class. [N, Q]"""
    way = len(distances)
    own = distances[np.arange(way), :, np.arange(way)]
    return (distances > own[:, :, None]).sum(-1)


def score(features, episodes, rule="mean"):
    """Accuracy of each card."""
    way = episodes.support.shape[1]
    return np.array([(losing_rivals(class_distances(features, s, q, rule)) == way - 1).mean()
                     for s, q in zip(episodes.support, episodes.query)])


def score_all_ways(features, episodes, rule="mean"):
    """Accuracy of each card for every number of ways from 2 to N at once. [cards, N - 1]

    Leave signs off the card: a query with r losing rivals among N - 1 is still right with w - 1
    rivals if all of them come from those r. That share is C(r, w - 1) / C(N - 1, w - 1).
    """
    way = episodes.support.shape[1]
    share = np.array([[comb(r, w - 1) / comb(way - 1, w - 1) for w in range(2, way + 1)] for r in range(way)])
    return np.array([share[losing_rivals(class_distances(features, s, q, rule))].mean((0, 1))
                     for s, q in zip(episodes.support, episodes.query)])
