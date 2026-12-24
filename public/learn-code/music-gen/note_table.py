"""Continue a tune with counted notes. One table sees only the last notes, the other also one note further back."""
import json
import math
import random
import sys
from collections import Counter, defaultdict

from tunes import make_sets, rule_score, same_places


def situation(notes, place, back, near):
    """What the table looks at: the place in the tune, one note `back` places earlier (0: none), the last `near` notes."""
    return place, notes[place - back] if back else None, tuple(notes[place - near:place])


def count(tunes, places, back, near):
    table = defaultdict(Counter)
    for t in tunes:
        for place in places:
            table[situation(t, place, back, near)][t[place]] += 1
    return table


def loss(table, tunes, places, back, near, extra):
    """Average of -log(chance given to the true note). `extra` is added to every count."""
    total = 0
    for t in tunes:
        for place in places:
            c = table[situation(t, place, back, near)] if situation(t, place, back, near) in table else Counter()
            total -= math.log((c[t[place]] + extra) / (sum(c.values()) + 8 * extra))
    return total / len(tunes) / len(places)


def choose(sets, distances):
    """For each phrase, the distance, number of last notes and extra count with the lowest development loss."""
    chosen = {}
    for phrase in (2, 3, 4):
        places, best = range(8 * phrase - 8, 8 * phrase), None
        for back in distances:
            for near in (1, 2, 3):
                if back <= places[0]:
                    table = count(sets["train"], places, back, near)
                    for extra in (0.01, 0.1, 1):
                        score = loss(table, sets["development"], places, back, near, extra)
                        if best is None or score < best[0]:
                            best = score, back, near, extra, table
        chosen[phrase] = best
    return chosen


def continue_tune(opening, chosen, pick):
    notes = list(opening)
    while len(notes) < 32:
        _, back, near, extra, table = chosen[len(notes) // 8 + 1]
        c = table.get(situation(notes, len(notes), back, near), Counter())
        notes += pick.choices(range(8), [c[n] + extra for n in range(8)])
    return notes


if __name__ == "__main__":
    sets, answers = make_sets(), {}
    for name, distances in (("last notes only", (0,)), ("one far note", (0, *range(4, 25)))):
        chosen, pick = choose(sets, distances), random.Random(1)
        out = answers[name] = [continue_tune(x, chosen, pick) for x in sets["test"]]
        print(name)
        for phrase, (score, back, near, extra, _) in chosen.items():
            print(f"  phrase {phrase}: looks {back or '-'} back and at the last {near}, extra count {extra}, loss {score:.3f}")
        print(f"  rule score {sum(map(rule_score, out)) / 200:.3f}   return score {sum(same_places(t, 4) for t in out) / 200:.3f}")
    if len(sys.argv) > 1:
        json.dump(answers, open(sys.argv[1], "w"))
