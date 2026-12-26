"""The measured trainings: many small networks side by side on one card.

A lane is one network with its own seed, pictures, order, holes and learning rate. test_mae.py checks that
a lane gives the same answers as the readable network in mae.py. Learning rate: 200 steps of warm-up, then
constant, so that the first 1,000 steps of a long training ARE the short training.

    python study.py --target evened --seeds 1000 1001 --steps 1000 --out runs
"""
import argparse, hashlib, math, time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

import targets
from mae import D, DEC, Decoder, Encoder, positions
from mats import LAMP, N, SCALE, make_mats, patches

PARTS = dict(unlabelled=(1, 8000), labelled=(2, 4000), validation=(3, 1000), test=(4, 2000))
READ_AT = (500, 1000, 2000, 3000, 4000)
WARM_UP, DECAY = 200, 0.05
WIDE = 128                             # numbers in the last layer: 16 pixels, 64 features or up to 128 words


def pictures(seed, part, lamp=True, weave=None, folder=None):
    """Patches of one part of a seed's pictures. A copy on disk saves drawing them again."""
    offset, count = PARTS[part]
    name = Path(folder or ".") / f"mats-s{seed}-{part}-lamp{int(lamp)}{'' if weave is None else f'-w{weave}'}.npy"
    if folder and name.exists():
        return np.load(name)
    strength = {} if weave is None else dict(weave=weave)
    m = make_mats(count, 10 * seed + offset, lamp=LAMP if lamp else 0, **strength)
    x = patches(m["x"] / SCALE).astype("f4")
    if folder:
        np.save(name, x)
    return x


def answers_about(seed, part):
    offset, count = PARTS[part]
    m = make_mats(count, 10 * seed + offset)
    return m["kind"], m["right"]


class Lanes:
    """The networks of mae.py, V at a time. All weights of a lane lie in one row of `flat`."""

    def __init__(self, seeds, answers, device):
        rows, self.shapes = [], None
        for s in seeds:
            torch.manual_seed(s)
            parts = [*(("e." + k, v) for k, v in Encoder().state_dict().items()),
                     *(("d." + k, v) for k, v in Decoder(answers).state_dict().items())]
            self.shapes = [(k, tuple(v.shape)) for k, v in parts]
            rows.append(torch.cat([v.reshape(-1) for _, v in parts]))
        self.flat = torch.stack(rows).to(device).requires_grad_()
        self.encoder_size = sum(math.prod(z) for k, z in self.shapes if k[0] == "e")
        self.place = positions(D).to(device), positions(DEC).to(device)

    def weights(self, flat):
        sizes = [math.prod(z) for _, z in self.shapes]
        return {k: q.view(len(flat), *z) for (k, z), q in zip(self.shapes, flat.split(sizes, 1))}

    def one(self, lane, flat=None):
        """Back to a readable encoder and decoder."""
        flat = self.flat.detach() if flat is None else flat
        w = {k: q[lane].cpu().clone() for k, q in self.weights(flat).items()}
        e = Encoder(); e.load_state_dict({k[2:]: q for k, q in w.items() if k[0] == "e"})
        d = Decoder(w["d.leave.weight"].shape[0]); d.load_state_dict({k[2:]: q for k, q in w.items() if k[0] == "d"})
        return e, d


# h is (V, B, T, width) everywhere below
def linear(w, name, h):
    V, B, T, d = h.shape
    return torch.baddbmm(w[name + ".bias"][:, None], h.reshape(V, B * T, d), w[name + ".weight"].transpose(1, 2)).view(V, B, T, -1)


def norm(w, name, h):
    return F.layer_norm(h, h.shape[-1:]) * w[name + ".weight"][:, None, None] + w[name + ".bias"][:, None, None]


def block(w, name, h, heads=4):
    V, B, T, d = h.shape
    q, k, v = linear(w, name + ".qkv", norm(w, name + ".norm1", h)).view(V * B, T, 3, heads, d // heads).permute(2, 0, 3, 1, 4)
    look = F.scaled_dot_product_attention(q, k, v).transpose(1, 2).reshape(V, B, T, d)
    h = h + linear(w, name + ".out", look)
    return h + linear(w, name + ".down", F.gelu(linear(w, name + ".up", norm(w, name + ".norm2", h))))


def take(h, index):
    return h.gather(2, index[..., None].expand(-1, -1, -1, h.shape[-1]))


def encode(w, place, x, keep=None, layers=False):
    h = linear(w, "e.enter", x) + place
    if keep is not None:
        h = take(h, keep)
    out = []
    for i in range(3):
        h = block(w, f"e.blocks.{i}", h); out.append(h)
    return out if layers else norm(w, "e.norm", h)


def decode(w, place, h, put_back):
    V, B, T, _ = h.shape
    holes = w["d.mask_token"].view(V, 1, 1, DEC).expand(V, B, N - T, DEC)
    h = take(torch.cat([linear(w, "d.enter", h), holes], 2), put_back) + place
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


def name_of(a):
    """Every setting stands in the name."""
    same = lambda q: "-".join(str(z) for z in dict.fromkeys(q))
    return (f"{a['target']}_r{a['r_mask']}_c{a['weave']}_{a['pictures']}_b{a['batch']}_lr{same(a['rates'])}"
            f"_m{same(a['momenta']) if a['target'] == 'copy' else 'none'}"
            f"_K{same(a['words']) if 'words' in a['target'] else 'none'}_s{same(a['seeds'])}")


def arm(target, seeds, rates=(1e-3,), words=(64,), momenta=(0.998,), pictures="mats"):
    """A group of lanes that differ in seed and settings only. One value stands for all lanes."""
    rates, words, momenta = [list(q) * len(seeds) if len(q) == 1 else list(q) for q in (rates, words, momenta)]
    return dict(target=target, seeds=list(seeds), rates=rates, words=words, momenta=momenta, pictures=pictures)


def train(arms, r_mask=0.5, steps=4000, batch=64, weave=0.1, read_at=READ_AT, out="runs", folder=None, device="cuda",
          clock=False, minutes=None, end=None, go_on=None):
    """Train all lanes of all arms together. Every network has a last layer of WIDE numbers; an arm that needs fewer
    uses the first ones, and the others get no slope. After `minutes` the state is saved; the same call goes on from there.
    end: file for the state after the last step. go_on: (such a file, lanes): begin with those lanes of it."""
    out = Path(out); out.mkdir(exist_ok=True, parents=True); begin = time.time()
    for a in arms:
        a.update(r_mask=r_mask, batch=batch, weave=weave, steps=steps, warm_up=WARM_UP, decay=DECAY)
    names = [name_of(a) for a in arms]
    if all((out / f"{n}_t{max(q for q in read_at if q <= steps)}.pt").exists() for n in names) and not clock:
        return print("already there:", *names)
    flat_list = lambda key: [q for a in arms for q in a[key]]
    seeds, rates, words, momenta = map(flat_list, ("seeds", "rates", "words", "momenta"))
    V, first = len(seeds), np.cumsum([0] + [len(a["seeds"]) for a in arms])
    group = [slice(int(i), int(j)) for i, j in zip(first, first[1:])]
    keys = [(s, a["pictures"]) for a in arms for s in a["seeds"]]

    def load(part):                                     # one copy for each seed and kind of pictures
        once = {}
        for s, kind in dict.fromkeys(keys):
            x = torch.tensor(pictures(s, part, kind != "no-lamp", weave if weave != 0.1 else None, folder)).to(device)
            once[s, kind] = targets.evened_out(x) if kind == "evened" else x
        return once
    x_of = load("unlabelled")
    where = {k: i for i, k in enumerate(x_of)}
    x_all, at = torch.stack(list(x_of.values())), torch.tensor([where[k] for k in keys], device=device)[:, None]
    lanes = Lanes(seeds, WIDE, device); opt = AdamW(lanes.flat, rates)
    slow, sheets = lanes.flat.detach().clone(), {}
    for a, g in zip(arms, group):
        if "words" in a["target"]:
            found = {}
            for s, K in dict.fromkeys(zip(a["seeds"], a["words"])):
                p = x_of[s, a["pictures"]] if a["target"] == "words-raw" else targets.evened_out(x_of[s, a["pictures"]])
                found[s, K] = targets.nearest_word(p, targets.find_words(p, K, s))
            K = torch.tensor(a["words"], device=device)
            sheets[g.start] = torch.stack([found[q] for q in zip(a["seeds"], a["words"])]), torch.arange(WIDE, device=device) >= K[:, None]
    copies = [g for a, g in zip(arms, group) if a["target"] == "copy"]
    m_of = torch.tensor(momenta, device=device)[:, None]
    draws = {s: torch.Generator(device).manual_seed(77 + s) for s in dict.fromkeys(seeds)}     # one luck for each seed
    lane_seed = torch.tensor([list(draws).index(s) for s in seeds], device=device)
    visible, losses, spread, kept, start = round(N * (1 - r_mask)), [], {}, torch.zeros(V, device=device), 0
    pause = out / f"pause_{hashlib.md5(' '.join(names).encode()).hexdigest()[:10]}.pt"
    state = lambda t: dict(start=t, losses=losses, spread=spread, flat=lanes.flat.detach(), slow=slow, m=opt.m, v=opt.v,
                           draws=[g.get_state() for g in draws.values()], seeds=list(draws))
    if (pause.exists() or go_on) and not clock:
        q = torch.load(pause if pause.exists() else go_on[0], weights_only=True)
        if not pause.exists():
            q.update({k: q[k][go_on[1]] for k in ("flat", "slow", "m", "v")}, losses=[[z[i] for i in go_on[1]] for z in q["losses"]],
                     draws=[z for z, s in zip(q["draws"], q["seeds"]) if s in draws])
        start, losses, spread = q["start"], q["losses"], q["spread"]
        lanes.flat.data.copy_(q["flat"]); slow.copy_(q["slow"]); opt.m.copy_(q["m"]); opt.v.copy_(q["v"]); opt.t = start
        for g, z in zip(draws.values(), q["draws"]):
            g.set_state(z)
    check = {q: load(q) for q in ("labelled", "validation", "test")} if not clock else {}
    drawn = time.time()

    for t in range(start, steps):
        if t % 50 == 0:
            if minutes and t % 100 == 0 and time.time() - begin > 60 * minutes:
                torch.save(state(t), pause)
                return print(f"paused after {t} steps, {time.time() - begin:.0f} s: call again", flush=True)
            rows = torch.stack([torch.randint(x_all.shape[1], (50, batch), generator=g, device=device) for g in draws.values()], 1)
            noise = torch.stack([torch.rand(50, batch, N, generator=g, device=device) for g in draws.values()], 1)
        i = rows[t % 50][lane_seed]
        x = x_all[at, i]
        shuffle = noise[t % 50][lane_seed].argsort(-1); hidden = shuffle[..., visible:]
        w = lanes.weights(lanes.flat)
        answers = take(decode(w, lanes.place[1], encode(w, lanes.place[0], x, shuffle[..., :visible]), shuffle.argsort(-1)), hidden)
        parts = []
        for a, g in zip(arms, group):
            answer, holes = answers[g], hidden[g]
            if "words" in a["target"]:
                sheet, beyond = sheets[g.start]
                right = sheet[torch.arange(len(sheet), device=device)[:, None], i[g]].gather(2, holes)
                loss = F.cross_entropy(answer.masked_fill(beyond[:, None, None], -1e9).flatten(0, 2), right.flatten(), reduction="none")
                parts.append(loss.view(len(sheet), -1).mean(1)); continue
            if a["target"] == "copy":
                with torch.no_grad():
                    wanted = targets.copy_features(encode(lanes.weights(slow[g]), lanes.place[0], x[g], layers=True))
            else:
                wanted = targets.evened_out(x[g]) if a["target"] == "evened" else x[g]
            parts.append((answer[..., :wanted.shape[-1]] - take(wanted, holes)).square().mean((1, 2, 3)))
        loss = torch.cat(parts)
        grad, = torch.autograd.grad(loss.sum(), lanes.flat)
        opt.step(grad)
        if t == start + 30 and device == "cuda":
            print(f"on {torch.cuda.get_device_name()}, {torch.cuda.memory_allocated() / 1e6:.0f} MB, {1000 * (time.time() - drawn) / 31:.0f} ms a step", flush=True)
        with torch.no_grad():                            # a young copy follows faster, up to its own momentum
            for g in copies:
                m = torch.clamp(m_of[g], max=1 - 1 / (t + 2)); slow[g] = slow[g] * m + lanes.flat[g] * (1 - m)
        kept += loss.detach()
        if (t + 1) % 100 == 0:
            losses.append((kept / 100).tolist()); kept.zero_()
        if t + 1 in read_at and not clock:
            with torch.no_grad():
                w = lanes.weights(lanes.flat)
                f = {q: torch.stack([torch.cat([encode({k: z[j:j + 1] for k, z in w.items()}, lanes.place[0], b[None])[0].mean(1)
                                                for b in check[q][k_].split(500)]) for j, k_ in enumerate(keys)]).cpu().numpy() for q in check}
                for g in copies:
                    x = torch.stack([check["validation"][k_][:500] for k_ in keys[g]])
                    spread[f"{t + 1} {g.start}"] = targets.spread_at_a_place(targets.copy_features(encode(lanes.weights(slow[g]), lanes.place[0], x, layers=True))).tolist()
            for a, g, name in zip(arms, group, names):
                np.savez(out / f"{name}_t{t + 1}.npz", **{q: z[g] for q, z in f.items()})
                torch.save(dict(settings=a, step=t + 1, flat=lanes.flat[g].detach().cpu().clone(), losses=[q[g] for q in losses],
                                spread=spread.get(f"{t + 1} {g.start}")), out / f"{name}_t{t + 1}.pt")
    if device == "cuda":
        torch.cuda.synchronize()
    if end:
        torch.save(state(steps), end)
    pause.unlink(missing_ok=True)
    took = time.time() - drawn
    print(f"{V} networks, steps {start} to {steps}, {took:.0f} s ({1000 * took / (steps - start):.1f} ms a step), before that {drawn - begin:.0f} s")
    for g, name in zip(group, names):
        print(" ", name, "last loss", np.round(losses[-1][g], 3).tolist() if losses else "", flush=True)
    return lanes, losses, spread


def one_arm(target, seeds, rates, words, momenta, pictures_as, **rest):
    return train([arm(target, seeds, rates, words, momenta, pictures_as)], **rest)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--target", default="evened", choices=["raw", "evened", "words-raw", "words-evened", "copy"])
    a.add_argument("--seeds", type=int, nargs="+", default=[1000]); a.add_argument("--rates", type=float, nargs="+", default=[1e-3])
    a.add_argument("--r_mask", type=float, default=0.5); a.add_argument("--words", type=int, nargs="+", default=[64])
    a.add_argument("--momenta", type=float, nargs="+", default=[0.998]); a.add_argument("--steps", type=int, default=4000)
    a.add_argument("--batch", type=int, default=64); a.add_argument("--weave", type=float, default=0.1)
    a.add_argument("--pictures_as", default="mats", choices=["mats", "evened", "no-lamp"]); a.add_argument("--out", default="runs")
    a.add_argument("--read_at", type=int, nargs="+", default=READ_AT); a.add_argument("--folder"); a.add_argument("--clock", action="store_true")
    a.add_argument("--minutes", type=float); a.add_argument("--device", default="cuda", help="cpu works for short runs")
    if (b := vars(a.parse_args()))["device"] == "cpu":
        torch.set_num_threads(1)
    one_arm(**b)
