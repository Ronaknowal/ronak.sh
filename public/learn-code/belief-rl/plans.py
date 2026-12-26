"""Tea at a new school: every plan worked out with fractions, no drawing of numbers.

Walks: classroom to a door 2 minutes, door to door 2, classroom to the wall map 1, map to a door 1 + extra.
Pay: the minutes that are left in the break when the right door is found.

    python plans.py
"""
from fractions import Fraction as F
from functools import lru_cache

PAST = (F(4, 10), F(3, 10), F(2, 10), F(1, 10))
EVEN = (F(1, 4),) * 4


def cross_out(b, door):
    """The belief after `door` was empty."""
    left = sum(b) - b[door]
    return tuple(F(0) if i == door else p / left for i, p in enumerate(b))


def week(rule, breaks=5, minutes=8, share=PAST, extra=1):
    """Mean minutes with tea. Rules:

    held       draw a door from the belief, stay with that guess for the whole break
    dropped    draw again as soon as the guess has failed
    likeliest  as held, but take the likeliest door
    list       go by share, go on within the break, remember what was seen
    map        read the wall map first, then go by what it says
    always     read the map in every break, remember nothing
    round      the same round of doors in every break, remember nothing
    known      somebody told you the door
    best       the best of all plans: in every situation the walk with the highest mean
    """
    known = max(minutes - 2, 0)
    door_after_map = 2 + extra
    if rule == "known":
        return F(breaks * known)
    if rule == "always":
        return F(breaks * max(0, minutes - door_after_map))
    if rule == "round":
        return breaks * sum(p * max(0, minutes - 2 * (i + 1)) for i, p in enumerate(share))

    def map_first(k):
        return F(max(0, minutes - door_after_map) + (k - 1) * known)

    @lru_cache(None)
    def start(b, k):                         # k breaks left, in the classroom
        if k == 0:
            return F(0)
        if rule == "map":
            return map_first(k)
        value = at(b, 2, k)
        return max(value, map_first(k)) if rule == "best" else value

    @lru_cache(None)
    def at(b, t, k):                         # the next door would be reached at minute t
        if t > minutes:
            return start(b, k - 1)

        def go(d):
            found = b[d] * (minutes - t + (k - 1) * known)
            if b[d] == 1:
                return found
            rest = cross_out(b, d)
            later = start(rest, k - 1) if rule in ("held", "likeliest") else at(rest, t + 2, k)
            return found + (1 - b[d]) * later

        doors = [d for d in range(len(b)) if b[d]]
        if rule in ("held", "dropped"):
            return sum(b[d] * go(d) for d in doors)
        if rule == "best":
            return max([start(b, k - 1)] + [go(d) for d in doors])
        return go(max(doors, key=lambda d: b[d]))

    return start(tuple(share), breaks)


NAMES = {"known": "door known", "best": "best plan", "map": "wall map first", "list": "list by share", "dropped": "guess drawn, dropped",
         "always": "map in every break", "likeliest": "likeliest, one a break", "held": "guess drawn, held", "round": "same round, no memory"}


def show(title, columns, rules):
    print(title)
    print(" " * 24 + "".join(f"{name:>9}" for name, _ in columns))
    for rule in rules:
        print(f"{NAMES[rule]:24s}" + "".join(f"{float(week(rule, **how)):9.3f}" for _, how in columns))
    print()


if __name__ == "__main__":
    show("Breaks of 8 minutes", [(f"{k} break" + "s" * (k > 1), dict(breaks=k)) for k in (1, 2, 3, 5)], NAMES)
    show("Five breaks, other lengths", [(f"{m} min", dict(minutes=m)) for m in (4, 6, 8, 12)], ["known", "best", "list", "dropped", "held"])
    show("Five breaks of 8 minutes, map further away", [(f"+{e} min", dict(extra=e)) for e in range(5)], ["best", "map", "list"])
    show("Breaks of 3 minutes, even shares", [(f"{k} break" + "s" * (k > 1), dict(breaks=k, minutes=3, share=EVEN)) for k in (1, 2, 3, 5)], ["best", "map", "list", "dropped", "held"])
    show("Breaks of 3 minutes, past shares", [(f"{k} break" + "s" * (k > 1), dict(breaks=k, minutes=3)) for k in (1, 2, 3, 5)], ["best", "map", "list", "dropped", "held"])
