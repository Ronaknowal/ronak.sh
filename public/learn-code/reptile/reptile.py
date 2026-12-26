"""Reptile for any PyTorch model, and two checks: one step is joint training, and more steps are not."""
import copy

import torch


def reptile_step(model, loss, tasks, alpha, eps):
    """tasks: for each task a list of batches, one batch for each step of its walk."""
    start = copy.deepcopy(model.state_dict())
    mean_end = {k: torch.zeros_like(v) for k, v in start.items()}
    for batches in tasks:
        model.load_state_dict(start)                          # every walk begins at the start
        sgd = torch.optim.SGD(model.parameters(), lr=alpha)
        for batch in batches:
            sgd.zero_grad()
            loss(model, batch).backward()
            sgd.step()
        for k, v in model.state_dict().items():
            mean_end[k] += v / len(tasks)
    model.load_state_dict({k: start[k].lerp(mean_end[k], eps) for k in start})   # go part of the way


def joint_step(model, loss, tasks, size):
    """Ordinary training on all tasks together: the mean slope over all batches, one step."""
    sgd = torch.optim.SGD(model.parameters(), lr=size)
    batches = [b for task in tasks for b in task]
    sgd.zero_grad()
    (sum(loss(model, b) for b in batches) / len(batches)).backward()
    sgd.step()


def mse(model, batch):
    return ((model(batch[0]) - batch[1]) ** 2).mean()


def gap(steps, updates=100, alpha=0.02, eps=0.5):
    """Largest difference of a weight after some updates of both rules on the same batches."""
    torch.manual_seed(0)
    one = torch.nn.Sequential(torch.nn.Linear(1, 20), torch.nn.ReLU(), torch.nn.Linear(20, 1)).double()
    two = copy.deepcopy(one)
    for _ in range(updates):
        tasks = []
        for _ in range(4):
            slope, shift = torch.randn(2, dtype=torch.double)
            x = 2 * torch.rand(steps, 10, 1, dtype=torch.double) - 1
            tasks.append([(u, slope * u + shift) for u in x])
        reptile_step(one, mse, tasks, alpha, eps)
        joint_step(two, mse, tasks, eps * alpha * steps)
    return max(float((p - q).abs().max()) for p, q in zip(one.parameters(), two.parameters()))


if __name__ == "__main__":
    print("largest difference to joint training after 100 updates")
    print("walks of one step below 1e-12:", gap(1) < 1e-12)
    print(f"walks of two steps: {gap(2):.4f}")
