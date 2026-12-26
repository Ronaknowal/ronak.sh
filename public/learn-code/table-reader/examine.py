"""python examine.py   scores the lists of rules and the trained networks (on the card), then saves runs/scores-readers.npz."""
import time
import numpy as np
import torch
from carts import ALL, BOTH, SLOPES, WITH_NOTHING, chance, draw, log_score, rule_table, rules, tiny_table, exact_share
from reader import Readers
from real_tables import all_cuts

SIZES, CARTS, SEED = (3, 6, 12, 24, 40), 400, 1001
KINDS = ("step", "slope", "ring")
card = "cuda" if torch.cuda.is_available() else "cpu"
start = time.time()
every = np.concatenate([rules(k) for k in KINDS + ("nothing",)])


def shares(program):
    return np.concatenate([np.full(len(rules(k)), program.get(k, 0) / len(rules(k))) for k in KINDS + ("nothing",)])


lists = {"both": shares(BOTH), "slopes": shares(SLOPES), "all": shares(ALL), "nothing": shares(WITH_NOTHING)}
for k in KINDS:
    lists["told " + k] = shares({k: 1.})
for size in (100, 1000):
    for run in range(5):
        pick = np.random.default_rng([size, run]).choice(len(every), size, p=lists["both"])
        lists[f"list {size} {run}"] = np.bincount(pick, minlength=len(every)) / size
names = list(lists)
before = torch.tensor(np.log(np.maximum(np.stack([lists[n] for n in names]), 1e-300)), device=card)
table = torch.tensor(every, dtype=torch.float32, device=card)


def by_lists(x, y, asked):
    out = []
    for i in range(0, len(x), 20):
        x_, y_, q_ = (torch.tensor(v[i:i + 20], dtype=torch.float32, device=card)[:, None] for v in (x, y, asked))
        p = chance(table[None], x_, torch).clamp(1e-7, 1 - 1e-7)
        fit = torch.where(y_ == 1, p.log(), (1 - p).log()).double().sum(-1)            # cart, rule
        weight = (before[:, None] + fit).softmax(-1).float()                              # list, cart, rule
        out.append(torch.einsum("lcr,crm->lcm", weight, chance(table[None], q_, torch)))
    return torch.cat(out, 1).cpu().numpy()


saved = {n: np.load(f"runs/weights-{n}.npz") for n in ("finals",)}
groups = [str(g) for g in saved["finals"]["groups"]]
net = Readers([0] * len(groups), device=card)
net.set(torch.tensor(saved["finals"]["flat"], device=card))
blank = torch.tensor([":blank:" in g for g in groups], dtype=torch.float32, device=card)
main = [i for i, g in enumerate(groups) if not g.startswith("tiny")]


@torch.no_grad()
def by_networks(x, y, asked, only=slice(None)):
    f = lambda v: torch.tensor(np.asarray(v), dtype=torch.float32, device=card)[None].expand(len(groups), *np.shape(v))
    return torch.sigmoid(net(f(x), f(y), f(asked), blank)).cpu().numpy()[only]


everyone = names + [groups[i] for i in main]
if __name__ == "__main__":
    out = np.zeros((len(everyone), len(KINDS), len(SIZES), CARTS), np.float32)
    for a, kind in enumerate(KINDS):
        for b, n in enumerate(SIZES):
            x, y = draw(np.random.default_rng([SEED, a, n]), {kind: 1.}, CARTS, n + 20)
            exam = x[:, :n], y[:, :n], x[:, n:]
            out[:, a, b] = log_score(np.concatenate([by_lists(*exam), by_networks(*exam, main)]), y[:, n:]).mean(-1)
    print(f"made-up carts {time.time() - start:.0f} s", flush=True)
    real, keys = [], []
    for name, seed, n, (x, y, q, answer) in all_cuts():
        real.append(log_score(np.concatenate([by_lists(x, y, q), by_networks(x, y, q, main)]), answer).mean((1, 2)))
        keys.append(f"{name}|{seed}|{n}")
    # one, two and six equal rows in the tiny world; then every size of evidence
    t, s = tiny_table()
    count = []
    for n in (0, 1, 2, 3, 4, 6):
        x, y, q = np.tile([[[1., 0]]], (1, n, 1)), np.ones((1, n), int), np.array([[[1., 0]]])
        count.append(np.r_[exact_share(t, s, x, y, q)[0, 0], by_networks(x, y, q)[:, 0, 0]])
    # the rows of one cart in 100 orders
    x, y = draw(np.random.default_rng(5), BOTH, 1, 32)
    orders = np.stack([np.random.default_rng([5, i]).permutation(12) for i in range(100)])
    p = by_networks(x[0][orders], y[0][orders], np.tile(x[:, 12:], (100, 1, 1)))
    swap = np.abs(p - p[:, :1]).max((1, 2))
    np.savez_compressed("runs/scores-readers.npz", names=everyone, scores=out.astype(np.float16), real=np.array(real), real_keys=keys,
                        count=np.array(count), count_names=["exact"] + groups, swap=swap)
    print("exact share and networks, 0 1 2 3 4 6 equal sweet ringing melons")
    for name, row in zip(["exact"] + groups, np.array(count).T):
        if name == "exact" or name.startswith("tiny"):
            print(f"  {name:24s}", row.round(5))
    print("largest change over 100 orders of 12 rows", swap.max())
    print(f"card and processor {time.time() - start:.0f} s")
