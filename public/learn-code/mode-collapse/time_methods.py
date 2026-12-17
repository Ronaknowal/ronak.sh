"""What each remedy costs: milliseconds per training step, every method run alone on the same CPU.

Each method trains for 300 steps after 50 warm-up steps, with two CPU threads. The numbers depend on
the machine and on what else it is doing, so they vary from run to run; their ratios are the point.
"""
import time

import torch

from ring_common import GAN

torch.set_num_threads(2)
settings = [("plain", {}), ("unrolled", {"unroll": 5}), ("minibatch", {}), ("r1", {"gamma": 10.0}),
            ("spectral", {}), ("two-rates", {"d_lr": 4e-3})]
base = None
print("method      ms per step   relative to plain")
for method, extra in settings:
    gan = GAN(method, seed=0, **extra)
    for _ in range(50):
        gan.step()
    start = time.perf_counter()
    for _ in range(300):
        gan.step()
    ms = 1000 * (time.perf_counter() - start) / 300
    base = base or ms
    print(f"{method:10s}  {ms:11.2f}   {ms / base:6.1f}x")
