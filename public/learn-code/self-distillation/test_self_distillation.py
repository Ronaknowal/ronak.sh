"""python test_self_distillation.py  (no graphics card needed, under a minute)"""
import math

import numpy as np
import torch

from houses import Houses, town
from networks import by_batch, encode, rescale, shares_of, start, train, two_layers
from two_numbers import end, roots, run, told

torch.set_num_threads(1)
near = lambda a, b, by=1e-3: abs(a - b) < by

# the two numbers
for w, p in ((.3, .1), (.1, -.3), (.5, 1.2), (.4, -.2)):
    for slow in (None, .05):
        assert near(run(w, p, .8, slow=slow, time=3000)[0], end(w, p, .8), 2e-3), (w, p, slow)
assert run(.9, .9, .8, one_sided=False)[0] < 1e-6 and run(.9, 1, .8, forecast=False)[0] < 1e-6
low, high = roots(.9, .1)
assert near(run(low + .01, low + .01, .9, .1, time=3000)[0], high) and run(low - .01, low - .01, .9, .1, time=3000)[0] < 1e-6
assert roots(.6, .1) is None
assert near(told([[1, 0], [0, 1]])[2], math.log(2)) and near(told([[.5, .5]] * 2)[2], 0) and near(told([[1, 0]] * 2)[2], 0)

# the world: no house in two parts, the same number gives the same town
assert (Houses(9, [3, 2]).has == Houses(9, [3, 2]).has).all()
t = town(901, houses=300, labelled=50, asked=50)
assert t["pool"].shape == (300, 8, 768)

# a rescaled start: every unit mean 0 and spread 1 on the photographs it looked at
x = torch.as_tensor(t["pool"][:, 0])[None]
w = rescale(start(1), x)
h1 = x @ w[0] + w[1]
assert h1.mean(1).abs().max() < 1e-3 and (h1.std(1) - 1).abs().max() < 1e-3
z = two_layers(encode(x, w), w, 4, torch.zeros(1, 1, 1) > 0)
assert z.mean(1).abs().max() < 1e-2 and (z.std(1) - 1).abs().max() < 1e-2
assert torch.equal(w[10], start(1)[10])                                                       # the forecast's last layer stays as drawn
z = by_batch(h1 * 3 + 5, torch.ones(1, 1, 1) > 0)
assert z.mean(1).abs().max() < 1e-4

# the running mean is taken away only where the training did so
t9 = w[:8] + [torch.randn(1, 32, 5)]
some = lambda o, centred: shares_of(np.asarray(x[:, :20]), t9, o, .1, centred, "cpu")
assert np.allclose(some(torch.ones(1, 1, 5).cumsum(-1), False), some(torch.zeros(1, 1, 5), True))
assert not np.allclose(some(torch.ones(1, 1, 5).cumsum(-1), True), some(torch.zeros(1, 1, 5), True))

# many networks in one stack give the same as each alone, and towns are not mixed up
other = town(902, houses=300, labelled=50, asked=50)
runs = [dict(town=0), dict(town=1, forecast=0, m=.9), dict(town=0, one_sided=0, m=0), dict(town=1, m=1, fresh=1)]
pools = [t["pool"], other["pool"]]
stack = train(pools, runs, [901, 902, 901, 902], 30, device="cpu", watch=10)
for k, r in enumerate(runs):
    alone = train([pools[r["town"]]], [dict(r, town=0)], [901 + r["town"]], 30, device="cpu", watch=10)
    assert np.allclose(stack[3][k], alone[3][0], atol=1e-4), k
# a run with its own shorter length ends as if it had been trained alone for that long
short = train(pools, [dict(town=0, steps=12), dict(town=1)], [901, 902], 30, device="cpu", watch=10)
alone = train(pools, [dict(town=0)], [901], 12, device="cpu", watch=10)
assert torch.allclose(short[0][0][0], alone[0][0][0], atol=1e-5) and torch.allclose(short[1][0][0], alone[1][0][0], atol=1e-5)
# a fixed copy stays as it was drawn, a copy taken at once equals the student
first = train(pools, runs, [901, 902, 901, 902], 1, device="cpu")
assert torch.equal(stack[1][0][3], first[1][0][3])
assert torch.equal(stack[1][0][2], stack[0][0][2])
assert torch.equal(stack[0][8][1], first[0][8][1]) is False                                   # decay still touches the unused forecaster
print("all tests passed")
