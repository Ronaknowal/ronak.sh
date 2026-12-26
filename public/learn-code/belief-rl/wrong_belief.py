"""A belief that is wrong: the right door is stuck now and then, or there is a fifth door.

Breaks of three minutes, so one door a break, and no wall map. Counted: breaks with tea, out of five.

    python wrong_belief.py
"""
from fractions import Fraction as F

SHARES = {"4 3 2 1 of 10": (F(4, 10), F(3, 10), F(2, 10), F(1, 10)), "7 1 1 1 of 10": (F(7, 10), F(1, 10), F(1, 10), F(1, 10))}


def after_shut(b, door, stuck):
    """Belief after `door` did not open: the right door does that with chance `stuck`, a wrong one always."""
    b = [p * stuck if i == door else p for i, p in enumerate(b)]
    total = sum(b)
    return tuple(p / total for p in b) if total else None


def breaks_with_tea(share, school, stuck, believed, breaks=5):
    """Always the likeliest door. `believed` is what the visitor thinks `stuck` is; 0 crosses a door out for good."""
    def go(b, k):
        if k == 0:
            return F(0)
        b = b or share                            # every door crossed out: start again
        door = max(range(len(b)), key=lambda i: b[i])
        opens = (1 - stuck) if door == school else F(0)
        return opens * (1 + (k - 1) * (1 - stuck)) + (1 - opens) * go(after_shut(b, door, believed), k - 1)
    return go(tuple(share), breaks)


def mean(share, stuck, believed):
    return sum(p * breaks_with_tea(share, i, stuck, believed) for i, p in enumerate(share))


if __name__ == "__main__":
    print("Door 1 shut, stuck in 1 of 5 breaks: belief", " ".join(f"{float(p):.3f}" for p in after_shut(SHARES["4 3 2 1 of 10"], 0, F(1, 5))))
    print("\nshares          right door stuck    allows for it   crosses out for good")
    for name, share in SHARES.items():
        for stuck in (F(1, 5), F(2, 5)):
            print(f"{name}   {stuck.numerator} of {stuck.denominator}   {float(mean(share, stuck, stuck)):18.3f}   {float(mean(share, stuck, F(0))):12.3f}")
    print("\nkept back for a fifth door   school with a fifth door   usual schools")
    for kept in (F(0), F(1, 20), F(1, 8)):
        share = tuple(p * (1 - kept) for p in SHARES["4 3 2 1 of 10"]) + (kept,)
        usual = sum(p * breaks_with_tea(share, i, F(0), F(0)) for i, p in enumerate(SHARES["4 3 2 1 of 10"]))
        print(f"{str(kept):>10}   {float(breaks_with_tea(share, 4, F(0), F(0))):24.1f}   {float(usual):18.2f}")
