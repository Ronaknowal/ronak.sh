"""The outer step with one mistake at a time, the made-up farms and the small networks."""
import torch
from torch.func import functional_call
torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)
mse = torch.nn.functional.mse_loss
half = lambda guess, truth: mse(guess, truth) / 2

MISTAKES = ["right", "no create_graph", "detached copy", "written into the start", "inner .backward()", "scored on the trial",
            "adapts on both", "momentum fresh", "momentum carried", "momentum kept for ever", "fixed seed", "shared averages",
            "evaluation mode", "evaluation mode, shared averages", "sum, not mean"]


def outer_step(net, tasks, mistake="right", alpha=0.05, steps=2, momentum=0.9, miss=mse, kept={}):
    """Returns the loss that the program prints, the slope that it hands out, and its judged predictions."""
    assert mistake in MISTAKES
    if mistake == "fixed seed": torch.manual_seed(0)
    names, theta = zip(*net.named_parameters())
    theta = list(theta)
    for p in theta: p.grad = None
    stored = dict(net.named_buffers())
    call = lambda w, averages, x: functional_call(net, {**dict(zip(names, w)), **averages}, (x,))
    velocity = kept.get(id(net)) if mistake == "momentum kept for ever" else None
    total, predictions = 0, []
    for trial_x, trial_y, big_x, big_y in tasks:
        w = theta
        averages = stored if "shared averages" in mistake else {k: v.clone() for k, v in stored.items()}
        if mistake == "momentum fresh": velocity = None
        seen_x, seen_y = (torch.cat([trial_x, big_x]), torch.cat([trial_y, big_y])) if mistake == "adapts on both" else (trial_x, trial_y)
        for _ in range(steps):
            loss = miss(call(w, averages, seen_x), seen_y)
            if mistake == "inner .backward()" and w is theta:
                loss.backward(create_graph=True)
                slope = [p.grad for p in theta]
            else:
                slope = torch.autograd.grad(loss, w, create_graph=mistake != "no create_graph")
            if "momentum" in mistake:
                slope = velocity = slope if velocity is None else [momentum * v + g for v, g in zip(velocity, slope)]
            if mistake == "written into the start":
                for p, g in zip(theta, slope): p.data -= alpha * g
            else:
                w = [p - alpha * g for p, g in zip(w, slope)]
            if mistake == "detached copy": w = [p.detach().requires_grad_() for p in w]
        if "evaluation mode" in mistake: net.eval()
        x, y = (trial_x, trial_y) if mistake == "scored on the trial" else (big_x, big_y)
        guess = call(w, averages, x)
        net.train()
        part = miss(guess, y) / (1 if mistake == "sum, not mean" else len(tasks))
        if mistake == "written into the start":
            part.backward()
            part = part.detach()
        total = total + part
        predictions.append(guess.detach().clone())
    if mistake != "written into the start": total.backward()
    if mistake == "momentum kept for ever": kept[id(net)] = [v.detach() for v in velocity]
    slope = torch.cat([(torch.zeros_like(p) if p.grad is None else p.grad.detach()).flatten() for p in theta])
    for p in theta: p.grad = None
    return total.item(), slope.clone(), predictions


def kitchen(theta=6.0, farms=((2, 2, 8), (1, 2, 5))):
    """The jam kitchen as a network with one weight. A farm: kilos in the trial pot, kilos in the big pot, sugar needed per kilo."""
    net = torch.nn.Linear(1, 1, bias=False)
    with torch.no_grad(): net.weight.fill_(theta)
    cell = lambda value: torch.tensor([[float(value)]])
    return net, [(cell(a), cell(a * c), cell(b), cell(b * c)) for a, b, c in farms]


def farms(n, seed, k=8):
    """Made-up farms: three measurements of the fruit, one number to predict. Each farm has its own rule and its own kind of fruit."""
    g, out = torch.Generator().manual_seed(seed), []
    for _ in range(n):
        a = torch.randn(4, generator=g)
        level = 5 + 1.5 * torch.randn(1, generator=g)
        x = torch.randn(2 * k, 3, generator=g) + torch.randn(3, generator=g)
        y = level + x @ a[:3] + a[3] * torch.sin(2 * x[:, 0])
        out.append((x[:k], y[:k, None], x[k:], y[k:, None]))
    return out


def network(kind, seed):
    """3 inputs, 16 tanh units, 1 output; with batch normalisation ("norm") or dropout ("drop") in between."""
    torch.manual_seed(seed)
    n = torch.nn
    extra = {"plain": [], "norm": [n.BatchNorm1d(16)], "drop": [n.Dropout(0.2)]}[kind]
    return n.Sequential(n.Linear(3, 16), *extra, n.Tanh(), n.Linear(16, 1))
