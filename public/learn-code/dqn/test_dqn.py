"""Checks of the learner. Each one is tied to a mistake that would not crash anything."""
import numpy as np
import torch

import courier_grid
from catch_env import Catch, all_pictures, evaluation_return, picture
from compare_arms import SETTINGS, Networks, evaluate, train
from parts import SumTree, bootstrap_value, huber, join_streams, n_step, replay_weights


def check(name, passed):
    print(("ok    " if passed else "FAILED"), name)
    if not passed:
        raise SystemExit(1)


no, yes = False, True
total, keep, last = n_step(np.array([[1.0, 2, 4]] * 4), np.array([[no, no, no], [no, yes, no], [no, no, no], [no, yes, no]]),
                           np.array([[no, no, no], [no, no, no], [no, yes, no], [no, yes, no]]), 0.5)
check("three steps: full, terminated at 2, truncated at 2, both flags at 2",
      np.allclose(total, [3, 2, 2, 2]) and np.allclose(keep, [0.125, 0, 0.25, 0]) and list(last) == [2, 1, 1, 1])

q = torch.randn(200, 5)
check("double equals plain when both networks agree", torch.equal(bootstrap_value(q, q), bootstrap_value(q)))
check("double never exceeds plain", bool((bootstrap_value(q, torch.randn(200, 5)) <= bootstrap_value(q)).all()))

delta = torch.tensor([-3.0, -0.5, 0.5, 3.0], requires_grad=True)
huber(delta).sum().backward()
check("the Huber slope is the clipped error", delta.grad.tolist() == [-1, -0.5, 0.5, 1])

rng = np.random.default_rng(0)
pri = rng.random((2, 300))
tree = SumTree(300, runs=2)
tree.set(np.tile(np.arange(300), (2, 1)), pri)
share = rng.random((2, 5000))
item, chance = tree.find(share)
slow = np.stack([np.searchsorted(np.cumsum(pri[j]), share[j] * pri[j].sum(), side="right") for j in range(2)])
check("the sum tree finds the same items as a running total", (item == slow).mean() > 0.9999)
check("and reports their chances", np.allclose(chance, np.take_along_axis(pri, item, 1) / pri.sum(1, keepdims=True)))
check("replay weights are at most 1", replay_weights(chance, 300, 0.7).max() == 1)

env = Catch()
obs, _ = env.reset(seed=3)
steps = 0
while True:
    obs, reward, terminated, truncated, _ = env.step(2)
    steps += 1
    if terminated or truncated:
        break
check("a game has nine steps and ends as terminated", steps == 9 and terminated and not truncated)
try:
    env.step(0)
    check("a finished game refuses another step", False)
except RuntimeError:
    check("a finished game refuses another step", True)

settings = SETTINGS | dict(noisy=True)
net = Networks([np.random.default_rng(0)], settings)
w, x = net.view(net.flat), torch.from_numpy(all_pictures().reshape(1, -1, 50))
plain = {k: (v if "sigma" not in k else 0 * v) for k, v in w.items()}
noise = net.draw_noise([np.random.default_rng(1)])
check("a noisy layer with sigma 0 is an ordinary layer", torch.equal(net(plain, x, noise), net(w, x)))
check("with sigma above 0 the noise changes the values", not torch.allclose(net(w, x, noise), net(w, x)))
mine = evaluate(net, w, 1)[0]
other = evaluation_return(lambda o: net(w, torch.from_numpy(o.reshape(1, -1, 50)))[0].argmax(-1).numpy())
check("two ways to compute the evaluation return agree", abs(mine - other) < 1e-12)

# Rounding differs in the last digits and grows with training, so only ten updates are compared.
short = dict(steps=210, buttons=15, double=True, dueling=True, prioritised=True, n=3, noisy=True)
_, _, pair = train([11, 12], **short)
_, _, single = train([12], **short)
check("a run trained beside another equals the same run alone", torch.allclose(pair[1], single[0], atol=1e-6))

P, R = courier_grid.build()
Q = np.zeros((11, 4))
for _ in range(500):
    Q = (P * (R + 0.9 * Q.max(1))).sum(2)
check("the courier grid gives its known best start value, 0.617", abs(Q[courier_grid.INDEX[(2, 0)]].max() - 0.617) < 5e-4)
print("all checks passed")
