"""One outer slope of MAML with torch.func, compared with the shared program."""
import torch
from torch.func import functional_call, grad, vmap

import sine_tasks as st

torch.manual_seed(0)
net = torch.nn.Sequential(torch.nn.Linear(1, 40), torch.nn.ReLU(), torch.nn.Linear(40, 40), torch.nn.ReLU(), torch.nn.Linear(40, 1)).double()
theta = {name: p.detach() for name, p in net.named_parameters()}


def loss(params, x, y):
    return ((functional_call(net, params, (x,)) - y) ** 2).mean()


def loss_after_one_step(params, xs, ys, xq, yq, alpha=0.01):
    slope = grad(loss)(params, xs, ys)                               # inner slope, stays differentiable
    phi = {name: params[name] - alpha * slope[name] for name in params}
    return loss(phi, xq, yq)


rng = st.np.random.default_rng(0)
A, b = st.sample_tasks(rng, (25,))
x, y = (st.tensor(v, torch.float64) for v in st.sample_points(rng, A, b, 20))
data = x[:, :10], y[:, :10], x[:, 10:], y[:, 10:]
outer = grad(lambda p: vmap(loss_after_one_step, in_dims=(None, 0, 0, 0, 0))(p, *data).mean())(theta)

# The shared program stores a weight as (runs, tasks, inputs, outputs), the transpose of nn.Linear.
ours = [(p.T if p.dim() == 2 else p[None])[None, None].clone().requires_grad_() for p in theta.values()]
phi = st.adapt(ours, x[None, :, :10], y[None, :, :10], 0.01)
st.task_loss(phi, x[None, :, 10:], y[None, :, 10:]).mean().backward()
gap = max((o.grad[0, 0] - (g.T if g.dim() == 2 else g[None])).abs().max().item() for o, g in zip(ours, outer.values()))
print("25 tasks, 10 + 10 points, 1,761 weights")
print("largest difference between the two outer slopes is below 1e-12:", gap < 1e-12)
