"""Train the sitter on fish cats or plain cats, then score it exactly.

    python train_sitter.py fish        five networks, whole stay scored
    python train_sitter.py plain       the same on plain cats
    python train_sitter.py by-meal     fish cats, every meal scored on its own
    python train_sitter.py no-action   plain cats, the network is not told its last bowl

Each takes one to two minutes on one processor thread. Add a number to change the 500 steps.
"""
import sys
import time

import torch
import torch.nn.functional as F

from cats import MEALS, fish, plain
from sitter import Sitter, learn, pick

RUNS, STAYS, SEED = 5, 256, 100
SETTINGS = {
    "fish": dict(family="fish", rate=0.01, trace=0.95, push=0.15),
    "plain": dict(family="plain", rate=0.01, trace=0.90, push=0.05),
    "by-meal": dict(family="fish", rate=0.01, trace=0.95, push=0.15, discount=0.0),
    "no-action": dict(family="plain", rate=0.01, trace=0.90, push=0.05, see_bowl=0),
}


def draw_cats(family, runs, stays, g):
    if family == "plain":
        return torch.rand(runs, stays, 2, generator=g)
    lover = torch.rand(runs, stays, generator=g) < 1 / 3
    return torch.stack([torch.full((runs, stays), 0.6), torch.where(lover, 0.95, 0.05)], 2)


def seen(bowl, eaten, see_bowl=1):
    """What the network reads after a meal: last bowl (two places), eaten, a meal was given."""
    return torch.cat([F.one_hot(bowl, 2).float() * see_bowl, eaten[..., None], torch.ones_like(eaten)[..., None]], 2)


def stay(net, cats, g, meals=MEALS, best=False, see_bowl=1, emptied=False):
    runs, stays, _ = cats.shape
    h, x, rows = net.empty(stays), torch.zeros(runs, stays, 4), []
    for t in range(meals):
        out, h = net.step(x, h * 0 if emptied else h)
        logp = torch.log_softmax(out[..., :2], 2)
        bowl = pick(logp, g, best)
        eaten = (torch.rand(runs, stays, generator=g) < cats.gather(2, bowl[..., None])[..., 0]).float()
        rows.append((logp, bowl, eaten, (out[..., 2] + 0.5) * (meals - t)))
        x = seen(bowl, eaten, see_bowl)
    return [torch.stack(r, 2) for r in zip(*rows)]


@torch.no_grad()
def exact(net, families, meals=MEALS, see_bowl=1, emptied=False, rules=None):
    """Follow every eaten/refused sequence of a stay; the network takes its likelier bowl.

    Returns, for each family and run, the expected meals eaten, the chance of "eaten" at
    each meal, and the share of meals at which the network agrees with each given rule (a tie agrees with both bowls).
    """
    result = {name: [] for name in families}
    for run in range(net.runs):
        one = Sitter.__new__(Sitter)
        one.runs, one.memory, one.bowls, one.weights = 1, net.memory, net.bowls, [w[run:run + 1] for w in net.weights]
        h, x = one.empty(1), torch.zeros(1, 1, 4)
        count = [torch.zeros(1, dtype=torch.long) for _ in range(4)]
        weight = {n: torch.ones(1, dtype=torch.float64) for n in families}
        eaten = {n: [] for n in families}
        same = {n: {r: 0.0 for r in rules or {}} for n in families}
        for t in range(meals):
            parts = [one.step(a, b * 0 if emptied else b) for a, b in zip(x.split(2 ** 15, 1), h.split(2 ** 15, 1))]
            out, h = (torch.cat(z, 1) for z in zip(*parts))                # in pieces, to spare memory
            bowl = (out[0, :, 1] > out[0, :, 0]).long()
            seen_counts = [c.numpy() for c in count]
            agree = {r: torch.as_tensor(abs(rule(*seen_counts, t) - bowl.numpy()) < 0.6).double() for r, rule in (rules or {}).items()}
            for name, family in families.items():
                p, q = (torch.as_tensor(v, dtype=torch.float64).expand(len(bowl)) for v in family(*seen_counts))
                chance = torch.where(bowl == 1, q, p)
                eaten[name].append((weight[name] * chance).sum().item())
                for r in agree:
                    same[name][r] += (weight[name] * agree[r]).sum().item() / meals
                weight[name] = torch.cat([weight[name] * chance, weight[name] * (1 - chance)])
            dry = 1 - bowl
            count = [torch.cat([count[0] + dry, count[0]]), torch.cat([count[1], count[1] + dry]),
                     torch.cat([count[2] + bowl, count[2]]), torch.cat([count[3], count[3] + bowl])]
            x = seen(torch.cat([bowl, bowl])[None], torch.cat([torch.ones(len(bowl)), torch.zeros(len(bowl))])[None], see_bowl)
            h = torch.cat([h, h], 1)
        for name in families:
            result[name].append(dict(meals=sum(eaten[name]), each=eaten[name], agree=same[name]))
    return result


def train(arm, steps=500, seed=SEED, runs=RUNS, watch=None, **change):
    how = {"discount": 1.0, "see_bowl": 1, **SETTINGS[arm], **change}
    g = torch.Generator().manual_seed(seed)
    net = Sitter(runs, 4, 2, g)
    learn(net, lambda n: stay(n, draw_cats(how["family"], runs, STAYS, g), g, see_bowl=how["see_bowl"]),
          steps, how["rate"], how["trace"], how["push"], how["discount"], watch)
    return net


if __name__ == "__main__":
    arm = sys.argv[1] if len(sys.argv) > 1 else "fish"
    steps = int(sys.argv[2]) if len(sys.argv) > 2 else 500
    start = time.process_time()

    def report(k, net):
        if k in (1, 50, 100, 200, steps):
            with torch.no_grad():
                g = torch.Generator().manual_seed(900)
                score = stay(net, draw_cats(SETTINGS[arm]["family"], RUNS, 2000, g), g, best=True,
                             see_bowl=SETTINGS[arm].get("see_bowl", 1))[2].sum(2).mean(1)
            print(f"step {k:>4}  " + "  ".join(f"{v:6.2f}" for v in score.tolist()), flush=True)

    print(f"{arm}: meals eaten out of {MEALS} in 2,000 drawn stays, five networks")
    net = train(arm, steps, watch=report)
    torch.save([w.detach() for w in net.weights], f"sitter-{arm}-{steps}.pt")
    name = SETTINGS[arm]["family"]
    score = exact(net, {name: {"fish": fish, "plain": plain}[name]}, see_bowl=SETTINGS[arm].get("see_bowl", 1))[name]
    print("exact      " + "  ".join(f"{s['meals']:6.3f}" for s in score))
    print(f"processor time {time.process_time() - start:.0f} s", file=sys.stderr)
