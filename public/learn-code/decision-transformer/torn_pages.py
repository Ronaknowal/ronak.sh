"""Pages torn off by the clock: what happens when the coins so far are taken for the whole evening."""
import numpy as np
from street import *

PAGES, KEPT = 20000, 5       # half of the pages lose everything after five half-hours

book = make_notebook("steady-whole", PAGES, 7)
torn = np.random.default_rng(8).random(PAGES) < 0.5
whole = book["coins"].sum(1)
on_page = np.where(torn, book["coins"][:, :KEPT].sum(1), whole)
writers = np.array(book["writers"])[book["who"]]


def number_of(coins, terminated):
    """Return-to-go of a page, or a refusal: the coins of a torn page are not the coins of the evening."""
    if not terminated:
        raise ValueError("torn page: coins still to come are unknown")
    return return_to_go(np.asarray(coins)[None])[0]


def first_action(numbers, rows, ask):
    at = rows & (numbers == ask)
    return at.sum(), np.mean(book["action"][at, 0] == PLAY) if at.any() else float("nan")


if __name__ == "__main__":
    best = (writers == "both") & torn
    print("torn pages of the writer who plays the best plan:", best.sum())
    print("  coins on the page, mean", round(on_page[best].mean(), 1), " coins of the whole evening, mean", round(whole[best].mean(), 1))
    print("pages that carry the number 21: before", (whole == 21).sum(), " with sums of torn pages", (on_page == 21).sum())
    print("\nasked | untorn notebook: pages, share that play first | torn pages summed | torn pages left out")
    for ask in (3, 9, 12, 21):
        a, b, c = (first_action(n, r, ask) for n, r in ((whole, np.ones(PAGES, bool)), (on_page, np.ones(PAGES, bool)), (whole, ~torn)))
        print(f"{ask:5d} | " + " | ".join(f"{n:5d}  {p:.2f}" for n, p in (a, b, c)))
    print("\nnumber_of on a page that ended:", number_of([3, 3, 3, 0, 3, 3, 3, 3], True))
    try: number_of([3, 3, 3, 0, 3], False)
    except ValueError as refusal: print("number_of on a torn page:", refusal)
