"""One inner step with a step size for every number, for any PyTorch model. MAML, ANIL and Meta-SGD differ only in the table of steps.
The checks use a small network on made-up points; they test the program, not the methods."""
import torch
from torch.func import functional_call


def make_steps(model, kind, first=.03, head="2."):
    """one tensor of steps for each block (weight matrix or bias vector) of the model"""
    steps = {}
    for name, w in model.named_parameters():
        size = w.shape if kind == "per number" else ()            # () is a single number for the whole block
        a = torch.full(size, 0. if kind == "head only" and not name.startswith(head) else first)
        steps[name] = a.requires_grad_(kind in ("per block", "per number"))
    return steps


def adapt(model, steps, x, y):
    """weights after one step on the counts of one pool; keeps the graph, so start and steps can learn"""
    weights = dict(model.named_parameters())
    loss = ((functional_call(model, weights, (x,)) - y) ** 2).mean()
    slopes = torch.autograd.grad(loss, list(weights.values()), create_graph=True)
    return {n: w - steps[n] * s for (n, w), s in zip(weights.items(), slopes)}


def outer_loss(model, steps, tasks):
    return torch.stack([((functional_call(model, adapt(model, steps, x, y), (xq,)) - yq) ** 2).mean() for x, y, xq, yq in tasks]).mean()


if __name__ == "__main__":
    torch.manual_seed(0); torch.set_num_threads(1)
    model = torch.nn.Sequential(torch.nn.Linear(1, 40), torch.nn.ReLU(), torch.nn.Linear(40, 1))
    x = torch.linspace(-1, 1, 15)[:, None]; perm = torch.randperm(15)
    tasks = [(x[perm[:5]], a * x[perm[:5]].abs(), x[perm[5:]], a * x[perm[5:]].abs()) for a in (1., 2., 3.)]
    for kind in ("common", "head only", "per block", "per number"):
        steps = make_steps(model, kind); learned = [s for s in steps.values() if s.requires_grad]
        optimiser = torch.optim.Adam([{"params": model.parameters()}, {"params": learned, "lr": 1e-4}] if learned else model.parameters(), lr=1e-3)
        optimiser.zero_grad(); loss = outer_loss(model, steps, tasks); loss.backward(); reached = all(s.grad is not None for s in learned)
        moved = [n for n, w in adapt(model, steps, *tasks[0][:2]).items() if not torch.equal(w, dict(model.named_parameters())[n])]
        print(f"{kind:10s}  learned steps {sum(s.numel() for s in learned):4d}  blocks that move {len(moved)}  steps receive a slope: {reached if learned else '-'}")
    print("numbers in the model:", sum(p.numel() for p in model.parameters()))
