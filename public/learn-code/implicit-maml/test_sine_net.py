"""python -B test_sine_net.py : the hand-written network against PyTorch's own derivatives."""
import torch
import sine_net as net

torch.set_num_threads(1)
torch.manual_seed(1)
D, N = torch.float64, 3
start, v = torch.randn(N, net.WEIGHTS, dtype=D) * .4, torch.randn(N, net.WEIGHTS, dtype=D)
x, y, xq, yq = (torch.randn(N, 10, 1, dtype=D) * 2 for _ in range(4))
far = lambda a, b: ((a - b).norm() / b.norm()).item()
for kind, f in (("relu", torch.relu), ("tanh", torch.tanh)):
    def loss(w, x, y):
        a, b, c, d, e, g = net.cut(w)
        return ((f(f(x @ a + b) @ c + d) @ e + g - y) ** 2).mean((1, 2)).sum()
    w = start.clone().requires_grad_()
    g = torch.autograd.grad(loss(w, x, y), w, create_graph=True)[0]
    Hv = torch.autograd.grad(g, w, grad_outputs=v)[0]
    mine, keep = net.slope(start, x, y, kind)
    assert far(mine, g) < 1e-12 and far(net.bend_product(keep, v), Hv) < 1e-12
    q = w
    for _ in range(15):
        q = q - .005 * (torch.autograd.grad(loss(q, x, y), q, create_graph=True)[0] + 3 * (q - w))
    G, places = torch.autograd.grad(loss(q, xq, yq), w)[0], []
    end = net.walk(start, x, y, 3., .005, 15, kind, places)
    assert far(end, q) < 1e-12
    assert far(net.back_through(places, x, y, 3., .005, net.slope(end, xq, yq, kind)[0], kind), G) < 1e-11
    # with a very strong pull the system is safe: the answer must solve it
    b = net.slope(end, xq, yq, kind)[0]
    s, down = net.end_slope(end, x, y, 500., b, 60, kind)
    assert not down.any() and far(s + net.bend_product(net.slope(end, x, y, kind)[1], s) / 500., b) < 1e-8
    print(kind, "slope, bend product, walk, slope of the walk and solver: all agree")
