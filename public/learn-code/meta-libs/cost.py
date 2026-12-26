"""Time and peak memory of ONE outer step, same slope, several ways of writing it. usage: cost.py cpu|cuda"""
import sys, time, statistics as st; T0 = time.perf_counter()
import torch
from torch.func import functional_call, grad, vmap
dev = sys.argv[1]; torch.set_num_threads(1); torch.set_default_dtype(torch.float64)
if dev == "cuda":
    assert torch.cuda.is_available(); torch.cuda.set_per_process_memory_fraction(.6)
torch.manual_seed(0)
H, POINTS = 128, 20
net = torch.nn.Sequential(torch.nn.Linear(8, H), torch.nn.Tanh(), torch.nn.Linear(H, H), torch.nn.Tanh(), torch.nn.Linear(H, 1)).to(dev)
P = {k: v.detach() for k, v in net.named_parameters()}; names = list(P); A = .01
def loss(w, x, y): return ((functional_call(net, w, (x,)) - y) ** 2).mean()
def one(theta, d, J, create=True):
    w = theta
    for _ in range(J):
        s = torch.autograd.grad(loss(dict(zip(names, w)), d[0], d[1]), w, create_graph=create)
        w = [p - A * g for p, g in zip(w, s)]
    return loss(dict(zip(names, w)), d[2], d[3])
def leaf(): return [p.clone().requires_grad_() for p in P.values()]
def at_end(D, J, create=True):
    th = leaf(); sum(one(th, d, J, create) for d in zip(*D)).div(len(D[0])).backward(); return [p.grad for p in th]
def each(D, J):
    th = leaf()
    for d in zip(*D): one(th, d, J).div(len(D[0])).backward()
    return [p.grad for p in th]
def first(D, J): 
    th = leaf()
    for d in zip(*D): one(th, d, J, False).div(len(D[0])).backward()
    return [p.grad for p in th]
def fv(D, J):
    def f(p, a, b, c, e):
        w = p
        for _ in range(J): g = grad(loss)(w, a, b); w = {k: w[k] - A * g[k] for k in w}
        return loss(w, c, e)
    return list(grad(lambda p: vmap(f, (None, 0, 0, 0, 0))(p, *D).mean())(P).values())
ways = {"loop, backward at the end": at_end, "loop, backward per task": each, "torch.func with vmap": fv, "first-order, per task": first}
sync = (lambda: torch.cuda.synchronize()) if dev == "cuda" else (lambda: None)
for M in (4, 32):
    for J in (1, 5):
        D = [torch.randn(M, POINTS, n, device=dev) for n in (8, 1, 8, 1)]; T = {k: [] for k in ways}; mem = {}; ref = None
        for r in range(8):
            for k, f in ways.items():
                if dev == "cuda": torch.cuda.reset_peak_memory_stats(); base = torch.cuda.memory_allocated()
                sync(); t = time.perf_counter(); g = f(D, J); sync(); T[k].append(1e3 * (time.perf_counter() - t))
                if dev == "cuda": mem[k] = (torch.cuda.max_memory_allocated() - base) / 2**20
                if r == 0:
                    if ref is None: ref = g
                    print(f"   {k:28s} largest gap to the first way {max((a-b).abs().max().item() for a,b in zip(g, ref)):.1e}")
                del g
        for k in ways: v = sorted(T[k][1:]); print(f"{dev} tasks {M:2d} steps {J} {k:28s} ms median {st.median(v):8.1f} ({v[0]:.1f} to {v[-1]:.1f})  peak MiB {mem.get(k, float('nan')):.1f}", flush=True)
print("seconds", round(time.perf_counter() - T0, 1))
