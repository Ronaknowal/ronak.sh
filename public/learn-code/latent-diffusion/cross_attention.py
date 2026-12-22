"""Conditioning by cross-attention, at the scale of the digits.

A prompt such as "the digit seven" is split into words; a small text encoder tau turns each word
into a vector of 32 numbers (a learned table plus a learned vector per position). In each of the
three blocks of the f = 4 noise predictor, each of the 4 latent positions forms a query and
attends over the prompt's words. tau is trained together with the noise predictor, as in the
latent diffusion paper; Stable Diffusion instead keeps a pretrained CLIP text encoder frozen.

One prompt in ten is replaced by the empty prompt during training, so the same network can also
generate without a prompt. Reads autoencoders.pt; writes conditional.json.
"""
import json

import numpy as np
import torch
from torch import nn

from ldm_core import Autoencoder, Denoiser, Judge, Schedule, as_images, as_pixels, linear_betas, load_digit_splits, rounded, train_denoiser

torch.set_num_threads(4)
NAMES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
WORDS = ["<empty>", "a", "the", "digit", "number", "handwritten"] + NAMES
TEMPLATES = ["{}", "a {}", "the digit {}", "a handwritten {}", "the number {}"]
MAX = 3


def tokenize(prompts):
    """Prompts -> word ids (padded with 0) and a mask of real words; "" becomes <empty>."""
    ids = torch.zeros(len(prompts), MAX, dtype=torch.long)
    mask = torch.zeros(len(prompts), MAX, dtype=torch.bool)
    for i, p in enumerate(prompts):
        words = p.split() or ["<empty>"]
        ids[i, :len(words)] = torch.tensor([WORDS.index(w) for w in words])
        mask[i, :len(words)] = True
    return ids, mask


class TextEncoder(nn.Module):
    def __init__(self, dim=32):
        super().__init__()
        self.words, self.places = nn.Embedding(len(WORDS), dim), nn.Embedding(MAX, dim)

    def forward(self, ids):
        return self.words(ids) + self.places(torch.arange(ids.shape[1]))[None]


class Conditional(nn.Module):
    def __init__(self, T):
        super().__init__()
        self.tau, self.eps = TextEncoder(), Denoiser(4, T, context_dim=32)

    def forward(self, z, t, ids, mask):
        return self.eps(z, t, self.tau(ids), mask)


pixels, labels, train, val, test = load_digit_splits()
held = np.concatenate([val, test])
judge = Judge(pixels, labels, train)
sched = Schedule(linear_betas(1000))
ae = Autoencoder(4, 4)
ae.load_state_dict(torch.load("autoencoders.pt")[4])
ae.eval()
with torch.no_grad():
    raw, _ = ae.encode(as_images(pixels[train]))
first = raw[torch.randperm(len(train), generator=torch.Generator().manual_seed(0))[:128]]
scale = 1 / float(first.std())
data, train_labels = raw * scale, labels[train]


def prompts_for(idx, g):
    """One random template per example; one in ten replaced by the empty prompt."""
    pick = torch.randint(0, len(TEMPLATES), (len(idx),), generator=g)
    drop = torch.rand(len(idx), generator=g) < 0.1
    texts = ["" if d else TEMPLATES[k].format(NAMES[train_labels[i]]) for i, k, d in zip(idx.tolist(), pick.tolist(), drop.tolist())]
    return tokenize(texts)


torch.manual_seed(1)                         # initial weights of the text encoder and the network
model = Conditional(sched.T)
model.load_state_dict(train_denoiser(model, sched, data, steps=16000, seed=1, prompts=prompts_for))
model.eval()
blocks = [b.attn for b in model.eps.blocks]
KEEP = (1000, 500, 100, 10)


@torch.no_grad()
def generate(texts, seed, S=100):
    """DDIM (eta = 0) as in ldm_core, recording each block's attention at the steps in KEEP."""
    ids, mask = tokenize(texts)
    z = torch.randn((len(texts), 4, 2, 2), generator=torch.Generator().manual_seed(seed))
    times = [round(sched.T * (S - i) / S) for i in range(S)] + [0]
    attention = {}
    for t, prev in zip(times[:-1], times[1:]):
        a, a_prev = float(sched.alpha_bar[t]), float(sched.alpha_bar[prev])
        eps = model(z, torch.full((len(texts),), t), ids, mask)
        if t in KEEP:
            attention[t] = [b.last.clone() for b in blocks]          # each (n, 4 positions, 3 words)
        z0 = (z - (1 - a) ** 0.5 * eps) / a ** 0.5
        z = a_prev ** 0.5 * z0 + (1 - a_prev) ** 0.5 * eps
    return as_pixels(ae.decoder(z / scale)), attention


print("40 samples per prompt; the share the classifier reads as the digit the prompt names")
print("  template              " + "  ".join(f"{d:>5}" for d in range(10)) + "   all")
saved = {}
for k, template in enumerate(TEMPLATES):
    texts = [template.format(NAMES[d]) for d in range(10) for _ in range(40)]
    images, attention = generate(texts, seed=20 + k)
    read = judge.digits(images).reshape(10, 40)
    agree = (read == np.arange(10)[:, None]).mean(1)
    print(f"  {template.format('<digit>'):<20}  " + "  ".join(f"{v:5.2f}" for v in agree) + f"  {agree.mean():5.3f}")
    for d in range(10):
        rows = slice(40 * d, 40 * d + 40)
        saved[f"{k}:{d}"] = {
            "agree": round(float(agree[d]), 3),
            "samples": [rounded(v, 2) for v in images[rows][:6]],
            "attention": {str(t): [rounded(att[rows].mean(0), 3) for att in attention[t]] for t in KEEP},
        }

images, _ = generate([""] * len(held), seed=30)
fd = judge.frechet(images, pixels[held])
counts = np.bincount(judge.digits(images), minlength=10)
print(f"\nempty prompt, {len(held)} samples: Frechet {fd:.2f}; digits read 0-9: {counts.tolist()}")

example = saved["2:7"]["attention"]["500"][0]
print("\n'the digit seven', step 500, block 1: attention of each latent position, averaged over 40 samples")
for p, row in enumerate(example):
    print(f"  position {p + 1}:  " + "   ".join(f"{w} {v:.3f}" for w, v in zip(["the", "digit", "seven"], row)))
with torch.no_grad():
    table = model.tau.words.weight
    cos = torch.nn.functional.cosine_similarity(table[None, 6:], table[6:, None], dim=-1)
off = cos[~torch.eye(10, dtype=torch.bool)]
print(f"\nword vectors of the ten digit names: cosine similarity between different names {off.min():.2f} to {off.max():.2f}")
with open("conditional.json", "w") as out:
    json.dump({"templates": TEMPLATES, "names": NAMES, "keep": list(KEEP), "runs": saved, "empty_fd": round(fd, 2),
               "empty_counts": counts.tolist(), "empty_samples": [rounded(v, 2) for v in images[:12]]}, out, separators=(",", ":"))
print("saved conditional.json")
