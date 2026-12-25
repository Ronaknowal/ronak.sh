"""Checks for the programs of this folder: python test_pomdp.py (about a minute)."""
import numpy as np
import torch

import recurrent_policy as rp
from belief import after, by_listing, move, update, weigh
from belief_value import best_return, edges, value
from bridges import (COST, FLASH_N, FOG, GO_NORTH, GO_SOUTH, LOOKS, NORTH, PRIZE, RIDE, RIVER, ROAD, WAIT, Bridges, P, Z)
from histories import exact_return, listing
from memory_ladder import BELIEF, cutoff_policy

rng = np.random.default_rng(0)
passed = 0


def check(name, ok):
    global passed
    assert ok, name
    passed += 1
    print("ok  ", name)


def refuses(call, error=ValueError):
    try:
        call()
    except error:
        return True
    return False


# ---- the world
env = Bridges(road=3)
check("no act before reset", refuses(lambda: env.step(WAIT)))
obs, info = env.reset(seed=1)
check("wrong acts are refused", all(refuses(lambda a=a: env.step(a)) for a in (GO_NORTH, 7, None, "wait", float("nan"))))
seen, flags = [], []
for act in [WAIT] * (LOOKS - 1):
    env.step(act)
check("no ninth look", refuses(lambda: env.step(WAIT)))
for act in (RIDE, RIDE, RIDE):
    o, r, term, trunc, info = env.step(act)
    seen.append(o); flags += [term, trunc]
check("road, road, river, and no end on the way", seen == [ROAD, ROAD, RIVER] and not any(flags) and r == -COST)
truth = info["open"]
o, r, term, trunc, info = env.step(GO_NORTH)
check("the river pays by the open bridge and terminates", r == (PRIZE if truth == NORTH else -PRIZE) and term and not trunc)
check("no act after the end", refuses(lambda: env.step(GO_SOUTH)))
env, counts, swaps, n = Bridges(), np.zeros((2, 3)), 0, 0
for i in range(6000):
    _, info = env.reset(seed=0 if i == 0 else None)
    for _ in range(LOOKS - 1):
        before = info["open"]
        o, _, _, _, info = env.step(WAIT)
        counts[info["open"], o] += 1; swaps += info["open"] != before; n += 1
check("sampled lamp and swap rates", abs(counts / counts.sum(1, keepdims=True) - Z).max() < 0.012 and abs(swaps / n - P[0, 1]) < 0.004)
a, b = Bridges(), Bridges()
check("same seed, same run", [a.reset(seed=5)[0]] + [a.step(WAIT)[0] for _ in range(7)] == [b.reset(seed=5)[0]] + [b.step(WAIT)[0] for _ in range(7)])

# ---- the belief
words = ["".join(rng.choice(list("NSF"), size=rng.integers(1, 9))) for _ in range(200)]
check("filter = listing every path, 200 strings", all(np.allclose(after(w), by_listing(w)) for w in words))
check("an impossible reading is refused", refuses(lambda: weigh(np.array([1.0, 0.0]), 0, np.array([[0.0, 1.0], [1.0, 0.0]]))))
check("the listing adds up to 1 for each length", all(abs(sum(j.sum() for h, j in listing().items() if len(h) == t) - 1) < 1e-12 for t in range(1, 9)))

# ---- the value
def direct(b, k):
    """The recursion on beliefs, without lines."""
    leave = PRIZE * abs(b[0] - b[1])
    if k == 0:
        return leave
    wait = -COST
    for o in range(3):
        new, chance = weigh(move(b), o)
        wait += chance * direct(new, k - 1)
    return max(leave, wait)
lines = edges(5)
points = [np.array([x, 1 - x]) for x in rng.random(40)]
check("lines = direct recursion, 40 beliefs, 0 to 5 looks", all(abs(value(lines[k], b) - direct(b, k)) < 1e-9 for k in range(6) for b in points))
fine = np.linspace(0, 1, 2_000_001); B = np.stack([fine, 1 - fine], 1)
check("every kept line is the highest somewhere", all(len(np.unique((B @ lines[k].T).argmax(1))) == len(lines[k]) for k in range(5)))
check("the edge never bends down", all((np.diff((B[::2000] @ lines[k].T).max(1), 2) > -1e-9).all() for k in range(6)))

# ---- exact returns against episodes; the policy is given observations only
class Player:
    """Its whole input is the list of observations. It never receives info."""
    def __init__(self, decide): self.decide = decide
    def start(self): self.seen = ()
    def act(self, obs, road):
        if obs in (0, 1, 2):
            self.seen += (obs,)
        if obs == ROAD:
            return RIDE
        plan = self.decide(self.seen, LOOKS - len(self.seen))
        if obs == RIVER or road == 0 and plan != "wait":
            return GO_NORTH if plan == "north" else GO_SOUTH
        return WAIT if plan == "wait" else RIDE
for road in (0, 3):
    policy, env, returns = cutoff_policy(0.78), Bridges(road), []
    player = Player(policy)
    obs, _ = env.reset(seed=10 + road)
    for _ in range(30_000):
        player.start(); total, over = 0.0, False
        while not over:
            obs, reward, terminated, truncated, _ = env.step(player.act(obs, road))
            total += reward; over = terminated or truncated
        returns.append(total); obs, _ = env.reset()
    exact, error = exact_return(policy, road), np.std(returns) / np.sqrt(len(returns))
    check(f"road = {road}: 30,000 episodes {np.mean(returns):.2f}, exact {exact:.2f}, standard error {error:.2f}", abs(np.mean(returns) - exact) < 3.5 * error)
check("the filter is the best policy: no cut-off beats it", all(exact_return(cutoff_policy(c), r) <= best_return(r)[0] + 1e-9 for c in (.7, .78, .85) for r in (0, 3)))

# ---- the network's score
names = list(listing())
for road in (0, 3):
    torch.manual_seed(road); net = rp.RecurrentPolicy()
    with torch.no_grad():
        lamp = net.at_the_lamp()
        wait = net.act(torch.cat(lamp))[:, 0] > 0
        north = net.act(net.down_the_road(torch.cat(lamp), road))[:, 1] > 0
        score = rp.expected_return(net, road, likelier=True).item()
    place = {h: i for i, h in enumerate(names)}
    decide = lambda h, k: "wait" if k and wait[place[h]] else "north" if north[place[h]] else "south"
    check(f"road = {road}: network score = the listing's score", abs(exact_return(decide, road) - score) < 1e-4)
h = torch.zeros(1, rp.UNITS)
with torch.no_grad():
    for o in (1, 1, 0):
        h = net.see(o, h)
check("batch of histories = one history step by step", torch.allclose(h[0], torch.cat(lamp)[place[(1, 1, 0)]], atol=1e-6))
x = np.array([1., 2, 3, 4, 5, 6, 7, 8, 9, 100])
check("interquartile mean of ten runs", rp.iqm(x) == 5.5)
print(passed, "checks passed")
