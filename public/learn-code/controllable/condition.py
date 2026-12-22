"""What a stroke map asks for, beside what the prompt alone gives.

Five held-out fours, their stroke maps, and one sample per four of base.pt for the prompt
"a four", with no map. Writes condition.json, which the lesson's first drawing shows.
"""
import json

import numpy as np
import torch

from control_core import UNet, iou, predictor, sample, stroke_map
from ldm_core import Schedule, as_images, as_pixels, linear_betas, load_digit_splits, rounded

pixels, labels, _, val, test = load_digit_splits()
held = np.concatenate([val, test])
rows = held[labels[held] == 4][:5]
real = as_images(pixels[rows])
base = UNet()
base.load_state_dict(torch.load("base.pt"))
x = sample(predictor(base), Schedule(linear_betas(1000)), ["a four"] * 5, seed=11)
maps, drawn = stroke_map(real), stroke_map(x)
print("held-out four            1      2      3      4      5")
print("ink pixels in its map " + "".join(f"{int(m.sum()):6d} " for m in maps))
print("overlap with sample   " + "".join(f"{v:7.3f}" for v in iou(drawn, maps).tolist()))
both, either = (drawn * maps).flatten(1).sum(1), ((drawn + maps) > 0).flatten(1).sum(1)
print("  ink in both / either" + "".join(f"{int(b):4d}/{int(e):<2d}" for b, e in zip(both, either)))
as_list = lambda t: [rounded(v.flatten(), 2) for v in t]
with open("condition.json", "w") as f:
    json.dump({"real": as_list(pixels[rows]), "maps": as_list(maps), "samples": as_list(as_pixels(x)), "drawn": as_list(drawn),
               "overlap": rounded(iou(drawn, maps), 3)}, f, separators=(",", ":"))
