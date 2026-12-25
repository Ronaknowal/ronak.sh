"""The busker's evening: a small street, the people who wrote the notebook, and the best plan.

An invented world. Eight half-hours, three places in a row, four actions.
Everything here is exact or drawn from a seeded generator. Needs NumPy only.
"""
import numpy as np

HALF_HOURS = 8
PLACES = ["Station", "Bridge", "Opera"]
ACTIONS = ["play", "rest", "back", "on"]
STATION, BRIDGE, OPERA = range(3)
PLAY, REST, BACK, ON = range(4)
SLIP = 0.1                       # chance of resting by mistake
PRIZE, PRIZE_CHANCE = 30, 1 / 30  # Opera door on the lucky street

# name: (shares of the writers, lucky street?, poster?)
NOTEBOOKS = {
    "steady-whole": ({"early": .2, "late": .5, "both": .1, "opera": .2}, False, False),
    "lucky-whole": ({"early": .2, "late": .5, "both": .1, "opera": .2}, True, False),
    "few-lucky": ({"early": .38, "late": .5, "both": .1, "opera": .02}, True, False),
    "steady-halves": ({"early": .3, "late": .5, "opera": .2}, False, False),
    "lucky-halves": ({"early": .3, "late": .5, "opera": .2}, True, False),
    "poster": ({"follower": .2, "early": .4, "late": .4}, False, True),
    "poster-many": ({"follower": .6, "early": .2, "late": .2}, False, True),
}


def pay(half_hour, place, action, late_at_station, lucky):
    """List of (chance, coins) for one half-hour."""
    if action != PLAY:
        return [(1.0, 0)]
    if place == STATION:
        return [(1.0, 3 if half_hour < 3 or (half_hour >= 4 and late_at_station) else 0)]
    if place == BRIDGE:
        return [(1.0, 3 if half_hour >= 4 and not late_at_station else 0)]
    return [(PRIZE_CHANCE, PRIZE), (1 - PRIZE_CHANCE, 0)] if lucky else [(1.0, 1)]


def walk(place, action):
    return min(OPERA, place + 1) if action == ON else max(STATION, place - 1) if action == BACK else place


def habit(writer, half_hour, place, late_at_station):
    """What this writer means to do."""
    if writer == "early":
        return PLAY if place == STATION else BACK
    if writer == "opera":
        return PLAY if place == OPERA else ON
    if writer == "follower" and late_at_station:
        return BACK if place != STATION else REST if half_hour == 3 else PLAY
    if place == STATION:             # late, both, and the follower on Bridge nights
        if half_hour >= 3:
            return ON
        return REST if writer == "late" else PLAY
    return PLAY if place == BRIDGE else BACK


def beta(writer, half_hour, place, late_at_station):
    """beta(a | s): the habit, except for one slip in ten into resting."""
    chances = np.zeros(4)
    chances[habit(writer, half_hour, place, late_at_station)] += 1 - SLIP
    chances[REST] += SLIP
    return chances


class Street:
    """reset(seed) and step(action), as in the environment lesson. An evening ends by itself."""

    def __init__(self, lucky=False, poster=False):
        self.lucky, self.poster = lucky, poster

    def reset(self, seed=None):
        self.rng = np.random.default_rng(seed)
        self.half_hour, self.place = 0, STATION
        self.late_at_station = bool(self.poster and self.rng.random() < .5)
        return self.observe(), {}

    def observe(self):
        shown = 1 + self.late_at_station if self.poster and self.half_hour == 0 else 0
        return (self.half_hour, self.place, int(shown))

    def step(self, action):
        options = pay(self.half_hour, self.place, action, self.late_at_station, self.lucky)
        coins = options[0][1] if self.rng.random() < options[0][0] else options[-1][1]
        self.place = walk(self.place, action)
        self.half_hour += 1
        terminated, truncated = self.half_hour == HALF_HOURS, False
        return self.observe(), float(coins), terminated, truncated, {}


def make_notebook(name, pages, seed):
    """Arrays of shape [pages, 8]: place, action, coins, poster shown; and the writer of each page."""
    shares, lucky, poster = NOTEBOOKS[name]
    rng, writers = np.random.default_rng(seed), list(shares)
    who = rng.choice(len(writers), pages, p=list(shares.values()))
    place, action, coins, shown = (np.zeros((pages, HALF_HOURS), int) for _ in range(4))
    for page in range(pages):
        night = bool(poster and rng.random() < .5)
        shown[page, 0] = 1 + night if poster else 0
        here = STATION
        for t in range(HALF_HOURS):
            a = REST if rng.random() < SLIP else habit(writers[who[page]], t, here, night)
            options = pay(t, here, a, night, lucky)
            place[page, t], action[page, t] = here, a
            coins[page, t] = options[0][1] if rng.random() < options[0][0] else options[-1][1]
            here = walk(here, a)
    return dict(place=place, action=action, coins=coins, shown=shown, who=who, writers=writers)


def return_to_go(coins):
    """Coins from this half-hour to closing time, the present one included."""
    return np.cumsum(coins[:, ::-1], axis=1)[:, ::-1].copy()


def best_plan(lucky=False, late_at_station=False):
    value = np.zeros((HALF_HOURS + 1, 3))
    plan = np.zeros((HALF_HOURS, 3), int)
    for t in reversed(range(HALF_HOURS)):
        for s in range(3):
            q = [sum(p * r for p, r in pay(t, s, a, late_at_station, lucky)) + value[t + 1, walk(s, a)] for a in range(4)]
            value[t, s], plan[t, s] = max(q), int(np.argmax(q))
    return value, plan


if __name__ == "__main__":
    for lucky in (False, True):
        value, plan = best_plan(lucky)
        here, path = STATION, []
        for t in range(HALF_HOURS):
            path.append(ACTIONS[plan[t, here]]); here = walk(here, plan[t, here])
        print("lucky " if lucky else "steady", "best:", " ".join(f"{PLACES[s]} {value[0, s]:.0f}" for s in range(3)), "| from the Station:", ", ".join(path))
    book = make_notebook("steady-whole", 300, 1)
    total = book["coins"].sum(1)
    print("one notebook of 300 pages: mean", round(total.mean(), 2), "highest", total.max(), "on", (total == total.max()).sum(), "pages")
