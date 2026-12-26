"""python test_relation.py : checks of the rulers and of the dealing of cards."""
import math

import numpy as np
import torch

import by_hand
import pencils
from rulers import ARMS, EachAlone, LearnedRuler, TwoSided, Weights, loss_of, yes_no_error
from signs import deal, pick, two_bells

torch.set_num_threads(1)
g = torch.Generator().manual_seed(0)
q, e = torch.randn(3, 4, 6, generator=g), torch.randn(3, 5, 6, generator=g)

for name, make in ARMS.items():
    s = make(6)(q, e)
    assert s.shape == (3, 4, 5), name
    # one question and one example alone get the same score as inside the table
    ruler = make(6)
    assert torch.allclose(ruler(q, e)[1, 2, 3], ruler(q[1:2, 2:3], e[1:2, 3:4])[0, 0, 0], atol=1e-5), name

swap = lambda ruler: torch.allclose(ruler(q, e), ruler(e, q).transpose(1, 2), atol=1e-5)
assert swap(Weights(6)) and swap(EachAlone(6)) and swap(ARMS["matrix"](6))
assert not swap(LearnedRuler(6)) and not swap(EachAlone(6, two=True))

two = TwoSided(1)
with torch.no_grad():
    two.plain[:] = torch.tensor([[3.0], [1.0]]); two.square[:] = 0
assert torch.allclose(two(torch.tensor([[[2.0]]]), torch.tensor([[[1.0], [4.0]]])), torch.tensor([[[-2.0, -1.0]]]))      # 1 - 3*1 and 1 - 1*2

s = torch.tensor([[[-1.0, 2.0, -0.5]]])
assert abs(3 * loss_of(s, torch.tensor([[1]]), "squared").item() - 0.229) < 1e-3                    # the card of the opening
assert np.allclose(by_hand.ruler(by_hand.found, by_hand.morning)[0], s[0, 0].numpy())
assert yes_no_error(torch.eye(4)[None], torch.arange(4)[None]) == 0

assert pick({.003: .80, .01: .81, .03: .805, .1: .8105}) == .01                  # not better by more than .001: the first list's best stays
assert pick({.003: .84, .01: .85, .03: .852, .1: .858, .3: .861, 1: .8638, 3: .8643}) == 1      # the smallest step within .001 of the best
row = lambda *v: {f"a|squared|{s}": {"as in training": [x]} for s, x in zip((.01, .03, .1), v)}
assert pencils.climbing(row(.84, .85, .86), "a|squared") and not pencils.climbing(row(.84, .86, .8605), "a|squared") and not pencils.climbing(row(.84, .86, .85), "a|squared")

found, morning, truth = pencils.deal(torch.Generator().manual_seed(3), 4000)
wear = (morning - found)[..., 0]
assert abs(wear.mean().item() - 2) < 0.05 and truth.shape == (4000, 5)
# the law against counting: density of the wear between 1 and 1.1 cm
one = torch.tensor([[[10.0, 5.0]]]), torch.tensor([[[11.05, 5.0]]])
counted = ((wear > 1) & (wear < 1.1)).float().mean().item() / 0.1
density = math.exp(pencils.ln_likely(*one).item()) * pencils.SHADE * math.sqrt(2 * math.pi)
assert abs(counted - density) < 0.05, (counted, density)
r = pencils.best_score(found, morning)
own = torch.eye(5).bool().expand(4000, 5, 5)
assert abs(r[own].mean().item() + 4 * r[~own].mean().item() - 1) < 0.02

# two bells: the closed form equals the difference of normal log densities
rng = np.random.default_rng(0)
centres = rng.normal(size=(400, 1, 3)) * [2, 1, .5]
past = torch.tensor(centres + rng.normal(size=(400, 20, 3)) * [.5, 1, .3])
score, x, y = two_bells(past), torch.tensor(rng.normal(size=(1, 1, 3))), torch.tensor(rng.normal(size=(1, 2, 3)))
m, c = past.mean((0, 1)), past.mean(1)
W = ((past - c[:, None]).flatten(0, 1).T @ (past - c[:, None]).flatten(0, 1)) / (400 * 19)
B = torch.cov(c.T) - W / 20
N = torch.distributions.MultivariateNormal
both = lambda a, b: N(torch.cat([m, m]), torch.cat([torch.cat([B + W, B], 1), torch.cat([B, B + W], 1)])).log_prob(torch.cat([a, b])) - N(m, B + W).log_prob(a) - N(m, B + W).log_prob(b)
want = both(x[0, 0], y[0, 0]) - both(x[0, 0], y[0, 1])
assert abs((score(x, y)[0, 0, 0] - score(x, y)[0, 0, 1] - want).item()) < 1e-3

# cards of signs: a drawing is never both example and question, and wear only takes away
table = torch.arange(30 * 20, dtype=torch.float32).reshape(30, 20, 1)
a, b, t = deal(table, torch.arange(30), torch.Generator().manual_seed(1), 50, 5, 1, 3)
assert not (a.squeeze(-1)[:, :, None] == b.squeeze(-1)[:, None]).any()
assert ((a.squeeze(-1) // 20) == (b.squeeze(-1) // 20).gather(1, t)).all()
worn = deal(torch.zeros(30, 20, 10), torch.arange(30), torch.Generator().manual_seed(1), 50, 5, 1, 3, 1.0)[0]
assert (worn[..., :8] < 0).all() and (worn[..., 8:] == 0).all()
print("all checks passed")
