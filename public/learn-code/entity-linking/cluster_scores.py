"""MUC, B-cubed and CEAF for one document or many. Clusters are lists of sets of mentions.

Every score returns four numbers: recall on top and below, precision on top and below.
Add them up over documents first and divide at the end.
"""
import random
from itertools import permutations


def clean(clusters):
    """Refuse anything that is not a grouping: a mention in two clusters, an empty cluster, plain text."""
    if not isinstance(clusters, (list, tuple)):
        raise ValueError("clusters must be a list")
    seen, out = set(), []
    for cluster in clusters:
        if not isinstance(cluster, (list, tuple, set, frozenset)) or not cluster:
            raise ValueError(f"not a cluster: {cluster!r}")
        members = frozenset(cluster)
        if len(members) != len(cluster) or members & seen:
            raise ValueError(f"a mention stands twice: {cluster!r}")
        seen |= members
        out.append(members)
    return out


def links_kept(sides, others):
    """For each cluster: links it needs, minus the links missing on the other side."""
    kept = needed = 0
    for cluster in sides:
        parts = sum(bool(cluster & other) for other in others)
        alone = len(cluster - frozenset().union(*others))       # absent mentions: a part each
        kept += len(cluster) - (parts + alone)
        needed += len(cluster) - 1
    return kept, needed


def muc(key, response):
    return *links_kept(key, response), *links_kept(response, key)


def seen_from_mentions(sides, others):
    """For each mention: the share of its cluster that is also with it on the other side."""
    total = sum(len(c & o) ** 2 / len(c) for c in sides for o in others)
    return total, sum(map(len, sides))


def b_cubed(key, response):
    return *seen_from_mentions(key, response), *seen_from_mentions(response, key)


def shared_mentions(k, r):
    return len(k & r)


def shared_share(k, r):
    return 2 * len(k & r) / (len(k) + len(r))


def try_all(table):
    """The best total when every row and every column is used at most once, by trying every way."""
    if not table or not table[0]:
        return 0
    if len(table) > len(table[0]):
        table = [list(column) for column in zip(*table)]
    return max(sum(row[j] for row, j in zip(table, p)) for p in permutations(range(len(table[0])), len(table)))


def with_scipy(table):
    from scipy.optimize import linear_sum_assignment
    if not table or not table[0]:
        return 0
    rows, columns = linear_sum_assignment(table, maximize=True)
    return sum(table[i][j] for i, j in zip(rows, columns))


def ceaf(key, response, alike, best=try_all):
    total = best([[alike(k, r) for r in response] for k in key])
    return total, sum(alike(k, k) for k in key), total, sum(alike(r, r) for r in response)


SCORES = {"MUC": muc, "B-cubed": b_cubed,
          "CEAF-m": lambda k, r, best=with_scipy: ceaf(k, r, shared_mentions, best),
          "CEAF-e": lambda k, r, best=with_scipy: ceaf(k, r, shared_share, best)}


def rates(top_r, below_r, top_p, below_p):
    """Recall, precision, F1. None: nothing to divide by. F1 is 0 if only one side has something."""
    recall = top_r / below_r if below_r else None
    precision = top_p / below_p if below_p else None
    if recall is None and precision is None:
        return None, None, None
    if not recall or not precision:
        return recall, precision, 0.0
    return recall, precision, 2 * precision * recall / (precision + recall)


def score(pairs):
    """pairs: (key, response) for every document. Clusters are compared inside each document."""
    pairs = [(clean(k), clean(r)) for k, r in pairs]
    return {name: rates(*map(sum, zip(*(f(k, r) for k, r in pairs)))) for name, f in SCORES.items()}


def test():
    show = lambda key, response: {n: tuple(round(v, 2) for v in x) for n, x in score([(key, response)]).items()}
    published = show([set("abc"), set("defg")], [set("ab"), set("cd"), set("fghi")])
    assert published == {"MUC": (.4, .4, .4), "B-cubed": (.42, .5, .45), "CEAF-m": (.57, .5, .53), "CEAF-e": (.65, .43, .52)}, published
    draw = random.Random(7)
    for _ in range(500):
        rows, columns = draw.randint(1, 5), draw.randint(1, 5)
        table = [[draw.randint(0, 5) for _ in range(columns)] for _ in range(rows)]
        assert try_all(table) == with_scipy(table)
    for bad in (None, "abc", [[]], [None], ["ab"], [{1, 2}, {2, 3}], [[1, 1]], 5, {1: 2}):
        try:
            clean(bad)
        except ValueError:
            continue
        raise AssertionError(bad)
    assert rates(0, 0, 0, 0) == (None, None, None) and score([([{1}], [])])["B-cubed"] == (0, None, 0.0)


if __name__ == "__main__":
    test()
    words = ["Orla Tasker", "She", "Tasker", "The captain", "Tasker & Daughters", "The yard", "it", "Ned Tasker"]
    key = [{1, 2, 3, 4}, {5, 6, 7}, {8}]
    cases = {
        "the same as the key": key,
        "Orla and the yard joined": [{1, 2, 3, 4, 5, 6, 7}, {8}],
        "the yard and Ned joined": [{1, 2, 3, 4}, {5, 6, 7, 8}],
        "Orla split in two": [{1, 2}, {3, 4}, {5, 6, 7}, {8}],
        "the captain moved to the yard": [{1, 2, 3}, {4, 5, 6, 7}, {8}],
        "all in one cluster": [{1, 2, 3, 4, 5, 6, 7, 8}],
        "everyone alone": [{i} for i in range(1, 9)],
        "Ned missing": [{1, 2, 3, 4}, {5, 6, 7}],
        "an invented mention joins Orla": [{1, 2, 3, 4, 9}, {5, 6, 7}, {8}],
    }
    print("key:", " | ".join(", ".join(words[i - 1] for i in sorted(c)) for c in key))
    print(f"{'recall / precision / F1':32}" + "".join(f"{n:>20}" for n in SCORES))
    text = lambda v: "  - " if v is None else f"{v:.3f}".replace("0.", " .").replace("1.000", " 1  ").strip().rjust(4)
    for name, response in cases.items():
        print(f"{name:32}" + "".join(f"{' / '.join(text(v) for v in x):>20}" for x in score([(key, response)]).values()))
