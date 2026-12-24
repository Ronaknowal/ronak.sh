"""Made-up tunes A A B A, the two scores, and what the scores give without any learning."""
import random
from collections import defaultdict

FORM_NOTES, PHRASE = 32, 8


def move_ok(phrase, i):
    """Both neighbour rules for the move from note i to note i + 1 of a phrase."""
    move = phrase[i + 1] - phrase[i]
    if abs(move) > 2:
        return False
    before = phrase[i] - phrase[i - 1] if i else 0
    return abs(before) != 2 or move == -before // 2


def all_phrases(starts, end):
    """Every phrase of eight notes (steps 0 to 7) that obeys the rules."""
    phrases = [(s,) for s in starts]
    for i in range(PHRASE - 1):
        phrases = [p + (n,) for p in phrases for n in range(8) if move_ok(p + (n,), i)]
    return [p for p in phrases if p[-1] == end]


A_PHRASES, B_PHRASES = all_phrases((0, 2, 4), 0), all_phrases((4, 5, 6, 7), 4)


def make_sets():
    """Openings are split first, so no test opening ever occurs in training."""
    pick = random.Random(20261224)
    a = A_PHRASES[:]
    pick.shuffle(a)
    tune = lambda opening: opening + opening + (b := pick.choice(B_PHRASES)) + opening
    repeated, once, never, usual = a[:30], a[30:60], a[60:90], a[90:1140]
    groups = {"repeated": [tune(x) for x in repeated], "once": [tune(x) for x in once], "never": [tune(x) for x in never]}
    train = [tune(pick.choice(usual)) for _ in range(2970)] + groups["once"] + 20 * groups["repeated"]
    return {"train": train, "development": [tune(pick.choice(a[1140:1340])) for _ in range(300)], "test": a[1340:1540], **groups}


def rule_score(tune):
    """Share of the 21 moves inside phrases 2 to 4 that obey both rules."""
    parts = [tune[k:k + PHRASE] for k in (8, 16, 24)]
    return sum(move_ok(p, i) for p in parts for i in range(PHRASE - 1)) / 21


def same_places(tune, phrase, places=range(7)):
    """Share of places at which a phrase equals the opening. Place 8 is left out: it is always 0."""
    return sum(tune[8 * (phrase - 1) + i] == tune[i] for i in places) / len(places)


def return_from_plan(planned, likeliest=False):
    """Average return of a writer that knows only the notes at the planned places (0 to 6): (other places, all seven).

    It draws every other note from the exact chances or, with `likeliest`, always takes the likeliest note.
    """
    groups = defaultdict(list)
    for p in A_PHRASES:
        groups[tuple(p[i] for i in planned)].append(p)
    rest, hit = [i for i in range(7) if i not in planned], 0
    for g in groups.values():
        for i in rest:
            counts = [sum(p[i] == v for p in g) for v in range(8)]
            hit += max(counts) if likeliest else sum(c * c for c in counts) / len(g)
    hit /= len(A_PHRASES)
    return hit / len(rest), (hit + len(planned)) / 7


if __name__ == "__main__":
    sets = make_sets()
    print(len(A_PHRASES), "A phrases,", len(B_PHRASES), "B phrases, in both lists:", len(set(A_PHRASES) & set(B_PHRASES)))
    print("training rows", len(sets["train"]), "  development", len(sets["development"]), "  test openings", len(sets["test"]))
    print("one tune:", sets["development"][0])
    for name, planned in (("no plan", ()), ("plan holds notes 1 and 5", (0, 4))):
        for how, likeliest in (("drawn by the exact chances", False), ("always the likeliest note", True)):
            others, all_seven = return_from_plan(planned, likeliest)
            print(f"{name:26}{how:28}return on the other places {others:.3f}, on all seven {all_seven:.3f}")
