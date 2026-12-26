"""How many multiplications does one task cost? PyTorch counts them; the unit is one pass forward and back through 10 points."""
import torch
from torch.utils.flop_counter import FlopCounterMode

import sine_tasks as st


def count(work):
    with FlopCounterMode(display=False) as counter:
        work()
    return counter.get_total_flops()


theta = [p.detach()[:, 0].requires_grad_() for p in st.init_params([0])]
x, y = torch.randn(1, 10, 1), torch.randn(1, 10, 1)


def loss(p):
    return ((st.forward(p, x) - y) ** 2).mean()


def call(p):
    return torch.autograd.grad(loss(p), p)


def slow(steps, second_order):
    """MAML or its first-order version: some inner steps, then the slope of the query loss."""
    phi = theta
    for _ in range(steps):
        g = torch.autograd.grad(loss(phi), phi, create_graph=second_order)
        phi = [p - 0.01 * d for p, d in zip(phi, g)]
        if not second_order:
            phi = [p.detach().requires_grad_() for p in phi]
    torch.autograd.grad(loss(phi), theta if second_order else phi)


if __name__ == "__main__":
    unit = count(lambda: call(theta))
    print("inner steps   first-order   MAML     we count for MAML")
    for steps in (1, 5):
        print(f"{steps:>11} {count(lambda: slow(steps, False)) / unit:13.2f} {count(lambda: slow(steps, True)) / unit:6.2f} {2 * steps + 1:>21}")
