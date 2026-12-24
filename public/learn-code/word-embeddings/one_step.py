"""One negative-sampling step by hand, checked with PyTorch, and the score each pair settles at."""
import numpy as np
import torch
from scipy.optimize import minimize_scalar

from skipgram import push_and_pull


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


v = np.array([0.5, -0.2])                       # centre word "tea"
u_real = np.array([0.4, 0.1])                   # real neighbour "hot"
u_noise = np.array([0.3, 0.6])                  # noise word "van"
rate = 0.5


def loss(v, u_real, u_noise):
    return -np.log(sigmoid(v @ u_real)) - np.log(sigmoid(-v @ u_noise))


def show(when, v, u_real, u_noise):
    x, y = v @ u_real, v @ u_noise
    print(f"{when}: scores {x:.4f} and {y:.4f}, sigmoids {sigmoid(x):.4f} and {sigmoid(y):.4f}, "
          f"loss {loss(v, u_real, u_noise):.4f}")


show("before", v, u_real, u_noise)
miss_real = sigmoid(v @ u_real) - 1             # sigmoid minus the label 1
miss_noise = sigmoid(v @ u_noise) - 0           # sigmoid minus the label 0
slope = miss_real * u_real + miss_noise * u_noise
new_v = v - rate * slope
new_real = u_real - rate * miss_real * v
new_noise = u_noise - rate * miss_noise * v
print("misses", miss_real.round(4), miss_noise.round(4), " slope for v", slope.round(4))
print("new v", new_v.round(4), " new real u", new_real.round(4), " new noise u", new_noise.round(4))
show("after ", new_v, new_real, new_noise)

leaf = [torch.tensor(a, requires_grad=True) for a in (v, u_real, u_noise)]
total = -torch.log(torch.sigmoid(leaf[0] @ leaf[1])) - torch.log(torch.sigmoid(-leaf[0] @ leaf[2]))
total.backward()
print("same slope from autograd:", np.allclose(leaf[0].grad, slope))

# "Hot" is a real neighbour of "tea" in one place and a noise word in the next, in turn.
for step_size in (0.1, 10):
    a, b, scores = v.copy(), u_real.copy(), []
    for goal in (1, 0, 1, 0):
        miss = sigmoid(a @ b) - goal
        a, b = a - step_size * miss * b, b - step_size * miss * a
        scores.append(a @ b)
    print(f"hot real, noise, real, noise at rate {step_size:>3}: scores", ", ".join(f"{x:.2f}" for x in scores))

# CBOW: the average of two neighbours predicts the centre. Exact slope against the one the trainer uses.
torch.manual_seed(0)
near = torch.randn(2, 3, dtype=torch.float64, requires_grad=True)
U = torch.randn(4, 3, dtype=torch.float64)
table = torch.tensor([0.25, 0.5, 0.75, 1.0], dtype=torch.float64)      # four words, equally likely as noise
average = near.mean(0, keepdim=True)
torch.manual_seed(1)
whole, _ = push_and_pull(average.detach(), U.clone(), torch.tensor([0]), table, 3, 0.0)
torch.manual_seed(1)
noise = torch.searchsorted(table, torch.rand(1, 3, dtype=torch.float64))
direct = -torch.log(torch.sigmoid(average @ U[0])).sum() - torch.log(torch.sigmoid(-(U[noise[0]] @ average[0]))).sum()
direct.backward()
print("CBOW, exact slope for each of 2 neighbours equals the whole slope divided by 2:",
      torch.allclose(near.grad[0], whole[0] / 2))

# Where a score settles: `real` true sightings against `noise` expected noise draws of the same pair.
for real, noise in ((40, 10), (80, 10), (10, 10), (1, 10)):
    best = minimize_scalar(lambda x: -real * np.log(sigmoid(x)) - noise * np.log(sigmoid(-x)), bounds=(-20, 20), method="bounded").x
    print(f"real {real:>2}, noise {noise}: lowest loss at score {best:+.3f}, ln(real / noise) = {np.log(real / noise):+.3f}")
