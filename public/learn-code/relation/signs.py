"""Is a learned ruler better on signs? And can it learn a direction if there is one?

    python signs.py tune 1190               three rates for every ruler, validation signs
    python signs.py choose                  best rate for each -> settings.json (pencils too)
    python signs.py final 1100              test signs, once
    python signs.py wide 1190               a longer list for "weights and shift" in the control
    python signs.py again 1100              train only what settings.json has and runs/signs-1100.json has not
Add --card to use a graphics card. Set RELATION_CACHE to a folder to keep the descriptions (worlds.py).

Three exams, always with new signs:
    usual    the 40 numbers of the linear map
    wear     the same, but in every question the first 8 numbers have fallen by a random amount
    strokes  200 stroke directions, a poorer description
"""
import json
import os
import sys
import time

import torch

import worlds
from rulers import ARMS, share_right, squared_distance, train

RATES = (0.001, 0.004, 0.012)
WIDER, HIGHER = (0.036, 0.1, 0.3), (1.0, 3.0)
EXAMS = {"5 ways, 1 example": (5, 1, 1000), "20 ways, 1 example": (20, 1, 400), "20 ways, 5 examples": (20, 5, 400)}      # ways, examples, cards
QUESTIONS = 5
FALLING, WEAR = 8, 2.0
PLAN = {"usual": ["weights", "two-sided", "matrix", "helped"], "strokes": ["weights", "helped"],
        "wear": ["weights", "weights and shift", "two-sided", "matrix", "joined", "helped"]}
HERE = os.path.dirname(os.path.abspath(__file__))


def deal(x, signs, g, cards, ways, examples, questions, fall=0.0):
    """-> questions [cards, ways * questions, d], class averages [cards, ways, d], truth. A drawing is used once on a card."""
    chosen = signs[torch.rand(cards, len(signs), generator=g, device=x.device).argsort(1)[:, :ways]]
    writer = torch.rand(cards, ways, x.shape[1], generator=g, device=x.device).argsort(-1)[..., :examples + questions]
    drawn = x[chosen[..., None], writer]
    e, q = drawn[:, :, :examples].mean(2), drawn[:, :, examples:].flatten(1, 2)
    if fall:
        q = q.clone()
        q[..., :FALLING] += fall * torch.log(torch.rand(*q.shape[:2], FALLING, generator=g, device=x.device).clamp_min(1e-9))
    return q, e, torch.arange(ways, device=x.device).repeat_interleave(questions).expand(cards, -1)


def two_bells(past):
    """A learned ruler without steps. Centres of signs and drawings around them are taken for normal clouds;
    the score is ln p(q, e | same sign) - ln p(q) p(e), up to a constant. past [signs, writers, d]."""
    past = past.double()
    signs, writers, d = past.shape
    middle, centres = past.mean((0, 1)), past.mean(1)
    around = (past - centres[:, None]).flatten(0, 1)
    within = around.T @ around / (signs * (writers - 1))
    size, turn = torch.linalg.eigh(torch.cov(centres.T) - within / writers)
    between = turn @ torch.diag(size.clamp_min(1e-9)) @ turn.T
    ridge = 1e-6 * within.trace() / d * torch.eye(d, dtype=past.dtype, device=past.device)
    both = between + within + ridge
    joint = torch.linalg.inv(torch.cat([torch.cat([both, between], 1), torch.cat([between, both], 1)]))
    A, B = joint[:d, :d] - torch.linalg.inv(both), joint[:d, d:]

    def score(q, e):
        q, e = q.double() - middle, e.double() - middle
        square = lambda v: ((v @ A) * v).sum(-1)
        return -square(q)[..., None] / 2 - square(e)[:, None] / 2 - q @ B @ e.transpose(1, 2)
    return score


def in_pieces(ruler, q, e):
    with torch.no_grad():
        return torch.cat([ruler(q[i:i + 25], e[i:i + 25]) for i in range(0, len(q), 25)])


def pick(mean):
    """mean: {step: share right}. The best of the first list stays, unless a longer list is better by more than .001;
    then the smallest step within .001 of the best."""
    first = max(list(mean)[:3], key=mean.get)
    top = max(mean.values())
    return first if top - mean[first] <= 0.001 else min(s for s in mean if mean[s] >= top - 0.001)


def run(world, signs, rates, device, parts=("usual", "wear", "strokes"), floors=False):
    """rates: {part|arm: list of rates}"""
    tables = {k: torch.tensor(v, device=device) for k, v in worlds.load(world).items()}
    past, asked = torch.tensor(worlds.PAST, device=device), torch.tensor(signs, device=device)
    plain, result = (lambda q, e: -squared_distance(q, e)), {}
    for part in parts:
        x = tables["stroke directions" if part == "strokes" else "linear map"]
        x = x * x.shape[-1] ** 0.5                                   # numbers near 1, easier to learn from
        spread = x[past].mean(1).std(0)[:FALLING].mean().item()      # between the centres of past signs
        fall = WEAR * spread if part == "wear" else 0.0
        exam = {n: deal(x, asked, torch.Generator(device).manual_seed(world), c, w, k, QUESTIONS, fall) for n, (w, k, c) in EXAMS.items()}
        out = result[part] = {}

        def score(name, ruler):
            out[name] = {n: share_right(in_pieces(ruler, q, e), truth) for n, (q, e, truth) in exam.items()}
        score("plain distance", plain)
        if part == "wear":
            usual = torch.zeros(x.shape[-1], device=device)
            usual[:FALLING] = fall
            score("usual wear added", lambda q, e: plain(q + usual, e))
        else:
            score("two bells", two_bells(x[past]))
        for arm in PLAN[part]:
            for rate in rates.get(f"{part}|{arm}", ()):
                torch.manual_seed(world)
                ruler, g = ARMS[arm](x.shape[-1]).to(device), torch.Generator(device).manual_seed(world)
                start = time.time()
                train(ruler, lambda: deal(x, past, g, 8, 10, 1, 2, fall), 1000, rate, "line-up")
                name = f"{arm}|{rate}"
                score(name, ruler)
                out[name]["seconds"] = time.time() - start
                if arm in ("joined", "helped"):
                    q, e, truth = exam["5 ways, 1 example"]
                    a, b = in_pieces(ruler, q, e), in_pieces(ruler, e, q).transpose(1, 2)
                    out[name]["places changed"] = {"other answers": (a.argmax(-1) != b.argmax(-1)).float().mean().item(), "right": share_right(b, truth)}
    if floors:
        result["floors"] = {}
        for name in ("raw pixels", "centred pixels", "stroke directions", "linear map"):
            result["floors"][name] = {n: share_right(in_pieces(plain, q, e), t) for n, (w, k, c) in EXAMS.items()
                                      for q, e, t in (deal(tables[name], asked, torch.Generator(device).manual_seed(world), c, w, k, QUESTIONS),)}
    return result


def choose():
    """For every arm the rate with the best mean over the tuning runs."""
    read = lambda name: json.load(open(os.path.join(HERE, "runs", name), encoding="utf8"))
    chosen = {"pencils": {}, "signs": {}}
    tries = [read("pencils-tune-1.json")]
    table = {}
    for name in tries[0]:
        if name.count("|") == 2:
            arm, rate = name.rsplit("|", 1)
            ways = [t[name]["as in training"] for t in tries]
            table.setdefault(arm, {})[float(rate)] = sum(right for right, _ in ways)
    chosen["pencils"] = {arm: pick(r) for arm, r in table.items()}
    tries, table = [read(f"signs-tune-{w}.json") for w in (1190,)], {}
    for part, arms in PLAN.items():
        for arm in arms:
            mean = {rate: sum(t[part][f"{arm}|{rate}"][n] for t in tries for n in EXAMS) / len(EXAMS)
                    for rate in RATES + WIDER + HIGHER if f"{arm}|{rate}" in tries[0][part]}
            chosen["signs"][f"{part}|{arm}"] = pick(mean)
    with open(os.path.join(HERE, "settings.json"), "w", encoding="utf8", newline="\n") as f:
        json.dump(chosen, f, indent=1)
    print(json.dumps(chosen, indent=1))


if __name__ == "__main__":
    torch.set_num_threads(1)
    words = [w for w in sys.argv[1:] if w != "--card"]
    device = "cuda" if "--card" in sys.argv else "cpu"
    if device == "cuda" and not torch.cuda.is_available():
        sys.exit("no graphics card")
    if words[0] == "choose":
        choose()
    elif words[0] in ("wide", "again"):
        part, arm = "wear", "weights and shift"
        wide = words[0] == "wide"
        for world in map(int, words[1:]):
            name = os.path.join(HERE, "runs", f"signs-{'tune-' if wide else ''}{world}.json")
            old = json.load(open(name, encoding="utf8"))
            mean = lambda rate: sum(old[part][f"{arm}|{rate}"][n] for n in EXAMS) / len(EXAMS)
            steps = [WIDER, *((h,) for h in HIGHER)] if wide else [(json.load(open(os.path.join(HERE, "settings.json"), encoding="utf8"))["signs"][f"{part}|{arm}"],)]
            for some in steps:
                old[part] |= run(world, worlds.CHOOSE if wide else worlds.TEST, {f"{part}|{arm}": some}, device, parts=(part,))[part]
                tried = [r for r in RATES + WIDER + HIGHER if f"{arm}|{r}" in old[part]]
                if wide and (mean(tried[-1]) < max(map(mean, tried)) or mean(tried[-1]) - mean(tried[-2]) <= 0.001):
                    break
            for k in old[part]:
                if k.startswith(arm):
                    print(world, k, [round(old[part][k][n], 4) for n in EXAMS])
            with open(name, "w", encoding="utf8", newline="\n") as f:
                json.dump(old, f, indent=1)
    else:
        tune = words[0] == "tune"
        if not tune:
            chosen = json.load(open(os.path.join(HERE, "settings.json"), encoding="utf8"))["signs"]
        for world in map(int, words[1:]):
            rates = {f"{p}|{a}": list(RATES) if tune else [chosen[f"{p}|{a}"]] for p, arms in PLAN.items() for a in arms}
            result = run(world, worlds.CHOOSE if tune else worlds.TEST, rates, device, floors=not tune)
            with open(os.path.join(HERE, "runs", f"signs-{'tune-' if tune else ''}{world}.json"), "w", encoding="utf8", newline="\n") as f:
                json.dump(result, f, indent=1)
            for part, rows in result.items():
                for name, r in rows.items():
                    print(f"{world} {part:8s}{name:26s}" + "  ".join(f"{r[n]:.3f}" for n in EXAMS))
