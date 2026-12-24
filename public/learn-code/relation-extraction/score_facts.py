"""Score relation facts whose spans are predicted too. A fact is (document, first, relation, second); a span is (start, end, type)."""
import collections

TYPES = {"founded": ("person", "company"), "works_for": ("person", "company"), "left": ("person", "company"),
         "born_in": ("person", "city"), "lives_in": ("person", "city"),
         "acquired": ("company", "company"), "based_in": ("company", "city")}


def key(fact, strict):
    """What has to be equal. strict adds both types to the ends of the spans."""
    try:
        document, first, relation, second = fact
        spans = []
        for span in (first, second):
            start, end, kind = span
            if type(start) is not int or type(end) is not int or not 0 <= start < end or not isinstance(kind, str) or not kind:
                raise ValueError
            spans.append((start, end, kind) if strict else (start, end))
        if not isinstance(document, (str, int)) or isinstance(document, bool) or relation not in TYPES:
            raise ValueError
    except (TypeError, ValueError):
        raise ValueError(f"not a fact: {fact!r}") from None
    return document, spans[0], relation, spans[1]


def score(right, given, strict=False):
    """Pooled counts and F1, the same for each relation, and the mean over relations. A repeated fact counts once."""
    for side in (right, given):
        if not isinstance(side, (list, tuple, set)):
            raise ValueError("facts must come in a list")
    a, b = {key(f, strict) for f in right}, {key(f, strict) for f in given}
    counts = {r: (sum(k[2] == r for k in a & b), sum(k[2] == r for k in b), sum(k[2] == r for k in a)) for r in TYPES}
    total = tuple(sum(c[i] for c in counts.values()) for i in range(3))
    known = [f1(*c) for c in counts.values() if c[1] + c[2]]
    return dict(total=total, f1=f1(*total), by_relation=counts, macro=sum(known) / len(known) if known else None, relations=len(known))


def f1(hits, given, stated):
    """None when nothing was stated and nothing was given: there is nothing to score."""
    return 2 * hits / (given + stated) if given + stated else None


def show(name, s):
    h, g, t = s["total"]
    f = "not defined" if s["f1"] is None else f"{s['f1']:.2f}"
    m = "not defined" if s["macro"] is None else f"{s['macro']:.2f} over {s['relations']} relations"
    print(f"{name:32} {h} of {g} given are right, {t} stated   F1 {f}   macro {m}")


if __name__ == "__main__":
    # Maya Chen left Cedar Labs in Porto for a job at Northwind Bank.   words 0 to 12
    maya, cedar, porto, northwind = (0, 2, "person"), (3, 5, "company"), (6, 7, "city"), (11, 13, "company")
    right = [("note", maya, "left", cedar), ("note", maya, "works_for", northwind)]
    tries = {
        "both facts": right,
        "one fact twice": right + right[:1],
        "a wrong end": [right[0], ("note", maya, "works_for", (12, 13, "company"))],
        "a wrong type": [right[0], ("note", maya, "works_for", (11, 13, "city"))],
        "a wrong relation": [right[0], ("note", maya, "founded", northwind)],
        "the wrong direction": [right[0], ("note", northwind, "works_for", maya)],
        "an extra fact": right + [("note", cedar, "based_in", porto)],
        "nothing": [],
    }
    for name, given in tries.items():
        show(name + ", boundaries", score(right, given))
        if score(right, given) != score(right, given, strict=True):
            show(name + ", strict", score(right, given, strict=True))
    show("nothing stated, nothing given", score([], []))

    bad = [None, "note", [None], [("note", maya, "left")], [("note", (3, 3, "person"), "left", cedar)], [("note", (-1, 2, "person"), "left", cedar)],
           [("note", (True, 2, "person"), "left", cedar)], [("note", (0, 2), "left", cedar)], [("note", maya, "likes", cedar)], [("note", maya, ["left"], cedar)],
           [([], maya, "left", cedar)], [("note", maya, "left", (5, 3, "company"))], {"note": 1}, [("note", (0, float("nan"), "person"), "left", cedar)]]
    refused = 0
    for given in bad:
        try:
            score(right, given)
        except ValueError:
            refused += 1
    print(f"refused {refused} of {len(bad)} malformed inputs")

    # The library counts the same when the pairs are given and each pair is a row of yes-or-no answers.
    import numpy as np
    from sklearn.metrics import precision_recall_fscore_support
    rng = np.random.default_rng(0)
    same = 0
    for _ in range(200):
        y, p = rng.random((40, 7)) < 0.15, rng.random((40, 7)) < 0.15
        lib = precision_recall_fscore_support(y, p, average="micro", zero_division=0)[2]
        names = list(TYPES)
        facts = lambda m: [(int(i), (0, 1, "x"), names[j], (1, 2, "x")) for i, j in zip(*np.nonzero(m))]
        same += abs((score(facts(y), facts(p))["f1"] or 0) - lib) < 1e-12
    print(f"equal to scikit-learn on {same} of 200 random tables")
