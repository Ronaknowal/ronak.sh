"""slopes written by hand against autograd, in double precision; ties between steps; one step on the processor or the card"""
import torch, train_pools as t
t.F = torch.float64; d = "cuda" if torch.cuda.is_available() else "cpu"
if d == "cuda": torch.cuda.set_per_process_memory_fraction(.6)
g = torch.Generator(d); g.manual_seed(1); P = t.start([1, 2], 1, d); rnd = lambda s: torch.rand(s, generator=g, device=d, dtype=torch.float64)
x = 10 * rnd((2, 4, 15)); y = t.day_t("own", t.pools_t(g, "own", (2, 4), d), x)[..., None].double(); x = (x - 5)[..., None]; xs, ys, xq, yq = x[:, :, :5], y[:, :, :5], x[:, :, 5:], y[:, :, 5:]
worst = lambda A, B: max(float((u - v).abs().max() / v.abs().max()) for u, v in zip(A, B))
for J in (1, 3):
    step = [(rnd(p.shape) * .06 - .02).requires_grad_() for p in P]; Z = [p.clone().requires_grad_() for p in P]; f = [p.expand(2, 4, *p.shape[2:]) for p in Z]
    for _ in range(J):
        s = torch.autograd.grad(((t.forward(f, xs) - ys) ** 2).mean((2, 3)).sum(), f, create_graph=True); f = [a - b * c for a, b, c in zip(f, step, s)]
    ref = torch.autograd.grad(((t.forward(f, xq) - yq) ** 2).mean((2, 3)).mean(1).sum(), Z + step); _, a, b = t.outer(P, [z.detach() for z in step], xs, ys, xq, yq, J)
    w = worst(a + b, ref); print("inner steps", J, "largest relative difference", w); assert w < 1e-10
Z = [p.clone().requires_grad_() for p in P[:4]]; l = torch.full((2, 1, 1, 1), -1., device=d, dtype=torch.float64, requires_grad=True)
w = t.ridge(t.ones(t.features(Z, xs)[1]), ys, l.exp()); ref = torch.autograd.grad(((t.ones(t.features(Z, xq)[1]) @ w - yq) ** 2).mean((2, 3)).mean(1).sum(), Z + [l])
_, a, b = t.ridge_outer(P, l.detach().exp(), xs, ys, xq, yq); w = worst(a[:4] + [b], ref); print("ridge", w); assert w < 1e-10
t.F = torch.float32; cells = [(a, .03) for a in t.ARMS]; P, S = t.train_steps({"same": cells[:1], "own": cells}, [7, 8], d, 30); alone, _ = t.train_steps({"own": cells}, [7, 8], d, 30)
assert max(float((a[2:] - b).abs().max()) for a, b in zip(P, alone)) < 1e-4; S = [z[2:] for z in S]; print("both regions in one stack: same networks as one region alone")
for c, (a, _) in enumerate(cells):
    on, tied, learned, pos = t.ARMS[a]
    for b, z in enumerate(S):
        z = z[2 * c:2 * c + 2]; spread = float((z.amax((1, 2, 3)) - z.amin((1, 2, 3))).max())
        assert (spread < 1e-6) == (bool(tied) or z[0].numel() == 1), (a, b, spread)
        if on[b] == "0": assert z.abs().max() == 0
        elif not learned: assert (z - .03).abs().max() < 1e-8
        if pos: assert z.min() >= 0
print("ties, zeros and signs of the steps hold for", ", ".join(t.ARMS))
