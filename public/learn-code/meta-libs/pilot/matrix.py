"""Which test notices which mistake? A small network, 8 farms, double precision, one thread."""
import copy, time; T0 = time.perf_counter()
import torch
from torch.func import functional_call
torch.set_num_threads(1); torch.set_default_dtype(torch.float64)
def farms(n, seed, k=8):
    g = torch.Generator().manual_seed(seed); out = []
    for _ in range(n):
        a = torch.randn(4, generator=g); a0 = 5 + 1.5 * torch.randn(1, generator=g)
        shift = torch.randn(3, generator=g)                       # farms differ in their fruit too
        x = torch.randn(2 * k, 3, generator=g) + shift
        y = a0 + x @ a[:3] + a[3] * torch.sin(2 * x[:, :1].squeeze())
        out.append((x[:k], y[:k, None], x[k:], y[k:, None]))
    return out
def net(kind, seed=0):
    torch.manual_seed(seed); L = torch.nn
    extra = {"plain": [], "norm": [L.BatchNorm1d(16)], "drop": [L.Dropout(.2)]}[kind]
    return L.Sequential(L.Linear(3, 16), *extra, L.Tanh(), L.Linear(16, 1))
mse = torch.nn.functional.mse_loss
STEPS, A, MOM = 2, .05, .9
def outer(model, tasks, mistake="none"):
    """returns the mean query loss this program prints, and the slope it would hand to the outer optimiser"""
    names = [n for n, _ in model.named_parameters()]; theta = [p for _, p in model.named_parameters()]
    for p in theta: p.grad = None
    bufs = dict(model.named_buffers()); total = 0; velocity = None; inplace_losses = 0
    momentum = MOM if "momentum" in mistake else 0
    call = lambda w, b, x: functional_call(model, {**dict(zip(names, w)), **b}, (x,))
    for xs, ys, xq, yq in tasks:
        w = theta; b = bufs if "shared" in mistake else {k: v.clone() for k, v in bufs.items()}
        if not (mistake == "momentum shared"): velocity = None
        for _ in range(STEPS):
            l = mse(call(w, b, xs), ys)
            if mistake == "inner .backward()":
                if w is theta:
                    l.backward(create_graph=True); s = [p.grad for p in theta]
                else: s = torch.autograd.grad(l, w, create_graph=True)
            else: s = torch.autograd.grad(l, w, create_graph=mistake != "no create_graph")
            if momentum: velocity = s if velocity is None else [momentum * v + g for v, g in zip(velocity, s)]; s = velocity
            if mistake == "step in place":
                for p, g in zip(theta, s): p.data -= A * g
            else: w = [p - A * g for p, g in zip(w, s)]
            if mistake == "detached copy": w = [p.detach().requires_grad_() for p in w]
        if "eval" in mistake: model.eval()
        q = mse(call(w, b, xs if mistake == "scored on the trial" else xq), ys if mistake == "scored on the trial" else yq)
        model.train()
        if mistake == "step in place": (q / len(tasks)).backward(); q = q.detach()
        total = total + q / len(tasks)
    if mistake != "step in place": total.backward()
    return total.item(), torch.cat([(torch.zeros_like(p) if p.grad is None else p.grad).flatten().detach().clone() for p in theta])
flat = lambda m: torch.cat([v.flatten().clone() for v in list(m.parameters()) + [b.double() for b in m.buffers()]])
CASES = [("plain", "none"), ("plain", "no create_graph"), ("plain", "detached copy"), ("plain", "step in place"), ("plain", "inner .backward()"),
 ("plain", "scored on the trial"), ("plain", "momentum fresh"), ("plain", "momentum shared"), ("drop", "none"), ("norm", "none"), ("norm", "shared"), ("norm", "eval"), ("norm", "eval shared")]
def falls(kind, mistake, seed):
    m = net(kind, seed); opt = torch.optim.Adam(m.parameters(), lr=.01); L = []
    for t in range(300):
        l, g = outer(m, farms(8, 10_000 * (seed + 1) + t), mistake); L.append(l); i = 0
        for p in m.parameters(): p.grad = g[i:i + p.numel()].view_as(p).clone(); i += p.numel()
        opt.step()
    return sum(L[:20]) / 20, sum(L[-20:]) / 20
if __name__ == "__main__":
    tasks = farms(8, 1)
    for kind, mistake in CASES:
        base = net(kind); fresh = lambda: copy.deepcopy(base)
        torch.manual_seed(5); m = fresh(); before = flat(m); l1, g1 = outer(m, tasks, mistake); moved = (flat(m) - before).abs().max().item()
        l2, g2 = outer(m, tasks, mistake); twice = max(abs(l1 - l2), (g1 - g2).abs().max().item())
        l3, g3 = outer(fresh(), tasks[::-1], mistake); order = max(abs(l1 - l3), (g1 - g3).abs().max().item())
        torch.manual_seed(9); u = torch.randn_like(g1); u /= u.norm(); e = 1e-5
        def at(sign):
            m = fresh(); i = 0
            with torch.no_grad():
                for p in m.parameters(): p += sign * e * u[i:i + p.numel()].view_as(p); i += p.numel()
            return outer(m, tasks, mistake)[0]
        num = (at(1) - at(-1)) / (2 * e); exact = (g1 @ u).item()
        t = time.perf_counter(); fl = falls(kind, mistake, 0)
        print(f"{kind:5s} {mistake:20s} loss {l1:8.4f} | numeric {num:9.4f} slope {exact:9.4f} | twice {twice:.1e} | order {order:.1e} | start moved {moved:.1e} | falls {fl[0]:.2f} -> {fl[1]:.2f} ({time.perf_counter()-t:.1f}s)", flush=True)
    print("seconds", round(time.perf_counter() - T0, 1))
