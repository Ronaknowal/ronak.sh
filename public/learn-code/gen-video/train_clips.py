"""Train the lesson's networks and keep their averaged weights in runs/.

    python train_clips.py              everything (about an hour on a laptop CPU, four processes)
    python train_clips.py frame full   only the networks named

The first four get the same training budget, counted in multiply-adds:
  frame        compares tokens inside one frame only, so a clip is eight unrelated pictures
  factorised   blocks over space and blocks over time take turns
  full         every block compares all tokens of the clip; a step costs more, so it gets fewer steps
  inflated     half the budget as an image model, then the time blocks join in and train with the rest
The last two are `full` networks for making a clip longer. They get the same budget again:
  clean_past   the first four frames are always clean, the other four share one noise level
  free_levels  every frame draws its own noise level
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import torch

from clip_core import ClipNet, load_split, multiply_adds, train

BATCH, STEPS = 32, 6000
BUDGET = 3 * BATCH * STEPS * multiply_adds(ClipNet("frame"))
NAMES = ("frame", "factorised", "full", "inflated", "clean_past", "free_levels")


def clean_past(n, frames, g):
    t = torch.rand(n, 1, generator=g).repeat(1, frames)
    t[:, :4] = 1
    return t


def free_levels(n, frames, g):
    return torch.rand(n, frames, generator=g)


def build(name):
    kind = {"inflated": "factorised", "clean_past": "full", "free_levels": "full"}.get(name, name)
    return ClipNet(kind)


def run(name, seed):
    path = f"runs/{name}-{seed}.pt"
    if os.path.exists(path):
        return f"{path} is already there"
    torch.set_num_threads(1)
    (digits, labels), _ = load_split()
    torch.manual_seed(seed)
    net, steps = build(name), []
    if name == "inflated":
        net.skip_time = True                                    # an image model with two blocks
        steps.append(train(net, digits, labels, BUDGET / 2, seed, batch=BATCH))
        net.skip_time = False                                   # the time blocks start as the identity
        steps.append(train(net, digits, labels, BUDGET / 2, seed + 100, batch=BATCH))
    else:
        levels = {"clean_past": clean_past, "free_levels": free_levels}.get(name)
        steps.append(train(net, digits, labels, BUDGET, seed, batch=BATCH, **({"levels": levels} if levels else {})))
    torch.save({"net": net.state_dict(), "steps": steps}, path)
    return f"{path}: {' + '.join(f'{s:,}' for s in steps)} steps"


if __name__ == "__main__":
    os.makedirs("runs", exist_ok=True)
    names = sys.argv[1:] or NAMES
    print(f"budget per network: {BUDGET / 1e12:.2f} trillion multiply-adds, batches of {BATCH} clips")
    for name in NAMES[:3]:
        net = build(name)
        print(f"{name:<11} {sum(p.numel() for p in net.parameters()):,} weights, {multiply_adds(net) / 1e6:.2f} million multiply-adds per clip")
    with ProcessPoolExecutor(4) as pool:
        for job in [pool.submit(run, name, seed) for seed in (1, 2, 3) for name in names]:
            print(job.result(), flush=True)
