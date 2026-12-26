"""What does each way of answering cost? By formula, for a barman with perfect eyes.
Eight drinks, nine orders a night. An order after the first is a second round with chance p.
A regular's first order of the night is something else than the usual with chance c."""
from math import log

DRINKS, EARLIER = 8, 8


def usual_cost(c):
    """Cost of a first order when the usual is known by heart."""
    return 0 if c == 0 else -(1 - c) * log(1 - c) - c * log(c / (DRINKS - 1))


def costs(p, c, drinks=DRINKS, earlier=EARLIER):
    again = p * earlier / (earlier + 1)                   # share of second rounds among all orders
    heart = usual_cost(c)
    return dict(again=again, guess=log(drinks), list=(1 - again) * log(drinks), book=heart, both=(1 - again) * heart)


if __name__ == "__main__":
    print("usuals fixed (c = 0) or something else one night in five (c = 0.2); p = 0.5")
    for c in (0, 0.2):
        k = costs(0.5, c)
        print(f"c = {c}:  guess {k['guess']:.3f}   only the list {k['list']:.3f}   only the book {k['book']:.3f}   both {k['both']:.3f}   the list still saves {k['book'] - k['both']:.3f}")
    print("\nthe list beside a book that knows a share of the regulars and guesses for the rest (c = 0)")
    for share in (0.35, 0.6, 0.8, 0.95, 1):
        print(f"share known {share:4}:  the list saves {costs(0.5, 0)['again'] * (1 - share) * log(DRINKS):.3f}")
