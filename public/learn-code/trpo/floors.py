"""What can be reached on CartPole without any training?

Every row is the mean return of 1,000 episodes, except the last: there each of
the 30 numbers behind it is one untrained network of the comparison, tested on
20 episodes in the same way as a trained one.
"""
import numpy as np
import torch

from cartpole import hand_rule, play
from trpo import Chooser, evaluate

LEAN, TURNING = 2, 3                              # places in obs


def score(rule):
    returns, _ = play(rule, 1000, 11)
    return f"{returns.mean():6.1f}   lowest {returns.min():3.0f}, highest {returns.max():3.0f}"


def untrained(seed):
    """The same first weights as in trpo.train, before any update."""
    net_seed = np.random.SeedSequence(seed).spawn(3)[2]
    torch.manual_seed(int(net_seed.generate_state(1)[0]))
    return evaluate(Chooser(4, 2), seed=1_000_000 + seed)


print("push at random                   ", score(lambda obs, rng: rng.integers(2, size=len(obs))))
print("push where the pole leans        ", score(lambda obs, rng: (obs[:, LEAN] > 0).astype(int)))
print("push where the pole turns        ", score(lambda obs, rng: (obs[:, TURNING] > 0).astype(int)))
print("sign of lean + 0.3 turning speed ", score(lambda obs, rng: (obs[:, LEAN] + 0.3 * obs[:, TURNING] > 0).astype(int)))
print("hand_rule, with small cart terms ", score(lambda obs, rng: hand_rule(obs)))
first = np.array([untrained(s) for s in [*range(10), *range(100, 120)]])
print(f"{len(first)} untrained networks             {first.mean():6.1f}   lowest {first.min():3.0f}, highest {first.max():3.0f}")
