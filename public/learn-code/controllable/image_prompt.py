"""An image as a prompt: a small IP-Adapter around the locked base model.

The frozen image encoder is the 64-unit digit reader of ldm_core.Judge. Its features of a
reference image become 4 tokens (a linear layer and a LayerNorm). Every cross-attention layer
of the base model keeps its text keys and values and gets a second pair for the image tokens:

    out(softmax(Q K^T / sqrt(d)) V + scale * softmax(Q K'^T / sqrt(d)) V')

Only the projection and the K', V' matrices are trained, each image being its own prompt. For
comparison, `shared` feeds the image tokens to the frozen text keys and values instead (the
paper's "simple adapter"). Writes image_prompt.json.
"""
import json
import math

import numpy as np
import torch
from torch import nn

from control_core import NAMES, UNet, iou, predictor, sample, stroke_map, train
from ldm_core import Judge, Schedule, as_images, as_pixels, linear_betas, load_digit_splits, rounded

torch.set_num_threads(1)


class Decoupled(nn.Module):
    """A frozen text cross-attention layer plus a trainable image branch with the same queries."""

    def __init__(self, text, adapter, shared):
        super().__init__()
        self.text, self.shared = text, shared
        self.adapter = [adapter]                                    # in a list: not a submodule here
        self.k, self.v = nn.Linear(32, text.d, bias=False), nn.Linear(32, text.d, bias=False)
        self.k.load_state_dict(text.k.state_dict())                 # K', V' start as copies of K, V
        self.v.load_state_dict(text.v.state_dict())

    def forward(self, h, words, mask):
        tokens, scale, a = self.adapter[0].tokens, self.adapter[0].scale, self.text
        rows = h.flatten(2).transpose(1, 2)
        q = a.q(rows)
        if self.shared:
            words = torch.cat([words, scale * tokens], 1)
            mask = torch.cat([mask, torch.ones(tokens.shape[:2], dtype=torch.bool)], 1)
        scores = (q @ a.k(words).transpose(1, 2) / math.sqrt(a.d)).masked_fill(~mask[:, None], float("-inf"))
        read = scores.softmax(-1) @ a.v(words)
        if not self.shared:
            weights = (q @ self.k(tokens).transpose(1, 2) / math.sqrt(a.d)).softmax(-1)
            read = read + scale * (weights @ self.v(tokens))
        return h + a.out(read).transpose(1, 2).reshape(h.shape)


class ImagePrompt(nn.Module):
    """Installs the image branch in every cross-attention layer of a locked base model."""

    def __init__(self, base, shared=False):
        super().__init__()
        self.shared = shared
        self.project, self.norm = nn.Linear(64, 4 * 32), nn.LayerNorm(32)
        self.layers = nn.ModuleList()
        for block in (base.encoder.block2, base.encoder.middle, base.up2):
            block.attn = Decoupled(block.attn, self, shared)
            self.layers.append(block.attn)

    def trained(self):
        new = [] if self.shared else [p for l in self.layers for m in (l.k, l.v) for p in m.parameters()]
        return [*self.project.parameters(), *self.norm.parameters(), *new]

    def predictor(self, base):
        def eps(x, t, ids, mask, c, w=1.0):
            self.tokens, self.scale = self.norm(self.project(c).view(len(c), 4, 32)), w
            return base(x, t, ids, mask)
        return eps


pixels, labels, train_idx, val, test = load_digit_splits()
held = np.concatenate([val, test])
images, digits = as_images(pixels), torch.tensor(labels)
sched, judge = Schedule(linear_betas(1000)), Judge(pixels, labels, train_idx)
raw = judge.features(pixels)
size = raw[train_idx].std()
features = torch.tensor(raw / size, dtype=torch.float32)
asked, maps = digits[held], stroke_map(images[held])
wrong = (asked + 5) % 10
SHOW = [int((asked == d).nonzero()[1]) for d in (0, 2, 3, 4, 7, 8)]


def likeness(p, q):
    """Cosine similarity of the reader's features, row by row."""
    a, b = judge.features(p), judge.features(q)
    return float(((a * b).sum(1) / np.linalg.norm(a, axis=1) / np.linalg.norm(b, axis=1).clip(1e-9)).mean())


def judged(x):
    p = as_pixels(x)
    read = torch.tensor(judge.digits(p))
    return {"like": likeness(p, pixels[held]), "overlap": float(iou(stroke_map(x), maps).mean()),
            "ref": float((read == asked).float().mean()), "wrong": float((read == wrong).float().mean()),
            "frechet": judge.frechet(p, pixels[held])}


def show(name, r):
    print(f"{name:<34}{r['like']:9.3f}{r['overlap']:9.3f}{r['ref']:12.3f}{r['wrong']:11.3f}{r['frechet']:10.2f}", flush=True)


def fresh_base():
    base = UNet()
    base.load_state_dict(torch.load("base.pt"))
    return base.requires_grad_(False)


named, clash, empty = [[f"a {NAMES[d]}" for d in v.tolist()] for v in (asked, wrong)] + [[""] * len(held)]
g = torch.Generator().manual_seed(3)
partner = [next(j for j in torch.randperm(len(held), generator=g).tolist() if j != i and asked[j] == asked[i]) for i in range(len(held))]
print(f"{'':<34}{'feature':>9}{'stroke':>9}{'read as':>12}{'read as':>11}\n{'':<34}{'likeness':>9}{'overlap':>9}{'reference':>12}{'ref. + 5':>11}{'Frechet':>10}")
show("another real image, same digit", judged(images[held][partner]))
show("base, prompt names the digit", judged(sample(predictor(fresh_base()), sched, named, seed=30)))
show("base, empty prompt", judged(sample(predictor(fresh_base()), sched, empty, seed=30)))

out = {"references": [rounded(pixels[held][i], 2) for i in SHOW], "digits": asked[SHOW].tolist(), "wrong": wrong[SHOW].tolist(), "runs": {}}
for shared in (False, True):
    for seed in (1, 2, 3):
        torch.manual_seed(seed)
        base = fresh_base()
        adapter = ImagePrompt(base, shared)
        params = adapter.trained()
        for p in params:
            p.requires_grad_(True)
        eps = adapter.predictor(base)
        gd = torch.Generator().manual_seed(200 + seed)

        def dropped(x, t, ids, mask, c):                            # one image prompt in ten is zeroed
            return eps(x, t, ids, mask, c * (torch.rand(len(c), 1, generator=gd) >= 0.1).float())

        train(dropped, params, sched, images[train_idx], digits[train_idx], steps=1500, seed=seed, drop=0.3,
              maps=features[train_idx])
        kind = "shared" if shared else "decoupled"
        if seed == 1:
            print(f"\n{kind}: {sum(p.numel() for p in params):,} trained weights")
        c = features[held]
        show(f"seed {seed}, empty prompt, scale 1", judged(sample(eps, sched, empty, c, seed=30)))
        for w in ((0, 0.25, 0.5, 0.75, 1, 1.5) if seed == 1 else (0.5, 1)):
            x = sample(eps, sched, clash, c, w=w, seed=30)
            r = judged(x)
            show(f"seed {seed}, prompt ref. + 5, scale {w}", r)
            if seed == 1 and not shared:
                out["runs"][str(w)] = {**{k: round(v, 2 if k == "frechet" else 3) for k, v in r.items()}, "pictures": [rounded(v, 2) for v in as_pixels(x)[SHOW]]}
with open("image_prompt.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("saved image_prompt.json")
