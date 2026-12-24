"""A small encoder-decoder that sees a slice and two neighbours on each side, and marks nodules in the middle slice.
python network.py <folder> <training set 1-3> <learning rate> [steps]"""
import os, sys, time
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F
from marks import parts
from prepare import cases


def block(a, b):
    return nn.Sequential(nn.Conv2d(a, b, 3, padding=1), nn.GroupNorm(8, b), nn.ReLU(), nn.Conv2d(b, b, 3, padding=1), nn.GroupNorm(8, b), nn.ReLU())


class Finder(nn.Module):
    def __init__(self):
        super().__init__()
        self.a, self.b, self.c = block(5, 16), block(16, 32), block(32, 64)
        self.d, self.e = block(64 + 32, 32), block(32 + 16, 16)
        self.out = nn.Conv2d(16, 1, 1)

    def forward(self, x):
        a = self.a(x); b = self.b(F.max_pool2d(a, 2)); c = self.c(F.max_pool2d(b, 2))
        d = self.d(torch.cat([F.interpolate(c, scale_factor=2), b], 1))
        return self.out(self.e(torch.cat([F.interpolate(d, scale_factor=2), a], 1)))[:, 0]


def five(hu):
    """HU clipped to -1000..400 and scaled to 0..1; five slices per answer, end slices repeated."""
    x = (np.clip(hu, -1000, 400).astype('f4') + 1000) / 1400
    x = np.concatenate([x[:1], x[:1], x, x[-1:], x[-1:]])
    return np.stack([x[k:len(x) - 4 + k] for k in range(5)], 1)


def unpack(scan):
    hu, lung, truth, spacing = scan
    return hu, *(np.unpackbits(m)[:hu.size].reshape(hu.shape).astype(bool) for m in (lung, truth)), spacing


@torch.no_grad()
def answer(net, hu, device):
    return torch.sigmoid(net(torch.from_numpy(five(hu)).to(device))).cpu().numpy()


SCORES = {'max': np.max, 'mean': np.mean, 'sum': lambda p: p.sum() * .01}      # a voxel of scanner A holds 0.01 ml


def network_parts(probability, lung, score):
    """Connected places above 0.3 inside the lung with their score; places under 3 voxels are dropped."""
    return [(v, SCORES[score](probability[tuple(v.T)])) for v in parts((probability > .3) & lung) if len(v) >= 3]


def train(folder, which, rate, steps, seed, device):
    torch.manual_seed(seed); rng = np.random.default_rng(seed)
    data = [unpack(p['scan']) for p in cases(folder, f'train{which}')]
    x = np.concatenate([five(d[0]) for d in data]); y = np.concatenate([d[2] for d in data]).astype('f4')
    with_nodule = np.flatnonzero(y.any((1, 2))); every = np.arange(len(y))
    net = Finder().to(device); opt = torch.optim.AdamW(net.parameters(), lr=rate, weight_decay=1e-4)
    plan = torch.optim.lr_scheduler.CosineAnnealingLR(opt, steps); start = time.time()
    for step in range(steps):
        i = np.concatenate([rng.choice(with_nodule, 8), rng.choice(every, 8)])
        a, b = torch.from_numpy(x[i]).to(device), torch.from_numpy(y[i]).to(device)
        if rng.random() < .5:
            a, b = a.flip(-1), b.flip(-1)
        z = net(a); p = torch.sigmoid(z)
        dice = 1 - (2 * (p * b).sum() + 1) / (p.sum() + b.sum() + 1)
        loss = F.binary_cross_entropy_with_logits(z, b) + dice
        opt.zero_grad(); loss.backward(); opt.step(); plan.step()
        if (step + 1) % 250 == 0:
            print(f'step {step + 1}  loss {loss.item():.3f}  {time.time() - start:.0f} s', flush=True)
    return net


if __name__ == '__main__':
    folder, which, rate = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
    steps = int(sys.argv[4]) if len(sys.argv) > 4 else 1500
    torch.set_num_threads(4); device = 'cuda' if torch.cuda.is_available() else 'cpu'
    if device == 'cuda':
        torch.cuda.set_per_process_memory_fraction(.6)
    print('device', device, ' training set', which, ' learning rate', rate, ' weights', sum(p.numel() for p in Finder().parameters()))
    net = train(folder, which, rate, steps, which, device)
    path = os.path.join(folder, f'net-{which}-{rate:g}' + ('' if steps == 1500 else f'-{steps}') + '.pt')
    torch.save(net.cpu().state_dict(), path + '.part'); os.replace(path + '.part', path)
    print('saved', os.path.basename(path))
