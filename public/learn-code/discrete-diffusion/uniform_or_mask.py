"""Uniform against absorbing corruption with the same network, steps and loss code (D3PM style).

Tokens live in K + 1 states, the last one MASK. Uniform corruption redraws a token from the K
real words, absorbing corruption sends it to MASK; both keep a token through step t with
probability 1 - t/T. The network predicts x_0; the loss is the bound itself, a sum of KL
divergences between the true and the predicted posterior of x_{t-1}.
"""
import math

import torch
from torch import nn

import toy_language as toy
from d3_core import TokenNet

torch.set_num_threads(1)
K, L, T, STEPS, BATCH = toy.K, toy.L, 16, 4000, 128
X, P = torch.tensor(toy.SENTENCES), torch.tensor(toy.P)
PI = {"uniform": torch.cat([torch.full((K,), 1 / K), torch.zeros(1)]),
      "absorbing": torch.cat([torch.zeros(K), torch.ones(1)])}


def matrices(kind):
    """One-step Q_t and cumulative Qbar_t for t = 0..T, as [T+1, K+1, K+1]."""
    eye, spread = torch.eye(K + 1), torch.ones(K + 1, 1) * PI[kind]
    keep = 1 - torch.arange(T + 1) / T
    step = torch.cat([torch.ones(1), keep[1:] / keep[:-1]])
    one = step[:, None, None] * eye + (1 - step)[:, None, None] * spread
    return one, keep[:, None, None] * eye + (1 - keep)[:, None, None] * spread


class TimedNet(nn.Module):
    """The masked network plus a learned vector for the step number."""

    def __init__(self):
        super().__init__()
        self.net, self.step = TokenNet(K, L), nn.Embedding(T + 1, 64)

    def forward(self, ids, t):
        h = self.net.token(ids) + self.net.place.weight + self.step(t)[:, None]
        for block in self.net.blocks:
            h = block(h, False)
        return self.net.head(self.net.norm(h))


def posterior(x0_prob, xt, t, one, cum):
    """q(x_{t-1} | x_t, x_0) averaged over x0_prob [B, L, K]: every x_0 gives (row x_0 of
    Qbar_{t-1}) * (column x_t of Q_t) / Qbar_t[x_0, x_t]."""
    back = one[t[:, None], :, xt]                              # [B, L, K+1]
    reach = cum[t][:, :K].gather(2, xt[:, None, :].expand(-1, K, -1)).transpose(1, 2)   # Qbar_t[x0, xt]
    weight = torch.where(reach > 1e-9, x0_prob / reach.clamp_min(1e-9), 0.0)
    return back * torch.einsum("blk,bkj->blj", weight, cum[t - 1][:, :K])


def bound_terms(model, x, t, one, cum, generator):
    """KL(q || p) in nats for one step t per row; at t = 1 this is -log p(x_0)."""
    row = cum[t[:, None], x]
    xt = torch.multinomial(row.flatten(0, 1), 1, generator=generator).view(x.shape)
    true = posterior(nn.functional.one_hot(x, K).float(), xt, t, one, cum)
    guess = model(xt, t).softmax(-1)
    if one is ONE["absorbing"]:                                # visible words are known, copy them
        guess = torch.where((xt == K)[..., None], guess, nn.functional.one_hot(xt.clamp_max(K - 1), K).float())
    mine = posterior(guess, xt, t, one, cum)
    mine = mine / mine.sum(-1, keepdim=True)
    return (true * (true.clamp_min(1e-12).log() - mine.clamp_min(1e-12).log())).sum((1, 2))


ONE, CUM = {}, {}
for kind in PI:
    ONE[kind], CUM[kind] = matrices(kind)


def ideal(kind):
    """The best denoiser for either corruption, from the list of sentences."""
    def predict(xt, t):
        like = P.float().log() + CUM[kind][t][:, X, :].gather(3, xt[:, None, :, None].expand(-1, len(X), -1, 1))[..., 0].clamp_min(1e-30).log().sum(2)
        return torch.einsum("bs,slk->blk", like.softmax(1), nn.functional.one_hot(X, K).float()).clamp_min(1e-30).log()
    return predict


@torch.no_grad()
def bound(model, kind, repeats, generator):
    """Bits per sentence: every step t, sentences drawn from the language; mean and standard error."""
    totals = []
    for _ in range(repeats):
        x = X[torch.multinomial(P, 512, replacement=True, generator=generator)]
        total = sum(bound_terms(model, x, torch.full((512,), t), ONE[kind], CUM[kind], generator) for t in range(1, T + 1))
        totals.append(total / math.log(2))
    totals = torch.cat(totals)
    return totals.mean().item(), totals.std().item() / math.sqrt(len(totals))


@torch.no_grad()
def changes(model, kind, n, generator):
    """Ancestral sampling from the last state; how often a word changes, and rules kept."""
    x = torch.multinomial(PI[kind], n * L, replacement=True, generator=generator).view(n, L)
    moved = torch.zeros(n)
    for step in range(T, 0, -1):
        t = torch.full((n,), step)
        guess = model(x, t).softmax(-1)
        if kind == "absorbing":
            guess = torch.where((x == K)[..., None], guess, nn.functional.one_hot(x.clamp_max(K - 1), K).float())
        p = posterior(guess, x, t, ONE[kind], CUM[kind]).clamp_min(0)
        new = torch.multinomial(p.flatten(0, 1), 1, generator=generator).view(n, L)
        moved += (new != x).sum(1)
        x = new
    kept = sum(max(s) < K and not toy.rules_broken(s) for s in x.tolist()) / n
    return moved.mean().item(), kept


print(f"T = {T} steps, entropy {toy.ENTROPY:.3f} bits per sentence\n")
print("corruption   denoiser          bound (bits)          word changes per sentence   rules kept")
for kind in ["uniform", "absorbing"]:
    runs = [("ideal", ideal(kind))]
    for seed in range(3):
        torch.manual_seed(seed)
        data, model = torch.Generator().manual_seed(10 + seed), TimedNet()
        opt = torch.optim.AdamW(model.parameters(), lr=2e-3, weight_decay=0.01)
        plan = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: 0.5 * (1 + math.cos(math.pi * s / STEPS)))
        for _ in range(STEPS):
            x = X[torch.multinomial(P, BATCH, replacement=True, generator=data)]
            t = torch.randint(1, T + 1, (BATCH,), generator=data)
            loss = bound_terms(model, x, t, ONE[kind], CUM[kind], data).mean() * T / L
            opt.zero_grad()
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
            plan.step()
        runs.append((f"trained, seed {seed}", model.eval()))
    for name, model in runs:
        mean, error = bound(model, kind, 20, torch.Generator().manual_seed(7))
        moved, kept = changes(model, kind, 5000, torch.Generator().manual_seed(8))
        print(f"{kind:11s}  {name:16s}  {mean:7.3f} (± {error:.3f})   {moved:26.2f}   {kept:10.3f}")
