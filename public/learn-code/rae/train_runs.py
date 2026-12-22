"""Train every stage-two network the lesson compares and keep its averaged weights in runs/.

    python train_runs.py                 everything below (one to two hours on a laptop CPU)
    python train_runs.py features-w64-s4 only the runs named

A name reads latent - body width - shift [- option]. Each run gets three seeds; a seed sets the
first weights, the batches, the noise levels and the noise. A run already in runs/ is skipped,
so the program can be stopped and started again. Needs latents.pt from encoders.py."""
import os
import sys

import torch

from rae_core import Align, LatentDiT, multiply_adds, train

STEPS, SEEDS, RATE = 2000, (1, 2, 3), 4e-3       # RATE: see pick_rate.py
RUNS = {
    "narrow-w64-s1": dict(latent="narrow", width=64),
    "narrow-w32-s1": dict(latent="narrow", width=32),
    "narrow-w64-s1-align": dict(latent="narrow", width=64, align=True),
    "features-w64-s4": dict(latent="features", width=64, alpha=4.0),
    "features-w64-s1": dict(latent="features", width=64),
    "features-w32-s4": dict(latent="features", width=32, alpha=4.0),
    "features-w32-s1": dict(latent="features", width=32),
    "wide-w64-s4": dict(latent="wide", width=64, alpha=4.0),
    "wide-w64-s1": dict(latent="wide", width=64),
    "features-w32-s4-head": dict(latent="features", width=32, alpha=4.0, head=(96, 1)),
    "features-w64-s4-head": dict(latent="features", width=64, alpha=4.0, head=(96, 1)),
    "features-w32-s4-clean": dict(latent="features", width=32, alpha=4.0, target="x"),
}


def build(name):
    spec = RUNS[name]
    n = 4 if spec["latent"] == "narrow" else 64
    return LatentDiT(n, width=spec["width"], head=spec.get("head"), target=spec.get("target", "v"))


def cost(name):
    spec = RUNS[name]
    return multiply_adds(4 if spec["latent"] == "narrow" else 64, spec["width"], head=spec.get("head"))


if __name__ == "__main__":
    torch.set_num_threads(1)
    os.makedirs("runs", exist_ok=True)
    saved = torch.load("latents.pt")
    for seed in SEEDS:
        for name in sys.argv[1:] or RUNS:
            path = f"runs/{name}-{seed}.pt"
            if os.path.exists(path):
                continue
            torch.manual_seed(seed)
            net, spec = build(name), RUNS[name]
            extra = Align(saved["features"]["train"], spec["width"]) if spec.get("align") else None
            weights = train(net, saved[spec["latent"]]["train"], saved["y_train"], STEPS,
                            alpha=spec.get("alpha", 1.0), lr=RATE, seed=seed, extra=extra)
            torch.save(weights, path)
            print("saved", path, flush=True)
