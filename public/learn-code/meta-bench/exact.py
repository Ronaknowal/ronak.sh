"""The mean accuracy over every possible one-shot episode, without dealing any."""
from math import comb
import numpy as np


def _tables(features, signs, writers):
    """For each sign: squared distances from its drawings to all drawings, [writers, signs, writers]."""
    signs = np.asarray(signs)
    if signs.ndim != 1 or len(np.unique(signs)) < len(signs):
        raise ValueError("signs must be a list without repeats")
    if writers < 2:
        raise ValueError("a support drawing and a query need two writers")
    if signs.min() < 0 or (signs.max() + 1) * writers > len(features):
        raise ValueError("a sign lies outside the table of features")
    rows = (signs[:, None] * writers + np.arange(writers)).ravel()
    table = np.asarray(features)[rows].astype(np.float64)
    length = (table ** 2).sum(1)
    for c in range(len(signs)):
        mine = slice(c * writers, (c + 1) * writers)
        distance = length[mine, None] + length[None] - 2 * table[mine] @ table.T
        yield c, distance.reshape(writers, len(signs), writers)


def exact_one_shot(features, signs, writers, ways):
    """Accuracy of "answer with the nearest example", averaged over EVERY 1-shot episode.

    features  one row per drawing, row = sign * writers + writer
    signs     the classes from which the N classes of an episode are drawn
    writers   how many writers drew each sign
    ways      list of N
    -> mean [len(ways)] and per_sign [len(signs), len(ways)], where per_sign[c] is the mean
       over the queries that show sign c.

    It holds under two conditions. There is ONE example per class, and the score of a class
    depends only on the query and that class's own example. Then, once the query and its own
    example are fixed, each rival class loses or wins by itself. A rule that looks at all
    examples together (a trained classifier, features centred on the episode) needs sampling.

    For a query and its own example, `loses[i]` is the share of the drawings of rival i that are
    farther away. An episode is won if all N - 1 rivals lose. The mean over all choices of N - 1
    rivals is the sum of all products of N - 1 different `loses`, divided by the number of
    choices. `sums[j]` builds these sums, one rival at a time.

    A rival at exactly the same distance does not lose: ties count as wrong.
    """
    ways = list(ways)
    signs = np.asarray(signs)
    if not ways or min(ways) < 2 or max(ways) > len(signs):
        raise ValueError(f"ways must lie between 2 and the number of signs, {len(signs)}")
    per_sign = np.zeros((len(signs), len(ways)))
    query, example = np.nonzero(~np.eye(writers, dtype=bool))     # all pairs of different writers
    for c, distance in _tables(features, signs, writers):
        own = distance[query, c, example]
        rivals = np.delete(distance, c, 1)[query]                 # [pairs, rival signs, writers]
        loses = (rivals > own[:, None, None]).mean(2)
        sums = np.zeros((len(own), max(ways)))
        sums[:, 0] = 1
        for i in range(loses.shape[1]):
            sums[:, 1:] += sums[:, :-1] * loses[:, i:i + 1]
        for k, way in enumerate(ways):
            per_sign[c, k] = sums[:, way - 1].mean() / comb(len(signs) - 1, way - 1)
    return per_sign.mean(0), per_sign


def count_ties(features, signs, writers):
    """Comparisons (query, own example, drawing of a rival) at exactly equal distance, and all of them.

    Give whole-number pixels, world.images.reshape(-1, 400): their squared distances are exact.
    With fractions, rounding makes or breaks ties.
    """
    ties = total = 0
    query, example = np.nonzero(~np.eye(writers, dtype=bool))
    for c, distance in _tables(features, signs, writers):
        rivals = np.delete(distance, c, 1)[query]
        ties += int((rivals == distance[query, c, example][:, None, None]).sum())
        total += rivals.size
    return ties, total
