"""Many small fillers side by side in one job, as the masked-autoencoder and JEPA
rows do. A lane is one network with its own seed, its own way of hiding and its own
learning rate; all lanes take their steps together.

`test_lanes.py` checks that a lane takes exactly the same step as the readable
one-network code in `filler.py`.

    python lanes.py search cuda
    python lanes.py finals cuda
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import sys, time, json, copy
import numpy as np
import torch
import torch.nn.functional as Fn
from torch.func import stack_module_state, functional_call, vmap, grad

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "sm-shared"))
import films as W
import holes as H
import filler as P
import ssl_eval

torch.set_num_threads(1)
BATCH, DECAY, B1, B2, EPS = 64, 0.01, 0.9, 0.999, 1e-8


class Bundle:
    """V networks whose weights are stacked, one row each."""

    def __init__(self, seeds, device):
        nets = []
        for s in seeds:
            torch.manual_seed(s)          # seeded before each network is built
            nets.append(P.Net().to(device))
        self.params, self.buffers = stack_module_state(nets)
        self.base = copy.deepcopy(nets[0]).to("meta")   # a shell: only its shape is used
        self.params = {k: v.detach().clone().requires_grad_(False)
                       for k, v in self.params.items()}
        self.m = {k: torch.zeros_like(v) for k, v in self.params.items()}
        self.v = {k: torch.zeros_like(v) for k, v in self.params.items()}
        self.lanes = len(seeds)
        self.device = device

    def loss_of_one(self, params, buffers, x, keep, hid):
        pred = functional_call(self.base, (params, buffers), (x, keep))
        miss = ((pred - x) ** 2).mean(-1)
        return (miss * hid).sum() / hid.sum()

    def step(self, x, keep, hid, rate, t):
        """One AdamW step for every lane, each with its own rate (a tensor of V)."""
        grads = vmap(grad(self.loss_of_one, argnums=0),
                     in_dims=(0, 0, 0, 0, 0))(self.params, self.buffers,
                                              x, keep, hid)
        for k, g in grads.items():
            self.m[k].mul_(B1).add_(g, alpha=1 - B1)
            self.v[k].mul_(B2).addcmul_(g, g, value=1 - B2)
            mhat = self.m[k] / (1 - B1 ** t)
            vhat = self.v[k] / (1 - B2 ** t)
            lr = rate.view(-1, *([1] * (g.dim() - 1)))
            self.params[k] = self.params[k] - lr * (
                mhat / (vhat.sqrt() + EPS) + DECAY * self.params[k])

    def net(self, lane):
        """Lane `lane` as an ordinary network, for the measurements."""
        out = P.Net().to(self.device)
        with torch.no_grad():
            state = {k: v[lane] for k, v in self.params.items()}
            missing = out.load_state_dict(state, strict=False)
            if missing.missing_keys:
                raise RuntimeError(f"a lane is missing {missing.missing_keys}")
        return out

    def loss_now(self, x, keep, hid):
        f = vmap(self.loss_of_one, in_dims=(0, 0, 0, 0, 0))
        with torch.no_grad():
            return f(self.params, self.buffers, x, keep, hid)


def schedule(step, steps, rate):
    warm = min(1.0, step / 100)
    late = 1.0 if step < steps * 0.6 else (steps - step + 1) / (steps * 0.4)
    return rate * warm * late


def train(lanes_spec, pre, steps, device, report_at=(), measure=None):
    """lanes_spec: list of dicts with seed, way, rate. All lanes step together."""
    seeds = [d["seed"] for d in lanes_spec]
    bundle = Bundle(seeds, device)
    rate0 = torch.tensor([d["rate"] for d in lanes_spec], device=device,
                         dtype=torch.float32)
    batch_rng = {s: np.random.default_rng(10 ** 6 + s) for s in sorted(set(seeds))}
    hole_rng = [np.random.default_rng([2, d["seed"], H.WAYS.index(d["way"])])
                for d in lanes_spec]
    out = {}
    for step in range(1, steps + 1):
        picks = {s: batch_rng[s].integers(0, len(pre), BATCH) for s in batch_rng}
        xs, keeps, hids = [], [], []
        for lane, d in enumerate(lanes_spec):
            xs.append(pre[picks[d["seed"]]])
            m = H.draw(d["way"], BATCH, d["share"], hole_rng[lane])
            keeps.append(torch.from_numpy(H.keep_indices(m)).to(device))
            hids.append(torch.from_numpy(m.reshape(BATCH, -1)).to(device).float())
        x = torch.stack(xs); keep = torch.stack(keeps); hid = torch.stack(hids)
        bundle.step(x, keep, hid, schedule(step, steps, rate0), step)
        if step in report_at and measure is not None:
            out[step] = measure(bundle, step)
    return bundle, out
