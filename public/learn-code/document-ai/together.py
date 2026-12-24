"""Choose the values of a record one by one, or subtotal, tax and total together.

    python together.py          the lesson's invoice, and one with a delivery charge
"""
import itertools, math

SUMS = ["subtotal", "tax", "total"]


def cents(text):
    return round(float(text.replace(",", "")) * 100)


def field_probabilities(tag_probability, empty_weight=1.0):
    """{candidate: probability that it has the tag} -> probabilities of one answer, "empty" (None) included; they add up to 1."""
    odds = {c: min(p, 1 - 1e-6) / (1 - min(p, 1 - 1e-6)) for c, p in tag_probability.items()}
    odds[None] = empty_weight
    whole = sum(odds.values())
    return {c: o / whole for c, o in odds.items()}


def alone(chances):
    return max(chances, key=lambda c: chances[c])


def together(chances, value, bonus=0.0, keep=5):
    """List every combination of up to `keep` printed amounts or "empty" for each field and return the best one.

    A printed amount can fill only one field. A combination earns the bonus if all three fields are filled
    and subtotal + tax = total to the cent.
    """
    lists = [sorted((c for c in chances[f] if c is not None), key=lambda c: -chances[f][c])[:keep] + [None] for f in SUMS]
    best = None
    for choice in itertools.product(*lists):
        filled = [c for c in choice if c is not None]
        if len(set(filled)) < len(filled):
            continue
        score = sum(math.log(max(chances[f][c], 1e-12)) for f, c in zip(SUMS, choice))
        holds = len(filled) == 3 and value[choice[0]] + value[choice[1]] == value[choice[2]]
        score += bonus * holds
        if best is None or score > best[0] + 1e-12:
            best = (score, choice, holds)
    return best


EXAMPLES = {
    "the lesson's invoice": {"subtotal": {"122.50": .90, "134.75": .06, None: .04}, "tax": {"12.25": .80, "45.25": .10, None: .10}, "total": {"180.00": .55, "134.75": .40, None: .05}},
    "with a delivery charge of 6.00": {"subtotal": {"80.00": .80, "94.00": .15, None: .05}, "tax": {"8.00": .75, "30.00": .20, None: .05}, "total": {"94.00": .80, "124.00": .15, None: .05}},
}
if __name__ == "__main__":
    for name, chances in EXAMPLES.items():
        value = {c: cents(c) for f in SUMS for c in chances[f] if c}
        print(name)
        print("  one by one    ", *(alone(chances[f]) for f in SUMS))
        for bonus in (0, 0.1, 0.25, 0.5, 1, 2, 4, 8):
            score, choice, holds = together(chances, value, bonus)
            print(f"  bonus {bonus:<5}   ", *(c or "(empty)" for c in choice), f"  score {score:.3f}", " adds up" if holds else "")
