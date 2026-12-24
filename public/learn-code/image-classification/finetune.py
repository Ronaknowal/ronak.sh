"""Probe or fine-tune? Train the last two blocks of the CLIP encoder as well, at three learning rates.

python finetune.py SEED [A|B]   two starts x three rates, saved; validation scores printed
python finetune.py              the comparison over all seeds that have been run

The first ten blocks stay fixed, so their output is computed once and kept.
"""
import copy
import json
import sys
import time

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from choices import C
from features import DEVICE, encoder, load_features, prepare
from probe import probe
from shelf import WORK, load

if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(.6)
torch.set_num_threads(4)
RATES = [1e-5, 1e-4, 1e-3]


@torch.inference_mode()
def tokens(net, pictures):
    """What leaves block 10: 50 vectors of 768 numbers for each picture."""
    return torch.cat([net(pixel_values=prepare(pictures[i:i + 64]), output_hidden_states=True).hidden_states[10].half().cpu()
                      for i in range(0, len(pictures), 64)])


def kept_tokens(net, name):
    file = WORK / f"{name}-tokens.pt"
    if not file.exists():
        torch.save(tokens(net, load(name)["x"]), file)
    return torch.load(file)


class Top(nn.Module):
    """Blocks 11 and 12, the encoder's own last steps, and a linear layer for our classes."""

    def __init__(self, net, p, head):
        super().__init__()
        v = net.vision_model
        self.blocks = nn.ModuleList(copy.deepcopy(list(v.encoder.layers[10:])))
        self.norm, self.project = copy.deepcopy(v.post_layernorm), copy.deepcopy(net.visual_projection)
        self.head = head
        self.register_buffer("mean", torch.tensor(p[0].mean_, dtype=torch.float32))      # the probe's standardising
        self.register_buffer("spread", torch.tensor(p[0].scale_, dtype=torch.float32))

    def forward(self, x):
        for block in self.blocks:
            x = block(x, attention_mask=None)
            x = x[0] if isinstance(x, tuple) else x
        f = F.normalize(self.project(self.norm(x[:, 0])), dim=1)
        return self.head((f - self.mean) / self.spread)


def last_layer(p, seed=None):
    """The probe as a layer of the network. With a seed: the same shape, but untrained weights."""
    layer = nn.Linear(len(p[0].mean_), len(p[1].classes_))
    if seed is None:
        layer.weight.data = torch.tensor(p[1].coef_, dtype=torch.float32)
        layer.bias.data = torch.tensor(p[1].intercept_, dtype=torch.float32)
    else:
        torch.manual_seed(1000 + seed)
        layer.reset_parameters()
    return layer


@torch.inference_mode()
def answers(top, x):
    return torch.cat([top(x[i:i + 256].to(DEVICE).float()).argmax(1) for i in range(0, len(x), 256)]).cpu().numpy()


def fine_tune(net, p, head, x, y, seed, rate, epochs=5):
    torch.manual_seed(seed)
    top = Top(net, p, head).to(DEVICE)
    head_part = list(top.head.parameters())
    rest = [w for n, w in top.named_parameters() if not n.startswith("head")]
    optimiser = torch.optim.AdamW([dict(params=rest, lr=rate), dict(params=head_part, lr=1e-3)], weight_decay=.01)
    y = torch.from_numpy(y).long()
    for _ in range(epochs):
        for rows in torch.randperm(len(x)).split(64):
            loss = F.cross_entropy(top(x[rows].to(DEVICE).float()), y[rows].to(DEVICE))
            optimiser.zero_grad(); loss.backward(); optimiser.step()
    return top.eval()


STARTS = {"new last layer": True, "last layer from the probe": False}


def run(seed, data):
    t, v, began = load(f"train-{data}"), load("validation"), time.time()
    best_probe, net = probe(load_features(f"train-{data}"), t["y"], C), encoder()
    X, V, found = kept_tokens(net, f"train-{data}"), kept_tokens(net, "validation"), {}
    found["probe"] = float((best_probe.predict(load_features("validation")) == v["y"]).mean())
    untouched = Top(net, best_probe, last_layer(best_probe)).to(DEVICE).eval()
    found["probe, computed as a layer"] = float((answers(untouched, V) == v["y"]).mean())
    for name, fresh in STARTS.items():
        for rate in RATES:
            top = fine_tune(net, best_probe, last_layer(best_probe, seed if fresh else None), X, t["y"], seed, rate)
            found[f"{name}, rate {rate:g}"] = float((answers(top, V) == v["y"]).mean())
    (WORK / f"finetune-{data}-{seed}.json").write_text(json.dumps(found))
    print(f"training set {data}, seed {seed}: {time.time() - began:.0f} s on {DEVICE}")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        run(int(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "A")
    else:
        for data in "AB":
            rows = [json.loads(f.read_text()) for f in sorted(WORK.glob(f"finetune-{data}-*.json"))]
            if rows:
                print(f"\ntraining set {data}, {len(rows)} seeds: validation pictures correct, mean and lowest-highest seed")
                for k in rows[0]:
                    s = [r[k] for r in rows]
                    print(f"  {k:42} {np.mean(s):.3f}  {min(s):.3f}-{max(s):.3f}")
