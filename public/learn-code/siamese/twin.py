"""Train ONE network on pairs of newt photos, and test it on newts it has never met.

python twin.py            1,600 newts, 1,500 steps, a few minutes on a processor
python twin.py --short    300 newts, 200 steps, only to see that everything runs
"""
import sys
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F
from newts import album, H, W


class Encoder(nn.Module):
    """Photo in, 32 numbers out, scaled to length 1."""
    def __init__(self):
        super().__init__()
        self.see = nn.Sequential(
            nn.Conv2d(1, 16, 5, padding=2), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(32, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(),
            nn.Linear(32 * 3 * 5, 64), nn.ReLU())
        self.sum_up = nn.Linear(64, 32)

    def forward(self, photo):
        return F.normalize(self.sum_up(self.see(photo)), dim=1)


def as_input(pictures, device="cpu"):
    """Each photo gets mean 0 and spread 1, so that overall light plays no part."""
    x = np.asarray(pictures, dtype=np.float32).reshape(-1, 1, H, W)
    x = (x - x.mean((1, 2, 3), keepdims=True)) / (x.std((1, 2, 3), keepdims=True) + 1e-6)
    return torch.from_numpy(x).to(device)


def distances(a, b):
    """Every vector of a against every vector of b, all of length 1."""
    return (2 - 2 * a @ b.T).clamp_min(1e-8).sqrt()


def pair_loss(d, newt, strangers="nearest", margin=1.0):
    """d: distance table of one batch. newt: which newt each photo shows."""
    same = newt[:, None] == newt[None, :]
    itself = torch.eye(len(newt), dtype=torch.bool, device=d.device)
    pull = d[same & ~itself].square().mean()
    if strangers == "nearest":                       # one stranger for each photo
        far = d.masked_fill(same, 9.0).min(dim=1).values
    else:                                            # every stranger in the table
        far = d[~same]
    push = (margin - far).clamp_min(0).square()
    if strangers == "pushing":                       # leave out strangers beyond the margin
        push = push[push > 0]
    return pull + (push.mean() if len(push) else push.sum())


def draw_batch(n, per_newt, newts, r, rng):
    """`newts` different newts, r different photos of each: positions in the album."""
    who = rng.choice(n, newts, replace=False)
    which = np.argsort(rng.random((newts, per_newt)), axis=1)[:, :r]
    return who, (who[:, None] * per_newt + which).ravel()


def train(pictures, strangers="nearest", seed=0, steps=1500, step_size=0.003, margin=1.0, newts=32, r=4,
          device="cpu", watch=None):
    n, per_newt = pictures.shape[:2]
    x, rng = as_input(pictures, device), np.random.default_rng(10_000 + seed)
    torch.manual_seed(seed)
    net = Encoder().to(device)
    adam = torch.optim.Adam(net.parameters(), lr=step_size)
    slower = torch.optim.lr_scheduler.CosineAnnealingLR(adam, steps)
    newt = torch.arange(newts, device=device).repeat_interleave(r)
    for step in range(steps):
        if watch: watch(step, net)
        _, photos = draw_batch(n, per_newt, newts, r, rng)
        out = net(x[photos])                         # one network, one call, all photos
        loss = pair_loss(distances(out, out), newt, strangers, margin)
        adam.zero_grad(); loss.backward(); adam.step(); slower.step()
    if watch: watch(steps, net)
    return net.eval()


@torch.no_grad()
def embed(net, pictures):
    device = next(net.parameters()).device
    x = as_input(pictures, device)
    return torch.cat([net(x[i:i + 1000]) for i in range(0, len(x), 1000)]).cpu().numpy().astype(np.float64)


def table(a, b):
    return np.sqrt(np.maximum((a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T, 0))


def split_pairs(d, newt):
    """Distances of all same pairs and of all different pairs in one square table."""
    i, j = np.triu_indices(len(newt), 1)
    same = newt[i] == newt[j]
    return d[i, j][same], d[i, j][~same]


def error_rates(same, other):
    """Area under the curve, equal error rate, and the cut-off where the two errors are equal."""
    same, other = np.sort(same), np.sort(other)
    accepted = np.searchsorted(other, same, "right") / len(other)      # strangers let in at each cut-off
    refused = 1 - np.arange(1, len(same) + 1) / len(same)              # true pairs turned away
    k = np.argmin(np.abs(accepted - refused))
    auc = 1 - (np.searchsorted(other, same, "left") + np.searchsorted(other, same, "right")).mean() / 2 / len(other)
    return auc, (accepted[k] + refused[k]) / 2, same[k]


if __name__ == "__main__":
    short = "--short" in sys.argv
    pictures, _ = album(300 if short else 1600, 8, seed=1)
    unseen, _ = album(200, 6, seed=2)                # other newts
    newt = np.repeat(np.arange(200), 6)
    fresh = Encoder().eval()
    print("weights:", sum(p.numel() for p in fresh.parameters()))
    a, b = embed(fresh, unseen[:1, :1]), embed(fresh, unseen[1:2, :1])
    print("untrained: d(a,b) - d(b,a) = %.1f, d(a,a) = %.1f" % (table(a, b)[0, 0] - table(b, a)[0, 0], np.linalg.norm(a - a)))
    for name, net in (("untrained", fresh), ("trained", train(pictures, steps=200 if short else 1500))):
        z = embed(net, unseen)
        auc, eer, cut = error_rates(*split_pairs(table(z, z), newt))
        print("%-9s  new newts: equal error rate %.1f%%, at the cut-off %.2f" % (name, 100 * eer, cut))
