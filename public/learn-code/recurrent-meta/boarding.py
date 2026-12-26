"""A boarding house: four cats eat in turn, each likes one of three bowls. Sixteen meals.

The result of a meal is told only at the next meal, when another cat may be at the bowl.
Three sitters: a GRU, attention alone, and one causal convolution followed by attention
(the two parts of SNAIL, one of each). Every meal is scored on its own.

    python boarding.py conv+attention 0.005        rate of the updates
    python boarding.py gru 0.02 named              the input also names the cat of the last meal
"""
import math
import os
import sys
import time

os.environ.setdefault("OMP_NUM_THREADS", "1")
import torch
import torch.nn.functional as F

torch.set_num_threads(1)
CATS, BOWLS, MEALS, WIDTH, STAYS, PUSH = 4, 3, 16, 32, 128, 0.2


class House:
    """Networks of `runs` runs. Convolution and attention add their output to their input."""

    def __init__(self, kind, runs, named, g):
        def weights(rows, cols, scale=1.0):
            return (torch.randn(runs, rows, cols, generator=g) * scale / math.sqrt(rows)).requires_grad_()

        def zeros(cols):
            return torch.zeros(runs, 1, cols).requires_grad_()

        self.runs, self.named = runs, named
        self.enter = [weights(2 * CATS + BOWLS + 2, WIDTH), zeros(WIDTH)]
        self.layers, width = [], WIDTH
        for name in {"gru": ["gru"], "attention": ["attn", "attn"], "conv+attention": ["conv", "attn"]}[kind]:
            if name == "gru":
                size = 2 * WIDTH
                w = [weights(width + size, size) for _ in range(3)] + [zeros(size) for _ in range(3)]
                width = size
            elif name == "conv":
                w = [weights(2 * width, 2 * WIDTH), zeros(2 * WIDTH)]
                width += WIDTH
            else:
                w = [weights(width, WIDTH) for _ in range(3)]
                width += WIDTH
            self.layers.append((name, w))
        self.leave = [weights(width, BOWLS + 1, 0.1), zeros(BOWLS + 1)]
        self.weights = self.enter + [v for _, w in self.layers for v in w] + self.leave
        wave = torch.arange(MEALS)[:, None] / 100 ** (torch.arange(0, WIDTH, 2) / WIDTH)
        self.place = torch.stack([wave.sin(), wave.cos()], 2).reshape(MEALS, WIDTH) if kind == "attention" else 0

    def count(self):
        return sum(w[0].numel() for w in self.weights)

    def run(self, x, h=None):
        """x holds all meals up to now; the answer for a meal uses only that meal and earlier ones.

        The GRU may also be given one meal and the memory h from the meals before it."""
        runs, stays, meals, _ = x.shape

        def times(y, w):
            return torch.bmm(y.reshape(runs, stays * meals, -1), w).view(runs, stays, meals, -1)

        x = torch.relu(times(x, self.enter[0]) + self.enter[1][:, None])
        if torch.is_tensor(self.place):
            x = x + self.place[:meals]
        for name, w in self.layers:
            if name == "gru":
                h, out = torch.zeros(runs, stays, w[0].shape[2]) if h is None else h, []
                for t in range(meals):
                    now = x[:, :, t]
                    xh = torch.cat([now, h], 2)
                    z, r = torch.sigmoid(torch.bmm(xh, w[0]) + w[3]), torch.sigmoid(torch.bmm(xh, w[1]) + w[4])
                    h = (1 - z) * h + z * torch.tanh(torch.bmm(torch.cat([now, r * h], 2), w[2]) + w[5])
                    out.append(h)
                x, self.memory = torch.stack(out, 2), h
            elif name == "conv":                                    # each meal together with the one before it
                before = F.pad(x, (0, 0, 1, 0))[:, :, :meals]
                a, b = (times(torch.cat([x, before], 3), w[0]) + w[1][:, None]).chunk(2, 3)
                x = torch.cat([x, torch.tanh(a) * torch.sigmoid(b)], 3)
            else:                                                   # each meal looks at itself and all earlier ones
                key, query, content = (times(x, v) for v in w)
                match = query @ key.transpose(2, 3) / math.sqrt(WIDTH)
                match = match.masked_fill(torch.ones(meals, meals, dtype=torch.bool).triu(1), -1e9)
                x = torch.cat([x, torch.softmax(match, 3) @ content], 3)
        return times(x, self.leave[0]) + self.leave[1][:, None]


def stay(net, stays, g, best=False):
    """Play. The GRU goes meal by meal and its answers can be trained on directly; the other
    two answer without gradients here and read the finished stay once more for training."""
    likes = torch.randint(BOWLS, (net.runs, stays, CATS), generator=g)
    cats = torch.randint(CATS, (net.runs, stays, MEALS), generator=g)
    x = torch.zeros(net.runs, stays, MEALS, 2 * CATS + BOWLS + 2)
    x[..., :CATS] = F.one_hot(cats, CATS)
    bowls, eaten = torch.zeros_like(cats), torch.zeros(net.runs, stays, MEALS)
    recurrent, net.memory, answers = net.layers[0][0] == "gru", None, []
    for t in range(MEALS):
        with torch.set_grad_enabled(torch.is_grad_enabled() and recurrent):
            seen = net.run(x[:, :, t:t + 1].clone(), net.memory) if recurrent else net.run(x[:, :, :t + 1])
        answers.append(seen[:, :, -1])
        score = answers[-1][..., :BOWLS].detach()
        if not best:
            score = score - torch.log(-torch.log(torch.rand(score.shape, generator=g).clamp(1e-9, 1 - 1e-7)))
        bowls[:, :, t] = score.argmax(2)
        eaten[:, :, t] = (likes.gather(2, cats[:, :, t:t + 1])[..., 0] == bowls[:, :, t]).float()
        if t + 1 < MEALS:
            x[:, :, t + 1, CATS:CATS + BOWLS] = F.one_hot(bowls[:, :, t], BOWLS).float()
            x[:, :, t + 1, CATS + BOWLS] = eaten[:, :, t]
            x[:, :, t + 1, CATS + BOWLS + 1] = 1
            if net.named:
                x[:, :, t + 1, CATS + BOWLS + 2:] = F.one_hot(cats[:, :, t], CATS)
    if torch.is_grad_enabled():
        return torch.stack(answers, 2) if recurrent else net.run(x), bowls, eaten
    return x, cats, bowls, eaten


def best_possible():
    """A cat's first meal succeeds with 1/3, its second with 2/3, every later one for certain."""
    other, total = 1 - 1 / CATS, 0
    for t in range(MEALS):
        none, once = other ** t, t / CATS * other ** (t - 1) if t else 0
        total += none / 3 + once * 2 / 3 + 1 - none - once
    return total / MEALS


def train(kind, rate, named=False, steps=500, seed=100, runs=5, watch=None):
    g = torch.Generator().manual_seed(seed)
    net = House(kind, runs, named, g)
    optimiser = torch.optim.Adam(net.weights, rate)
    for k in range(steps):
        left = 1 - k / steps
        for group in optimiser.param_groups:
            group["lr"] = rate * min(1, 2 * left + 0.02)
        out, bowl, eaten = stay(net, STAYS, g)
        logp, guess = torch.log_softmax(out[..., :BOWLS], 3), out[..., BOWLS]
        gain = (eaten - guess).detach()
        gain = gain / (gain.std((1, 2), keepdim=True) + 1e-6)
        chosen = logp.gather(3, bowl[..., None])[..., 0]
        spread = -(logp.exp() * logp).sum(3)
        loss = (-chosen * gain + 0.5 * (guess - eaten) ** 2 - PUSH * left * spread).mean((1, 2)).sum()
        optimiser.zero_grad()
        loss.backward()
        size = torch.sqrt(sum((w.grad ** 2).sum((1, 2), keepdim=True) for w in net.weights))
        for w in net.weights:
            w.grad.mul_(torch.clamp(1 / (size + 1e-8), max=1))
        optimiser.step()
        if watch and (k + 1) % 100 == 0:
            watch(k + 1, net)
    return net


@torch.no_grad()
def test(net, stays=1000):
    return stay(net, stays, torch.Generator().manual_seed(900), best=True)[3].mean((1, 2)).tolist()


if __name__ == "__main__":
    kind, rate, named = sys.argv[1], float(sys.argv[2]), "named" in sys.argv
    number = [int(a) for a in sys.argv[3:] if a.isdigit()]
    steps, runs, seed = (number + [500, 5, 100][len(number):])[:3]
    start = time.process_time()
    print(f"{kind}{', last cat named' if named else ''}, rate {rate}: share of meals eaten "
          f"(best possible {best_possible():.3f}, guessing 0.333)", flush=True)
    net = train(kind, rate, named, steps, seed, runs, lambda k, n: print(
        f"step {k:>4}  " + "  ".join(f"{v:.3f}" for v in test(n)), flush=True))
    print(f"numbers in one network: {net.count():,}")
    torch.save([w.detach() for w in net.weights], f"boarding-{kind}-{'named' if named else 'raw'}-{rate}-{steps}-{seed}.pt")
    print(f"processor time {time.process_time() - start:.0f} s", file=sys.stderr)
