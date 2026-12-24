"""Train one small network to answer "What color is the <shape>?" and save every test answer.

python not_shown.py --habit 0.6 --absent 0  --seed 0      usual colors, no "not shown" examples
python not_shown.py --habit 0.6 --absent 32 --seed 0      the same, plus 32 absent-object questions per step
python not_shown.py --habit 0   --absent 0  --seed 0      every color equally likely for every shape
"""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["MKL_NUM_THREADS"] = "4"   # before NumPy and torch: fixed for repeatable rounding
import argparse, time

import numpy as np
import torch
from torch import nn

from shelf import make, pictures

p = argparse.ArgumentParser()
p.add_argument("--habit", type=float, default=0.6)
p.add_argument("--absent", type=int, default=0)
p.add_argument("--seed", type=int, default=0)
p.add_argument("--steps", type=int, default=3000)
p.add_argument("--out", default="")
a = p.parse_args()
habit = a.habit or 1 / 6
torch.set_num_threads(4)
torch.manual_seed(a.seed)


class Net(nn.Module):
    """Three convolutions read the picture. The question is laid beside every place of the 6 x 6 map."""
    def __init__(self):
        super().__init__()
        self.see = nn.Sequential(nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                                 nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                                 nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2))
        self.question = nn.Embedding(6, 64)
        self.join = nn.Sequential(nn.Conv2d(128, 64, 3, padding=1), nn.ReLU())
        self.answer = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 7))   # six colors and "not shown"

    def forward(self, x, q):
        x = self.see(x)
        q = self.question(q)[:, :, None, None].expand(-1, -1, 6, 6)
        return self.answer(self.join(torch.cat([x, q], 1)).amax((2, 3)))


def tensors(rows, **how):
    x = torch.from_numpy(pictures(rows, **how)).permute(0, 3, 1, 2).float() / 127.5 - 1
    return x, torch.tensor([r["asked"] for r in rows]), torch.tensor([r["answer"] for r in rows])


start = time.time()
X, Q, Y = tensors(make(16000, habit, 11))                              # the asked object is always there
if a.absent:
    XA, QA, YA = tensors(make(4000, habit, 12, absent=1))              # it never is; the right answer is "not shown"
print(f"drawings ready after {time.time() - start:.0f} s")

net = Net()
print(sum(w.numel() for w in net.parameters()), "weights")
adam = torch.optim.Adam(net.parameters(), lr=1e-3)
order, order_a = torch.Generator().manual_seed(1000 + a.seed), torch.Generator().manual_seed(2000 + a.seed)
left = left_a = torch.empty(0, dtype=torch.long)
for step in range(1, a.steps + 1):
    if len(left) < 128:
        left = torch.randperm(len(X), generator=order)
    i, left = left[:128], left[128:]
    loss = nn.functional.cross_entropy(net(X[i], Q[i]), Y[i], reduction="sum")
    if a.absent:
        if len(left_a) < a.absent:
            left_a = torch.randperm(len(XA), generator=order_a)
        j, left_a = left_a[:a.absent], left_a[a.absent:]
        loss = loss + nn.functional.cross_entropy(net(XA[j], QA[j]), YA[j], reduction="sum")
    loss = loss / 128                                                  # the present questions weigh the same in every run
    adam.zero_grad(); loss.backward(); adam.step()
    if step in (1, 100) or step % 1000 == 0:
        print(f"step {step:4d}  loss {loss.item():.3f}  {time.time() - start:.0f} s", flush=True)


@torch.no_grad()
def chances(x, q):
    return torch.cat([net(x[k:k + 500], q[k:k + 500]).softmax(1) for k in range(0, len(x), 500)]).numpy()


saved = {}
valid = make(1000, habit, 31, absent=.2)
present, absent = make(2000, habit, 20262), make(2000, habit, 20264, absent=1)
for name, rows, how in [("valid", valid, {}), ("present", present, {}), ("absent", absent, {}),
                        ("covered", present, {"cover": True}), ("blank", present, {"blank": True})]:
    x, q, y = tensors(rows, **how)
    saved[name] = chances(x, q).astype(np.float32)
right = np.array([r["answer"] for r in valid])
print(f"validation, object present: {(saved['valid'].argmax(1) == right)[right < 6].mean():.3f} right")
if a.out:
    np.savez_compressed(a.out + ".part.npz", **saved)
    os.replace(a.out + ".part.npz", a.out)
print(f"finished after {time.time() - start:.0f} s on {torch.get_num_threads()} processor threads")
