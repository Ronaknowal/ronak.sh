"""Write a driver's notebook: a fixed set of logged hours in the sail cart.

    from make_notebooks import make_notebook
    book = make_notebook("careful", hours=2000, seed=0)

A notebook is a dictionary of columns with one entry for each hour:
    miles, wind, sail, reward, next_miles, next_wind
    terminated   the trip ended here (arrived or tipped over): nothing follows
    truncated    the trip was cut here: next_miles and next_wind are its last
                 observation, and the future still has a value
    trip         number of the trip; full_trip is False for a last trip that the
                 notebook leaves unfinished
    driver       who drove; chance = the chance with which the driver took this sail

python make_notebooks.py careful 2000 0 careful.csv   writes one as a file.
"""
import sys

import numpy as np

from sail_cart import BEST, EVEN, MILES, SAILS, STATES, SailCart, state_index


def by_wind(rows):
    """The same chances at every distance, one row for each wind."""
    return np.tile(np.array(rows, float), (MILES, 1))


CAREFUL = by_wind([[0, 0, 0.2, 0.8, 0],        # wind 0: mostly sail 3
                   [0, 0.2, 0.8, 0, 0],
                   [0.2, 0.8, 0, 0, 0],
                   [1, 0, 0, 0, 0],
                   [1, 0, 0, 0, 0]])
DRIVERS = {"random": EVEN, "careful": CAREFUL, "master": BEST}
NOTEBOOKS = {"random": ["random"], "careful": ["careful"], "master": ["master"],
             "mixed": ["random", "careful", "master"]}   # one of the three for each trip


def make_notebook(name, hours, seed, calm=False):
    world, dice = SailCart(calm), np.random.default_rng([seed, 1])
    world.rng = np.random.default_rng([seed, 2])
    rows, trip = [], 0
    while len(rows) < hours:
        driver = NOTEBOOKS[name][dice.integers(len(NOTEBOOKS[name]))]
        (miles, wind), _ = world.reset()
        over = False
        while not over and len(rows) < hours:
            chances = DRIVERS[driver][state_index(miles, wind)]
            sail = min(SAILS - 1, int(np.searchsorted(chances.cumsum(), dice.random(), side="right")))
            after, reward, terminated, truncated, _ = world.step(sail)
            over = terminated or truncated
            rows.append((miles, wind, sail, reward, *after, terminated, truncated, trip, driver, chances[sail]))
            miles, wind = after
        trip += 1
    names = "miles wind sail reward next_miles next_wind terminated truncated trip driver chance".split()
    book = {key: np.array(column) for key, column in zip(names, zip(*rows))}
    unfinished = not over
    book["full_trip"] = ~(unfinished & (book["trip"] == trip - 1))
    if unfinished:                                       # the notebook is full: a cut, not an end
        book["truncated"][-1] = True
    return book


def count_table(book, keep=None):
    """Counts N[s, a], mean reward r[s, a] and shares T[s, a, s'] of a notebook.

    Only `terminated` removes the next state; after a cut it stays."""
    rows = np.ones(len(book["sail"]), bool) if keep is None else keep
    s, a = state_index(book["miles"], book["wind"])[rows], book["sail"][rows]
    N, r, T = np.zeros((STATES, SAILS)), np.zeros((STATES, SAILS)), np.zeros((STATES, SAILS, STATES))
    np.add.at(N, (s, a), 1)
    np.add.at(r, (s, a), book["reward"][rows])
    goes_on = ~book["terminated"][rows]
    after = state_index(book["next_miles"], book["next_wind"])[rows]
    np.add.at(T, (s[goes_on], a[goes_on], after[goes_on]), 1)
    tries = np.maximum(N, 1)
    return N, r / tries, T / tries[..., None]


def best_trips(book, share, gamma=0.95):
    """Rows of the trips with the highest discounted return. An unfinished last trip never counts."""
    first = np.r_[0, np.flatnonzero(np.diff(book["trip"])) + 1]
    length = np.diff(np.r_[first, len(book["trip"])])
    total = np.array([(book["reward"][i:i + n] * gamma ** np.arange(n)).sum() for i, n in zip(first, length)])
    full = np.flatnonzero(book["full_trip"][first])
    chosen = full[np.argsort(-total[full], kind="stable")[:max(1, round(share * len(full)))]]
    return np.isin(book["trip"], book["trip"][first][chosen])


if __name__ == "__main__":
    name, hours, seed, path = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    book = make_notebook(name, hours, seed)
    with open(path, "w", newline="\n") as file:
        file.write(",".join(book) + "\n")
        for row in zip(*book.values()):
            file.write(",".join(str(int(v)) if isinstance(v, np.bool_) else str(v) for v in row) + "\n")
    print(f"{path}: {hours} hours, {book['trip'][-1] + 1} trips, {book['terminated'].sum()} ended, {book['truncated'].sum()} cut")
