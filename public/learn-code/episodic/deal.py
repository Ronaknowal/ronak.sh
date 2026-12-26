"""One batch of 120 drawings, dealt in different ways. Needs only NumPy.

    python deal.py          prints what each deal buys
"""
from math import comb

import numpy as np

PAST = 360                  # past signs
WRITERS = 20                # drawings of each past sign that may be used
BATCH = 120                 # drawings per training step, the same for every way of training


def deal(cards, ways, shots, queries, **more):
    """A way of dealing: `cards` cards, each with `ways` signs and shots + queries drawings of each."""
    assert cards * ways * (shots + queries) == BATCH
    return dict(cards=cards, ways=ways, shots=shots, queries=queries, **more)


DEALS = {
    "3 cards, 5-way 1 + 7": deal(3, 5, 1, 7),
    "1 card, 15-way 1 + 7": deal(1, 15, 1, 7),
    "1 card, 30-way 1 + 3": deal(1, 30, 1, 3),
    "1 card, 60-way 1 + 1": deal(1, 60, 1, 1),
    "3 cards, 5-way 5 + 3": deal(3, 5, 5, 3),
}


def card_batches(rng, plan, steps, past=PAST, writers=WRITERS, groups=None):
    """Signs and writers of every step, two tables [steps, 120].

    The drawings come card by card, sign by sign; for each sign the first `shots` are the examples.
    No sign is on two cards of one step, no drawing is used twice in a step.
    With groups (rows of four signs) and plan["groups"] = "together" or "spread", a step holds three
    such groups and three single signs, each group on one card or spread over the three.
    """
    signs, each = plan["cards"] * plan["ways"], plan["shots"] + plan["queries"]
    if groups is None:
        chosen = np.argsort(rng.random((steps, past)), 1)[:, :signs]
    else:
        assert signs == 15 and plan["cards"] == 3
        order = np.argsort(rng.random((steps, len(groups))), 1)[:, :6]
        single = groups[order[:, 3:], rng.integers(0, 4, (steps, 3))]          # [steps, 3]
        four = groups[order[:, :3]]                                            # [steps, 3 groups, 4 signs]
        if plan["groups"] == "together":
            place = four
        else:                       # card j takes sign i of group i + j: at most two of a group on a card
            place = np.stack([np.stack([four[:, (i + j) % 3, i] for i in range(4)], 1) for j in range(3)], 1)
        chosen = np.concatenate([place, single[:, :, None]], 2).reshape(steps, 15)
    who = np.argsort(rng.random((steps, signs, writers)), 2)[:, :, :each]
    return np.repeat(chosen[..., None], each, 2).reshape(steps, -1), who.reshape(steps, -1)


def name_batches(rng, steps, past=PAST, writers=WRITERS):
    """For a classifier: shuffle all past drawings, use them up, shuffle again."""
    count = past * writers
    per_pass = count // BATCH
    passes = [rng.permutation(count)[:per_pass * BATCH] for _ in range(-(-steps // per_pass))]
    rows = np.concatenate(passes)[:steps * BATCH].reshape(steps, BATCH)
    return rows // writers, rows % writers


def chance_of_a_near_rival(ways, near=3, past=PAST):
    """At least one of `near` given signs is among the ways - 1 rivals, dealt evenly from the past signs."""
    return 1 - comb(past - 1 - near, ways - 1) / comb(past - 1, ways - 1)


if __name__ == "__main__":
    print(f"{'deal':24}{'judged':>8}{'rivals':>8}{'comparisons':>13}{'near rival (3 of 359)':>23}")
    for name, d in DEALS.items():
        judged = d["cards"] * d["ways"] * d["queries"]
        print(f"{name:24}{judged:8}{d['ways'] - 1:8}{judged * d['ways']:13,}{chance_of_a_near_rival(d['ways']):23.3f}")
    print(f"{'classifier, 360 names':24}{BATCH:8}{PAST - 1:8}{BATCH * PAST:13,}{chance_of_a_near_rival(PAST):23.3f}")
