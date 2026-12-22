"""Why a layer that starts at zero still learns.

Part 1 traces three numbers by hand-sized arithmetic: a locked weight 0.5, its trainable copy u,
an output weight z and an input weight a that both start at zero, on one input x, one condition c
and one target. Part 2 asks the same question of the real ControlNet around base.pt: does it
change the prediction before training, and which parts receive a gradient at the first updates?
"""
import torch

from control_core import ControlNet, UNet, predictor, stroke_map, tokenize
from ldm_core import Schedule, as_images, linear_betas, load_digit_splits

x, c, target, rate = 1.0, 2.0, 1.5, 0.2
z, u, a = (torch.tensor(v, requires_grad=True) for v in (0.0, 0.5, 0.0))
print("one number per layer: y = 0.5 x + z u (x + a c), loss = (y - 1.5)^2 / 2, learning rate 0.2")
print("update     z       u       a       y     dL/dz   dL/du   dL/da")
for k in range(5):
    y = 0.5 * x + z * u * (x + a * c)
    grads = torch.autograd.grad((y - target) ** 2 / 2, (z, u, a))
    print(f"  {k}    " + " ".join(f"{float(v) + 0.0:7.4f}" for v in (z, u, a, y, *grads)))
    with torch.no_grad():
        for value, grad in zip((z, u, a), grads):
            value -= rate * grad

pixels, labels, train_idx, _, _ = load_digit_splits()
images = as_images(pixels[train_idx[:64]])
ids, mask = tokenize([""] * 64)
sched = Schedule(linear_betas(1000))
base = UNet()
base.load_state_dict(torch.load("base.pt"))
base.requires_grad_(False)
g = torch.Generator().manual_seed(0)
t, noise = torch.randint(1, 1001, (64,), generator=g), torch.randn(images.shape, generator=g)
x_t, maps = sched.q_sample(images, t, noise), stroke_map(images)

torch.manual_seed(0)
net = ControlNet(base).requires_grad_(True)          # the copy was made from a locked model
eps = predictor(base, net)
plain = predictor(base)(x_t, t, ids, mask)
with torch.no_grad():
    print(f"\nControlNet around the trained base model, before any update: largest change of the prediction "
          f"{(eps(x_t, t, ids, mask, maps) - plain).abs().max():.1e}")
    noisy = predictor(base, ControlNet(base, std=0.1))
    print(f"the same with randomly initialised 1 x 1 convolutions: {(noisy(x_t, t, ids, mask, maps) - plain).abs().max():.1e}")

groups = {"output zero convolutions": net.z_out, "trainable copy": net.copy, "input zero convolution": net.z_in, "map encoder": net.hint}
opt = torch.optim.SGD(net.parameters(), lr=0.1)
print("\nsize (norm) of the gradient in each part, plain gradient descent, one fixed batch")
print("update  " + "".join(f"{name:>27}" for name in groups))
for k in range(4):
    opt.zero_grad()
    ((noise - eps(x_t, t, ids, mask, maps)) ** 2).mean().backward()
    norms = [torch.sqrt(sum((p.grad ** 2).sum() for p in part.parameters() if p.grad is not None)) for part in groups.values()]
    print(f"  {k}     " + "".join(f"{float(n):27.2e}" for n in norms))
    opt.step()
