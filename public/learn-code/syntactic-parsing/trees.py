"""Shared helpers: check a dependency tree, tell whether arcs cross, and score a parser.

A tree is a list of heads. heads[0] belongs to word 1. Head 0 is ROOT.
"""


def check_tree(words, heads, relations=None):
    """Raise ValueError unless heads describe one tree with one root."""
    n = len(words)
    if len(heads) != n or (relations is not None and len(relations) != n):
        raise ValueError(f"{words}: {n} words need {n} heads and {n} relations")
    if any(not 0 <= h <= n for h in heads):
        raise ValueError(f"{' '.join(words)}: a head is outside 0 to {n}")
    if heads.count(0) != 1:
        raise ValueError(f"{' '.join(words)}: {heads.count(0)} roots, expected 1")
    if not reaches_root(heads):
        raise ValueError(f"{' '.join(words)}: the heads form a loop")


def reaches_root(heads):
    for word in range(1, len(heads) + 1):
        seen = set()
        while word:
            if word in seen:
                return False
            seen.add(word)
            word = heads[word - 1]
    return True


def is_one_root_tree(heads):
    return heads.count(0) == 1 and reaches_root(heads)


def has_crossing(heads):
    arcs = [tuple(sorted((h, d))) for d, h in enumerate(heads, 1)]
    return any(a < c < b < d for a, b in arcs for c, d in arcs)


def attachment_scores(gold, predicted):
    """gold and predicted: lists of (heads, relations). Returns UAS and LAS in percent."""
    total = right_head = right_both = 0
    for (gh, gr), (ph, pr) in zip(gold, predicted):
        for a, b, c, d in zip(gh, ph, gr, pr):
            total += 1
            right_head += a == b
            right_both += a == b and c == d
    return 100 * right_head / total, 100 * right_both / total
