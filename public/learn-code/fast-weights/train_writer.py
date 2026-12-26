"""Slow weights learn, over many evenings, how to write the fast ones.

python train_writer.py settings adding   (or correcting, notebook, raw; other rates may follow): rate and length of training, seeds 100 to 102
python train_writer.py final      ten writers for each way of writing, seeds 200 to 209, and all tests
python train_writer.py dials      the same writers once more, saved, with the dials picked for 4, 8, 16 and 32 pairs

A writer is a key map B (8 x 8) and one or two dials. All seeds (and rates) train side by side in one array;
every seed draws its own past evenings. Nothing here needs a graphics card.
"""
import json
import math
import sys
import time

import torch

torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)
D, P, PAIRS, NEW, BATCH = 8, 4, 16, 4, 64


def bleed_matrix(bleed):
    i = torch.arange(D)
    return torch.eye(D) if bleed == 0 else torch.tensor(float(bleed)) ** (i[:, None] - i[None]).abs()


def evenings(generator, count, pairs, bleed):
    rule = torch.randn(count, P, D, generator=generator) / math.sqrt(D)
    sound = torch.randn(count, pairs + NEW, D, generator=generator)
    return sound @ bleed_matrix(bleed).T, sound @ rule.transpose(1, 2)


# Voices x (writers, evenings, pairs, D), wishes v, voices of new singers q. The dials are one number for each writer.
def adding(slow, x, v, q):
    keys, asked = x @ slow["B"].mT[:, None], q @ slow["B"].mT[:, None]
    desk = v.mT @ (keys / (keys ** 2).sum(-1, keepdim=True))
    return asked @ desk.mT * (D / (x.shape[2] + slow["dial"]))[:, None, None, None]


def correcting(slow, x, v, q):
    keys, asked = x @ slow["B"].mT[:, None], q @ slow["B"].mT[:, None]
    desk = torch.zeros(*x.shape[:2], P, D)
    for t in range(x.shape[2]):
        key = keys[:, :, t, None]
        error = v[:, :, t, None] - key @ desk.mT
        desk = desk + slow["dial"][:, None, None, None] * error.mT @ key / (key ** 2).sum(-1, keepdim=True)
    return asked @ desk.mT


def notebook(slow, x, v, q):
    keys, asked = x @ slow["B"].mT[:, None], q @ slow["B"].mT[:, None]
    long, loud = keys.norm(dim=-1), asked.norm(dim=-1)
    cosine = (asked / loud[..., None]) @ (keys / long[..., None]).mT * slow["dial"].exp()[:, None, None, None]
    share = torch.cat([cosine, -cosine], -1).softmax(-1)
    share = share[..., :x.shape[2]] - share[..., x.shape[2]:]
    return (share * loud[..., None] / long[..., None, :]) @ v * slow["volume"][:, None, None, None]


ways = {"adding": (adding, dict(dial=0.0)), "correcting": (correcting, dict(dial=0.5)),
        "notebook": (notebook, dict(dial=0.0, volume=1.0))}


def train(way, seeds, rates, steps, bleed=0.6):
    """Adam with its own rate for each writer: full rate for half of the steps, then down to 0 in a line."""
    answer, start = ways[way]
    n = len(seeds)
    slow = {"B": torch.eye(D).repeat(n, 1, 1), **{k: torch.full((n,), s) for k, s in start.items()}}
    slow = {k: w.requires_grad_() for k, w in slow.items()}
    past = [torch.Generator().manual_seed(1000 + s) for s in seeds]
    rates, mean, square, curve = torch.tensor(rates), {k: 0 for k in slow}, {k: 0 for k in slow}, []
    for step in range(steps):
        drawn = [evenings(g, BATCH, PAIRS, bleed) for g in past]
        x, v = torch.stack([a for a, _ in drawn]), torch.stack([b for _, b in drawn])
        loss = ((answer(slow, x[:, :, :PAIRS], v[:, :, :PAIRS], x[:, :, PAIRS:]) - v[:, :, PAIRS:]) ** 2).mean((1, 2, 3))
        slopes = torch.autograd.grad(loss.sum(), list(slow.values()))
        now = rates * min(1, 2 * (1 - step / steps))
        with torch.no_grad():
            for (k, w), g in zip(slow.items(), slopes):
                mean[k], square[k] = 0.9 * mean[k] + 0.1 * g, 0.999 * square[k] + 0.001 * g * g
                move = mean[k] / (1 - 0.9 ** (step + 1)) / ((square[k] / (1 - 0.999 ** (step + 1))).sqrt() + 1e-8)
                w -= now.view(-1, *[1] * (w.dim() - 1)) * move
        if step % 25 == 0:
            curve.append([round(e, 4) for e in loss.tolist()])
    return {k: w.detach() for k, w in slow.items()}, curve


def score(way, slow, test, pairs):
    """Share of the wish still missing, for each writer, on the same evenings."""
    x, v = test
    rows = []
    for i in range(len(slow["B"])):
        one = {k: w[i:i + 1] for k, w in slow.items()}
        rows.append(((ways[way][0](one, x[None, :, :pairs], v[None, :, :pairs], x[None, :, pairs:]) - v[None, :, pairs:]) ** 2).mean().item())
    return rows


def roundness(slow, bleed=0.6):
    """(BA)^T(BA), scaled to a mean diagonal of 1: the identity when the bleed is undone."""
    whole = slow["B"] @ bleed_matrix(bleed)
    square = whole.mT @ whole
    return square / square.diagonal(dim1=1, dim2=2).mean(-1)[:, None, None]


def raw_dials(test):
    """Raw voices, no training of a key map: the best strength and volume, read off a fine grid."""
    x, v = test
    best = []
    for way, grid in (("adding", [0.0]), ("correcting", torch.arange(0.02, 1.001, 0.02).tolist())):
        rows = []
        for dial in grid:
            slow = {"B": torch.eye(D)[None], "dial": torch.tensor([dial])}
            a, t = ways[way][0](slow, x[None, :, :PAIRS], v[None, :, :PAIRS], x[None, :, PAIRS:])[0], v[:, PAIRS:]
            volume = ((a * t).sum() / (a * a).sum()).item()
            rows.append((((volume * a - t) ** 2).mean().item(), dial, volume))
        best.append(min(rows))
    return best


def settings(way, more=()):
    test, out = evenings(torch.Generator().manual_seed(31), 2000, PAIRS, 0.6), {}
    rates, seeds = list(more) or [0.003, 0.01, 0.03], [100, 101, 102]
    if way == "raw":
        out["raw"] = raw_dials(test)
        print("raw voices, (error, strength, volume):", out["raw"])
    else:
        for steps in (1000, 3000):
            began = time.time()
            slow, _ = train(way, seeds * len(rates), [r for r in rates for _ in seeds], steps)
            rows = score(way, slow, test, PAIRS)
            out[f"{way} {steps}"] = {str(r): rows[3 * i:3 * i + 3] for i, r in enumerate(rates)}
            print(f"{way:11s}{steps:5d} steps  " + "   ".join(f"{r}: " + " ".join(f"{e:.4f}" for e in rows[3 * i:3 * i + 3])
                  for i, r in enumerate(rates)) + f"   {time.time() - began:.0f} s", flush=True)
    json.dump(out, open(f"runs/settings-{way}{'-more' if more else ''}.json", "w"), indent=1)


def final(rate, steps):
    seeds, out = list(range(200, 210)), {"rate": rate, "steps": steps}
    tests = {n: evenings(torch.Generator().manual_seed(4240 + n), 4000, n, 0.6) for n in (4, 8, 16, 32)}
    moved = {b: evenings(torch.Generator().manual_seed(4300 + i), 4000, PAIRS, b) for i, b in enumerate((0.3, 0.0, -0.3, -0.6))}
    (_, _, add_volume), (_, strength, volume) = json.load(open("runs/settings-raw.json"))["raw"]
    raw = {"adding": (0.0, add_volume), "correcting": (strength, volume), "correcting at full strength": (1.0, 1.0)}
    exact = {"B": torch.linalg.inv(bleed_matrix(0.6))[None], "dial": torch.ones(1)}

    def raw_score(name, test):
        dial, loud = raw[name]
        x, v = test
        slow = {"B": torch.eye(D)[None], "dial": torch.tensor([dial])}
        answer = ways[name.split()[0]][0](slow, x[None, :, :PAIRS], v[None, :, :PAIRS], x[None, :, PAIRS:])[0]
        return ((loud * answer - v[:, PAIRS:]) ** 2).mean().item()
    out["raw"] = {name: raw_score(name, tests[16]) for name in raw}
    out["exact"] = {str(n): score("correcting", exact, t, n)[0] for n, t in tests.items()}
    out["exact, adding"] = {str(n): score("adding", {**exact, "dial": torch.tensor([7.0])}, t, n)[0] for n, t in tests.items()}
    out["moved"] = {"exact": {str(b): score("correcting", exact, t, PAIRS)[0] for b, t in moved.items()},
                    "raw": {str(b): raw_score("correcting at full strength", t) for b, t in moved.items()}}
    for way in ways:
        began = time.time()
        slow, curve = train(way, seeds, [rate[way]] * 10, steps)
        out[way] = {str(n): score(way, slow, t, n) for n, t in tests.items()}
        out[way]["curve"] = curve
        out[way]["dials"] = {k: w.tolist() for k, w in slow.items() if k != "B"}
        out[way]["B of seed 200"] = slow["B"][0].tolist()
        out["moved"][way] = {str(b): score(way, slow, t, PAIRS) for b, t in moved.items()}
        round_ = roundness(slow)
        out[way]["roundness of seed 200"] = round_[0].tolist()
        out[way]["largest error of roundness"] = (round_ - torch.eye(D)).abs().amax((1, 2)).tolist()
        print(f"{way}: 16 pairs", " ".join(f"{e:.4f}" for e in out[way]["16"]), f"  {time.time() - began:.0f} s", flush=True)
    slow, _ = train("correcting", [300, 301, 302], [rate["correcting"]] * 3, steps, bleed=0.0)
    out["trained without bleed"] = {"writer": score("correcting", slow, moved[0.0], PAIRS), "raw": out["moved"]["raw"]["0.0"]}
    print("trained without bleed:", out["trained without bleed"], "\nraw voices:", out["raw"], "\nmoved:", out["moved"])
    json.dump(out, open("runs/final.json", "w"))


def pick_dials(way, B, test, pairs):
    """Keep the key map; read strength or sharpness off a grid, the volume from its formula. Returns (error, dial, volume)."""
    x, v = test
    grid = {"adding": [float(D - pairs)], "correcting": torch.arange(0.05, 1.001, 0.05).tolist(),   # adding: only the volume counts
            "notebook": torch.linspace(-2.5, 3.5, 25).tolist()}[way]
    rows = []
    for dial in grid:
        answer, truth = with_dials(way, B, (dial, 1.0), x, v, pairs)
        volume = ((answer * truth).sum() / (answer * answer).sum()).item()
        rows.append((((volume * answer - truth) ** 2).mean().item(), dial, volume))
    return min(rows)


def with_dials(way, B, dials, x, v, pairs):
    slow = {"B": B[None], "dial": torch.tensor([dials[0]]), "volume": torch.ones(1)}
    return dials[1] * ways[way][0](slow, x[None, :, :pairs], v[None, :, :pairs], x[None, :, pairs:])[0], v[:, pairs:]


def dials(rate, steps):
    """Every way by one rule: key map as trained at 16 pairs, dials picked for each number of pairs on other evenings."""
    seeds, saved, out = list(range(200, 210)), json.load(open("runs/final.json")), {}
    for way in ways:
        slow, _ = train(way, seeds, [rate[way]] * 10, steps)
        out[way] = {"B": slow["B"].tolist()}
        for n in (4, 8, 16, 32):
            other = evenings(torch.Generator().manual_seed(3100 + n), 2000, n, 0.6)
            test = evenings(torch.Generator().manual_seed(4240 + n), 4000, n, 0.6)
            again = score(way, slow, test, n)
            assert max(abs(a - b) for a, b in zip(again, saved[way][str(n)])) < 1e-6, "not the same writers"
            chosen = [pick_dials(way, B, other, n)[1:] for B in slow["B"]]
            errors = []
            for B, dial in zip(slow["B"], chosen):
                answer, truth = with_dials(way, B, dial, *test, n)
                errors.append(((answer - truth) ** 2).mean().item())
            out[way][str(n)] = {"writers": errors, "dials": chosen}
            print(f"{way:11s}{n:3d} pairs  as trained {sum(again) / 10:.4f}   dials picked {sum(errors) / 10:.4f}"
                  f"   {min(errors):.4f} to {max(errors):.4f}   seed 200: {chosen[0][0]:.2f}, {chosen[0][1]:.3f}", flush=True)
    json.dump(out, open("runs/dials.json", "w"))


if __name__ == "__main__":
    if sys.argv[1] == "settings":
        settings(sys.argv[2], [float(r) for r in sys.argv[3:]])
    else:
        plan = json.load(open("runs/plan.json"))
        (final if sys.argv[1] == "final" else dials)(plan["rate"], plan["steps"])
