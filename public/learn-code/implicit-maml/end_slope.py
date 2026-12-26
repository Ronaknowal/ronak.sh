"""The slope of a start, from the end point alone. Works for any PyTorch losses of a list of tensors."""
import torch


def dot(a, b):
    return sum((x * y).sum() for x, y in zip(a, b))


def walk(support_loss, start, pull, steps, size):
    """Plain steps on support loss + pull/2 * distance². Nothing is remembered."""
    phi = [p.detach().clone() for p in start]
    for _ in range(steps):
        phi = [p.requires_grad_() for p in phi]
        g = torch.autograd.grad(support_loss(phi), phi)
        phi = [(p - size * (a + pull * (p - s))).detach() for p, a, s in zip(phi, g, start)]
    return phi


def end_slope(support_loss, query_loss, phi, pull, rounds):
    """Solve (I + H/pull) g = v with a few products H·p. H belongs to the support loss, v to the query loss, both at phi."""
    phi = [p.detach().requires_grad_() for p in phi]
    v = torch.autograd.grad(query_loss(phi), phi)
    first = torch.autograd.grad(support_loss(phi), phi, create_graph=True)
    g, r, p = [torch.zeros_like(a) for a in v], list(v), list(v)
    for _ in range(rounds):
        if dot(r, r) == 0:
            break
        Hp = torch.autograd.grad(first, phi, grad_outputs=p, retain_graph=True)
        Ap = [a + h / pull for a, h in zip(p, Hp)]
        bend = dot(p, Ap)
        if bend <= 0:
            raise ValueError("the goal bends downward here: this is no minimum, and the method does not apply")
        step, old = dot(r, r) / bend, dot(r, r)
        g = [a + step * b for a, b in zip(g, p)]
        r = [a - step * b for a, b in zip(r, Ap)]
        p = [a + dot(r, r) / old * b for a, b in zip(r, p)]
    return g


if __name__ == "__main__":
    torch.set_num_threads(1)
    torch.set_default_dtype(torch.float64)
    # Berta and Lotte
    start, total = [torch.tensor([4.])], 0
    for strength, clover, wanted in ((4., 9., 7.), (1., 0., 4.)):
        support = lambda w: (strength * (w[0] - clover) ** 2 / 2).sum()
        query = lambda w: ((w[0] - wanted) ** 2 / 2).sum()
        total += end_slope(support, query, walk(support, start, 1., 200, .1), 1., rounds=1)[0].item() / 2
    print("goats, mean slope at the peg: %.3f" % total)

    # a small smooth network with 32 weights: move the start a hair and walk again
    torch.manual_seed(0)
    start = [torch.randn(1, 5), torch.randn(5), torch.randn(5, 3) / 2, torch.randn(3), torch.randn(3, 1), torch.zeros(1)]
    x = torch.linspace(-2, 2, 8)[:, None]
    net = lambda w, x: torch.tanh(torch.tanh(x @ w[0] + w[1]) @ w[2] + w[3]) @ w[4] + w[5]
    support, query = lambda w: ((net(w, x) - torch.sin(2 * x)) ** 2).mean(), lambda w: ((net(w, x + .2) - torch.sin(2 * x + .4)) ** 2).mean()
    way, h = [torch.randn_like(p) for p in start], 1e-4
    ends = [walk(support, [p + s * h * d for p, d in zip(start, way)], 1., 3000, .1) for s in (1, -1)]
    print("network, moving the start a hair: %.5f" % ((query(ends[0]) - query(ends[1])) / (2 * h)).item())
    phi = walk(support, start, 1., 3000, .1)
    for rounds in (1, 2, 5, 20):
        print("network, %2d rounds:               %.5f" % (rounds, dot(end_slope(support, query, phi, 1., rounds), way).item()))
