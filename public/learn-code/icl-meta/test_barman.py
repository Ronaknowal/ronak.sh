"""python test_barman.py   checks of the evenings, the rules, the race and the network (about ten seconds)"""
import torch
from costs import costs
from kinds import forecast
from net import L, N, cut, forward, start
from race import slopes
from town import Towns

torch.set_num_threads(1)
arms = [dict(p=0.5, C=512, c=0.0, a=0.0, seed=1), dict(p=0.5, C=512, c=0.2, a=0.0, seed=1), dict(p=0.0, C=512, c=0.875, a=0.0, seed=2)]
towns = Towns(arms, "cpu")
faces, drinks, again = towns.evenings(4000)

share = again.float().mean((1, 2)).tolist()
assert abs(share[0] - costs(0.5, 0)["again"]) < 0.01 and share[2] == 0
face = faces @ faces.transpose(-1, -2) / 32
near = face.masked_fill(torch.ones(N + 1, N + 1).triu().bool(), -9).max(-1)      # the most similar earlier face
same = drinks.gather(2, near.indices) == drinks
assert same[0][again[0]].float().mean() > 0.995 and same[1][again[1]].float().mean() > 0.995       # a second round is the same drink
print("second rounds: share", [round(v, 3) for v in share], "and always the drink of the first")

tests = towns.tests(4000)
assert (tests["changed"][2][..., 0] != tests["changed"][2][..., 1]).all()
x, y, t = tests["usual"]
print("the usual: chance that the right drink stands on the list by luck", [round(v, 3) for v in (y[..., :-1] == t).any(-1).float().mean(1).tolist()])

w = cut(start([1, 1, 2], "cpu"))
out = forward(w, faces[:, :8], drinks[:, :8])
later = drinks[:, :8].clone()
later[:, :, 5:] = (later[:, :, 5:] + 1) % L
assert torch.equal(out[:, :, :6], forward(w, faces[:, :8], later)[:, :, :6])                        # an order is never seen before the guess
assert torch.equal(out[0], forward(cut(start([1], "cpu")), faces[:1, :8], drinks[:1, :8])[0]) or (out[0] - forward(cut(start([1], "cpu")), faces[:1, :8], drinks[:1, :8])[0]).abs().max() < 1e-5
print("network: no guess depends on that order or a later one")

habit, memory, _ = slopes(0, [0, 0, 50], 0.5, 100)
assert abs(habit / memory - 0.5 * 100) < 1e-9
now = forecast("b")
assert abs(now - (now * forecast("bb") + (1 - now) * forecast("bt"))) < 1e-12
print("race: first slopes in the ratio p times C; belief: average of the next forecasts equals today's")
