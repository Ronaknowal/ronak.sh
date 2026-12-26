"""python train.py <run name> <steps> <arms.json> [seconds]   trains the listed networks together, saves readings at every mark"""
import json, os, sys, time, torch, torch.nn.functional as F
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from net import *; from town import Towns
BATCH, BLOCK, HERE = 128, 10, os.path.dirname(os.path.abspath(__file__))


def reading(w, tw, B, chunk=128):
    """share right in five readings, counted on B evenings"""
    n = {}
    with torch.no_grad():
        for _ in range(B // chunk):
            for k, (x, y, t) in tw.tests(chunk).items():
                g = forward(w, x, y)[:, :, -1].argmax(-1)
                if k == "changed": pairs = {"tonight": g == t[..., 0], "habit": g == t[..., 1]}
                else: pairs = {k: g == t[..., 0]}
                for q, r in pairs.items(): n[q] = n.get(q, 0) + r.sum(1)
    return {k: (v / B).cpu().tolist() for k, v in n.items()}


def marks(steps): return sorted({0, steps} | {round(30 * (steps / 30) ** (i / 27)) for i in range(28)} | set(range(0, steps + 1, 500)))


def train(arms, steps, run, dev="cuda", quiet=False, small=1, short=None):
    t0 = time.time(); tw, te = Towns(arms, dev, run), Towns(arms, dev, 50 + run); M = len(arms)
    row = start([a["seed"] for a in arms], dev).requires_grad_(); m1, m2 = torch.zeros_like(row), torch.zeros_like(row)
    lr = torch.tensor([a["lr"] for a in arms], device=dev)[:, None]; at, hist, rows = set(marks(steps)), [], {}; losses = []; block = None
    for t in range(steps + 1):
        if t in at and not (short and t):
            w = cut(row.detach()); end = t == steps; hist.append(dict(step=t, choose=reading(w, te, (2048 if end else 256) // small), score=reading(w, te, (2048 if end else 512) // small)))
            if t % 500 == 0: rows[t] = row.detach().cpu().clone()
        if t == (short or steps): break
        if t % BLOCK == 0: x_, y_, r_ = tw.evenings(BATCH * BLOCK)
        i = t % BLOCK * BATCH; x, y, r = x_[:, i:i + BATCH], y_[:, i:i + BATCH], r_[:, i:i + BATCH]
        l = F.cross_entropy(forward(cut(row), x, y).reshape(-1, L), y.reshape(-1), reduction="none").reshape(M, BATCH, -1)
        g, = torch.autograd.grad(l.mean((1, 2)).sum(), row); l = l.detach()
        with torch.no_grad():
            losses.append(torch.stack([l.mean((1, 2)), (l * r).sum((1, 2)) / r.sum((1, 2)).clamp(min=1), (l * ~r).sum((1, 2)) / (~r).sum((1, 2))]))
            g *= (1 / g.norm(dim=1, keepdim=True)).clamp(max=1); m1.lerp_(g, .1); m2.lerp_(g * g, .01)
            row -= lr * min(1, (t + 1) / 200) * (m1 / (1 - .9 ** (t + 1))) / ((m2 / (1 - .99 ** (t + 1))).sqrt() + 1e-8)
        if not quiet and t % 500 == 0: print(t, f"{time.time() - t0:.0f} s", flush=True)
    loss = torch.stack(losses).cpu()                 # [steps, 3, M]: all, second rounds, first visits
    return dict(arms=arms, steps=steps, hist=hist, loss=loss, rows=rows, last=row.detach().cpu(), seconds=time.time() - t0)


if __name__ == "__main__":
    name, steps, arms = sys.argv[1], int(sys.argv[2]), json.load(open(sys.argv[3])); short = int(sys.argv[4]) if len(sys.argv) > 4 else None
    assert torch.cuda.is_available(), "no card"; torch.cuda.set_per_process_memory_fraction(.3)
    r = train(arms, steps, sum(map(ord, name)) % 40, short=short)
    print(name, len(arms), "networks", round(r["seconds"], 1), "s; peak GB", round(torch.cuda.max_memory_allocated() / 1e9, 2), "reserved", round(torch.cuda.max_memory_reserved() / 1e9, 2))
    if not short:
        f = os.path.join(HERE, "runs", name); k = 50; lo = r["loss"]; last = min(300, steps)
        js = dict(arms=arms, steps=steps, seconds=r["seconds"], hist=r["hist"], last300=lo[-last:, 0].mean(0).tolist(),
                  loss=dict(step=list(range(k, steps + 1, k)), **{n: lo[:steps // k * k, j].reshape(-1, k, len(arms)).mean(1).T.tolist() for j, n in enumerate(("all", "second", "first"))}))
        json.dump(js, open(f + ".tmp", "w")); os.replace(f + ".tmp", f + ".json"); torch.save(dict(arms=arms, rows=r["rows"]), f + ".ptmp"); os.replace(f + ".ptmp", f + ".pt")
