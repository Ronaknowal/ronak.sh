"""Evenings at the bar, for many towns side by side."""
import math, torch
from net import D, L, N
NOISE = .5


class Towns:
    """arm: p chance of a second round, C regulars, c chance of another drink tonight, a skew of visits, seed of the town"""
    def __init__(s, arms, dev, run=0):
        s.arms, s.M, s.dev = arms, len(arms), dev; s.g = torch.Generator(dev).manual_seed(900 + run)
        s.C = torch.tensor([a["C"] for a in arms], device=dev); s.begin = torch.cat([s.C.new_zeros(1), s.C.cumsum(0)[:-1]])[:, None, None]
        s.p = torch.tensor([a["p"] for a in arms], device=dev)[:, None]; s.c = torch.tensor([a["c"] for a in arms], device=dev)[:, None, None]
        mu, use, cum = [], [], torch.ones(s.M, int(s.C.max()), device=dev)
        for i, a in enumerate(arms):
            g = torch.Generator().manual_seed(1000 + a["seed"]); mu.append(torch.randn(a["C"], D, generator=g)); use.append(torch.randint(L, (a["C"],), generator=g))
            w = 1 / torch.arange(1, a["C"] + 1).double() ** a["a"]; cum[i, :a["C"]] = (w.cumsum(0) / w.sum()).float().to(dev)
        s.mu, s.use, s.cum = torch.cat(mu).to(dev), torch.cat(use).to(dev), cum; s.cum[:, -1] = 1.
    def rand(s, *q): return torch.rand(q, device=s.dev, generator=s.g)
    def other(s, y): return (y + torch.randint(1, L, y.shape, device=s.dev, generator=s.g)) % L
    def look(s, m): return (m + NOISE * torch.randn(m.shape, device=s.dev, generator=s.g)) / math.sqrt(1 + NOISE ** 2)
    def draw(s, B, n): return torch.minimum(torch.searchsorted(s.cum, s.rand(s.M, B * n)).reshape(s.M, B, n), s.C[:, None, None] - 1)
    def guests(s, B, n):                             # n different regulars
        z = s.draw(B, n)
        for _ in range(40):
            same = (z[..., :, None] == z[..., None, :]).tril(-1).any(-1)
            if not same.any(): break
            z = torch.where(same, s.draw(B, n), z)
        return z + s.begin                           # row in the joint table
    def evenings(s, B):
        n = N + 1; z = s.guests(B, n); y = s.use[z]; y = torch.where(s.rand(*y.shape) < s.c, s.other(y), y)
        own = torch.arange(n, device=s.dev).expand(s.M, B, n); src = own.clone()
        for j in range(1, n):
            back = (s.rand(s.M, B) * j).long().clamp(max=j - 1)
            src[:, :, j] = torch.where(s.rand(s.M, B) < s.p, src.gather(2, back[..., None])[..., 0], src[:, :, j])
        return s.look(s.mu[z.gather(2, src)]), y.gather(2, src), src != own
    def tests(s, B):
        """name -> faces, drinks (the last one is never shown), right answer(s)"""
        M, out = s.M, {}; b = torch.randint(N, (M, B, 1), device=s.dev, generator=s.g); at = b[..., None].expand(-1, -1, -1, D)
        m = torch.randn(M, B, N, D, device=s.dev, generator=s.g); y = torch.randint(L, (M, B, N), device=s.dev, generator=s.g); t = y.gather(2, b)
        out["new"] = (s.look(torch.cat([m, m.gather(2, at)], 2)), torch.cat([y, t], 2), t)
        z = s.guests(B, N + 1); y = s.use[z]; out["usual"] = (s.look(s.mu[z]), y, y[..., -1:])
        z, y = z[..., :N], y[..., :N]; u = y.gather(2, b); zz = torch.cat([z, z.gather(2, b)], 2)
        out["returning"] = (s.look(s.mu[zz]), torch.cat([y, u], 2), u)
        out["empty"] = (s.look(s.mu[zz[..., -1:]]), u, u)          # the same regular, first of the evening
        t = s.other(u); out["changed"] = (s.look(s.mu[zz]), torch.cat([y.scatter(2, b, t), t], 2), torch.cat([t, u], 2))
        return out
