"""The update written as a loss, the way common text-to-3D code does it.

Libraries want a loss to call backward() on, but the update is not the derivative of the
training loss. The usual trick builds a target that is moved by the update and frozen;
the squared error to that target then has exactly the update as its gradient."""
import torch
from diffusers import DDPMScheduler
from torch.nn import functional as F

from head_critic import IS_HEAD, noise_guess, picture_weights
from head_scene import render

torch.manual_seed(0)
scheduler = DDPMScheduler(num_train_timesteps=1000, beta_schedule="linear", beta_start=1e-4, beta_end=0.02)
density = (torch.rand(16, 16, 16) * 3).requires_grad_()
grey = torch.rand(16, 16, 16).requires_grad_()
views = torch.tensor([0, 5, 8, 12])

x = render(density, grey, views)[0].flatten(1) * 2 - 1
t, eps = torch.randint(20, 980, (4,)), torch.randn(4, 256)
ab = scheduler.alphas_cumprod[t][:, None]
with torch.no_grad():                                      # the critic is never differentiated
    z = scheduler.add_noise(x, eps, t)
    guess = noise_guess(z, ab, picture_weights(views, "exact") * IS_HEAD)
    update = (1 - ab) * (guess - eps)

target = (x - update).detach()
loss = 0.5 * F.mse_loss(x, target, reduction="sum") / 4
by_loss = torch.autograd.grad(loss, [density, grey], retain_graph=True)
direct = torch.autograd.grad(x, [density, grey], grad_outputs=update / 4)
for name, a, b in zip(("density", "grey"), by_loss, direct):
    print(f"{name:<8} largest gradient {b.abs().max():.4f}; the two ways agree within a millionth: {(a - b).abs().max().item() < 1e-6}")
print(f"value of the 'loss' {loss.item():.2f}, half the squared length of the update {0.5 * update.square().sum().item() / 4:.2f}")
