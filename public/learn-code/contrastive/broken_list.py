"""Practice: a list of old keys with three faults. Run it: each check prints ok or FAULT.

The list has room for 10 keys and batches bring 4, so the end of the list falls inside a batch.
"""
import copy
import torch
import torch.nn.functional as F

LENGTH, B, WIDTH, TAU, M = 10, 4, 6, 0.2, 0.9


class KeyList:
    def __init__(self):
        self.keys = torch.zeros(LENGTH, WIDTH)
        self.written = torch.zeros(LENGTH, dtype=torch.long)       # step at which each key was written
        self.place = 0

    def add(self, key, step):
        room = min(B, LENGTH - self.place)
        self.keys[self.place:self.place + room] = key[:room]
        self.written[self.place:self.place + room] = step
        self.place = (self.place + room) % LENGTH


def parts():
    torch.manual_seed(0)
    fast = torch.nn.Linear(5, WIDTH)
    slow = copy.deepcopy(fast)
    optimiser = torch.optim.SGD([*fast.parameters(), *slow.parameters()], lr=0.1, weight_decay=0.1)
    return fast, slow, optimiser, KeyList()


def one_step(fast, slow, optimiser, old, x1, x2, step):
    """Returns the table of similarities: the partner in column 0, then the list."""
    query = F.normalize(fast(x1), dim=1)
    with torch.no_grad():
        for a, b in zip(slow.parameters(), fast.parameters()):
            a.mul_(M).add_(b, alpha=1 - M)
    key = F.normalize(slow(x2), dim=1)
    old.add(key.detach(), step)
    table = torch.cat([(query * key).sum(1, keepdim=True), query @ old.keys.T.clone()], 1)
    loss = F.cross_entropy(table / TAU, torch.zeros(B, dtype=torch.long))
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()
    return table.detach()


def check(name, good):
    print(f"{name:52s} {'ok' if good else 'FAULT'}")


if __name__ == "__main__":
    fast, slow, optimiser, old = parts()
    for step in range(1, 8):
        before = [p.detach().clone() for p in slow.parameters()]
        start = [p.detach().clone() for p in fast.parameters()]
        table = one_step(fast, slow, optimiser, old, torch.randn(B, 5), torch.randn(B, 5), step)
    should = [M * a + (1 - M) * b for a, b in zip(before, start)]
    check("the slow encoder only follows the fast one", all(torch.allclose(p, q) for p, q in zip(slow.parameters(), should)))
    check("the partner is not among the strangers", not (table[:, 1:] - table[:, :1]).abs().min(1).values.lt(1e-6).any())
    check("the list holds the 10 newest keys", sorted(old.written.tolist()) == [5, 5, 6, 6, 6, 6, 7, 7, 7, 7])
