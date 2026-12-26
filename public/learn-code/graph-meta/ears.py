"""One graph network, two copies: open ears (hears all pieces) and deaf (hears only the named ones).
Same start, same practice cards, same steps. Shaded puzzles, three pictures, one named piece each.

python ears.py tune 0.001            two tuning seeds, both copies, one step size
python ears.py final 11 12 13        five final seeds, in calls of two and three; step sizes from runs/ears-chosen.json
python ears.py try                   a short run on the processor (20 steps), to see that it works
Needs PyTorch. The runs on the page were made on a graphics card.
"""
import sys
import time
import json
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import rules as r
from cards import same_of_each
from puzzles import bands, exams

N, STEPS, BATCH, MOST = 3, 1500, 24, 20


class Linear(nn.Module):
    """One layer for every network of the stack. The second half starts as a copy of the first."""
    def __init__(self, pairs, a, b):
        super().__init__()
        w, c = (torch.rand(pairs, b, a) * 2 - 1) / a ** .5, (torch.rand(pairs, b) * 2 - 1) / a ** .5
        self.w, self.c = nn.Parameter(w.repeat(2, 1, 1)), nn.Parameter(c.repeat(2, 1))

    def forward(self, x):
        s = x.shape
        return (torch.bmm(x.reshape(s[0], -1, s[-1]), self.w.transpose(1, 2)) + self.c[:, None]).reshape(*s[:-1], -1)


class Graph(nn.Module):
    """A node holds a description and a name. Three rounds: shares from a learned difference, then listen."""
    def __init__(self, pairs, rounds=3, wide=48, grow=32):
        super().__init__()
        size = 2 + N
        self.first, self.second, self.last, self.keep, self.hear = (nn.ModuleList() for _ in range(5))
        for i in range(rounds):
            out = N if i == rounds - 1 else grow
            self.first.append(Linear(pairs, size, wide))
            self.second.append(Linear(pairs, wide, wide))
            self.last.append(Linear(pairs, wide, 1))
            self.keep.append(Linear(pairs, size, out))
            self.hear.append(Linear(pairs, size, out))
            size += grow
        self.loud = nn.Parameter(torch.ones(rounds, 2 * pairs))
        self.register_buffer("deaf", torch.arange(2 * pairs) >= pairs)

    def forward(self, X, Q):                                   # X [pairs, cards, N, 2], Q [pairs, cards, M, 2]
        pairs, T, M = Q.shape[:3]
        name = torch.eye(N, device=X.device).expand(pairs, T, N, N)
        blank = torch.full((pairs, T, M, N), 1 / N, device=X.device)
        v = torch.cat([torch.cat([X, Q], 2), torch.cat([name, blank], 2)], -1).repeat(2, 1, 1, 1)
        silent = torch.eye(N + M, dtype=torch.bool, device=X.device).expand(2 * pairs, 1, N + M, N + M).clone()
        silent[self.deaf, :, :, N:] = True                     # a deaf copy hears no unnamed piece
        p = v[..., :2]
        near = -((p[:, :, :, None] - p[:, :, None]) ** 2).sum(-1)
        for i in range(len(self.keep)):
            apart = (v[:, :, :, None] - v[:, :, None]).abs()
            s = self.last[i](F.leaky_relu(self.second[i](F.leaky_relu(self.first[i](apart)))))[..., 0]
            s = s + self.loud[i][:, None, None, None] * near
            new = self.keep[i](v) + self.hear[i](s.masked_fill(silent, -1e9).softmax(-1) @ v)
            if i < len(self.keep) - 1:
                v = torch.cat([v, F.leaky_relu(new)], -1)
        return new[:, :, N:]


def run(seeds, rate_open, rate_deaf, steps=STEPS, device="cuda", tuning=False):
    if device == "cuda":
        assert torch.cuda.is_available(), "no graphics card"
        torch.cuda.set_per_process_memory_fraction(.6)
    start, S = time.time(), len(seeds)
    torch.manual_seed(seeds[0])
    draw = [np.random.default_rng(s) for s in seeds]
    net = Graph(S).to(device)
    tensor = lambda a: torch.tensor(np.stack(a), dtype=torch.float32, device=device)
    # Each copy has its own step size: Adam's step is proportional to it, so one optimiser at rate 1 is scaled for each network.
    top = max(rate_open, rate_deaf)
    scale = torch.tensor([rate_open / top] * S + [rate_deaf / top] * S, device=device)
    opt = torch.optim.AdamW(net.parameters(), lr=top, weight_decay=.01)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, top, steps, pct_start=.1)
    size, history = np.random.default_rng(0), []
    for i in range(steps):
        n = int(size.integers(1, MOST + 1))
        X, Q, y = zip(*[bands(g, same_of_each(BATCH, N, n)) for g in draw])
        y = torch.tensor(np.stack(y), device=device).repeat(2, 1, 1)
        out = net(tensor(X)[:, :, :, 0], tensor(Q))
        loss = F.cross_entropy(out.reshape(-1, N), y.reshape(-1), reduction="none").reshape(2 * S, -1).mean(1)
        opt.zero_grad()
        loss.sum().backward()
        before = [p.detach().clone() for p in net.parameters()] if rate_open != rate_deaf else None
        opt.step()
        plan.step()
        if before:
            with torch.no_grad():
                for (name, p), old in zip(net.named_parameters(), before):
                    k = scale if name == "loud" else scale.reshape(-1, *[1] * (p.dim() - 1))
                    p.copy_(old + k * (p - old))
        history.append(loss.detach())
        if i == 99:
            print("100 steps", round(time.time() - start, 1), "seconds", flush=True)
    history = torch.stack(history).cpu().numpy()
    tenth = history[:steps // 10 * 10].reshape(10, -1, 2 * S).mean(1).round(4)
    answer = {}
    with torch.no_grad():
        for j, name in enumerate(exams(200, seeds[0])):
            sets = [bands(np.random.default_rng(77 if tuning else [s, 7, j]), exams(200, s)[name]) for s in seeds]
            o = torch.cat([net(tensor([X[i:i + 25, :, 0] for X, _, _ in sets]), tensor([Q[i:i + 25] for _, Q, _ in sets])).cpu() for i in range(0, 200, 25)], 1).numpy()
            answer[name] = {"open ears": [float(r.right(o[k], sets[k][2]).mean()) for k in range(S)],
                            "deaf copy": [float(r.right(o[S + k], sets[k][2]).mean()) for k in range(S)]}
    took = round(time.time() - start, 1)
    memory = round(torch.cuda.max_memory_allocated() / 1e6) if device == "cuda" else None
    print("seeds", seeds, "rates", rate_open, rate_deaf, "seconds", took, "card MB", memory, flush=True)
    return {"seeds": seeds, "rate open": rate_open, "rate deaf": rate_deaf, "steps": steps, "seconds": took,
            "loss by tenth, open then deaf": tenth.T.tolist(), "right": answer}


if __name__ == "__main__":
    if sys.argv[1] == "tune":
        rate = float(sys.argv[2])
        json.dump(run([1, 2], rate, rate, tuning=True), open(f"runs/ears-tune-{rate}.json", "w", newline="\n"), indent=0)
    elif sys.argv[1] == "final":
        seeds = [int(a) for a in sys.argv[2:]]
        c = json.load(open("runs/ears-chosen.json"))
        json.dump(run(seeds, c["open ears"], c["deaf copy"]), open(f"runs/ears-final-{'-'.join(map(str, seeds))}.json", "w", newline="\n"), indent=0)
    else:
        print(json.dumps(run([1], .003, .003, steps=20, device="cpu")["right"], indent=1))
