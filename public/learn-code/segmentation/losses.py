"""Who pushes a rare class up, and who pushes it down? Summed gradients on the logits of 10,000 pixels.

Every pixel is given the same spoon probability p; 50 of the 10,000 pixels are spoon.
"""
import numpy as np
import torch

PIXELS, SPOON = 10_000, 50
t = torch.zeros(PIXELS, dtype=torch.float64)
t[:SPOON] = 1


def cross_entropy(p):
    return -(t * p.log() + (1 - t) * (1 - p).log()).mean()


def dice_sum(p):
    return 1 - 2 * (p * t).sum() / (p.sum() + t.sum())


def dice_square(p):                                            # the form of the V-Net paper
    return 1 - 2 * (p * t).sum() / ((p * p).sum() + (t * t).sum())


def pushes(loss, p):
    z = torch.full((PIXELS,), float(np.log(p / (1 - p))), dtype=torch.float64, requires_grad=True)
    loss(z.sigmoid()).backward()
    return z.grad[SPOON:].sum().item(), -z.grad[:SPOON].sum().item()


if __name__ == "__main__":
    for name, loss in (("cross-entropy, averaged over the pixels", cross_entropy),
                       ("Dice loss, sum of p below the line", dice_sum),
                       ("Dice loss, sum of p squared below the line", dice_square)):
        print(name)
        print("     p    down (background)   up (spoon)   down / up")
        for p in (0.5, 0.1, 0.01, 0.005):
            down, up = pushes(loss, p)
            print(f"{p:6.3f}      {down:.5f}          {up:.5f}     {down / up:8.2f}")
        grid = np.linspace(0.001, 0.999, 999)
        best = grid[np.argmin([loss(torch.full_like(t, p)).item() for p in grid])]
        print(f"best single answer for all pixels: p = {best:.3f}\n")
    print("no spoon in the picture, p = 0.01 at each of 100 pixels: soft Dice with smoothing e")
    for e in (0, 1e-5, 1):
        print(f"e = {e:<7g} (2 x 0 + e) / (1 + 0 + e) = {e / (1 + e):.5f}")
