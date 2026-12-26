"""python train.py NAME STEPS program:rows:step-size:seed ...   trains one network for each group, side by side, on the card.
program: both, slopes, all, tiny. rows: blank or plain. Example: python train.py finals 5000 both:blank:.002:11"""
import sys, time
import numpy as np
import torch
import torch.nn.functional as F
from carts import PROGRAMS, chance, rule_table, tiny_table
from reader import Readers

assert torch.cuda.is_available(), "no graphics card"
torch.cuda.set_per_process_memory_fraction(.6)
name, steps, groups = sys.argv[1], int(sys.argv[2]), [g.split(":") for g in sys.argv[3:]]
card = "cuda"
tables = [tiny_table() if g[0] == "tiny" else rule_table(PROGRAMS[g[0]]) for g in groups]
most = max(len(t) for t, _ in tables)
table = torch.tensor(np.stack([np.pad(t, ((0, most - len(t)), (0, 0))) for t, _ in tables]), dtype=torch.float32, device=card)
up_to = torch.tensor(np.stack([np.pad(np.cumsum(s) / np.sum(s), (0, most - len(s)), constant_values=2) for _, s in tables]), device=card)
tiny = torch.tensor([g[0] == "tiny" for g in groups], device=card).view(-1, 1, 1)
blank = torch.tensor([g[1] == "blank" for g in groups], dtype=torch.float32, device=card)
rate = torch.tensor([float(g[2]) for g in groups], device=card)[:, None]


def carts(count, melons, dice):
    pick = torch.searchsorted(up_to, torch.rand(len(groups), count, device=card, generator=dice, dtype=torch.float64), right=True)
    rule = table.gather(1, pick[..., None].expand(-1, -1, 6))
    x = torch.rand(len(groups), count, melons, 2, device=card, generator=dice) * 2 - 1
    x = torch.where(tiny[..., None], torch.stack([torch.sign(x[..., 0]), torch.zeros_like(x[..., 0])], -1), x)
    return x, (torch.rand(x.shape[:-1], device=card, generator=dice) < chance(rule, x, torch)).float()


net = Readers([int(g[3]) for g in groups], device=card)
leaves = {n: w.detach().requires_grad_() for n, w in net.w.items()}
grad = torch.zeros_like(net.flat)
at = 0
for n, leaf in leaves.items():
    size = leaf[0].numel()
    leaf.grad = grad[:, at:at + size].view_as(leaf)
    at += size
net.w = leaves
mean, square = torch.zeros_like(grad), torch.zeros_like(grad)
dice = torch.Generator(card).manual_seed(int(groups[0][3]) + 10_000)
sizes = np.random.default_rng(int(groups[0][3]))
start, line = time.time(), []
print(name, len(groups), "networks,", net.flat.shape[1], "weights each", flush=True)
for step in range(1, steps + 1):
    n = int(sizes.integers(0, 41))
    x, y = carts(64, n + 16, dice)
    loss = F.binary_cross_entropy_with_logits(net(x[:, :, :n], y[:, :, :n], x[:, :, n:], blank), y[:, :, n:], reduction="none").mean((1, 2))
    grad.zero_()
    loss.sum().backward()
    grad /= grad.norm(dim=1, keepdim=True).clamp(min=1)
    mean.mul_(.9).add_(grad, alpha=.1)
    square.mul_(.98).addcmul_(grad, grad, value=.02)
    pace = min(1, step / 500) * (.5 + .5 * np.cos(np.pi * (step - 1) / steps))
    with torch.no_grad():
        net.flat.sub_(rate * pace * (mean / (1 - .9 ** step)) / ((square / (1 - .98 ** step)).sqrt() + 1e-8))
    line.append(loss.detach())
    if step == 100 or step % 500 == 0:
        print(step, f"{time.time() - start:.1f} s", torch.stack(line[-500:]).mean(0).cpu().numpy().round(4).tolist(), f"{torch.cuda.max_memory_allocated() / 1e6:.0f} MB", flush=True)

# examination on new carts of the network's own program
with torch.no_grad():
    dice = torch.Generator(card).manual_seed(99)
    total = []
    for n in (3, 6, 12, 24, 40):
        part = []
        for _ in range(20):                                       # 20 times 50 carts: a thousand at once did not fit on the card
            x, y = carts(50, n + 20, dice)
            p = torch.sigmoid(net(x[:, :, :n], y[:, :, :n], x[:, :, n:], blank)).clamp(.01, .99)
            part.append(torch.where(y[:, :, n:] == 1, p.log(), (1 - p).log()).mean((1, 2)))
        total.append(torch.stack(part).mean(0))
    total = torch.stack(total, 1).cpu().numpy()
np.savez(f"runs/weights-{name}.npz", groups=np.array([":".join(g) for g in groups]), flat=net.flat.detach().cpu().numpy(), own_program=total)
for g, t in zip(groups, total):
    print(":".join(g), "own program, 3 6 12 24 40 rows:", t.round(4).tolist(), "mean", round(float(t.mean()), 4))
print("card seconds", round(time.time() - start, 1))
