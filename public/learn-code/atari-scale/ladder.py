"""Many actors, one store: a ladder of exploration rates, and who sets the first priority."""
import numpy as np

K = 4                                             # actions
ladder = 0.4 ** (1 + 7 * np.arange(8) / 7)        # eight actors, 0.4 down to 0.4 ** 8


def one_night(eps, L):
    """L right steps in a row, then one particular other action (the side door)."""
    right = 1 - eps + eps / K                     # the greedy action, also when drawn by chance
    return right ** L * eps / K


def found(rates, L, nights=1000):
    """Chance that at least one of all nights, shared out equally, finds the door."""
    each = nights / len(rates)
    return 1 - np.prod([(1 - one_night(eps, L)) ** each for eps in rates])


print("rates of the ladder:", " ".join(f"{e:.4f}" for e in ladder))
lengths = (5, 20, 50, 100, 200)
print("\nchance to find the door in 1,000 nights\ncorridor of   " + "".join(f"{L:8d}" for L in lengths))
for name, rates in [("ladder", ladder), ("all 0.4", [0.4]), ("all 0.05", [0.05]), ("all 0.01", [0.01])]:
    print(f"{name:12s}  " + "".join(f"{found(rates, L):8.3f}" for L in lengths))
tried = np.arange(1, 9000) / 10000
print("best one rate " + "".join(f"{tried[one_night(tried, L).argmax()]:8.4f}" for L in lengths))


def first_priority(by_actor, seed, size=20000, arrive=132, draw=102, eta=0.6, updates=1500):
    """A store with made-up priorities: 1 for a surprising step (5% of them), 0.1 for the rest."""
    rng = np.random.default_rng(seed)
    surprise = np.where(rng.random(size) < 0.05, 1.0, 0.1)
    priority, drawn = surprise.copy(), np.ones(size, bool)
    place, first, hits = 0, [], []
    for u in range(updates):
        i = (place + np.arange(arrive)) % size
        place = (place + arrive) % size
        surprise[i] = np.where(rng.random(arrive) < 0.05, 1.0, 0.1)
        priority[i] = surprise[i] if by_actor else 1.0          # 1.0 is the largest so far
        drawn[i] = False
        cumulative = np.cumsum(priority ** eta)
        j = np.searchsorted(cumulative, rng.random(draw) * cumulative[-1])
        if u > updates // 2:
            first.append((~drawn[j]).mean())
            hits.append((surprise[j] == 1).mean())
        drawn[j] = True
        priority[j] = surprise[j]                               # the learner corrects what it has seen
    return np.mean(first), np.mean(hits)


print("\nfirst priority       draws that are first draws   draws that hit a surprising step")
for name, by_actor in (("largest so far", False), ("from the actor", True)):
    first, hits = np.mean([first_priority(by_actor, seed) for seed in range(10)], axis=0)
    print(f"{name:20s} {first:18.0%} {hits:30.1%}")
