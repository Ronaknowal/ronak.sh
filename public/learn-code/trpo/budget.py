"""One budget for change, spent two ways: on average over the visits, or state by state.

Here the skier has a separate habit for snow and for ice, both 0.2 at first. We look for
the new pair of chances with the highest surrogate. Share of visits: snow 96%, ice 4%."""
import numpy as np

from snow_ice import CARE, FAST, ICE, SNOW, J, chance, exact, kl, logit


def reach(old, limit, sign):
    """The chance furthest from `old` in one direction with KL(old || new) = limit."""
    low, high = 0.0, 40.0                             # distance in the logit
    for _ in range(100):
        middle = (low + high) / 2
        inside = kl(old, chance(logit(old) + sign * middle)) < limit
        low, high = (middle, high) if inside else (low, middle)
    return chance(logit(old) + sign * low)


def best_pair(limit, wrong_on_ice=False, every_state=False, old=0.2, shares=1000):
    _, A, d = exact(old)
    share = d / d.sum()
    gain = A[:, FAST] - A[:, CARE]                    # surrogate gain per unit of chance
    if wrong_on_ice:
        gain = gain * [1, -1]
    sign = np.sign(gain)
    if every_state:
        return tuple(reach(old, limit, sign[s]) for s in (SNOW, ICE))
    pairs = []
    for part in np.arange(shares + 1) / shares:       # part of the budget spent on ice
        pairs.append((reach(old, (1 - part) * limit / share[SNOW], sign[SNOW]),
                      reach(old, part * limit / share[ICE], sign[ICE])))
    return max(pairs, key=lambda new: d @ (gain * (np.array(new) - old)))


if __name__ == "__main__":
    limit, start = 0.05, J(0.2)
    print(f"limit {limit}                          snow    ice   KL snow  KL ice  true change")
    for wrong in (False, True):
        for every in (False, True):
            snow, ice = best_pair(limit, wrong, every)
            name = f"{'wrong' if wrong else 'right'} on ice, limit {'in every state' if every else 'on average'}"
            print(f"{name:35s}{snow:.3f}  {ice:.3f}  {kl(0.2, snow):7.3f}  {kl(0.2, ice):6.3f}"
                  f"  {J(snow, ice) - start:+11.2f}")
    share = exact(0.2)[2][ICE] / 10
    print(f"chance that 50 steps drawn by these visits hold no ice at all: {(1 - share)**50:.2f}")
