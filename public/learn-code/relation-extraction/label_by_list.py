"""Label twenty sentences from a list of facts, count both kinds of wrong label, then keep one sentence for each listed fact."""
import collections

# wording -> the relation it states (None: none of our relations)
WORDINGS = {"{} founded {}": "founded", "{1} was started by {0}": "founded", "{} works for {}": "works_for", "{} spoke at {}": None,
            "{} sued {}": None, "{} was born in {}": "born_in", "{} grew up in {}": None, "{} returned to {}": None}
F, S, W, T, U, B, G, R = WORDINGS
PAIRS = [(("Nia Roth", "Juno Works"), [F, T, U]), (("Omar Pell", "Kite Bakery"), [S, T]), (("Iva Storm", "Moss Textiles"), [W, T, U]),
         (("Karl Enz", "Juno Works"), [W, T, U]), (("Nia Roth", "Ghent"), [G, B, R]), (("Omar Pell", "Bern"), [G, R]),
         (("Iva Storm", "Ghent"), [B, R]), (("Karl Enz", "Bern"), [G, R])]
FACTS = {(("Nia Roth", "Juno Works"), "founded"), (("Omar Pell", "Kite Bakery"), "founded"), (("Iva Storm", "Moss Textiles"), "works_for"),
         (("Nia Roth", "Ghent"), "born_in"), (("Omar Pell", "Bern"), "born_in")}          # Karl Enz's job and Iva Storm's birthplace are missing


def rows(relation):
    """Sentences whose names can hold the relation: (pair, wording)."""
    city = relation == "born_in"
    return [(pair, w) for pair, said in PAIRS for w in said if (pair[1] in ("Ghent", "Bern")) == city]


def label(relation, facts, keep_one=False):
    """1, 0, or None for a sentence set aside."""
    out = [int((pair, relation) in facts) for pair, _ in rows(relation)]
    if keep_one:
        share = shares(relation, out)
        for pair in {p for p, _ in rows(relation) if (p, relation) in facts}:
            at = [i for i, (p, _) in enumerate(rows(relation)) if p == pair]
            best = max(at, key=lambda i: share[rows(relation)[i][1]])           # the first of equals
            for i in at:
                out[i] = 1 if i == best else None
    return out


def shares(relation, labels):
    """For each wording: the share of its sentences that carry the label."""
    got = collections.defaultdict(list)
    for (_, w), y in zip(rows(relation), labels):
        if y is not None:
            got[w].append(y)
    return {w: sum(y) / len(y) for w, y in got.items()}


def mistakes(relation, labels):
    """Labelled, of these wrong; stated, of these without a label. Sentences set aside are left out."""
    said = [(WORDINGS[w] == relation, y) for (_, w), y in zip(rows(relation), labels) if y is not None]
    return sum(y for _, y in said), sum(y and not s for s, y in said), sum(s for s, _ in said), sum(s and not y for s, y in said)


if __name__ == "__main__":
    for keep_one in (False, True):
        print("one sentence for each listed fact" if keep_one else "every sentence of a listed pair")
        for r in ("founded", "works_for", "born_in"):
            y = label(r, FACTS, keep_one)
            given, wrong, said, missed = mistakes(r, y)
            print(f"  {r:10} labels given: {given}, wrong: {wrong};  sentences that state it: {said}, without the label: {missed}")
        s = shares("born_in", label("born_in", FACTS, keep_one))
        print("  born_in label on: " + ", ".join(f"“{w.format('A', 'B')}” {v:.2f}" for w, v in s.items()))
