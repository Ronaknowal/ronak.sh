"""Pencils: what a learned ruler can do that a distance cannot.

    python pencils.py 1                     train every ruler for seed 1 and print the table
    python pencils.py tune 1                three rates for every ruler, seed 1 -> runs/pencils-tune-1.json
    python pencils.py wide 1                a longer list of steps, added to the same file
    python pencils.py final 11              with the rates of settings.json -> runs/pencils-11.json
    python pencils.py again 11              train only what settings.json has and runs/pencils-11.json has not
Add --card to use a graphics card.

In the morning the pencils of 5 children are measured: length in cm and darkness from 0 to 10. During the
day each gets shorter, by 2 cm on average. In the evening one is found and measured again. Whose is it?
"""
import json
import math
import os
import sys
import time

import torch

from rulers import ARMS, share_right, train, yes_no_error

WEAR = 2.0            # mean wear in cm; the wear of a day is exponential
READ = 0.1            # error of every reading of a length, in cm
SHADE = 0.7           # error of the evening's reading of the darkness
CHILDREN = 5
RATES = (0.003, 0.01, 0.03)
WIDER, HIGHER = (0.001, 0.1, 0.3), (1.0, 3.0, 10.0)      # HIGHER only for a ruler that still climbs by more than .001
TESTS = {"as in training": (6, 18, 0), "longer": (18, 30, 0), "darker": (6, 18, 15)}      # lengths from, to; added to the darkness
HERE = os.path.dirname(os.path.abspath(__file__))


def deal(g, cards, children=CHILDREN, low=6, high=18, darker=0):
    """-> found [cards, children, 2] (one question for each child), morning [cards, children, 2], truth."""
    draw = lambda: torch.rand(cards, children, generator=g, device=g.device)
    noise = lambda: torch.randn(cards, children, generator=g, device=g.device)
    length, dark = low + (high - low) * draw(), darker + 10 * draw()
    wear = -WEAR * torch.log(draw().clamp_min(1e-9))
    morning = torch.stack([length + READ * noise(), dark], -1)
    found = torch.stack([length - wear + READ * noise(), dark + SHADE * noise()], -1)
    return found, morning, torch.arange(children, device=g.device).expand(cards, children)


def scaled(x):
    return (x - x.new_tensor([12.0, 5.0])) / 3


def ln_likely(found, morning):
    """ln p(found | morning), from the way the world was made. The ends of the range of lengths are ignored."""
    gap = morning[:, None].double() - found[:, :, None].double()
    s = READ * math.sqrt(2)
    worn = -gap[..., 0] / WEAR + s * s / (2 * WEAR ** 2) + torch.special.log_ndtr(gap[..., 0] / s - s / WEAR) - math.log(WEAR)
    return worn - gap[..., 1].square() / (2 * SHADE ** 2) - math.log(SHADE * math.sqrt(2 * math.pi))


def best_score(found, morning, children=CHILDREN):
    """r* = p(q|e) / (p(q|e) + (N - 1) p(q)): the best answer under squared error, for cards as in training."""
    q = found.double()
    s, cdf = READ * math.sqrt(2), torch.special.ndtr
    below = lambda x: cdf(x / s) - torch.exp(-x / WEAR + s * s / (2 * WEAR ** 2)) * cdf(x / s - s / WEAR)
    length = (below(18 - q[..., 0]) - below(6 - q[..., 0])) / 12
    dark = (cdf((10 - q[..., 1]) / SHADE) - cdf(-q[..., 1] / SHADE)) / 10
    ln_ratio = ln_likely(found, morning) - torch.log((length * dark).clamp_min(1e-300))[..., None]
    return torch.sigmoid(ln_ratio - math.log(children - 1))


def without_training():
    distance = lambda q, e: -torch.cdist(q, e).square()
    return {"plain distance": distance,
            "usual 2 cm added": lambda q, e: distance(q + q.new_tensor([WEAR, 0]), e),
            "no pencil grows": lambda q, e: distance(q, e) - 1e4 * (q[:, :, None, 0] > e[:, None, :, 0] + 0.3),
            "knows the law": ln_likely}


def in_pieces(ruler, q, e):
    with torch.no_grad():
        return torch.cat([ruler(q[i:i + 500], e[i:i + 500]) for i in range(0, len(q), 500)])


def run(seed, plan, device, cards=4000, keep=False):
    """plan: list of (arm, way of training, rate). -> results, and the trained rulers if asked."""
    g = torch.Generator(device).manual_seed(10_000 + seed)
    exams = {name: deal(g, cards, low=a, high=b, darker=c) for name, (a, b, c) in TESTS.items()}
    result, trained = {}, {}

    def score(name, ruler, wide=True):
        entry = {}
        for test, (q, e, truth) in exams.items():
            s = in_pieces(ruler, *((q, e) if wide else (scaled(q), scaled(e))))
            entry[test] = [share_right(s, truth), yes_no_error(s, truth)]
        result[name] = entry
        return entry

    for name, ruler in without_training().items():
        score(name, ruler)
    q, e, truth = exams["as in training"]
    own = torch.nn.functional.one_hot(truth, CHILDREN).bool()

    def meaning(r):
        return {"true pairs": r[own].mean().item(), "others": r[~own].mean().item(), "sum of a card": r.sum(-1).mean().item(),
                "spread of the sum": r.sum(-1).std().item(), "squared error": (r - own.to(r.dtype)).square().mean().item()}
    r = torch.cat([best_score(q[i:i + 500], e[i:i + 500]) for i in range(0, len(q), 500)])
    result["best score"] = {"as in training": [share_right(r, truth), yes_no_error(r, truth)], "score": meaning(r)}
    for arm, way, rate in plan:
        torch.manual_seed(seed)
        ruler = ARMS[arm](2).to(device)
        g_train = torch.Generator(device).manual_seed(seed)

        def cards_to_learn():
            found, morning, truth = deal(g_train, 64)
            return scaled(found), scaled(morning), truth
        start = time.time()
        train(ruler, cards_to_learn, 1000, rate, way)
        entry = score(f"{arm}|{way}|{rate}", ruler, wide=False)
        entry["seconds"] = time.time() - start
        entry["numbers learned"] = sum(p.numel() for p in ruler.parameters() if p.requires_grad)
        if way == "squared":
            r = torch.sigmoid(in_pieces(ruler, scaled(q), scaled(e)))
            turned = torch.sigmoid(in_pieces(ruler, scaled(e), scaled(q))).transpose(1, 2)
            itself = torch.sigmoid(in_pieces(ruler, scaled(e), scaled(e)))
            entry["score"] = meaning(r) | {"true pairs, places changed": turned[own].mean().item(), "with itself": itself[own].mean().item()}
        trained[f"{arm}|{way}"] = ruler
    return (result, trained) if keep else result


OPENING = {"found": [11.0, 5.0], "morning": [[10.0, 5.0], [15.0, 5.0], [12.0, 9.0]]}


def slide(ruler, device):
    """The opening's card, moved as a whole: all pencils longer, or all darker, by 0 to 20."""
    out = {}
    for name, step in (("longer", (1.0, 0.0)), ("darker", (0.0, 1.0))):
        move = torch.arange(0, 21, device=device)[:, None, None] * torch.tensor(step, device=device)
        q, e = torch.tensor([OPENING["found"]], device=device) + move, torch.tensor(OPENING["morning"], device=device) + move
        out[name] = torch.sigmoid(in_pieces(ruler, scaled(q), scaled(e)))[:, 0].tolist()
    return out


def climbing(tried, way):
    """Is the largest step so far the best, and by more than .001 over the one before?"""
    steps = sorted(float(k.rsplit("|", 1)[1]) for k in tried if k.startswith(way + "|"))
    right = [tried[f"{way}|{s}"]["as in training"][0] for s in steps]
    return right[-1] == max(right) and right[-1] - right[-2] > 0.001


def read(name):
    with open(os.path.join(HERE, "runs", name), encoding="utf8") as f:
        return json.load(f)


def save(name, content):
    os.makedirs(os.path.join(HERE, "runs"), exist_ok=True)
    with open(os.path.join(HERE, "runs", name), "w", encoding="utf8", newline="\n") as f:
        json.dump(content, f, indent=1)


if __name__ == "__main__":
    torch.set_num_threads(1)
    words = [w for w in sys.argv[1:] if w != "--card"]
    device = "cuda" if "--card" in sys.argv else "cpu"
    if device == "cuda" and not torch.cuda.is_available():
        sys.exit("no graphics card")
    ways = [(arm, "squared") for arm in ARMS] + [("joined", "yes-no"), ("joined", "line-up"), ("gap only", "line-up")]
    if words[0] == "tune":
        for seed in map(int, words[1:]):
            save(f"pencils-tune-{seed}.json", run(seed, [(*w, rate) for w in ways for rate in RATES], device))
    elif words[0] == "wide":
        for seed in map(int, words[1:]):
            name = f"pencils-tune-{seed}.json"
            tried = read(name)
            tried |= run(seed, [(*w, rate) for w in ways for rate in WIDER], device)
            for rate in HIGHER:
                plan = [(*w, rate) for w in ways if climbing(tried, "|".join(w))]
                if plan:
                    tried |= run(seed, plan, device)
            save(name, tried)
    else:
        with open(os.path.join(HERE, "settings.json"), encoding="utf8") as f:
            chosen = json.load(f)["pencils"]
        final = words[0] in ("final", "again")
        for seed in map(int, words[1:] if final else words):
            old = read(f"pencils-{seed}.json") if words[0] == "again" else {"slide": {}}
            plan = [(*name.split("|"), rate) for name, rate in chosen.items() if f"{name}|{rate}" not in old]
            result, rulers = run(seed, plan, device, keep=True)
            if final:
                moved = {name: slide(rulers[name + "|squared"], device) for name in ("joined", "gap only", "two maps", "two-sided") if name + "|squared" in rulers}
                result = old | result | {"slide": old["slide"] | moved}
                save(f"pencils-{seed}.json", result)
            print(f"seed {seed}: share right, and error of one common cut-off")
            for name, r in result.items():
                if "as in training" in r:
                    print(f"  {name:28s}" + "   ".join(f"{t} {r[t][0]:.3f} {r[t][1]:.3f}" for t in TESTS if t in r))
