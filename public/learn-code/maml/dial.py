"""The two cafes: one dial, quadratic displeasure, every number of sections 1 to 5."""
import torch

CAFES = {"Harbour": (1.6, 2.0), "Hill": (0.4, 8.0)}      # sensitivity a, best dial c


def displeasure(a, c, dial):
    return 0.5 * a * (dial - c) ** 2


def after(start, alpha):
    """Mean displeasure after one correction at each cafe."""
    return sum(displeasure(a, c, start - alpha * a * (start - c)) for a, c in CAFES.values()) / 2


def outer_slope(start, alpha, rule):
    total = 0.0
    for a, c in CAFES.values():
        phi = start - alpha * a * (start - c)            # the correction
        factor = {"joint": None, "first-order": 1.0, "maml": 1 - alpha * a}[rule]
        total += a * (start - c) if factor is None else factor * a * (phi - c)
    return total / 2


def resting_place(alpha, rule):
    """Weighted average of the best dials: the place where the outer slope is 0."""
    power = {"joint": 0, "first-order": 1, "maml": 2}[rule]
    w = [a * (1 - alpha * a) ** power for a, _ in CAFES.values()]
    return sum(wi * c for wi, (_, c) in zip(w, CAFES.values())) / sum(w)


print("start 4, step size 0.5   slope   after  slope there  factor  felt at the start")
for name, (a, c) in CAFES.items():
    phi = 4 - 0.5 * a * (4 - c)
    print(f"{name:<22}{a * (4 - c):8.2f}{phi:8.2f}{a * (phi - c):13.2f}{1 - 0.5 * a:8.2f}{(1 - 0.5 * a) * a * (phi - c):19.3f}")

start = torch.tensor(4.0, requires_grad=True)            # the same slope from PyTorch
loss = 0
for a, c in CAFES.values():
    slope, = torch.autograd.grad(displeasure(a, c, start), start, create_graph=True)
    loss = loss + displeasure(a, c, start - 0.5 * slope) / 2
print(f"outer slope by hand {outer_slope(4, 0.5, 'maml'):.3f}, by PyTorch {torch.autograd.grad(loss, start)[0].item():.3f}; joint training {outer_slope(4, 0.5, 'joint'):.3f}")

dial, places = 4.0, []
for _ in range(20):
    dial -= outer_slope(dial, 0.5, "maml")
    places.append(dial)
print("after 1, 2, 5, 10, 20 outer steps:", *(f"{places[i - 1]:.3f}" for i in (1, 2, 5, 10, 20)))

for alpha in (0.5, 0.7):
    print(f"\nstep size {alpha}     rests at   before    after one correction")
    for rule in ("joint", "first-order", "maml"):
        s = resting_place(alpha, rule)
        print(f"{rule:<18}{s:8.2f}{after(s, 0):9.2f}{after(s, alpha):12.3f}")
print(f"\njoint start with its own best step size 1: {after(3.2, 1.0):.3f}")
print(f"step size 0.625: MAML rests at {resting_place(0.625, 'maml'):.1f}, displeasure {after(8.0, 0.625):.3f}")
