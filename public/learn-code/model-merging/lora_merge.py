"""Train two LoRA adapters on a frozen base network and merge them.

Run:  python lora_merge.py   (CPU, under a minute; it trains the same base as merge_study.py)
The base is frozen; each adapter adds delta_W = (alpha / r) * B @ A to the two hidden layers.
"""
import torch
from torch import nn
import merging as M
from digits_tasks import DOMAINS, load_splits, make_model, accuracy, clone, pretrain_base

torch.set_num_threads(4)
data = load_splits(seed=0)
RANK, ALPHA, LAYERS = 4, 8.0, ("0", "2")   # Linear layers at positions 0 and 2 get adapters


class LoRALinear(nn.Module):
    """y = x W^T + b + (alpha/r) x A^T B^T, with W and b frozen."""

    def __init__(self, frozen: nn.Linear, rank, alpha, seed):
        super().__init__()
        self.frozen = frozen.requires_grad_(False)
        g = torch.Generator().manual_seed(seed)
        self.A = nn.Parameter(torch.randn(rank, frozen.in_features, generator=g) / frozen.in_features ** 0.5)
        self.B = nn.Parameter(torch.zeros(frozen.out_features, rank))   # starts as a zero update
        self.scale = alpha / rank

    def forward(self, x):
        return self.frozen(x) + self.scale * (x @ self.A.T) @ self.B.T

    def delta(self):
        return self.scale * self.B @ self.A


def train_adapter(base_state, domain, seed):
    net = make_model(0)
    net.load_state_dict(base_state)
    for p in net.parameters():
        p.requires_grad_(False)
    for i in LAYERS:
        net[int(i)] = LoRALinear(net[int(i)], RANK, ALPHA, seed)
    x, y = data[domain, "train"]
    params = [p for p in net.parameters() if p.requires_grad]
    opt = torch.optim.SGD(params, lr=0.05, momentum=0.9)
    g = torch.Generator().manual_seed(seed)
    for _ in range(15):
        for idx in torch.randperm(len(y), generator=g).split(64):
            opt.zero_grad()
            nn.functional.cross_entropy(net(x[idx]), y[idx]).backward()
            opt.step()
    net.eval()
    return net


def fold(base_state, deltas):
    """Add dense weight updates into a copy of the base weights."""
    out = clone(base_state)
    for i, d in deltas.items():
        out[f"{i}.weight"] = out[f"{i}.weight"] + d
    return out


base = pretrain_base(data, seed=0)
plain = make_model(0)
adapters = {"A (rotated)": train_adapter(base, "rotated", 21), "B (inverted)": train_adapter(base, "inverted", 22)}

# One adapter folded into the base gives the same function as running it beside the base.
net_a = adapters["A (rotated)"]
delta_a = {i: net_a[int(i)].delta().detach() for i in LAYERS}
x = data["rotated", "test"][0]
with torch.no_grad():
    plain.load_state_dict(fold(base, delta_a))
    gap = float((plain(x) - net_a(x)).abs().max())
print(f"adapter A beside the base vs folded into it: largest logit difference {gap:.2e}")

deltas = {name: {i: net[int(i)].delta().detach() for i in LAYERS} for name, net in adapters.items()}
dA, dB = deltas["A (rotated)"], deltas["B (inverted)"]
factor_avg = {}
for i in LAYERS:   # averaging the factors separately: ((B_A + B_B)/2) @ ((A_A + A_B)/2)
    la, lb = net_a[int(i)], adapters["B (inverted)"][int(i)]
    factor_avg[i] = (la.scale * ((la.B + lb.B) / 2) @ ((la.A + lb.A) / 2)).detach()

rows = {
    "base": base,
    "adapter A folded": fold(base, dA),
    "adapter B folded": fold(base, dB),
    "sum of updates": fold(base, {i: dA[i] + dB[i] for i in LAYERS}),
    "half of each update": fold(base, {i: (dA[i] + dB[i]) / 2 for i in LAYERS}),
    "factors averaged": fold(base, factor_avg),
}
print(f"{'model':22s} " + " ".join(f"{d:>9s}" for d in DOMAINS) + "  (test accuracy)")
for name, st in rows.items():
    print(f"{name:22s} " + " ".join(f"{accuracy(plain, st, *data[d, 'test']):9.3f}" for d in DOMAINS))
ranks = [int(torch.linalg.matrix_rank(dA[i] + dB[i])) for i in LAYERS]
print("rank of the summed update per layer:", ranks, f"(each adapter has rank {RANK})")
