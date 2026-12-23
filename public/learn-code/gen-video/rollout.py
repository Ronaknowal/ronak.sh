"""Make a clip longer than anything seen in training: keep the last 4 frames, draw 4 more, repeat.

The first 4 frames are real and held out. The digit's path is known, so every drawn frame can be compared
with the true one: how far off is the digit's place, and how different is its drawing?
Reads runs/, writes rollout.json.
"""
import json

import torch

from clip_core import FRAMES, HIGH, ROOM, WIDE, load_split, make_clips, sample
from train_clips import build

LONG, KEEP = 204, 4
LOST = 0.213                                            # two people's drawings of a digit differ by this much (clip_metrics.py)
_, (digits, labels) = load_split()
digits, labels = digits[:100], labels[:100]
n = len(digits)
g = torch.Generator().manual_seed(21)
truth, places = make_clips(digits, frames=LONG, generator=g)
noises = [torch.randn(n, FRAMES, HIGH, WIDE, generator=g) for _ in range((LONG - KEEP) // KEEP)]
# the digit drawn at each of the 5 places it can have
stamps = torch.stack([make_clips(digits, frames=1, start=torch.full((n,), s))[0][:, 0] for s in range(ROOM + 1)], 1)


def errors(clips):
    """Per frame: distance to the true place in pixels, RMS difference to the true drawing at the best place,
    and the share of clips whose drawing is lost, that is, differs by more than LOST. Last, the difference of
    every single clip, (n, frames)."""
    gap = ((clips[:, :, None] - stamps[:, None]) / 2).square().mean((-1, -2))      # (n, frames, 5)
    best = gap.min(-1)
    off = (best.indices - places).abs().float()
    look = best.values.sqrt()
    return off.mean(0), look.mean(0), (look > LOST).float().mean(0), look


def extend(net, level):
    clip = truth[:, :KEEP]
    for z in noises:
        clip = torch.cat([clip, sample(net, z, labels, given=clip[:, -KEEP:], level=level)[:, KEEP:]], 1)
    return clip


METHODS = {"trained on a clean past": ("clean_past", 1.0),
           "free levels, past clean": ("free_levels", 1.0),
           "free levels, past at t = 0.9": ("free_levels", 0.9),
           "free levels, past at t = 0.7": ("free_levels", 0.7)}
out, shares, typical = {"methods": {}, "shown": {}}, [], []
at = [4, 24, 44, 84, 124, 200]                                  # first frame of a drawn group, counted from 0
hold = torch.cat([truth[:, :KEEP], truth[:, KEEP - 1:KEEP].expand(-1, LONG - KEEP, -1, -1)], 1)
tell = lambda name, off, look: print(f"{name:<40}" + "".join(f"{float(off[a:a + 4].mean()):>7.2f}" for a in at) + "   " + "".join(f"{float(look[a:a + 4].mean()):>7.3f}" for a in at), flush=True)
print(f"{'mean over the 4 frames that start at frame':<40}" + "".join(f"{a + 1:>7}" for a in at) + "   " + "".join(f"{a + 1:>7}" for a in at))
print(f"{'':<40}{'pixels from the true place':>42}   {'difference of the drawing':>42}")
tell("no model: hold the last real frame", *errors(hold)[:2])
for name, (key, level) in METHODS.items():
    runs = []
    for seed in (1, 2, 3):
        net = build(key)
        net.load_state_dict(torch.load(f"runs/{key}-{seed}.pt")["net"])
        clip = extend(net, level)
        off, look, lost, each = errors(clip)
        shares.append((f"{name}, seed {seed}", lost))
        groups = torch.stack([each[:, a:a + 4].mean(1) for a in at], 1)             # one number per clip and group
        typical.append((f"{name}, seed {seed}", groups.quantile(0.5, 0), (groups[:, -1] > groups[:, 0]).float().mean()))
        tell(f"{name}, seed {seed}", off, look)
        runs.append({"place": [round(float(v), 3) for v in off], "look": [round(float(v), 4) for v in look], "lost": [round(float(v), 3) for v in lost]})
        if seed == 1:
            out["shown"][name] = ["".join(f"{v:x}" for v in ((clip[i, ::25] + 1) * 7.5).round().int().reshape(-1).tolist()) for i in (0, 1, 2)]
    out["methods"][name] = runs
out["shown"]["truth"] = ["".join(f"{v:x}" for v in ((truth[i, ::25] + 1) * 7.5).round().int().reshape(-1).tolist()) for i in (0, 1, 2)]
hold_off, hold_look, hold_lost, _ = errors(hold)
out["hold"] = {"place": [round(float(v), 3) for v in hold_off], "look": [round(float(v), 4) for v in hold_look], "lost": [round(float(v), 3) for v in hold_lost]}
print(f"\n{'share of clips whose drawing is lost':<40}" + "".join(f"{a + 1:>7}" for a in at))
for name, lost in shares:
    print(f"{name:<40}" + "".join(f"{float(lost[a:a + 4].mean()):>7.2f}" for a in at))
print(f"\n{'difference of the drawing, middle clip':<40}" + "".join(f"{a + 1:>7}" for a in at) + "   clips worse at 201 than at 5")
for name, middle, worse in typical:
    print(f"{name:<40}" + "".join(f"{float(v):>7.3f}" for v in middle) + f"{float(worse):>10.2f}")
with open("rollout.json", "w") as file:
    json.dump(out, file, separators=(",", ":"))
