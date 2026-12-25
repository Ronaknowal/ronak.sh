"""The barrel: store it month after month, or sell it. Invented for this lesson."""
import numpy as np

MONTHS, FAIRS = 8, 3                    # months 0 to 7; three fairs that are alike
SELL, STORE = 0, 1                      # actions 2, 3 and 4 are the fairs
ACTIONS = 2 + FAIRS
GAMMA, SPOIL, WIN, PRIZE = 0.9, 0.1, 0.1, 5.0
PRICE = np.array([1.0] * (MONTHS - 1) + [10.0])      # ripe in month 7
WRITERS = np.array([0.50, 0.35, 0.05, 0.05, 0.05])   # beta(a | s): the same in every month


class Barrel:
    """reset(seed) and step(action), after the module's contract."""

    def reset(self, seed=None, month=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        self.month = int(self.rng.integers(MONTHS)) if month is None else month
        return self.month, {}

    def step(self, action):
        reward, terminated = 0.0, True
        if action == SELL:
            reward = PRICE[self.month]
        elif action == STORE:
            if self.month < MONTHS - 1 and self.rng.random() >= SPOIL:
                self.month += 1
                terminated = False
        elif self.rng.random() < WIN:
            reward = PRIZE
        return self.month, float(reward), terminated, False, {}


def world():
    """The same barrel as arrays: P[s, a, s'] (an ended trip leads nowhere) and the mean reward R[s, a]."""
    P, R = np.zeros((MONTHS, ACTIONS, MONTHS)), np.zeros((MONTHS, ACTIONS))
    R[:, SELL], R[:, 2:] = PRICE, WIN * PRIZE
    for month in range(MONTHS - 1):
        P[month, STORE, month + 1] = 1 - SPOIL
    return P, R


def value_of(policy):
    """Exact value of a policy pi(a | s), from linear equations."""
    P, R = world()
    return np.linalg.solve(np.eye(MONTHS) - GAMMA * np.einsum("sa,sat->st", policy, P), (policy * R).sum(1))


def best_values():
    P, R = world()
    v = np.zeros(MONTHS)
    for _ in range(MONTHS + 1):
        v = (R + GAMMA * P @ v).max(1)
    return v


def make_notebook(barrels, seed, cut=0.0):
    """One line per decision. `cut` is the chance that the record of a stored, sound barrel stops there."""
    env, rng, lines = Barrel(), np.random.default_rng(seed + 1_000_000), []
    env.reset(seed)
    for trip in range(barrels):
        obs, _ = env.reset()
        while True:
            action = int(rng.choice(ACTIONS, p=WRITERS))
            next_obs, reward, terminated, truncated, _ = env.step(action)
            if not terminated and cut and rng.random() < cut:
                truncated = True
            lines.append((trip, obs, action, reward, next_obs, terminated, truncated))
            if terminated or truncated:
                break
            obs = next_obs
    names = "trip obs action reward next_obs terminated truncated".split()
    return {name: np.array(column) for name, column in zip(names, zip(*lines))}


if __name__ == "__main__":
    writers = np.tile(WRITERS, (MONTHS, 1))
    print("best values by month   ", np.round(best_values(), 3))
    print("value of the writers   ", np.round(value_of(writers), 3))
    book = make_notebook(3, seed=1)
    print("trip month action reward next terminated truncated")
    for line in zip(*book.values()):
        print("{:4} {:5} {:6} {:6} {:4} {!s:>10} {!s:>9}".format(*(x.item() for x in line)))
