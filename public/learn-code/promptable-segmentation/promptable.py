"""A very small promptable model: a picture encoder that runs once, and a light part that runs per prompt.
It copies the plan of SAM, not its size, its data or its abilities.

    python promptable.py three 1            train arm "three", run 0 (minutes on a graphics card)
    python promptable.py one 1 200          a short trial with 200 steps
"""
import math
import os
import sys
import time

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

import cups

device = "cuda" if torch.cuda.is_available() else "cpu"
WANTED, NOT_WANTED, CORNER_1, CORNER_2, EMPTY = range(5)      # kinds of prompt point


def block(a, b, stride=1):
    return nn.Sequential(nn.Conv2d(a, b, 3, stride, 1), nn.GroupNorm(8, b), nn.GELU())


class Encoder(nn.Module):
    """Picture -> 16 x 16 places with 64 numbers each, and a finer 32 x 32 copy with 32 numbers."""
    def __init__(self):
        super().__init__()
        self.a = nn.Sequential(block(3, 32), block(32, 32, 2), block(32, 32))        # 32 x 32
        self.b = nn.Sequential(block(32, 64, 2), block(64, 64))                      # 16 x 16
        self.c = nn.Sequential(block(64, 96, 2), block(96, 96), block(96, 96))       # 8 x 8
        self.join = nn.Conv2d(64 + 96, 64, 1)

    def forward(self, picture):
        fine = self.a(picture)
        middle = self.b(fine)
        wide = F.interpolate(self.c(middle), scale_factor=2, mode="bilinear", align_corners=False)
        return self.join(torch.cat([middle, wide], 1)), fine


class Exchange(nn.Module):
    """One round: tokens talk, tokens read the picture, the picture reads the tokens."""
    def __init__(self, d=64, heads=4):
        super().__init__()
        self.talk, self.read, self.back = (nn.MultiheadAttention(d, heads, batch_first=True) for _ in range(3))
        self.think = nn.Sequential(nn.Linear(d, 2 * d), nn.GELU(), nn.Linear(2 * d, d))
        self.norms = nn.ModuleList(nn.LayerNorm(d) for _ in range(5))

    def forward(self, tokens, places, where, unused):
        x = self.norms[0](tokens)
        tokens = tokens + self.talk(x, x, x, key_padding_mask=unused, need_weights=False)[0]
        x = self.norms[1](places)
        tokens = tokens + self.read(self.norms[2](tokens), x + where, x, need_weights=False)[0]
        tokens = tokens + self.think(self.norms[3](tokens))
        x = self.norms[4](tokens)
        places = places + self.back(places + where, x, x, key_padding_mask=unused, need_weights=False)[0]
        return tokens, places


class Promptable(nn.Module):
    def __init__(self, d=64):
        super().__init__()
        self.encoder = Encoder()
        self.register_buffer("waves", torch.randn(2, d // 2))
        self.kind = nn.Embedding(5, d)
        self.outputs = nn.Parameter(torch.randn(5, d) * .02)       # one score token, four mask tokens
        self.earlier = nn.Sequential(block(1, 16, 2), nn.Conv2d(16, d, 1))
        self.no_earlier = nn.Parameter(torch.zeros(1, d, 1, 1))
        self.rounds = nn.ModuleList([Exchange(d), Exchange(d)])
        self.grow = nn.ConvTranspose2d(d, 32, 2, 2)
        self.mix = nn.Sequential(block(64, 32), nn.Conv2d(32, 32, 1))
        self.weights = nn.Sequential(nn.Linear(d, d), nn.GELU(), nn.Linear(d, 33))
        self.score = nn.Sequential(nn.Linear(d, d), nn.GELU(), nn.Linear(d, 4))

    def code(self, xy):
        """Waves of several lengths for a position given in edge coordinates, 0 to 64."""
        turns = 2 * math.pi * (xy / cups.SIDE * 2 - 1) @ self.waves
        return torch.cat([turns.sin(), turns.cos()], -1)

    def answer(self, features, xy, kinds, earlier=None):
        """features from the encoder (repeated per prompt); xy (P, points, 2); kinds (P, points).
        Returns four masks as logits at 32 x 32 and at 64 x 64, and four guesses of their IoU."""
        coarse, fine = features
        P, d = len(xy), coarse.shape[1]
        coarse = coarse + (self.no_earlier if earlier is None else self.earlier(earlier))
        middle = (torch.arange(16, device=xy.device) + .5) * 4
        grid = torch.stack(torch.meshgrid(middle, middle, indexing="xy"), -1).reshape(-1, 2)
        where = self.code(grid)[None]
        prompt = self.code(xy) + self.kind(kinds)
        tokens = torch.cat([self.outputs.expand(P, -1, -1), prompt], 1)
        unused = torch.cat([torch.zeros(P, 5, dtype=torch.bool, device=xy.device), kinds == EMPTY], 1)
        places = coarse.flatten(2).transpose(1, 2)
        for one_round in self.rounds:
            tokens, places = one_round(tokens, places, where, unused)
        places = self.grow(places.transpose(1, 2).reshape(P, d, 16, 16))
        pixels = self.mix(torch.cat([places, fine], 1))                       # 32 numbers per place, 32 x 32
        w = self.weights(tokens[:, 1:5])                                      # each token becomes weights
        small = torch.einsum("pmc,pchw->pmhw", w[..., :32], pixels) + w[..., 32:, None]
        return small, F.interpolate(small, scale_factor=2, mode="bilinear", align_corners=False), self.score(tokens[:, 0])


def mask_loss(logits, truth):
    """20 x focal loss + Dice loss, for each prompt and each mask on its own."""
    truth = truth[:, None].expand_as(logits).float()
    bce = F.binary_cross_entropy_with_logits(logits, truth, reduction="none")
    p = logits.sigmoid()
    right = p * truth + (1 - p) * (1 - truth)
    focal = ((.25 * truth + .75 * (1 - truth)) * (1 - right) ** 2 * bce).mean((2, 3))
    dice = 1 - (2 * (p * truth).sum((2, 3)) + 1) / (p.sum((2, 3)) + truth.sum((2, 3)) + 1)
    return 20 * focal + dice


def mask_iou(marked, truth):
    truth = truth[:, None]
    return (marked & truth).sum((2, 3)) / (marked | truth).sum((2, 3)).clamp(min=1)


def outputs_in_use(arm, first_click):
    """Arm "one" always uses output 0. Arm "three" answers a first click with outputs 1 to 3."""
    return [1, 2, 3] if arm == "three" and first_click else [0]


def prompt_loss(small, logits, guess, truth, use):
    """Only the closest mask is corrected; every shown mask teaches the score."""
    losses = mask_loss(logits[:, use], truth)
    with torch.no_grad():
        real = mask_iou(logits[:, use] > 0, truth)
    score = ((guess[:, use] - real) ** 2).mean(1)
    handed = guess[:, use].argmax(1)                                          # the model's own pick
    rows = torch.arange(len(truth), device=truth.device)
    chosen = torch.tensor(use, device=truth.device)[handed]
    return losses.min(1).values.mean() + score.mean(), small[rows, chosen], logits[rows, chosen] > 0


def correction(marked, truth, generator):
    """A new click in the larger kind of mistake: wanted if something is missing, not wanted if too much is marked."""
    missing, extra = truth & ~marked, marked & ~truth
    add = missing.sum((1, 2)) >= extra.sum((1, 2))
    area = torch.where(add[:, None, None], missing, extra).flatten(1).float()
    nothing_wrong = area.sum(1) == 0
    area = torch.where(nothing_wrong[:, None], truth.flatten(1).float(), area)
    spot = torch.multinomial(area, 1, generator=generator)[:, 0]
    xy = torch.stack([spot % cups.SIDE, spot // cups.SIDE], 1) + .5
    return xy.float(), torch.where(add | nothing_wrong, WANTED, NOT_WANTED)


class Tables:
    """A whole set of drawn tables, ready for training."""
    def __init__(self, seed, count):
        drawn = [cups.table(seed, i) for i in range(count)]
        most = max(int(ids.max()) for _, ids, _ in drawn)
        self.pictures = torch.from_numpy(np.stack([p for p, _, _ in drawn])).permute(0, 3, 1, 2)
        self.ids = torch.from_numpy(np.stack([ids for _, ids, _ in drawn])).to(torch.uint8)
        # Parts of one object have following numbers: the mask of part p and all inside it is p .. last[p].
        self.first, self.last = torch.zeros(count, most + 1, dtype=torch.long), torch.zeros(count, most + 1, dtype=torch.long)
        self.parts = torch.zeros(count, dtype=torch.long)
        for n, (_, _, objects) in enumerate(drawn):
            for _, members in objects:
                self.first[n, members], self.last[n, members] = members[0], members[-1]
                self.parts[n] = members[-1]

    def to(self, where):
        for name in ("pictures", "ids", "first", "last", "parts"):
            setattr(self, name, getattr(self, name).to(where))
        return self

    def prompts(self, chosen, each, generator):
        """For every chosen picture: a pixel in a random part, and only then a wish from the valid list."""
        rows = chosen.repeat_interleave(each)
        draw = lambda: torch.rand(len(rows), generator=generator, device=rows.device)
        part = 1 + (draw() * self.parts[rows]).long()
        ids = self.ids[rows].long()
        spot = torch.multinomial((ids == part[:, None, None]).flatten(1).float(), 1, generator=generator)[:, 0]
        xy = torch.stack([spot % cups.SIDE, spot // cups.SIDE], 1) + .5
        first, last = self.first[rows, part], self.last[rows, part]
        start = part - (draw() * (part - first + 1)).long()                   # equal chance for each valid mask
        truth = (ids >= start[:, None, None]) & (ids <= last[:, None, None])
        return rows, xy.float(), truth


def box_of(truth):
    """Corners (x1, y1), (x2, y2) in edge coordinates."""
    columns, rows = truth.any(1), truth.any(2)
    n = torch.arange(cups.SIDE, device=truth.device)
    low = lambda a: torch.where(a, n, cups.SIDE).min(1).values
    high = lambda a: torch.where(a, n + 1, 0).max(1).values
    return torch.stack([low(columns), low(rows), high(columns), high(rows)], 1).float().reshape(-1, 2, 2)


def normal(pictures):
    return pictures.float() / 127.5 - 1


def repeated(features, each):
    return tuple(f.repeat_interleave(each, 0) for f in features)


def train(arm, run, steps=1500, batch=64, each=4, pictures=4000, log=print):
    torch.manual_seed(run)
    data = Tables(20 + run, pictures).to(device)
    model = Promptable().to(device)
    log(f"arm {arm}, run {run}, {sum(p.numel() for p in model.parameters()):,} numbers, {device}")
    choose = torch.Generator(device).manual_seed(1000 + run)                  # the same pictures, clicks and wishes
    correct = torch.Generator(device).manual_seed(2000 + run)                 # for both arms
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=.01)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, 1e-3, total_steps=steps)
    begun, total = time.time(), 0.
    for step in range(1, steps + 1):
        chosen = torch.randint(pictures, (batch,), generator=choose, device=device)
        rows, click, truth = data.prompts(chosen, each, choose)
        features = repeated(model.encoder(normal(data.pictures[chosen])), each)
        as_box = torch.rand(len(rows), generator=choose, device=device) < .5
        jitter = torch.randn(len(rows), 2, 2, generator=choose, device=device)
        loss = 0.
        for boxes in (False, True):                                           # clicks first, then boxes
            mine = as_box if boxes else ~as_box
            if not mine.any():
                continue
            if boxes:
                corners = box_of(truth[mine])
                sides = (corners[:, 1:] - corners[:, :1])
                xy = (corners + jitter[mine] * .05 * sides).clamp(0, cups.SIDE)
                kinds = torch.tensor([[CORNER_1, CORNER_2]], device=device).expand(len(xy), -1)
            else:
                xy, kinds = click[mine][:, None], torch.full((int(mine.sum()), 1), WANTED, device=device)
            f = tuple(a[mine] for a in features)
            use = outputs_in_use(arm, not boxes)
            part_loss, earlier, marked = prompt_loss(*model.answer(f, xy, kinds), truth[mine], use)
            new, kind = correction(marked, truth[mine], correct)
            again = model.answer(f, torch.cat([xy, new[:, None]], 1), torch.cat([kinds, kind[:, None]], 1), earlier[:, None].detach())
            loss = loss + (part_loss + prompt_loss(*again, truth[mine], [0])[0]) * mine.float().mean() / 2
        optimizer.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.)
        optimizer.step()
        schedule.step()
        total += loss.item() if step % 50 == 0 else 0.
        if step % 250 == 0 or step == steps:
            log(f"step {step:5}  loss {total / 5:.3f}  {time.time() - begun:.0f} s")
            total = 0.
    return model


def save(model, path):
    torch.save(model.state_dict(), path + ".part")                            # a stopped job leaves no half file
    os.replace(path + ".part", path)


def load(path):
    model = Promptable()
    model.load_state_dict(torch.load(path, map_location="cpu", weights_only=True))
    return model.to(device).eval()


if __name__ == "__main__":
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(.6)
    arm, run = sys.argv[1], int(sys.argv[2])
    if arm not in ("one", "three"):
        sys.exit("the arm must be one or three")
    steps = int(sys.argv[3]) if len(sys.argv) > 3 else 1500
    pictures = 4000 if steps >= 1000 else 200
    save(train(arm, run, steps, pictures=pictures), f"{arm}-{run}.pt")
