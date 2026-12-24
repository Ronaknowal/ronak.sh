"""One small network that gives a score to every kind at every output step, and four ways to pool the steps."""
import os

os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("KMP_BLOCKTIME", "0")
import numpy as np
import torch
from torch import nn

torch.set_num_threads(2)
DEVICE = "cuda" if torch.cuda.is_available() and os.environ.get("USE_GPU") else "cpu"

TRAINING_STEPS = 600


class Listener(nn.Module):
    """(batch, 500 frames, 64 bands) -> (batch, 100 steps, 6 kinds)."""

    def __init__(self, kinds=6):
        super().__init__()
        layer = lambda i, o, size, stride, pad: nn.Sequential(nn.Conv2d(i, o, size, stride, pad, bias=False), nn.BatchNorm2d(o), nn.ReLU())
        self.body = nn.Sequential(
            layer(1, 8, (9, 5), (5, 2), (2, 2)),       # 9 frames at a time, moving 5: one output step
            layer(8, 16, 3, (1, 2), 1), layer(16, 16, 3, (1, 2), 1))
        self.score = nn.Linear(16 * 8, kinds)           # sees which rows are active, so height counts
        self.weigh = nn.Linear(16 * 8, kinds)           # used by attention pooling only
        nn.init.constant_(self.score.bias, -2.0)

    def forward(self, x):
        z = self.body(x[:, None])                       # (batch, 16, 100 steps, 8 rows)
        z = z.permute(0, 2, 1, 3).flatten(2)            # keep the time axis, join channels and rows
        return self.score(z), self.weigh(z)


def pool(p, w, rule):
    """p: step scores (batch, steps, kinds). Returns one score per clip and kind."""
    if rule == "max":
        return p.amax(1)
    if rule == "average":
        return p.mean(1)
    if rule == "linear softmax":
        return (p * p).sum(1) / p.sum(1).clamp_min(1e-7)
    return (torch.softmax(w, 1) * p).sum(1)             # attention: exp(w) / sum of exp(w) are the shares


def standardise(mel, mean=None, spread=None):
    mel = mel.astype(np.float32)
    if mean is None:
        mean, spread = mel.mean((0, 1)), mel.std((0, 1))
    return (mel - mean) / spread, mean, spread


def train(x, target, rule, seed, steps=600, batch=16):
    """rule is a pooling rule (target: clip labels) or 'timed labels' (target: step labels)."""
    torch.manual_seed(seed)
    net, order = Listener().to(DEVICE), np.random.default_rng(seed)
    x, target = torch.from_numpy(x).to(DEVICE), torch.from_numpy(target).to(DEVICE)
    opt = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=1e-3)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, 3e-3, total_steps=steps)
    for _ in range(steps):
        pick = torch.from_numpy(order.choice(len(x), batch, replace=False))
        s, w = net(x[pick])
        if rule == "timed labels":
            loss = nn.functional.binary_cross_entropy_with_logits(s, target[pick])
        else:
            loss = nn.functional.binary_cross_entropy(pool(torch.sigmoid(s), w, rule).clamp(1e-6, 1 - 1e-6), target[pick])
        opt.zero_grad(); loss.backward(); opt.step(); plan.step()
    return net.eval()


@torch.no_grad()
def listen(net, x, rule):
    """Step scores and clip scores as arrays. A net trained on timed labels is pooled by max."""
    steps, clips = [], []
    for part in torch.from_numpy(x).split(64):
        s, w = net(part.to(DEVICE))
        p = torch.sigmoid(s)
        steps.append(p.cpu().numpy()); clips.append(pool(p, w, "max" if rule == "timed labels" else rule).cpu().numpy())
    return np.concatenate(steps), np.concatenate(clips)


def own_median_removed(mel):
    """Take each clip's own median off every band: a simple remedy for microphones, with a cost."""
    mel = mel.astype(np.float32)
    return mel - np.median(mel, axis=1, keepdims=True)


def trained(which, rule, seed, arm="plain", steps=None, keep=True):
    """A trained network and its features' mean and spread. Trained once, then read from ./trained."""
    import sys
    import time
    from pathlib import Path

    import sets
    file = Path("trained") / f"{which}-{rule}-{arm}-{seed}.pt".replace(" ", "_")
    if keep and file.exists():
        net = Listener()
        state, mean, spread = torch.load(file, weights_only=True)
        net.load_state_dict(state)
        return net.to(DEVICE).eval(), mean.numpy(), spread.numpy()
    d = sets.training(which, tied=arm == "tied")
    x, mean, spread = standardise(own_median_removed(d["mel"]) if arm == "own median" else d["mel"])
    began = time.time()
    net = train(x, d["steps" if rule == "timed labels" else "tags"], rule, seed, steps or TRAINING_STEPS)
    print(f"trained {which}, {rule}, {arm}, seed {seed}: {steps or TRAINING_STEPS} steps in {time.time() - began:.0f} s on {DEVICE}", file=sys.stderr, flush=True)
    if keep:
        file.parent.mkdir(exist_ok=True)
        torch.save(({k: v.cpu() for k, v in net.state_dict().items()}, torch.from_numpy(mean), torch.from_numpy(spread)), file)
    return net, mean, spread
