"""Four things to ask for in the same hole. PyTorch.

x: patches in units of the total spread, (pictures, N, 16)."""
import torch
import torch.nn.functional as F


def brightness(x):
    return x


def evened_out(x):
    return (x - x.mean(-1, keepdim=True)) / (x.var(-1, keepdim=True) + 1e-6).sqrt()


def nearest_word(p, words):
    """p (..., 16) -> number of the closest word."""
    flat = p.reshape(-1, p.shape[-1])
    return torch.cat([torch.cdist(q, words).argmin(1) for q in flat.split(200_000)]).view(p.shape[:-1])


def find_words(p, count, seed, rounds=30, sample=64_000):
    """k-means: a vocabulary of `count` patch shapes, found on unlabelled patches only."""
    g = torch.Generator().manual_seed(seed)
    p = p.reshape(-1, p.shape[-1])
    p = p[torch.randperm(len(p), generator=g)[:sample].to(p.device)]
    words = p[:count].clone()
    for _ in range(rounds):
        near = nearest_word(p, words)
        size = torch.bincount(near, minlength=count).to(p.dtype)
        total = torch.zeros_like(words).index_add_(0, near, p)
        words = torch.where(size[:, None] > 0, total / size.clamp(min=1)[:, None], words)
    return words


def word_counts(p, words):
    """The rival without a network: how often every word occurs on a mat (square roots, to calm large counts)."""
    near = nearest_word(p, words)
    return F.one_hot(near, len(words)).float().sum(1).sqrt()


def copy_features(layers):
    """Answer sheet of a slow copy: outputs of its blocks, each brought to mean 0 and spread 1, then averaged."""
    return sum(F.layer_norm(h, h.shape[-1:]) for h in layers) / len(layers)


def spread_at_a_place(answers):
    """How far answers differ between PICTURES at one and the same place; 0 = the picture no longer matters.
    Spread over places as well would hide this, because places alone make answers differ."""
    return answers.std(-3).square().mean((-1, -2)).sqrt()
