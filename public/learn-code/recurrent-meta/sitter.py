"""A sitter with a memory: one small recurrent network, trained over many stays.

Several networks train side by side; the first axis of every array is the run.
The network reads its last bowl, whether it was eaten, and whether a meal has
been given at all. It answers with a score for each bowl and a guess of the
meals still to come. Its weights change only between stays, never within one.
"""
import math
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")
import torch

torch.set_num_threads(1)
MEMORY = 32


class Sitter:
    """A gated recurrent unit (GRU) and one linear layer, for `runs` networks."""

    def __init__(self, runs, inputs, bowls, g, memory=MEMORY):
        def weights(rows, cols, scale=1.0):
            return (torch.randn(runs, rows, cols, generator=g) * scale / math.sqrt(rows)).requires_grad_()

        self.runs, self.memory, self.bowls = runs, memory, bowls
        both = inputs + memory
        self.weights = [weights(both, memory), weights(both, memory), weights(both, memory),
                        *(torch.zeros(runs, 1, memory).requires_grad_() for _ in range(3)),
                        weights(memory, bowls + 1, 0.1), torch.zeros(runs, 1, bowls + 1).requires_grad_()]

    def empty(self, stays):
        return torch.zeros(self.runs, stays, self.memory)

    def step(self, x, h):
        """One look at the input x: new memory h, then scores for the bowls and a guess."""
        keep, reset, write, b_keep, b_reset, b_write, out, b_out = self.weights
        xh = torch.cat([x, h], 2)
        z = torch.sigmoid(torch.bmm(xh, keep) + b_keep)
        r = torch.sigmoid(torch.bmm(xh, reset) + b_reset)
        fresh = torch.tanh(torch.bmm(torch.cat([x, r * h], 2), write) + b_write)
        h = (1 - z) * h + z * fresh
        return torch.bmm(h, out) + b_out, h


def credit(reward, guess, discount, trace):
    """Generalised advantage estimate, computed backwards over the stay."""
    out, running = torch.zeros_like(reward), 0.0
    meals = reward.shape[2]
    for t in range(meals - 1, -1, -1):
        later = guess[..., t + 1] if t + 1 < meals else 0.0
        running = reward[..., t] + discount * later - guess[..., t] + discount * trace * running
        out[..., t] = running
    return out


def learn(net, play, steps, rate, trace, push, discount=1.0, watch=None):
    """Actor-critic steps. `play(net)` returns log-chances, bowls, rewards and guesses of a batch of stays."""
    optimiser = torch.optim.Adam(net.weights, rate)
    for k in range(steps):
        left = 1 - k / steps
        for group in optimiser.param_groups:
            group["lr"] = rate * min(1, 2 * left + 0.02)
        logp, bowl, reward, guess = play(net)
        meals = reward.shape[2]
        with torch.no_grad():
            gain = credit(reward, guess, discount, trace)
            target = gain + guess
            gain = gain - gain.mean(1, keepdim=True)                       # compare with other stays at the same meal
            gain = gain / (gain.std((1, 2), keepdim=True) + 1e-6)
        chosen = logp.gather(3, bowl[..., None])[..., 0]
        spread = -(logp.exp() * logp).sum(3)                               # entropy: keeps the sitter trying
        miss = (guess - target) / torch.arange(meals, 0, -1)               # guess measured per meal left
        loss = (-chosen * gain + 0.5 * miss ** 2 - push * left * spread).mean((1, 2)).sum()
        optimiser.zero_grad()
        loss.backward()
        size = torch.sqrt(sum((w.grad ** 2).sum((1, 2), keepdim=True) for w in net.weights))
        for w in net.weights:                                              # each run is clipped on its own
            w.grad.mul_(torch.clamp(1 / (size + 1e-8), max=1))
        optimiser.step()
        if watch:
            watch(k + 1, net)


def pick(logp, g, best=False):
    """Draw a bowl from the chances, or take the likelier one."""
    if best:
        return logp.argmax(2)
    noise = -torch.log(-torch.log(torch.rand(logp.shape, generator=g).clamp(1e-9, 1 - 1e-7)))
    return (logp + noise).argmax(2)
