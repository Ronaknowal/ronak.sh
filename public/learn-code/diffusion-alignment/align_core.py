"""Reward and preference fine-tuning of a small diffusion model, written from the definitions.

The model is the noise predictor eps(x_t, t) of ddpm_core.py. Sampling uses S = 25 jumps with
fresh noise (the DDIM family with eta = 1), so each jump is a draw from a normal distribution
whose mean the network decides. That normal is the policy of DDPO.
"""
import copy
import math

import torch
import torch.nn.functional as F


class Steps:
    """The step numbers a sampler visits and the numbers each jump t -> s needs.

    The last jump, to s = 0, adds no noise. It is therefore no decision, and every sampler below
    leaves it to the reference model. All other jumps are normal draws with a known spread."""

    def __init__(self, sched, S=25):
        self.t = [int(v) for v in torch.linspace(0, sched.T, S + 1).round().flip(0)[:-1]]
        self.s = self.t[1:] + [0]
        ab, ab_s = sched.alpha_bar[self.t], sched.alpha_bar[self.s]
        sigma = ((1 - ab_s) / (1 - ab) * (1 - ab / ab_s)).sqrt()     # 0 for the last jump
        self.ab, self.ab_s, self.sigma = ab.float(), ab_s.float(), sigma.float()
        self.decisions = S - 1

    def mean(self, model, x, i):
        """Mean of p(x_s | x_t) for jump i, one jump number per row."""
        t = torch.tensor(self.t)[i]
        ab, ab_s, sigma = (v[i][:, None] for v in (self.ab, self.ab_s, self.sigma))
        eps = model(x, t)
        x0 = (x - (1 - ab).sqrt() * eps) / ab.sqrt()
        return ab_s.sqrt() * x0 + (1 - ab_s - sigma ** 2).clamp(min=0).sqrt() * eps


@torch.no_grad()
def rollout(model, ref, steps, n, dim, generator):
    """Sample n chains and keep them: xs[i] is the state before jump i, xs[-1] the finished sample."""
    xs = [torch.randn(n, dim, generator=generator)]
    for i in range(steps.decisions):
        mean = steps.mean(model, xs[-1], torch.full((n,), i))
        xs.append(mean + steps.sigma[i] * torch.randn(n, dim, generator=generator))
    xs.append(steps.mean(ref, xs[-1], torch.full((n,), steps.decisions)))
    return torch.stack(xs)


def log_prob(x_next, mean, sigma):
    """log N(x_next; mean, sigma^2 I) without the constant, which cancels in every use below."""
    return -((x_next - mean) ** 2).sum(1) / (2 * sigma ** 2)


def ddpo_epoch(model, old, ref, steps, xs, reward, opt, price=0.0, clip=0.2, minibatches=4, generator=None):
    """One pass over stored chains with the clipped importance-sampling gradient (DDPO-IS).

    price > 0 adds the penalty price * KL(current step || reference step), summed over the chain.
    """
    n, J = xs.shape[1], steps.decisions
    x, x_next = xs[:J].reshape(J * n, -1), xs[1:J + 1].reshape(J * n, -1)
    i = torch.arange(J).repeat_interleave(n)
    sigma = steps.sigma[i]
    with torch.no_grad():
        logp_old = log_prob(x_next, steps.mean(old, x, i), sigma)
        mean_ref = steps.mean(ref, x, i) if price > 0 else None
        gain = reward.repeat(J, 1)                                   # (J, n): the same final reward for every step
        if price > 0:                                                 # minus the penalties still to come after step i
            kl = (((steps.mean(old, x, i) - mean_ref) ** 2).sum(1) / (2 * sigma ** 2)).view(J, n)
            later = kl.flip(0).cumsum(0).flip(0) - kl
            gain = gain - price * later
        advantage = ((gain - gain.mean(1, keepdim=True)) / reward.std().clamp(min=1e-6)).reshape(-1)
    order = torch.randperm(J * n, generator=generator)
    for idx in order.chunk(minibatches):
        mean = steps.mean(model, x[idx], i[idx])
        ratio = (log_prob(x_next[idx], mean, sigma[idx]) - logp_old[idx]).exp()
        a = advantage[idx]
        loss = -torch.min(ratio * a, ratio.clamp(1 - clip, 1 + clip) * a).mean()
        if price > 0:
            step_kl = ((mean - mean_ref[idx]) ** 2).sum(1) / (2 * sigma[idx] ** 2)
            loss = loss + price / reward.std().clamp(min=1e-6) * step_kl.mean()
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()


def path_kl(model, ref, steps, xs):
    """KL(tuned chain || reference chain), estimated on chains of the tuned model, in nats."""
    n, total = xs.shape[1], 0.0
    with torch.no_grad():
        for j in range(steps.decisions):
            i = torch.full((n,), j)
            d = steps.mean(model, xs[j], i) - steps.mean(ref, xs[j], i)
            total += float((d ** 2).sum(1).mean() / (2 * steps.sigma[j] ** 2))
    return total


def noise_errors(model, sched, x0, t, eps):
    """Squared error of the noise prediction per image, summed over pixels."""
    return ((model(sched.q_sample(x0, t, eps), t) - eps) ** 2).sum(1)


def rwr_loss(model, sched, x0, weight, generator):
    """The ordinary diffusion loss with one weight per training image."""
    t = torch.randint(1, sched.T + 1, (len(x0),), generator=generator)
    eps = torch.randn(x0.shape, generator=generator)
    return (weight * noise_errors(model, sched, x0, t, eps)).mean() / x0.shape[1]


def dpo_loss(model, ref, sched, winner, loser, strength, generator):
    """Diffusion-DPO: both images of a pair get the same step number and the same noise."""
    t = torch.randint(1, sched.T + 1, (len(winner),), generator=generator)
    eps = torch.randn(winner.shape, generator=generator)
    with torch.no_grad():
        ref_w, ref_l = noise_errors(ref, sched, winner, t, eps), noise_errors(ref, sched, loser, t, eps)
    win = noise_errors(model, sched, winner, t, eps) - ref_w         # negative: better than the reference
    lose = noise_errors(model, sched, loser, t, eps) - ref_l
    return -F.logsigmoid(-0.5 * strength * (win - lose)).mean()


def backprop_reward(model, ref, steps, n, dim, reward_fn, K, generator, price=0.0):
    """Sample a batch and send the slope of the reward back through its last K decisions
    (DRaFT with truncation). price > 0 charges those decisions their KL to the reference."""
    x, cost = torch.randn(n, dim, generator=generator), 0.0
    for j in range(steps.decisions):
        i = torch.full((n,), j)
        with torch.set_grad_enabled(j >= steps.decisions - K):
            mean = steps.mean(model, x, i)
            if price > 0:
                cost = cost + ((mean - steps.mean(ref, x, i)) ** 2).sum(1).mean() / (2 * steps.sigma[j] ** 2)
            x = mean + steps.sigma[j] * torch.randn(n, dim, generator=generator)
    x = steps.mean(ref, x, torch.full((n,), steps.decisions))
    return price * cost - reward_fn(x).mean()


def clone(model):
    return copy.deepcopy(model)
