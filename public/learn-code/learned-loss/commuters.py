"""The invented commuters. Minutes are counted from 30. A trip is: usual time + day-to-day noise + sometimes a hold-up."""
import numpy as np
from scipy.special import ndtr

LATE, EARLY = 3., 1.                       # cost of a minute late, of a minute early
SPREADS = np.array([1., 1.5, 2., 3., 4.])  # day-to-day spread, one of these for each commuter
CHANCES = np.array([0., .1, .2, .4])       # chance of a hold-up
USUAL, HOLD = 5., 8.                       # spread of the usual times; mean length of a hold-up
AVERAGE = CHANCES.mean() * HOLD   # the average trip: 1.4 minutes above 30

def commuters(rng, n, chances=CHANCES):
    return rng.normal(0, USUAL, n), rng.choice(SPREADS, n), rng.choice(chances, n)

def trips(rng, who, k, hold=HOLD):
    usual, spread, chance = (v[:, None] for v in who)
    shape = (len(usual), k)
    return usual + spread * rng.normal(size=shape) + (rng.random(shape) < chance) * rng.exponential(hold, shape)

def judged(advice, later):
    """Mean cost on later trips and its slope in the advice, one number for each commuter."""
    u = later - advice[:, None]
    return np.where(u > 0, LATE * u, -EARLY * u).mean(1), np.where(u > 0, -LATE, EARLY).mean(1)

def bell(z): return np.exp(-.5 * z * z) / np.sqrt(2 * np.pi)

def expected_cost(gap, spread, chance, hold=HOLD, late=LATE):
    """Exact expected cost of the advice 'usual time + gap'."""
    z = gap / spread
    beyond = 1 - ndtr(z) + np.exp(np.minimum(spread ** 2 / (2 * hold ** 2) - gap / hold, 50)) * ndtr(z - spread / hold)
    over = spread * (bell(z) - z * (1 - ndtr(z))) + chance * hold * beyond      # mean minutes late
    return late * over + EARLY * (gap - chance * hold + over)

def true_cost(advice, who, hold=HOLD): return expected_cost(advice - who[0], who[1], who[2], hold)

def density(x, spread, chance, hold=HOLD):
    z = x / spread
    tail = np.exp(np.minimum(spread ** 2 / (2 * hold ** 2) - x / hold, 50)) * ndtr(z - spread / hold) / hold
    return (1 - chance) * bell(z) / spread + chance * tail
