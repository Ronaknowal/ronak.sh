"""Checks of every program. Run: python test_marl.py"""
import itertools
import numpy as np
import torch
import credit
import dark_change
import factorise
import games
import leaving
import team_ppo
from strike_the_set import FREE, HEAVY, LIGHT, LIMIT, Strike, hand_rule

passed = 0


def check(name, ok):
    global passed
    assert ok, name
    passed += 1
    print("ok  ", name)


# ---- tables
reward, free, _ = games.mira_mdp(0.3)
by_hand = 0.3 * games.ROPE_REWARD["free"][0, 0] + 0.7 * games.ROPE_REWARD["free"][0, 1]
check("Mira's MDP is the game summed over Joss's act", np.isclose(reward["free"][0], by_hand) and np.isclose(free["free"][0], 0.3))
_, _, alone = games.mira_mdp(0.9, gamma=0.0)
check("without a future only the reward is left", np.allclose(alone["free"], [9, 0.2]))
lifts = [games.mira_mdp(p)[2]["free"].argmax() for p in (0.2028, 0.2029)]
check("her best act on the free rope changes at 0.203", lifts == [1, 0])
check("the dark change has two equilibria", games.equilibria(games.DARK_CHANGE, games.DARK_CHANGE) == [(0, 0), (1, 1)])
v, door, guard = games.val(games.SIDE_DOOR)
check("side door: nobody can do better against the balance", np.allclose(np.r_[games.SIDE_DOOR @ [guard, 1 - guard], np.array([door, 1 - door]) @ games.SIDE_DOOR], v))
grid = np.linspace(0, 1, 2001)
rng = np.random.default_rng(3)
tables = rng.normal(size=(200, 2, 2))
worst = [max(np.minimum(p * m[0, 0] + (1 - p) * m[1, 0], p * m[0, 1] + (1 - p) * m[1, 1]) for p in [grid])[()].max() for m in tables]
check("val agrees with a fine search on 200 random contests", max(abs(games.val(m)[0] - w) for m, w in zip(tables, worst)) < 5e-3)

# ---- exploration
check("chances of an exploring hand add to 1", np.isclose(dark_change.explored(1, 0.3).sum(), 1) and np.isclose(dark_change.explored(1, 0.3)[1], 0.8))
worths = lambda e: sorted(games.DARK_CHANGE[p] for p in dark_change.steady_pairs(e))
check("steady pairs change at 3/37, 0.12 and 11/21", [worths(e) for e in (0.08, 0.082, 0.119, 0.121, 0.523, 0.525)] == [[7, 11], [6, 11], [6, 11], [5, 11], [5, 11], [5]])

# ---- factorisation
even = lambda m: np.ones(m.shape) / m.size
a, b = np.array([1.0, -2, 4]), np.array([0.5, 3, -1])
check("a sum is fitted exactly by both forms", all(np.allclose(fit(a[:, None] + b, even(np.zeros((3, 3)))), a[:, None] + b, atol=1e-6) for fit in (factorise.sum_fit, lambda m, w: factorise.monotone_fits(m, w)[0])))
fitted = factorise.monotone_fits(games.DARK_CHANGE, even(games.DARK_CHANGE))[0]
rises = any((np.diff(fitted[np.ix_(r, c)], axis=0) > -1e-9).all() and (np.diff(fitted[np.ix_(r, c)], axis=1) > -1e-9).all()
            for r in itertools.permutations(range(3)) for c in itertools.permutations(range(3)))
check("the monotone fit rises along some order", rises)
from scipy.optimize import lsq_linear


def second_solver(table, weight):
    """Same problem by bounded least squares: one free corner, steps of at least 0 between pairs of blocks."""
    best = np.inf
    n = 3
    lower_sets = [s for s in itertools.product((0, 1), repeat=9)
                  if any(s) and all(s[3 * i + j] <= s[3 * min(i + di, 2) + min(j + dj, 2)] for i in range(3) for j in range(3) for di, dj in ((0, 1), (1, 0)))]
    basis = np.array(lower_sets, float).T                       # every rising table = constant + non-negative mix of these
    root = np.sqrt(weight)
    for r in itertools.permutations(range(n)):
        for c in itertools.permutations(range(n)):
            order = np.ix_(r, c)
            w, y = root[order].ravel(), table[order].ravel()
            low = np.r_[-np.inf, np.zeros(basis.shape[1] - 1)]
            full = basis[:, [k for k in range(basis.shape[1]) if basis[:, k].all()] + [k for k in range(basis.shape[1]) if not basis[:, k].all()]]
            best = min(best, 2 * lsq_linear(full * w[:, None], y * w, bounds=(low, np.inf)).cost)
    return best


for epsilon in (1.0, 0.25, 0.3):
    chance = dark_change.explored(0, epsilon)
    weight = np.outer(chance, chance)
    error = (weight * (factorise.monotone_fits(games.DARK_CHANGE, weight)[0] - games.DARK_CHANGE) ** 2).sum()
    check(f"a second solver finds the same error at epsilon {epsilon}: {error:.3f}", abs(error - second_solver(games.DARK_CHANGE, weight)) < 1e-3)
same = np.eye(2)
check("no single pick for 'do the same' in either form", all(len(factorise.picks(fit(same, even(same)))) == 4 for fit in (factorise.sum_fits, factorise.monotone_fits)))
chance = dark_change.explored(0, 0.3)
tied = factorise.picks(factorise.monotone_fits(games.DARK_CHANGE, np.outer(chance, chance)))
for epsilon in (0.1, 0.2, 0.25):
    near = dark_change.explored(0, epsilon)
    check(f"at epsilon {epsilon} the monotone mix still picks 11", factorise.picks(factorise.monotone_fits(games.DARK_CHANGE, np.outer(near, near))) == [(0, 0)])
check("no single pick for the dark change at epsilon 0.3: 11, 0, 0, 5", sorted(games.DARK_CHANGE[p] for p in tied) == [0, 0, 5, 11])

# ---- credit
even3, wagon = np.ones(3) / 3, np.array([0.05, 0.9, 0.05])
pushes = [credit.push(s, wagon, wagon)[0] for s in credit.signals(wagon, wagon).values()]
check("four exact critics, one mean push", all(np.allclose(p, pushes[0]) for p in pushes))
alone = np.array([[1.0], [2.0], [6.0]])
signal = credit.signals(even3, np.ones(1), alone)
check("with one agent the counterfactual credit is the ordinary advantage", np.allclose(signal[credit.NAMES[1]], signal[credit.NAMES[3]]))

# ---- leaving
right = leaving.value_targets(leaving.team_reward, leaving.terminated, leaving.truncated)
check("an exit keeps the team's value: 4.58", np.isclose(right[0], 4.58))
cut = leaving.value_targets(leaving.team_reward[:3], np.zeros(3, bool), np.array([False, False, True]), value_after_cut=10.0)
check("a cut keeps the value of the last observation", np.allclose(cut, right[:3]))
reward = torch.tensor([-1.0, -1, -1, 10]).reshape(4, 1, 1)
ended = torch.tensor([False, False, False, True]).reshape(4, 1, 1)
team_ppo.GAMMA, team_ppo.LAM, keep = 0.9, 1.0, (team_ppo.GAMMA, team_ppo.LAM)
targets = team_ppo.team_advantages(reward, torch.zeros(4, 1, 1, 2), ended, torch.zeros(1, 1, 2))
kept = team_ppo.team_advantages(reward[:3], torch.zeros(3, 1, 1, 2), ended[:3], torch.full((1, 1, 2), 10.0))
team_ppo.GAMMA, team_ppo.LAM = keep
check("the training program keeps the team's value for both hands", np.allclose(targets[:, 0, 0, 0], right) and np.allclose(kept[:, 0, 0, 1], right[:3]))

# ---- the stage
env = Strike(1)
env.reset(layouts=np.array([[6, 7]]))                          # light on row 1, column 1; heavy on row 1, column 2
total, flags = [], []
for action in ([4, 3], [4, 3]):                                # Mira right twice, Joss left twice
    _, r, terminated, truncated, info = env.step(np.array([action]))
    total.append(r[0]); flags.append((bool(terminated[0]), bool(truncated[0]), bool(info["acts"].any())))
check("a night traced by hand: 0.9 then 2.9, then the end", np.allclose(total, [0.9, 2.9]) and flags == [(False, False, True), (True, False, False)])
env = Strike(500)
env.reset(seed=1)
for t in range(LIMIT):
    _, _, terminated, truncated, _ = env.step(np.zeros((500, 2), int))
check("the curtain is a true ending", terminated.all() and not truncated.any())
one, two = Strike(50), Strike(50)
check("the same seed gives the same nights", np.array_equal(one.reset(seed=4)[0], two.reset(seed=4)[0]))
env = Strike(1)
hidden, _ = env.reset(layouts=np.array([[2, 12]]))              # both pieces two columns away from both hands
moved, _ = Strike(1).reset(layouts=np.array([[12, 2]]))
check("a hand does not see a piece it has not been near", np.array_equal(hidden, moved))

# ---- the loop
for shared in (True, False):
    x = torch.arange(3 * 4 * 2 * 5.0).reshape(3, 4, 2, 5)
    back = team_ppo.from_networks(team_ppo.to_networks(x, shared), shared, 3)
    check(f"rows return to their place, shared={shared}", torch.equal(back, x))
team = team_ppo.Team(False, True, 0.003, [7])
batch = team.collect()
check("the actor's input is the own view, the critic's is the stage", batch["view"].shape[-1] == 65 and batch["seen"].shape[-1] == 69)
notes = batch["seen"][..., 60:64]
seen = batch["view"][..., 30:60].reshape(*batch["view"].shape[:-1], 2, 15).sum(-1)
left = batch["view"][..., 60:62]
check("the all-seeing critic also reads what each hand has noted", torch.equal(torch.stack([notes[:, :, :, i, 2 * i:2 * i + 2] * left[:, :, :, i] for i in (0, 1)], 3), seen))
together, _, _ = team_ppo.train(False, True, 0.003, [7, 8], updates=3)
by_itself, _, _ = team_ppo.train(False, True, 0.003, [8], updates=3)
gap = max(float(abs(a.detach()[2:] - b.detach()).max()) for a, b in zip(together.actor.weights, by_itself.actor.weights))
check("after 3 updates a run is the same alone and beside another, but for rounding", gap < 1e-4)
print(f"\n{passed} checks passed")
