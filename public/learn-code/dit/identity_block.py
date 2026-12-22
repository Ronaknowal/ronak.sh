"""The zero-initialised DiT block, first with four numbers and then in the lesson's network:
at the start every block returns its input, and training wakes the network up from the back."""
import torch

from dit_core import DiT, DiTBlock, modulate
from ldm_core import Schedule, as_images, linear_betas, load_digit_splits

torch.set_num_threads(1)
show = lambda v: "(" + ", ".join(f"{x:.4g}" for x in v.reshape(-1).tolist()) + ")"

# one token of four features; the branch F swaps the features in pairs and doubles them
h = torch.tensor([[[3.0, 3.0, -1.0, -1.0]]])
F = lambda u: 2 * u[..., [2, 3, 0, 1]]
norm = lambda u: (u - u.mean(-1, keepdim=True)) / u.std(-1, keepdim=True, unbiased=False)
n = norm(h)
print("token h", show(h), "  normalised", show(n))
for label, scale, shift, gate in [("all zero (adaLN-Zero at the start)", (0, 0, 0, 0), (0, 0, 0, 0), (0, 0, 0, 0)),
                                  ("the same, but no gate (adaLN)", (0, 0, 0, 0), (0, 0, 0, 0), (1, 1, 1, 1)),
                                  ("a trained-looking condition", (0.5, 0, 0, 0), (0, 0, 1, 0), (0.1, 0.1, 0, 0.5))]:
    g, b, a = (torch.tensor([v], dtype=torch.float32) for v in (scale, shift, gate))
    u = modulate(n, b, g)
    print(f"{label}\n   modulated {show(u)}   branch {show(F(u))}   out {show(h + a[:, None] * F(u))}")

torch.manual_seed(0)
tokens, c = torch.randn(2, 16, 64), torch.randn(2, 64)
for variant in ("adaln", "adaln_zero"):
    block = DiT(1000, variant=variant).blocks[0]
    print(f"{variant:<11} fresh block of the lesson's network: largest |output - input| = {(block(tokens, c) - tokens).abs().max():.4f}")

pixels, labels, train, *_ = load_digit_splits()
x, y = as_images(pixels[train])[:256], torch.tensor(labels[train])[:256]
sched = Schedule(linear_betas(1000))
g = torch.Generator().manual_seed(0)
t, eps = torch.randint(1, 1001, (256,), generator=g), torch.randn(x.shape, generator=g)
net = DiT(1000)
parts = {"last linear map": [net.out], "gates, scales, shifts": [b.ada[1] for b in net.blocks],
         "attention and MLP": [m for b in net.blocks for m in (b.attn, b.mlp)],
         "patch embedding": [net.embed], "step and class": [net.time, net.label]}
opt = torch.optim.Adam(net.parameters(), lr=1e-3)
print("\nsize of the gradient in each part at the first training steps (same 256 noisy digits each time)")
print("step   loss   " + "".join(f"{name:>23}" for name in parts))
for k in range(1, 5):
    loss = ((net(sched.q_sample(x, t, eps), t, y) - eps) ** 2).mean()
    opt.zero_grad()
    loss.backward()
    size = [sum(float((q.grad ** 2).sum()) for m in ms for q in m.parameters()) ** 0.5 for ms in parts.values()]
    print(f"{k:4d} {loss.item():7.4f}  " + "".join(f"{s:23.2g}" for s in size))
    opt.step()

ada = sum(q.numel() for b in net.blocks for q in b.ada.parameters())
print(f"\nparameters: {sum(q.numel() for q in net.parameters()):,}, of which {ada:,} "
      f"({100 * ada / sum(q.numel() for q in net.parameters()):.0f}%) map the condition to gates, scales and shifts")
