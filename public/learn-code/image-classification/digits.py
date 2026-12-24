"""Real handwriting: 30 people wrote the training file, 13 other people wrote the test file (UCI, CC BY 4.0).

python digits.py            two ways to hold out digits, and which digits a half turn confuses"""
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier

from network import DEVICE

A, B = (np.loadtxt(f"optdigits.{part}", delimiter=",") for part in ("tra", "tes"))
XA, yA, XB, yB = A[:, :64] / 16, A[:, 64].astype(int), B[:, :64] / 16, B[:, 64].astype(int)


def moved(x, g):
    """Up to one pixel in each direction."""
    dy, dx = (torch.randint(-1, 2, (len(x), 1), device=x.device, generator=g) for _ in range(2))
    p, k, n = F.pad(x, (1, 1, 1, 1)), torch.arange(1, 9, device=x.device)[None], torch.arange(len(x), device=x.device)
    return p[n[:, None, None], 0, (k + dy)[:, :, None], (k + dx)[:, None, :]][:, None]


def half_of_them(f):
    return lambda x, g: torch.where(torch.rand(len(x), 1, 1, 1, device=x.device, generator=g) < .5, f(x), x)


CHANGES = {"no change": lambda x, g: x, "moved by a pixel": moved,
           "mirror": half_of_them(lambda x: x.flip(3)), "half turn": half_of_them(lambda x: x.flip(2, 3))}


def digit_network(X, y, seed, change):
    torch.manual_seed(seed)
    g = torch.Generator(DEVICE).manual_seed(seed)
    net = nn.Sequential(nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),
                        nn.MaxPool2d(2), nn.Flatten(), nn.Dropout(.3), nn.Linear(1024, 10)).to(DEVICE)
    optimiser = torch.optim.AdamW(net.parameters(), 2e-3)
    x, y = torch.tensor(X, device=DEVICE).float().view(-1, 1, 8, 8), torch.tensor(y, device=DEVICE)
    for _ in range(20):
        for rows in torch.randperm(len(x), device=DEVICE, generator=g).split(64):
            loss = F.cross_entropy(net(change(x[rows], g)), y[rows])
            optimiser.zero_grad(); loss.backward(); optimiser.step()
    return net.eval()


@torch.inference_mode()
def read(net, X):
    return net(torch.tensor(X, device=DEVICE).float().view(-1, 1, 8, 8)).argmax(1).cpu().numpy()


if __name__ == "__main__":
    print(f"{len(yA)} digits from 30 writers, {len(yB)} from 13 others\n")
    print("trained on 3,000 digits of the first file, five random draws: lowest-highest share correct")
    for name, make in [("nearest neighbour", lambda: KNeighborsClassifier(1)), ("logistic regression", lambda: LogisticRegression(max_iter=1000))]:
        same, other = [], []
        for s in range(5):
            p = np.random.default_rng(s).permutation(len(yA))
            m = make().fit(XA[p[:3000]], yA[p[:3000]])
            same.append(m.score(XA[p[3000:]], yA[p[3000:]])); other.append(m.score(XB, yB))
        print(f"  {name:20} same writers {min(same):.3f}-{max(same):.3f}   other writers {min(other):.3f}-{max(other):.3f}")

    cut = 3 * len(yA) // 4                    # the policy is picked on the last quarter of the training file
    print(f"\nsmall network on {DEVICE}, five seeds: mean (lowest-highest)")
    print(f"{'':18} last quarter of file 1   other writers           6 and 9 confused, by seed")
    for name, change in CHANGES.items():
        inside, outside, mixed = [], [], []
        for s in range(5):
            inside.append((read(digit_network(XA[:cut], yA[:cut], s, change), XA[cut:]) == yA[cut:]).mean())
            answer = read(digit_network(XA, yA, s, change), XB)
            outside.append((answer == yB).mean())
            mixed.append(int((((yB == 6) & (answer == 9)) | ((yB == 9) & (answer == 6))).sum()))
        show = lambda v: f"{np.mean(v):.3f} ({min(v):.3f}-{max(v):.3f})"
        print(f"{name:18} {show(inside):24} {show(outside):23} {mixed}")
