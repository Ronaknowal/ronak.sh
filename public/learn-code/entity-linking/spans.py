"""Spans, tags and span scores. Plain Python, no packages.

A span is (start, end, type). Tokens are counted from 0, start is included, end is excluded.
Tags are BIO: every entity starts with B, its other tokens carry I, all other tokens carry O.
"""


# ---------------------------------------------------------------- tags and spans

def to_tags(length, spans):
    """Spans that do not overlap, written as one tag per token."""
    tags = ["O"] * length
    for start, end, kind in spans:
        if not 0 <= start < end <= length:
            raise ValueError(f"span {(start, end, kind)} does not fit {length} tokens")
        if any(tag != "O" for tag in tags[start:end]):
            raise ValueError(f"span {(start, end, kind)} overlaps another; BIO cannot hold both")
        tags[start:end] = ["B-" + kind] + ["I-" + kind] * (end - start - 1)
    return tags


def allowed(before, tag):
    """An I tag may only follow a B or I tag of its own type. `before` is None at the start."""
    return not tag.startswith("I-") or (before or "O")[1:] == tag[1:]


def broken(tags):
    """Positions of the tags that break the rule."""
    return [t for t, tag in enumerate(tags) if not allowed(tags[t - 1] if t else None, tag)]


def to_spans(tags, repair=None):
    """Read tags as spans. A broken tag needs a named repair:

    None       refuse (use this for labels made by people)
    "begin"    a broken I starts a new span
    "discard"  a broken I and the I tags that continue it are dropped
    """
    if repair is None and broken(tags):
        raise ValueError(f"broken tags at {broken(tags)}")
    if repair not in (None, "begin", "discard"):
        raise ValueError(f"unknown repair {repair!r}")
    spans, start, keep = [], None, False
    for t, tag in enumerate([*tags, "O"]):
        goes_on = tag.startswith("I-") and allowed(tags[t - 1] if t else None, tag)
        if goes_on:
            continue
        if start is not None and keep:
            spans.append((start, t, tags[start][2:]))
        start = None if tag == "O" else t
        keep = tag.startswith("B-") or repair == "begin"
    return spans


def legal_path(scores, labels):
    """The best-scoring tag sequence without a broken tag. scores[t][k]: score of labels[k] at token t.

    Scores are added along the sequence, so pass logits or log-probabilities.
    """
    if not len(scores):
        return []
    best = [s if allowed(None, tag) else float("-inf") for s, tag in zip(scores[0], labels)]
    back = []
    for row in scores[1:]:
        came = [max((j for j, before in enumerate(labels) if allowed(before, tag)), key=lambda j: best[j]) for tag in labels]
        best = [best[j] + s for j, s in zip(came, row)]
        back.append(came)
    k = max(range(len(labels)), key=lambda j: best[j])
    path = [k]
    for came in reversed(back):
        k = came[k]
        path.append(k)
    return [labels[k] for k in reversed(path)]


# ---------------------------------------------------------------- scores

def count(gold, predicted):
    """(TP, FP, FN) for one document: a prediction is right only if start, end and type all agree."""
    gold, predicted = set(gold), set(predicted)
    right = len(gold & predicted)
    return right, len(predicted) - right, len(gold) - right


def rates(tp, fp, fn):
    """Precision, recall and F1. None means undefined: there is nothing to divide by."""
    precision = tp / (tp + fp) if tp + fp else None
    recall = tp / (tp + fn) if tp + fn else None
    f1 = 2 * tp / (2 * tp + fp + fn) if tp + fp + fn else None
    return precision, recall, f1


def score(documents, counter=count):
    """documents: a list of (gold spans, predicted spans). Counts are added up, then divided."""
    pooled, types = [0, 0, 0], {}
    for gold, predicted in documents:
        for kind in {span[2] for span in [*gold, *predicted]}:
            part = counter([s for s in gold if s[2] == kind], [s for s in predicted if s[2] == kind])
            types[kind] = [a + b for a, b in zip(types.get(kind, (0, 0, 0)), part)]
    for part in types.values():
        pooled = [a + b for a, b in zip(pooled, part)]
    f1s = [rates(*part)[2] for part in types.values()]
    return {"counts": tuple(pooled), "micro": rates(*pooled),
            "macro_f1": sum(f1s) / len(f1s) if f1s else None, "types_averaged": len(f1s),
            "per_type": {kind: (tuple(part), rates(*part)) for kind, part in sorted(types.items())}}


def without_type(spans):
    """The same spans with the type removed, to score borders alone."""
    return [(start, end, "") for start, end, _ in spans]


def shared(a, b):
    """How many tokens two spans have in common."""
    return max(0, min(a[1], b[1]) - max(a[0], b[0]))


def pair(gold, predicted, value):
    """One-to-one pairs with the highest total value. Pairs of value 0 are never made.

    Neither list may contain overlapping spans. Then two pairs can never cross,
    so it is enough to walk through both lists in order.
    """
    gold, predicted = sorted(set(gold)), sorted(set(predicted))
    for spans in (gold, predicted):
        if any(a[1] > b[0] for a, b in zip(spans, spans[1:])):
            raise ValueError("spans in one list overlap")
    nothing = 0 * value((0, 1, ""), (0, 1, ""))
    best = [[(nothing, ())] * (len(predicted) + 1) for _ in range(len(gold) + 1)]
    for i, g in enumerate(gold):
        for j, p in enumerate(predicted):
            options = [best[i][j + 1], best[i + 1][j]]
            if value(g, p) > nothing:
                options.append((best[i][j][0] + value(g, p), (*best[i][j][1], (g, p))))
            best[i + 1][j + 1] = max(options, key=lambda option: option[0])
    return list(best[-1][-1][1])


def count_overlap(gold, predicted):
    """(TP, FP, FN) for overlap match: same type, at least one shared token, one-to-one, full credit.

    Of all pairings the one with the most pairs counts; ties go to the most shared tokens.
    """
    big = 1 + sum(end - start for start, end, _ in gold)
    pairs = pair(gold, predicted, lambda g, p: big + shared(g, p) if shared(g, p) and g[2] == p[2] else 0)
    return len(pairs), len(set(predicted)) - len(pairs), len(set(gold)) - len(pairs)


def partial_boundary(gold, predicted):
    """Partial boundary match: the type is ignored, an exact border earns 1, an overlap 0.5.

    Returns (credit, possible, actual): recall is credit / possible, precision credit / actual.
    """
    credit = lambda g, p: 1.0 if g[:2] == p[:2] else 0.5 if shared(g, p) else 0.0
    gold, predicted = without_type(gold), without_type(predicted)
    return sum(credit(g, p) for g, p in pair(gold, predicted, credit)), len(set(gold)), len(set(predicted))


# ---------------------------------------------------------------- characters

def to_characters(span, table):
    """table[t] = (first character, character after the last) of token t."""
    start, end, kind = span
    return table[start][0], table[end - 1][1], kind


def from_characters(span, table):
    """Token span with exactly these character borders, or None if a border falls inside a token."""
    starts = {a: t for t, (a, _) in enumerate(table)}
    ends = {b: t + 1 for t, (_, b) in enumerate(table)}
    if span[0] not in starts or span[1] not in ends or starts[span[0]] >= ends[span[1]]:
        return None
    return starts[span[0]], ends[span[1]], span[2]


def show(value, digits=2):
    return "undefined" if value is None else f"{value:.{digits}f}"
