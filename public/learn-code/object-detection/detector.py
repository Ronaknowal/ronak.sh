"""A small detector for the trays: one network, three assignment rules.

    python detector.py one-to-one 0            train seed 0 on training set A and save models/one-to-one-A-0.pt
    python detector.py one-to-many 2 --set B
    python detector.py no-class-cost 0         one-to-one, with the class left out of the matching cost
    python detector.py one-to-one 0 --short    30 steps on 64 scenes, to see that it runs

Uses a graphics card when there is one. Only the line that calls the assignment rule differs between the rules.
"""
import argparse
import os
import time

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from assign import PLACES, SIDE, STRIDE, one_to_many, one_to_one, pair_cost
from boxes import iou_giou
from trays import make

RULES = ("one-to-many", "one-to-one", "no-class-cost")
TRAINING_SEED = {"A": 1, "B": 4}
SCENES, STEPS, BATCH, RATE, START = 3000, 2000, 32, 2e-3, .01


def layer(i, o, stride=1):
    return nn.Sequential(nn.Conv2d(i, o, 3, stride, 1, bias=False), nn.BatchNorm2d(o), nn.ReLU(True))


class Detector(nn.Module):
    """Picture -> 3 class scores and 4 side distances at 16 x 16 + 8 x 8 places."""

    def __init__(self, width=64):
        super().__init__()
        w = width
        self.fine = nn.Sequential(layer(3, 16, 2), layer(16, 32, 2), layer(32, 32), layer(32, w, 2), layer(w, w), layer(w, w))
        self.coarse = nn.Sequential(layer(w, w, 2), layer(w, w), layer(w, w))
        self.side = nn.Conv2d(w, w, 1)
        self.classes = nn.Sequential(layer(w, w), layer(w, w), nn.Conv2d(w, 3, 1))
        self.distances = nn.Sequential(layer(w, w), layer(w, w), nn.Conv2d(w, 4, 1))
        nn.init.constant_(self.classes[-1].bias, -float(np.log((1 - START) / START)))
        self.register_buffer("places", torch.tensor(PLACES, dtype=torch.float32), persistent=False)
        self.register_buffer("stride", torch.tensor(STRIDE, dtype=torch.float32), persistent=False)

    def forward(self, pictures):
        """pictures: uint8 [N, 3, 128, 128]. Returns logits [N, 320, 3] and boxes [N, 320, 4]."""
        fine = self.fine(pictures.float() / 127.5 - 1)
        coarse = self.coarse(fine)
        grids = [self.side(fine) + F.interpolate(coarse, scale_factor=2), coarse]
        flat = lambda head: torch.cat([head(g).flatten(2).transpose(1, 2) for g in grids], 1)
        d = flat(self.distances).clamp(-6, 3).exp() * 2 * self.stride[None, :, None]  # l, t, r, b in pixels
        return flat(self.classes), torch.cat([self.places - d[..., :2], self.places + d[..., 2:]], -1)


def owners(rule, logits, predicted, boxes, kinds, number):
    """For each picture and place, the index of the object it learns, or -1."""
    if rule == "one-to-many":
        found = [one_to_many(b[:n]) for b, n in zip(boxes.cpu().numpy(), number)]
    else:
        weight = 0. if rule == "no-class-cost" else 2.
        kind = kinds.clamp(min=0)[:, None, :].expand(-1, logits.shape[1], -1)
        p = logits.gather(2, kind)  # the score each place gives to each object's own class
        cost = pair_cost(p, predicted, boxes, weight).cpu().numpy()
        found = [one_to_one(c[:, :n]) for c, n in zip(cost, number)]
    return torch.as_tensor(np.stack(found), device=boxes.device)


def loss_of(logits, predicted, boxes, kinds, owner):
    """Focal loss over every output and a box loss at the positives, both divided by the number of positives."""
    n, i = torch.nonzero(owner >= 0, as_tuple=True)
    j = owner[n, i]
    target = torch.zeros_like(logits)
    target[n, i, kinds[n, j]] = 1
    p = logits.sigmoid()
    right = p * target + (1 - p) * (1 - target)
    weight = .25 * target + .75 * (1 - target)
    entropy = F.binary_cross_entropy_with_logits(logits, target, reduction="none")
    classes = (weight * (1 - right) ** 2 * entropy).sum()
    a, b = predicted[n, i], boxes[n, j]
    sides = (2 * (1 - iou_giou(a, b)[1]) + (a - b).abs().sum(-1) / SIDE).sum()
    return (classes + sides) / max(len(n), 1)


def packed(boxes, kinds):
    """Lists of different lengths as one block, padded with a dummy box and class -1."""
    most = max(len(b) for b in boxes)
    b = np.tile(np.array([0, 0, 1, 1], np.float32), (len(boxes), most, 1))
    k = np.full((len(boxes), most), -1)
    for i in range(len(boxes)):
        b[i, :len(boxes[i])], k[i, :len(kinds[i])] = boxes[i], kinds[i]
    return torch.tensor(b), torch.tensor(k), np.array([len(q) for q in boxes])


def cached(name, n, seed, **options):
    """Scenes are slow to draw, so keep them in a file."""
    path = f"trays-{name}.npz"
    if not os.path.exists(path):
        x, b, k = make(n, seed, **options)
        np.savez(path, x=x, b=np.concatenate(b), k=np.concatenate(k), cut=np.cumsum([len(q) for q in b])[:-1])
    z = np.load(path)
    x = torch.from_numpy(z["x"]).permute(0, 3, 1, 2)
    return x, np.split(z["b"], z["cut"]), np.split(z["k"], z["cut"])


@torch.no_grad()
def detect(model, pictures, most=300):
    """The 'most' best (place, class) pairs of every picture as scores, classes, boxes. No suppression."""
    model.eval()
    device, out = next(model.parameters()).device, []
    for start in range(0, len(pictures), 100):
        logits, boxes = model(pictures[start:start + 100].to(device))
        scores, index = logits.sigmoid().flatten(1).topk(most)
        for s, i, b in zip(scores.cpu().numpy(), index.cpu().numpy(), boxes.cpu().numpy()):
            out.append((s, i % 3, b[i // 3]))
    return out


def load(path):
    model = Detector()
    model.load_state_dict({k: v.float() if v.is_floating_point() else v for k, v in torch.load(path, map_location="cpu").items()})
    return model


def train(rule, seed, data, steps, device):
    pictures, boxes, kinds = data
    boxes, kinds, number = packed(boxes, kinds)
    pictures, boxes, kinds = pictures.to(device), boxes.to(device), kinds.to(device)
    torch.manual_seed(seed)
    model = Detector().to(device)
    optimiser = torch.optim.AdamW(model.parameters(), RATE, weight_decay=1e-4)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimiser, RATE, total_steps=steps, pct_start=.1)
    rng, order, total, began = np.random.default_rng(seed), [], 0., time.time()
    for step in range(1, steps + 1):
        if len(order) < BATCH:
            order = rng.permutation(len(pictures)).tolist()
        pick = [order.pop() for _ in range(BATCH)]
        x, b = pictures[pick], boxes[pick]
        if rng.random() < .5:  # mirror left to right
            x, b = x.flip(3), torch.stack([SIDE - b[..., 2], b[..., 1], SIDE - b[..., 0], b[..., 3]], -1)
        if rng.random() < .5:  # and top to bottom
            x, b = x.flip(2), torch.stack([b[..., 0], SIDE - b[..., 3], b[..., 2], SIDE - b[..., 1]], -1)
        logits, predicted = model(x)
        owner = owners(rule, logits.detach(), predicted.detach(), b, kinds[pick], number[pick])  # the only difference
        loss = loss_of(logits, predicted, b, kinds[pick], owner)
        optimiser.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 5.)
        optimiser.step()
        schedule.step()
        total += loss.detach()
        if step % max(steps // 4, 1) == 0:
            print(f"  step {step}: mean loss {float(total) / max(steps // 4, 1):.3f}, {time.time() - began:.0f} s", flush=True)
            total = 0.
    return model


if __name__ == "__main__":
    ask = argparse.ArgumentParser()
    ask.add_argument("rule", choices=RULES)
    ask.add_argument("seed", type=int)
    ask.add_argument("--set", choices="AB", default="A")
    ask.add_argument("--short", action="store_true")
    a = ask.parse_args()
    torch.set_num_threads(4)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(.6)
    data = cached("short", 64, 9) if a.short else cached(a.set, SCENES, TRAINING_SEED[a.set])
    print(f"{a.rule}, training set {a.set}, seed {a.seed}, on {device}, "
          f"{sum(p.numel() for p in Detector().parameters()):,} parameters")
    model = train(a.rule, a.seed, data, 30 if a.short else STEPS, device)
    if not a.short:
        os.makedirs("models", exist_ok=True)
        path = f"models/{a.rule}-{a.set}-{a.seed}.pt"
        torch.save({k: v.half() if v.is_floating_point() else v for k, v in model.cpu().state_dict().items()}, path)
        print("saved", path)
