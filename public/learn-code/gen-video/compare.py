"""Clips from the networks that had the same training budget, next to real held-out clips.

Every network draws 540 clips, one for the class of every held-out digit, from the same starting noise,
in 40 Euler steps. A frame network can also start all eight frames from one noise picture.
Reads runs/ and judges.pt, writes compare.json.
"""
import json

import torch

from clip_core import FRAMES, HIGH, WIDE, load_split, make_clips, motion_scores, sample
from judges import frame_features, frechet, load_judges, named_digit
from train_clips import build

frame, motion = load_judges()
(old_digits, old_labels), (digits, labels) = load_split()
n = len(digits)
g = torch.Generator().manual_seed(11)
real, _ = make_clips(digits, generator=g)
reference, _ = make_clips(digits, generator=g)
training, _ = make_clips(old_digits[:n], generator=g)            # what a perfect copy of the training data would score
z = torch.randn(n, FRAMES, HIGH, WIDE, generator=g)
one_noise = z[:, :1].expand(-1, FRAMES, -1, -1)
shown = [int((labels == d).nonzero()[0]) for d in (3, 5, 8)]


@torch.no_grad()
def judge(x, labels):
    s = motion_scores(x)
    s["digit"] = named_digit(frame, x, labels)
    s["frame"] = frechet(frame_features(frame, x), frame_features(frame, reference))
    s["motion"] = frechet(motion.body(x), motion.body(reference))
    return s


TABLES = [[("flicker", "flicker", 3), ("distance", "pixels per frame", 2), ("one_pixel", "one-pixel moves", 3), ("keeps", "move repeated", 3)],
          [("digit", "digit named", 3), ("frame", "frame Frechet", 2), ("motion", "motion Frechet", 2)]]


out = {"rows": {}, "shown": {}}
sets = {"real held-out clips": [real], "real training clips": [training], "real first frame, frozen": [real[:, :1].expand(-1, FRAMES, -1, -1)]}
for name, start in (("frame", z), ("frame, one noise", one_noise), ("factorised", z), ("inflated", z), ("full", z)):
    key = name.split(",")[0]
    sets[name] = []
    for seed in (1, 2, 3):
        net = build(key)
        net.load_state_dict(torch.load(f"runs/{key}-{seed}.pt")["net"])
        sets[name].append(sample(net, start, labels))
for name, clips in sets.items():
    rows = [judge(x, old_labels[:n] if name == "real training clips" else labels) for x in clips]
    out["rows"][name] = [{k: round(v, 4) for k, v in r.items()} for r in rows]
    grey = ((clips[0][shown] + 1) * 7.5).round().int()              # 16 grey levels, enough for the page
    out["shown"][name] = ["".join(f"{v:x}" for v in c.reshape(-1).tolist()) for c in grey]
for table in TABLES:
    print(f"{'one value per training seed':<28}" + "".join(f"{title:>23}" for _, title, _ in table))
    for name, rows in out["rows"].items():
        print(f"{name:<28}" + "".join(f"{' '.join(f'{r[key]:.{places}f}' for r in rows):>23}" for key, _, places in table))
    print()
with open("compare.json", "w") as file:
    json.dump(out, file, separators=(",", ":"))
