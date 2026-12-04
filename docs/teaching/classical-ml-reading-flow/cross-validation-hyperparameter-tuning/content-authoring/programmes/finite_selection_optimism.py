"""Exact criterion learning with fair validation labels; no fitting."""

from itertools import product
from fractions import Fraction


def validate_patterns(labels, candidates):
    """Input contract for selected_score."""
    if not labels or any(value not in (0, 1) for value in labels):
        raise ValueError("Need nonempty binary validation labels.")
    if not candidates:
        raise ValueError("Need at least one candidate.")
    for row in candidates:
        if len(row) != len(labels) or any(v not in (0, 1) for v in row):
            raise ValueError(
                "Each candidate predicts one bit per case."
            )


def selected_score(labels, candidates):
    labels = tuple(labels)
    validate_patterns(labels, candidates)
    scores = [
        Fraction(sum(a == b for a, b in zip(labels, row)), len(labels))
        for row in candidates
    ]
    # max keeps the first index among equal scores: input-order ties.
    selected = max(range(len(scores)), key=lambda i: scores[i])
    return selected, scores[selected], scores


def exact_mean(candidates, n=4):
    outcomes = list(product([0, 1], repeat=n))
    total = sum(
        (selected_score(labels, candidates)[1] for labels in outcomes),
        Fraction(0),
    )
    return total / len(outcomes)


def fresh_accuracy(prediction):
    n = len(prediction)
    outcomes = list(product([0, 1], repeat=n))
    total = sum(
        (
            Fraction(sum(a == b for a, b in zip(prediction, fresh)), n)
            for fresh in outcomes
        ),
        Fraction(0),
    )
    return total / len(outcomes)


def bits(row):
    return "".join(map(str, row))


def main():
    candidates = [(0,) * 4, (1,) * 4]
    print("labels  0000  1111  winner  selected  fresh")
    for labels in product([0, 1], repeat=4):
        winner, score, scores = selected_score(labels, candidates)
        fresh = fresh_accuracy(candidates[winner])
        print(
            f"{bits(labels)}    {str(scores[0]):>4}"
            f"  {str(scores[1]):>4}"
            f"  {bits(candidates[winner])}    {str(score):>4}"
            f"      {fresh}"
        )
    print("constant rules mean", exact_mean(candidates))
    print(
        "with duplicate 0000", exact_mean(candidates + [candidates[0]])
    )
    all_patterns = list(product([0, 1], repeat=4))
    print("all 16 patterns mean", exact_mean(all_patterns))
    added = candidates + [(0, 1, 0, 1)]
    winner, score, _ = selected_score((0, 1, 0, 1), added)
    print("labels 0101 with 0101 added: winner", winner, "score", score)


if __name__ == "__main__":
    main()
