"""Looked at after the exams: which part of the learned network rule carries its gain? Parts are switched off in the finished rule; nothing is learned again.

no push: only the scale on Adam's direction is left. one scale per block: at every moment all weights of a block get the block's mean scale.
"""
import sys, time
import numpy as np
from rules import F, NetworkRule, exam
from tuning import USES

SEEDS = (21, 22, 23, 24, 25)


class Part(NetworkRule):
    def __init__(self, push=True, own_scale=True): super().__init__(); self.push, self.own = push, own_scale
    def change(self, w, g, t, clock):
        whole = super().change(w, g, t, clock)
        d = self.m / (1 - self.b1 ** (t + 1)) / self.size; step = self.step(clock)
        scale, push = self.last
        if not self.own:
            log = np.log(scale); scale = np.empty_like(log)
            for b in range(4): k = self.net.block == b; scale[..., k] = np.exp(log[..., k].mean(-1, keepdims=True))
        return -step * scale * (d + (push if self.push else F(0)))


if __name__ == "__main__":
    out = {}; c = time.process_time()
    for use in ("home", "400 turns", "ReLU"):
        net, turns, loud, _, seed, n = USES[use]
        for name, a in (("whole", {}), ("no push", dict(push=False)), ("one scale per block", dict(own_scale=False)), ("neither", dict(push=False, own_scale=False))):
            e = np.array([exam(Part(**a), np.load(f"runs/network_{s}_100.npz")["theta"], net, turns, seed, n, loud)[0] for s in SEEDS])
            out[f"{use}, {name}"] = e; print(f"{use:10s} {name:20s} {10 ** e.mean():.4f}  each seed " + " ".join(f"{10 ** v:.4f}" for v in e.mean(1)), flush=True)
    np.savez_compressed("runs/parts.npz", **out); print(f"{time.process_time() - c:.1f} s", file=sys.stderr)
