"""A cart with a sail on a dry lake: an invented world, small enough to solve exactly.

State   miles left (1 to 8) and wind (0 to 4): 40 states
Action  sail 0 to 4
Hour    the cart tips over with a chance set by wind + sail; if not, it gains
        one mile with chance (1 + sail * (wind + 1)) / 9, at most 1; then the
        wind falls by 1, stays, or rises by 1 (chances 1/4, 1/2, 1/4, held at 0 and 4)
Reward  -1 for every hour, +10 on arrival, -20 for tipping over
Ends    arrival and tipping end the trip (terminated); 40 hours cut it (truncated)

SailCart(calm=True) is the calm twin: the same cart, but it never tips over.
"""
import numpy as np

MILES, WINDS, SAILS = 8, 5, 5
STATES = MILES * WINDS
GAMMA = 0.95
HOUR, ARRIVE, TIP = -1.0, 10.0, -20.0
HOUR_LIMIT = 40
TIP_CHANCE = np.array([0, 0, 0, 0, 0, 0.15, 0.35, 0.6, 0.9])   # by wind + sail


def state_index(miles, wind):
    """Number the running states 0 to 39. miles must be 1 to 8."""
    return (miles - 1) * WINDS + wind


def gain_chance(wind, sail):
    return min(1.0, (1 + sail * (wind + 1)) / 9)


class SailCart:
    def __init__(self, calm=False):
        self.tip_chance = TIP_CHANCE * (0 if calm else 1)
        self.rng = np.random.default_rng()

    def reset(self, seed=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.miles, self.wind, self.hours = MILES, int(self.rng.integers(WINDS)), 0
        return (self.miles, self.wind), {}

    def step(self, sail):
        tip, gain, turn = self.rng.random(3)            # always three draws an hour
        self.hours += 1
        reward, terminated = HOUR, False
        if tip < self.tip_chance[self.wind + sail]:
            reward, terminated = HOUR + TIP, True
        else:
            if gain < gain_chance(self.wind, sail):
                self.miles -= 1
            if self.miles == 0:
                reward, terminated = HOUR + ARRIVE, True
        change = -1 if turn < 0.25 else 1 if turn >= 0.75 else 0
        self.wind = min(WINDS - 1, max(0, self.wind + change))
        truncated = not terminated and self.hours >= HOUR_LIMIT
        return (self.miles, self.wind), reward, terminated, truncated, {}


# ------------------------------------------------ the exact side: no learner may use it

def model(calm=False):
    """P[s, a, s'] between running states and R[s, a]. What is missing in P has ended.

    The 40-hour limit is not part of the task, so it is not in here."""
    P, R = np.zeros((STATES, SAILS, STATES)), np.full((STATES, SAILS), HOUR)
    for miles in range(1, MILES + 1):
        for wind in range(WINDS):
            for sail in range(SAILS):
                s, tip = state_index(miles, wind), 0 if calm else TIP_CHANCE[wind + sail]
                gain = gain_chance(wind, sail)
                R[s, sail] += tip * TIP
                for change, chance in ((-1, 0.25), (0, 0.5), (1, 0.25)):
                    after = min(WINDS - 1, max(0, wind + change))
                    P[s, sail, state_index(miles, after)] += (1 - tip) * chance * (1 - gain)
                    if miles > 1:
                        P[s, sail, state_index(miles - 1, after)] += (1 - tip) * chance * gain
                if miles == 1:
                    R[s, sail] += (1 - tip) * gain * ARRIVE
    return P, R


START = np.zeros(STATES)
START[[state_index(MILES, wind) for wind in range(WINDS)]] = 1 / WINDS


def values_of(policy, P, R):
    """Exact q and v of a policy given as chances policy[s, a]."""
    move, reward = np.einsum("sa,sat->st", policy, P), (policy * R).sum(1)
    v = np.linalg.solve(np.eye(STATES) - GAMMA * move, reward)
    return R + GAMMA * P @ v, v


def always(sails):
    """Turn one sail for each state into a table of chances."""
    return np.eye(SAILS)[np.asarray(sails)]


def best_policy(P, R, allowed=None):
    """Exact best policy; `allowed` can limit the sails in each state."""
    allowed = np.ones((STATES, SAILS), bool) if allowed is None else allowed
    v = np.zeros(STATES)
    while True:
        q = np.where(allowed, R + GAMMA * P @ v, -np.inf)
        if np.abs(q.max(1) - v).max() < 1e-11:
            return always(q.argmax(1))
        v = q.max(1)


EVEN = np.full((STATES, SAILS), 1 / SAILS)              # an even random sail
P, R = model()


def start_value(policy, P=P, R=R):
    return float(START @ values_of(policy, P, R)[1])


BEST = best_policy(P, R)
RANDOM_VALUE, BEST_VALUE = start_value(EVEN), start_value(BEST)


def score(policy):
    """Normalised score in the storm world: 0 = even random sail, 100 = best policy."""
    return 100 * (start_value(policy) - RANDOM_VALUE) / (BEST_VALUE - RANDOM_VALUE)


if __name__ == "__main__":
    calm = model(calm=True)
    print("best sail for wind 0 to 4, 8 miles left:", BEST.argmax(1).reshape(MILES, WINDS)[7])
    print(f"best policy {BEST_VALUE:.2f}, even random sail {RANDOM_VALUE:.2f}")
    for sail in range(SAILS):
        policy = always([sail] * STATES)
        print(f"always sail {sail}: value {start_value(policy):.2f}, normalised score {score(policy):.0f}")
    print(f"calm twin: best policy {start_value(best_policy(*calm), *calm):.2f}")
