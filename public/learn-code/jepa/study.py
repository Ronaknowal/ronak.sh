"""The measured trainings: many small networks side by side on one card.

A lane is one network with its own seed, target, holes and learning rate. test_jepa.py checks that a lane takes the
same steps as the readable network in jepa.py. Learning rate: 200 steps of warm-up, then constant.

    python study.py quilts-blocks-a --out runs          a group of the plan below
    python study.py --list
"""
import argparse, json, math, os, time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

from holes import SHOWN, choose
from jepa import D, NARROW, Encoder, Predictor, positions
from quilts import N, draw, patches

PARTS = dict(unlabelled=(1, 8000), labelled=(2, 800), validation=(3, 1000), test=(4, 2000))
WARM_UP, DECAY, BATCH, MOMENTUM, SEWINGS = 200, 0.05, 64, 0.996, 12
TARGETS = ("brightness", "waves", "waves-placed", "never-updated", "slow-copy")
FINAL, TUNING = list(range(2001, 2011)), [201, 202]


def arm(target, seeds, rate, how="blocks", world="quilts", part=None):
    """part: None, or the guard that is taken away: one-sided, slow-copy, told-where."""
    return [dict(target=target, seed=s, rate=rate, how=how, world=world, without=part) for s in seeds]


def groups(chosen=None):
    """The plan. chosen: {target-holes: rate} from the search."""
    best = lambda target, how="blocks": (chosen or {}).get(f"{target}-{how}", 1e-3)
    plan = dict(waves=(500, sum([arm(t, FINAL, 1e-3) for t in ("waves", "waves-placed")], [])))
    for how in ("blocks", "scattered"):
        plan[f"search-{how}"] = 2000, sum([arm(t, TUNING, r, how) for t in ("brightness", "slow-copy", "never-updated") for r in (1e-3, 2e-3)], [])
    q = lambda t, how="blocks", world="quilts", seeds=FINAL: arm(t, seeds, best(t, how), how, world)
    plan["quilts-1"] = 2500, q("brightness") + q("slow-copy")
    plan["quilts-2"] = 2500, q("never-updated")
    plan["quilts-3"] = 2500, q("brightness", "scattered") + q("slow-copy", "scattered")
    plan["cloth"] = 2500, q("brightness", world="cloth") + q("slow-copy", world="cloth")
    plan["guards"] = 1500, sum([arm("slow-copy", FINAL, best("slow-copy"), part=p) for p in ("one-sided", "slow-copy", "told-where")], [])
    return plan


class Lanes:
    """The networks of jepa.py, V at a time. All weights of a lane lie in one row of `flat`."""

    def __init__(self, seeds, device):
        rows, self.shapes = [], None
        for s in seeds:
            torch.manual_seed(s)
            parts = [*(("e." + k, v) for k, v in Encoder().state_dict().items()), *(("d." + k, v) for k, v in Predictor().state_dict().items())]
            self.shapes = [(k, tuple(v.shape)) for k, v in parts]
            rows.append(torch.cat([v.reshape(-1) for _, v in parts]))
        self.flat = torch.stack(rows).to(device).requires_grad_()
        self.place = positions(D).to(device), positions(NARROW).to(device)

    def weights(self, flat):
        sizes = [math.prod(z) for _, z in self.shapes]
        return {k: q.view(len(flat), *z) for (k, z), q in zip(self.shapes, flat.split(sizes, 1))}


# h is (V, B, T, width) everywhere below
def linear(w, name, h):
    V, B, T, d = h.shape
    return torch.baddbmm(w[name + ".bias"][:, None], h.reshape(V, B * T, d), w[name + ".weight"].transpose(1, 2)).view(V, B, T, -1)


def norm(w, name, h):
    return F.layer_norm(h, h.shape[-1:]) * w[name + ".weight"][:, None, None] + w[name + ".bias"][:, None, None]


def block(w, name, h, heads=4):
    V, B, T, d = h.shape
    q, k, v = linear(w, name + ".qkv", norm(w, name + ".norm1", h)).view(V * B, T, 3, heads, d // heads).permute(2, 0, 3, 1, 4)
    h = h + linear(w, name + ".out", F.scaled_dot_product_attention(q, k, v).transpose(1, 2).reshape(V, B, T, d))
    return h + linear(w, name + ".down", F.gelu(linear(w, name + ".up", norm(w, name + ".norm2", h))))


def take(h, index):
    return h.gather(2, index[..., None].expand(-1, -1, -1, h.shape[-1]))


def encode(w, place, x, shown=None):
    h = linear(w, "e.enter", x) + place
    if shown is not None:
        h = take(h, shown)
    for i in range(3):
        h = block(w, f"e.blocks.{i}", h)
    return norm(w, "e.norm", h)


def predict(w, place, h, order, lost=None):
    """lost (V,): True for lanes whose predictor is not told where the holes are."""
    V, B, T, _ = h.shape
    back, holes = order.argsort(-1), w["d.mask_token"].view(V, 1, 1, NARROW).expand(V, B, N - T, NARROW)
    if lost is not None and lost.any():
        place = place * ((back < T) | ~lost[:, None, None])[..., None]
    h = take(torch.cat([linear(w, "d.enter", h), holes], 2), back) + place
    return linear(w, "d.leave", norm(w, "d.norm", block(w, "d.blocks.0", h)))


class AdamW:
    """The usual rule, with one learning rate per lane."""

    def __init__(self, flat, rates):
        self.p, self.rate, self.t = flat, torch.tensor(rates, device=flat.device)[:, None], 0
        self.m, self.v = torch.zeros_like(flat), torch.zeros_like(flat)

    @torch.no_grad()
    def step(self, grad):
        self.t += 1
        rate = self.rate * min(1, self.t / WARM_UP)
        self.m.lerp_(grad, 0.1); self.v.lerp_(grad.square(), 0.001)
        self.p.mul_(1 - rate * DECAY)
        self.p.sub_(rate * (self.m / (1 - 0.9**self.t)) / ((self.v / (1 - 0.999**self.t)).sqrt() + 1e-8))


def waves(x, placed):
    """The 12 waves of a 4 x 4 patch: how strong each is (12 numbers), or, placed, the same with where it lies (24)."""
    z = torch.fft.rfft2(x.unflatten(-1, (4, 4))).flatten(-2)
    return torch.cat([z.real, z.imag], -1) if placed else z.abs()


class Scaled:
    """Every number brought to mean 0 and spread 1, measured on 2,000 unlabelled pictures. Constant numbers become 0."""

    def __init__(self, x, placed):
        w = waves(x[:2000], placed).flatten(0, 1)
        self.placed, self.mean, spread = placed, w.mean(0), w.std(0)
        self.spread = torch.where(spread < 1e-5, torch.inf, spread)

    def __call__(self, x):
        return (waves(x, self.placed) - self.mean) / self.spread


def spread_at_a_place(a):
    """How far answers differ between PICTURES at one and the same place; 0 = the picture no longer matters.
    Its square is what the plain answer costs: at every place the average over all pictures."""
    return a.std(-3).square().mean((-1, -2)).sqrt()


def what_it_holds(a):
    """a: 8 cloths x SEWINGS x 4 grains in a row, places, numbers. Shares of the variation at a fixed place that follow
    the cloth, the sewing and the grain (nested variance components; a share near 0 can come out slightly negative)."""
    a = a.reshape(8, SEWINGS, 4, -1); by_sewing = a.mean(2); by_cloth = by_sewing.mean(1)
    grain = a.var(2).sum(-1).mean()
    sewing = by_sewing.var(1).sum(-1).mean() - grain / 4
    cloth = by_cloth.var(0).sum() - sewing / SEWINGS - grain / (4 * SEWINGS)
    return [round((v / (cloth + sewing + grain)).item(), 4) for v in (cloth, sewing, grain)]


def name_of(a):
    return "_".join(map(str, (a["target"], a["how"], a["world"], f"lr{a['rate']}", f"without-{a['without'] or 'nothing'}", f"s{a['seed']}")))


def load(keys, device, small=False):
    out = {}
    for world, seed in dict.fromkeys(keys):
        cut = world == "quilts"
        part = lambda p: draw(PARTS[p][1] // (80 if small else 1), 10 * seed + PARTS[p][0], cut)[0]
        q = {p: torch.tensor(patches(part(p)), device=device) for p in PARTS}
        q["nested"] = torch.tensor(patches(draw(0, 10 * seed + 6, cut, SEWINGS)[0]), device=device)
        q["scaled"] = {p: Scaled(q["unlabelled"], p) for p in (False, True)}
        out[world, seed] = q
    return out


def train(lanes, steps, out, device="cuda", every=250, clock=0, small=False, exam="test"):
    """Train all lanes together; write features (for score.py) and measurements every `every` steps. A killed run goes on."""
    out = Path(out); out.mkdir(parents=True, exist_ok=True); begin = time.time()
    names, V = [name_of(a) for a in lanes], len(lanes)
    data = load([(a["world"], a["seed"]) for a in lanes], device, small)
    keys = list(data); x_all = torch.stack([data[k]["unlabelled"] for k in keys])
    at = torch.tensor([keys.index((a["world"], a["seed"])) for a in lanes], device=device)[:, None]
    net = Lanes([a["seed"] for a in lanes], device); opt = AdamW(net.flat, [a["rate"] for a in lanes])
    slow = net.flat.detach().clone()                     # every target network starts as its own encoder
    column = lambda f: torch.tensor([f(a) for a in lanes], device=device)
    m = column(lambda a: 1.0 if a["target"] == "never-updated" else 0.0 if a["without"] in ("one-sided", "slow-copy") else MOMENTUM)[:, None]
    lost = column(lambda a: a["without"] == "told-where")
    by_net = [j for j, a in enumerate(lanes) if a["target"] in ("slow-copy", "never-updated")]
    both = [j for j in by_net if lanes[j]["without"] == "one-sided"]
    fixed = {j: a["target"] for j, a in enumerate(lanes) if j not in by_net}
    # one luck for each seed: the same pictures in the same order and the same random numbers for the holes in every arm
    seeds, kinds = list(dict.fromkeys(a["seed"] for a in lanes)), list(dict.fromkeys(a["how"] for a in lanes))
    order_luck = {s: torch.Generator(device).manual_seed(77 + s) for s in seeds}
    hole_luck = {(s, how): torch.Generator(device).manual_seed(10_000 + s) for s in seeds for how in kinds}
    si = column(lambda a: seeds.index(a["seed"])); hi = column(lambda a: list(hole_luck).index((a["seed"], a["how"])))
    log = [dict(a, name=n, steps=[], loss=[], spread_target=[], spread_own=[], target_holds=[], own_holds=[]) for a, n in zip(lanes, names)]
    pause, start = out / f"pause_{names[0]}_{V}.pt", 0
    lucks = [*order_luck.values(), *hole_luck.values()]
    if pause.exists() and not clock:
        q = torch.load(pause, weights_only=False); start, log = q["start"], q["log"]
        net.flat.data.copy_(q["flat"]); slow.copy_(q["slow"]); opt.m.copy_(q["m"]); opt.v.copy_(q["v"]); opt.t = start
        for g, z in zip(lucks, q["lucks"]): g.set_state(z)

    def answers(j, x, flat):                             # what lane j is asked for, on pictures x (B, N, 16)
        if j in fixed:
            return x if fixed[j] == "brightness" else data[lanes[j]["world"], lanes[j]["seed"]]["scaled"][fixed[j] == "waves-placed"](x)
        return F.layer_norm(encode(net.weights(flat[j:j + 1]), net.place[0], x[None])[0], (D,))

    @torch.no_grad()
    def read(t, losses):
        kept = {}
        for j, a in enumerate(lanes):
            q = data[a["world"], a["seed"]]; flat = net.flat.detach()
            own = lambda x: encode(net.weights(flat[j:j + 1]), net.place[0], x[None])[0]
            r = log[j]; r["steps"].append(t); r["loss"].append(losses[j] if losses else None)
            x = q["validation"][:500]
            r["spread_target"].append(spread_at_a_place(answers(j, x, slow)).item()); r["spread_own"].append(spread_at_a_place(F.layer_norm(own(x), (D,))).item())
            r["target_holds"].append(what_it_holds(answers(j, q["nested"], slow))); r["own_holds"].append(what_it_holds(F.layer_norm(own(q["nested"]), (D,))))
            kept[j] = np.concatenate([own(q[p]).mean(1).cpu().numpy() for p in ("labelled", exam)])
        np.savez(out / f"features_{names[0]}_{V}_t{t}.npz", names=names, features=np.stack([kept[j] for j in range(V)]).astype("f4"))

    if not start and not clock: read(0, None)
    kept, tick = torch.zeros(V, device=device), time.time()
    for t in range(start, start + clock if clock else steps):
        if t % 50 == 0:
            rows = torch.stack([torch.randint(x_all.shape[1], (50, BATCH), generator=g, device=device) for g in order_luck.values()])
            pairs = [choose(50 * BATCH, g, how) for (_, how), g in hole_luck.items()]
            orders = torch.stack([o for o, _ in pairs]).view(-1, 50, BATCH, N); masks = torch.stack([q for _, q in pairs]).view(-1, 50, BATCH, N)
        x, order, asked = x_all[at, rows[si, t % 50]], orders[hi, t % 50], masks[hi, t % 50]
        w = net.weights(net.flat)
        forecast = predict(w, net.place[1], encode(w, net.place[0], x, order[..., :SHOWN]), order, lost)
        loss, share = torch.zeros(V, device=device), asked.float() / asked.sum((1, 2), keepdim=True)
        if by_net:
            with torch.no_grad():
                wanted = F.layer_norm(encode(net.weights(slow[by_net]), net.place[0], x[by_net]), (D,))
            if both:                                     # correct the answer side as well: today's network, with slopes
                here = [by_net.index(j) for j in both]
                wanted = wanted.clone(); wanted[here] = F.layer_norm(encode(net.weights(net.flat[both]), net.place[0], x[both]), (D,))
            loss = loss.index_add(0, torch.tensor(by_net, device=device), (((forecast[by_net] - wanted) ** 2).mean(-1) * share[by_net]).sum((1, 2)))
        if fixed:
            parts = []
            for j in fixed:
                wanted = answers(j, x[j], None)
                parts.append((((forecast[j][..., :wanted.shape[-1]] - wanted) ** 2).mean(-1) * share[j]).sum())
            loss = loss.index_add(0, torch.tensor(list(fixed), device=device), torch.stack(parts))
        grad, = torch.autograd.grad(loss.sum(), net.flat)
        opt.step(grad)
        with torch.no_grad():
            slow.mul_(m).add_(net.flat * (1 - m))
        kept += loss.detach()
        if (t + 1) % every == 0 and not clock:
            read(t + 1, (kept / every).tolist()); kept.zero_()
            torch.save(dict(start=t + 1, log=log, flat=net.flat.detach(), slow=slow, m=opt.m, v=opt.v, lucks=[g.get_state() for g in lucks]), pause)
            print(f"  step {t + 1}, {time.time() - begin:.0f} s", flush=True)
    if device == "cuda": torch.cuda.synchronize()
    took = time.time() - tick
    print(f"{V} networks, steps {start} to {t + 1}: {took:.0f} s, {1000 * took / (t + 1 - start):.0f} ms a step; before that {tick - begin:.0f} s", flush=True)
    if not clock:
        for r in log:
            (out / f"log_{r['name']}.json").write_text(json.dumps(r))
        pause.unlink(missing_ok=True)
    return net, slow, log


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("group", nargs="*"); a.add_argument("--out", default="runs"); a.add_argument("--clock", type=int, default=0)
    a.add_argument("--list", action="store_true"); a = a.parse_args()
    here = Path(__file__).parent / "chosen.json"
    plan = groups(json.loads(here.read_text())["rates"] if here.exists() else None)
    if a.list:
        for k, (steps, lanes) in plan.items(): print(f"{k:18s} {len(lanes):3d} networks, {steps} steps")
        raise SystemExit
    assert torch.cuda.is_available(), "no graphics card"
    torch.cuda.set_per_process_memory_fraction(0.6); torch.set_num_threads(1)
    for g in a.group:
        steps, lanes = plan[g]
        assert a.clock or g.startswith(("search", "waves")) or here.exists(), "the search has not been closed"
        if all((Path(a.out) / f"log_{name_of(q)}.json").exists() for q in lanes) and not a.clock:
            print(g, "is already there"); continue
        print(g, flush=True); train(lanes, steps, a.out, clock=a.clock, exam="validation" if g.startswith("search") else "test")
