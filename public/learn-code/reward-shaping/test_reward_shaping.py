"""Checks of the house, the payments and the bonuses. About ten seconds."""
import numpy as np
import torch
import curiosity as cu
from house import A, EVENING, GAMMA, NEXT, RING, S, START, TV_ROOM, LostRing, best_values, distances
from payments import shaping
from same_learner import compare

env = LostRing()
s, _ = env.reset()
for t in range(EVENING):                                     # bump into the wall for a whole evening
    s, reward, terminated, truncated, _ = env.step(0)
    assert s == START and reward == 0 and not terminated and truncated == (t == EVENING - 1)

d = distances()
env.reset()
s, steps = START, 0
while s != RING:                                             # a shortest way pays 1 on the last step and ends there
    s, reward, terminated, truncated, _ = env.step(int(d[NEXT[s]].argmin()))
    steps += 1
    assert (reward == 1) == terminated == (s == RING) and not truncated
assert steps == d[START] == 17 and np.isclose(best_values()[1][START], GAMMA ** 16)

q, _ = best_values()
rest = np.arange(S) != RING
for seed in range(5):                                        # any score leaves the order of the actions alone
    phi = np.random.default_rng(seed).normal(size=S) * 5
    assert np.allclose(best_values(shaping(phi))[0][rest], (q - phi[:, None])[rest])
assert compare("kept")[0] < 1e-12 and compare("kept")[1] == 0 and compare("dropped")[0] > 0.1

rng = np.random.default_rng(0)
for kind in ("off", "fresh", "few", "remote"):
    tv = cu.Television(kind, 3, rng)
    s, picture = np.full((3, 50), int(np.flatnonzero(TV_ROOM)[0])), tv.fresh((3, 50))
    away = np.full((3, 50), START)
    assert (tv.view(away, picture)[..., S:] == 0).all()      # the picture is seen only in its room
    assert (np.abs(tv.view(s, picture)[..., S:]) == (0 if kind == "off" else 0.5)).all()
    still, press = tv.after(picture, s, np.zeros_like(s)), tv.after(picture, s, np.full_like(s, 4))
    if kind == "remote":
        assert (still == picture).all() and (press != picture).any()
        assert (tv.after(picture, away, np.full_like(s, 4)) == picture).all()
    if kind == "few":
        assert len({tuple(p) for p in still[0]}) <= 8

gen = torch.Generator().manual_seed(0)
rnd, x = cu.RND(2, gen), torch.randn(2, 5, cu.OBS)
frozen = [p.clone() for p in rnd.f_fix.p]
opt, before = torch.optim.Adam(rnd.params, 3e-3), rnd.error(x, None, x).mean().item()
for _ in range(200):
    cu.one_step(rnd.loss(x, None, x), opt)
assert rnd.error(x, None, x).mean().item() < 0.05 * before and all((a == b).all() for a, b in zip(frozen, rnd.f_fix.p))

icm = cu.ICM(2, gen)
cu.train_features(icm, cu.Television("fresh", 2, rng), 3, rng)
held, act = [p.clone() for p in icm.feat.p], torch.eye(A)[torch.zeros(2, 5, dtype=int)]
cu.one_step(icm.loss(x, act, x), torch.optim.Adam(icm.params, 1e-2))
assert all((a == b).all() for a, b in zip(held, icm.feat.p))          # frozen features stay as they are

a, b = (cu.run("rnd", "few", 2, 1000, 5) for _ in range(2))
assert (a["share"] == b["share"]).all() and (a["late_bonus"] == b["late_bonus"]).all()
print("all checks passed")
