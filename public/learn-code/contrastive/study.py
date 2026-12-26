"""Train many small encoders side by side on the graphics card.

One call trains one KIND of network for a list of members. Members differ in their drawer and in settings
that a table can hold (learning rate, tau, number of strangers, m ...). Members of one drawer start from the
same weights and see the same photographs in the same order.
"""

import sys, json, time, itertools, numpy as np, torch, torch.nn.functional as F

D = "cuda" if torch.cuda.is_available() else "cpu"
FAR = -1e9


def load(name, seeds):
    z = [np.load(f"data/{name}{s}.npz") for s in seeds]
    return {
        k: torch.stack([torch.from_numpy(q[k]) for q in z]).to(D)
        for k in ("bank", "kind", "lab", "val", "test", "test2", "ylab")
    }


def layer(i, o, start):  # start[m]: seed of member m
    out = []
    for shape in ((i, o), (1, o)):
        p = torch.stack(
            [
                (torch.rand(shape, generator=torch.Generator().manual_seed(int(s) * 1000 + layer.n)) * 2 - 1) / i**0.5
                for s in start
            ]
        ).to(D)
        layer.n += 1
        out.append(p)
    return out


def net(P, x, last_linear):
    for i in range(0, len(P), 2):
        x = torch.baddbmm(P[i + 1], x, P[i])
        if not (last_linear and i == len(P) - 2):
            x = F.relu(x)
    return x


class Adam:  # AdamW with one learning rate per member, cosine decay
    def __init__(s, P, lr, steps):
        s.P, s.lr, s.N, s.t = P, lr[:, None, None], steps, 0
        s.m = [torch.zeros_like(p) for p in P]
        s.v = [torch.zeros_like(p) for p in P]

    def step(s, G):
        lr = s.lr * 0.5 * (1 + np.cos(np.pi * s.t / s.N))
        s.t += 1
        with torch.no_grad():
            for p, g, m, v in zip(s.P, G, s.m, s.v):
                p.mul_(1 - lr * 1e-4)
                m.mul_(0.9).add_(g, alpha=0.1)
                v.mul_(0.999).addcmul_(g, g, value=0.001)
                p.sub_(lr * (m / (1 - 0.9**s.t)) / ((v / (1 - 0.999**s.t)).sqrt() + 1e-8))


def train(kind, data, members, steps, head="mlp", B=None, length=0, refresh=False, few=None, looks=(), save=None):
    """kind: batch | oneway | list | sup | untrained. members: dicts with drawer (index), seed, lr, tau and, by kind, k, out, m, draw."""
    M = len(members)
    col = lambda k, d: torch.tensor([float(q.get(k, d)) for q in members], device=D)
    dr = torch.tensor([q["drawer"] for q in members], device=D)
    seeds = [q["seed"] for q in members]
    u, first = np.unique(seeds, return_index=True)
    back = torch.tensor([list(u).index(s) for s in seeds], device=D)
    B = B or (32 if kind in ("list", "oneway") else 128)
    lr, tau, mom, k = col("lr", 1e-3), col("tau", 0.1), col("m", 0.99), col("k", 0)
    out = [q.get("out", "none") for q in members]
    oracle = torch.tensor([o == "look-alikes" for o in out], device=D)
    still = col("still", 0) > 0
    rnd = torch.tensor([o == "random" for o in out], device=D)
    bank, lab, des = data["bank"], data["lab"], data["kind"]
    N, V, dim = bank.shape[1], bank.shape[2], bank.shape[3]
    layer.n = 0
    f = layer(dim, 256, seeds) + layer(256, 64, seeds)
    g = {
        "mlp": lambda: layer(64, 64, seeds) + layer(64, 32, seeds),
        "linear": lambda: layer(64, 32, seeds),
        "none": lambda: [],
    }[head]()
    if kind == "sup":
        g = layer(64, int(data["ylab"][..., 0].max()) + 1, seeds)
    P = f + g
    [p.requires_grad_() for p in P]

    def emb(W, x):
        return F.normalize(net(W[4:], net(W[:4], x, False), True) if len(W) > 4 else net(W, x, False), dim=2)

    gens = [torch.Generator(D).manual_seed(int(s) + 77) for s in u]
    draw = lambda fn: torch.stack([fn(q) for q in gens])[back]  # the same draws for all members of a drawer
    log = []
    ages = []

    def features(at):
        with torch.no_grad():
            H = {n: net(f, data[n][dr].float(), False) for n in ("val", "test", "test2")}
            L = torch.cat([net(f, lab[dr, :, v].float(), False)[:, :, None] for v in range(lab.shape[2])], 2)
            Z = {
                n: (F.normalize(net(g, h, True), dim=2) if g and kind != "sup" else F.normalize(h, dim=2))
                for n, h in H.items()
            }
            R = {n: net(g, H[n], True) if g and kind != "sup" else H[n] for n in ("val", "test")}
            ZL = F.normalize(
                net(g, L.flatten(1, 2), True).unflatten(1, L.shape[1:3]) if g and kind != "sup" else L, dim=3
            )
            own = net(g, H["test"], True).argmax(2) if kind == "sup" else None
            ownv = net(g, H["val"], True).argmax(2) if kind == "sup" else None
        c = lambda t: t.cpu().numpy()
        for i, q in enumerate(members):
            np.savez(
                f"{save}_{at}_{i}.npz",
                lab=c(L[i]).astype(np.float32),
                val=c(H["val"][i]),
                test=c(H["test"][i]),
                zlab=c(ZL[i]).astype(np.float32),
                zval=c(Z["val"][i]),
                ztest=c(Z["test"][i]),
                ztest2=c(Z["test2"][i]),
                rawval=c(R["val"][i]),
                rawtest=c(R["test"][i]),
                loss=c(torch.stack(log)[:, i]) if log else [],
                meta=json.dumps(
                    dict(q, kind=kind, head=head, B=B, length=length, steps=steps, at=at, refresh=refresh)
                ),
                **({"own": c(own[i]), "ownval": c(ownv[i])} if own is not None else {}),
                ages=json.dumps([a[i] for a in ages]),
            )

    if kind == "untrained":
        return features(0)
    opt = Adam(P, lr, steps)
    T = tau[:, None, None]
    I = torch.arange(B, device=D)
    ar = torch.arange(M, device=D)[:, None]
    if kind == "list":
        S = [p.detach().clone() for p in P]
        Q = F.normalize(draw(lambda q: torch.randn(length, 32, device=D, generator=q)), dim=2)
        ids = draw(
            lambda q: torch.stack(
                [
                    torch.randint(0, N, (length,), device=D, generator=q),
                    torch.randint(0, V, (length,), device=D, generator=q),
                ],
                1,
            )
        )
        born = torch.full((length,), -(10**6), device=D)
        ptr = 0
    if kind == "batch":
        eye = torch.eye(2 * B, device=D, dtype=torch.bool)
        pos = torch.cat([I + B, I])
        part = torch.zeros_like(eye)
        part[torch.arange(2 * B), pos] = True
    if kind == "sup":
        rows = torch.tensor(np.stack([few[q["seed"]][q["draw"]] for q in members]), device=D)
        y = data["ylab"][dr][..., 0].long()
    for s in range(steps):
        if s in looks:
            features(s)
        ix = draw(lambda q: torch.rand(N, device=D, generator=q).topk(B).indices)
        v1 = draw(lambda q: torch.randint(0, V, (B,), device=D, generator=q))
        v2 = (v1 + draw(lambda q: torch.randint(1, V, (B,), device=D, generator=q))) % V
        if kind == "sup":
            j = rows.gather(1, ix % rows.shape[1])
            L = net(P, lab[dr[:, None], j, v1 % lab.shape[2]].float(), True)
            l = F.cross_entropy(L.flatten(0, 1), y.gather(1, j).flatten(), reduction="none")
        else:
            x1, x2 = bank[dr[:, None], ix, v1].float(), bank[dr[:, None], ix, v2].float()
        if kind == "batch":
            e = emb(P, torch.cat([x1, x2], 1))
            L = (e @ e.mT / T).masked_fill(eye, FAR)
            if oracle.any() or rnd.any():
                d = des[dr[:, None], ix].repeat(1, 2)
                same = (d[:, :, None] == d[:, None]) & ~part & ~eye
                place = draw(
                    lambda q: torch.rand(2 * B, 2 * B, device=D, generator=q)
                    .masked_fill(eye | part, 9.0)
                    .argsort(1)
                    .argsort(1)
                )
                random_out = place < same.sum(2, keepdim=True)  # as many as the row's look-alikes, any strangers
                L = L.masked_fill((same & oracle[:, None, None]) | (random_out & rnd[:, None, None]), FAR)
            if k.any():
                place = draw(
                    lambda q: torch.rand(2 * B, 2 * B, device=D, generator=q)
                    .masked_fill(eye, 9.0)
                    .masked_fill(part, -1.0)
                    .argsort(1)
                    .argsort(1)
                )
                L = L.masked_fill((place > k[:, None, None]) & (k > 0)[:, None, None], FAR)
            l = F.cross_entropy(L.flatten(0, 1), pos.repeat(M), reduction="none")
        if kind == "oneway":
            e, o = emb(P, x1), emb(P, x2)
            o = torch.where(still[:, None, None], o.detach(), o)
            l = F.cross_entropy((e @ o.mT / T).flatten(0, 1), I.repeat(M), reduction="none")
        if kind == "list":
            e = emb(P, x1)
            with torch.no_grad():
                for a, w in zip(S, P):
                    a.mul_(mom[:, None, None]).add_(w * (1 - mom[:, None, None]))
                key = emb(S, x2)
                if refresh:
                    Q = emb(S, bank[dr[:, None], ids[..., 0], ids[..., 1]].float())
            L = torch.cat([(e * key).sum(2, keepdim=True), e @ Q.mT.clone()], 2) / T
            l = F.cross_entropy(L.flatten(0, 1), torch.zeros(M * B, dtype=torch.long, device=D), reduction="none")
        l = l.unflatten(0, (M, B * 2 if kind == "batch" else B)).mean(1)
        opt.step(torch.autograd.grad(l.sum(), P))
        log.append(l.detach())
        if kind == "list":
            if (
                s + 1 in (100, 300, 1000, 3000, steps) and s >= length // B and not refresh
            ):  # what would today's slow encoder say of the photographs in the list?
                with torch.no_grad():
                    now = emb(S, bank[dr[:, None], ids[..., 0], ids[..., 1]].float())
                    C = Q @ now.mT
                    own = C.diagonal(dim1=1, dim2=2)
                    age = s - born
                    hit = (C >= own[:, :, None]).sum(2) == 1
                    ages.append(
                        [
                            dict(
                                step=s + 1,
                                all=float(C[i].mean()),
                                by=[
                                    [int(a), float(own[i][age == a].mean()), float(hit[i][age == a].float().mean())]
                                    for a in (1, 2, 4, 8, 16, 32)
                                    if (age == a).any()
                                ],
                            )
                            for i in range(M)
                        ]
                    )
            p_ = (ptr + I) % length
            Q[:, p_] = key
            ids[:, p_] = torch.stack([ix, v2], 2)
            born[p_] = s
            ptr = (ptr + B) % length
    features(steps)


def grid(seeds, **axes):
    return [
        dict(zip(axes, c), seed=s, drawer=i) for c in itertools.product(*axes.values()) for i, s in enumerate(seeds)
    ]
