"""Masked diffusion for tokens: network, loss, bound, samplers, and the next-token baseline.

One small transformer serves both models. With causal=False it reads a sequence in which some
tokens are replaced by MASK and predicts the token at every position. With causal=True each
position sees only itself and the positions before it, the input is shifted by one, and MASK
is the start symbol: the usual next-token model, with exactly the same parameters.
"""
import math

import torch
from torch import nn
import torch.nn.functional as F


class Block(nn.Module):
    def __init__(self, width, heads, dropout):
        super().__init__()
        self.heads, self.drop = heads, dropout
        self.norm1, self.norm2 = nn.LayerNorm(width), nn.LayerNorm(width)
        self.qkv, self.out = nn.Linear(width, 3 * width), nn.Linear(width, width)
        self.mlp = nn.Sequential(nn.Linear(width, 4 * width), nn.GELU(), nn.Linear(4 * width, width))

    def forward(self, h, causal, near=None):
        B, L, W = h.shape
        q, k, v = self.qkv(self.norm1(h)).view(B, L, 3, self.heads, W // self.heads).permute(2, 0, 3, 1, 4)
        if near is not None and causal:
            near = near.masked_fill(torch.ones(L, L, dtype=torch.bool).triu(1), -math.inf)
        a = F.scaled_dot_product_attention(q, k, v, near, is_causal=causal and near is None)
        h = h + F.dropout(self.out(a.transpose(1, 2).reshape(B, L, W)), self.drop, self.training)
        return h + F.dropout(self.mlp(self.norm2(h)), self.drop, self.training)


class TokenNet(nn.Module):
    """Token ids 0..K-1 plus MASK = K in; scores for the K real tokens out (never for MASK).
    distances=True adds a learned number to every attention score that depends only on how far
    apart the two positions are, which helps on longer text."""

    def __init__(self, K, L, width=64, layers=2, heads=4, causal=False, dropout=0.0, distances=False):
        super().__init__()
        self.K, self.L, self.causal = K, L, causal
        self.token, self.place = nn.Embedding(K + 1, width), nn.Embedding(L, width)
        self.blocks = nn.ModuleList(Block(width, heads, dropout) for _ in range(layers))
        self.norm, self.head = nn.LayerNorm(width), nn.Linear(width, K)
        self.near = nn.Parameter(torch.zeros(layers, heads, 2 * L - 1)) if distances else None

    def forward(self, ids):
        h = self.token(ids) + self.place.weight[:ids.shape[1]]
        place = torch.arange(ids.shape[1])
        for i, block in enumerate(self.blocks):
            near = None if self.near is None else self.near[i][:, place[None] - place[:, None] + self.L - 1]
            h = block(h, self.causal, near)
        return self.head(self.norm(h))


# ------------------------------------------------------------------ the two training losses
def hide(x, rate, mask_id, generator):
    """Absorbing corruption at mask rate `rate` (one rate per row): q(x_t | x_0) in one draw."""
    hidden = torch.rand(x.shape, generator=generator) < rate[:, None]
    return torch.where(hidden, mask_id, x), hidden


def masked_loss(net, x, generator, rates=None):
    """The bound as a training loss, in nats per token: rate ~ U(0, 1), cross-entropy on the
    hidden tokens only, divided by the rate. Rates are spread evenly over the batch, which
    keeps the average the same and its noise smaller."""
    B, L = x.shape
    if rates is None:
        rates = (torch.rand(1, generator=generator) + torch.arange(B) / B) % 1
        rates = rates.clamp_min(1e-3)
    noisy, hidden = hide(x, rates, net.K, generator)
    ce = F.cross_entropy(net(noisy).transpose(1, 2), x, reduction="none")
    return (ce * hidden / rates[:, None]).sum() / (B * L)


def shifted(x, mask_id):
    return torch.cat([torch.full_like(x[:, :1], mask_id), x[:, :-1]], 1)


def next_token_loss(net, x):
    return F.cross_entropy(net(shifted(x, net.K)).transpose(1, 2), x)


# ------------------------------------------------------------------ likelihoods, in bits
@torch.no_grad()
def next_token_bits(net, x):
    """Exact -log2 p(x) of each row under the next-token model."""
    ce = F.cross_entropy(net(shifted(x, net.K)).transpose(1, 2), x, reduction="none")
    return ce.sum(1) / math.log(2)


@torch.no_grad()
def masked_bound_bits(net, x, draws, generator):
    """Upper bound on -log2 p(x) of each row: for every k = 1..L hide k random tokens and take the
    mean cross-entropy of those k; add up over k. Returns (rows, L): the term of each k."""
    n, L = x.shape
    terms = torch.zeros(n, L)
    for k in range(1, L + 1):
        for _ in range(draws):
            order = torch.rand(n, L, generator=generator).argsort(1)
            hidden = torch.zeros(n, L, dtype=torch.bool).scatter_(1, order[:, :k], True)
            logits = net(torch.where(hidden, net.K, x))
            ce = F.cross_entropy(logits.transpose(1, 2), x, reduction="none")
            terms[:, k - 1] += (ce * hidden).sum(1) / k / draws
    return terms / math.log(2)


# ------------------------------------------------------------------ sampling
def commit_counts(hidden, steps):
    """Split `hidden` tokens over at most `steps` calls as evenly as possible, larger parts first."""
    steps = min(steps, hidden)
    return [hidden // steps + (i < hidden % steps) for i in range(steps)]


@torch.no_grad()
def unmask(predict, x, mask_id, steps, order, generator, temperature=1.0, trace=None):
    """Fill every MASK in x (all rows have the same number of them). `predict` returns scores.

    Each call predicts all hidden tokens, draws a word for each, and commits a few of them:
    order='random' commits hidden positions picked at random, order='confident' those whose drawn
    word had the highest probability. Committed tokens are never changed again."""
    x = x.clone()
    rows = torch.arange(len(x))[:, None]
    for count in commit_counts(int((x[0] == mask_id).sum()), steps):
        hidden = x == mask_id
        prob = predict(x).softmax(-1)
        sharp = prob if temperature == 1 else (prob.clamp_min(1e-30).log() / temperature).softmax(-1)
        drawn = torch.multinomial(sharp.flatten(0, 1).double(), 1, generator=generator).view(x.shape)
        if order == "random":
            score = torch.rand(x.shape, generator=generator)
        else:
            score = prob.gather(2, drawn[..., None])[..., 0]
        chosen = score.masked_fill(~hidden, -1).topk(count, 1).indices
        x[rows, chosen] = drawn[rows, chosen]
        if trace is not None:
            trace.append(x.clone())
    return x


@torch.no_grad()
def next_token_sample(net, x, start, generator, temperature=1.0):
    """Write positions start, start + 1, ... one at a time; one network call each."""
    x = x.clone()
    for i in range(start, x.shape[1]):
        prob = (net(shifted(x, net.K)[:, :i + 1])[:, -1] / temperature).softmax(-1)
        x[:, i] = torch.multinomial(prob.double(), 1, generator=generator)[:, 0]
    return x


def parameters(net):
    return sum(p.numel() for p in net.parameters())
