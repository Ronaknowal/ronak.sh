"""Train every network the lesson compares and keep its averaged weights in runs/.

    python train_runs.py                    everything below (an hour or two on a laptop CPU)
    python train_runs.py adaln_zero conv    only the networks named

Each network gets three seeds, trained in three processes; a seed sets the initial weights, the
batches, the steps and the noise. All use ldm_core.train_denoiser: batch 128, Adam, the simple
loss, a corrected average of the weights. The learning rates are the ones pick_rate.py chose. A
run that is already in runs/ is not repeated, so the program can be stopped and started again."""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import torch

from dit_core import build
from ldm_core import Schedule, as_images, linear_betas, load_digit_splits, train_denoiser

PLAN = {"adaln_zero": (500, 1000, 2000, 4000), "conv": (500, 1000, 2000, 4000),
        "incontext": (500, 1000, 2000), "cross": (500, 1000, 2000), "adaln": (500, 1000, 2000),
        "no_position": (500, 1000, 2000), "patch4": (1000, 2000, 4000), "patch1": (500, 1000)}
# chosen by pick_rate.py; every network not listed uses the rate chosen for adaLN-Zero, 8e-3
RATE = {"conv": 4e-3, "adaln": 4e-3, "cross": 4e-3, "incontext": 4e-3}


def run(seed, names):
    torch.set_num_threads(1)
    pixels, labels, train, *_ = load_digit_splits()
    x, y = as_images(pixels[train]), torch.tensor(labels[train])
    sched = Schedule(linear_betas(1000))
    for name in names:
        path = f"runs/{name}-{seed}.pt"
        if os.path.exists(path):
            continue
        torch.manual_seed(seed)
        net, kept = build(name), {}
        train_denoiser(net, sched, x, steps=PLAN[name][-1], lr=RATE.get(name, 8e-3), seed=seed,
                       checkpoints=set(PLAN[name]), on_checkpoint=kept.__setitem__,
                       prompts=lambda idx, g: (y[idx],))
        torch.save(kept, path)
        print("saved", path, flush=True)


if __name__ == "__main__":
    os.makedirs("runs", exist_ok=True)
    names = sys.argv[1:] or list(PLAN)
    with ProcessPoolExecutor(3) as pool:
        for job in [pool.submit(run, seed, names) for seed in (1, 2, 3)]:
            job.result()
