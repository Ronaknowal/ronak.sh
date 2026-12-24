"""Score one click when several answers are right.

    python score.py settings one-1.pt three-1.pt    choose cut levels and fixed outputs on validation (seed 31)
    python score.py test     one-1.pt three-1.pt    score the test tables (seed 41) with those choices
"""
import json
import sys
from itertools import combinations

import cv2
import numpy as np
import torch

import cups
import promptable as net
import simple

LEVELS = np.array([.01, .02, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .95, .98, .99])


@torch.no_grad()
def ask(model, tables, clicks):
    """Encode every picture once, then answer all first clicks. Returns logits (clicks, 4, 64, 64) and own scores."""
    pictures = torch.from_numpy(np.stack([t[0] for t in tables])).permute(0, 3, 1, 2)
    features = [torch.cat(f) for f in zip(*(model.encoder(net.normal(p.to(net.device))) for p in pictures.split(50)))]
    logits, scores = [], []
    for start in range(0, len(clicks), 200):
        some = clicks[start:start + 200]
        rows = torch.tensor([c["table"] for c in some], device=net.device)
        xy = torch.tensor([[[c["column"] + .5, c["row"] + .5]] for c in some], device=net.device)
        _, big, score = model.answer(tuple(f[rows] for f in features), xy, torch.full((len(some), 1), net.WANTED, device=net.device))
        logits.append(big.cpu()), scores.append(score.cpu())
    return torch.cat(logits).numpy(), torch.cat(scores).numpy()


def against_valid(masks, valid):
    return np.array([[cups.iou(m, v) for v in valid] for m in masks])


def wishes(count, whole_first=False):
    """Equal wishes, or 70% for the whole object with 20% and 10% (30% for one part) for its parts. Smallest first."""
    if not whole_first:
        return np.full(count, 1 / count)
    return {1: np.array([1.]), 2: np.array([.3, .7]), 3: np.array([.1, .2, .7])}[count]


def three_scores(table, handed, weights):
    """table: IoU of every offered mask (rows) with every valid mask (columns); handed: which mask is delivered."""
    return table[handed].max(), table[handed] @ weights, table.max(0) @ weights


def through_grid(mask, side=32):
    """What a perfect mask keeps after our network's 32 x 32 grid of answers."""
    small = cv2.resize(mask.astype(np.float32), (side, side), interpolation=cv2.INTER_AREA)
    return cv2.resize(small, (cups.SIDE, cups.SIDE), interpolation=cv2.INTER_LINEAR) > .5


def network_answers(path, tables, clicks):
    """Arm "one": output 0. Arm "three": outputs 1 to 3."""
    logits, own = ask(net.load(path), tables, clicks)
    return (logits[:, :1], own[:, :1]) if "one" in path.split("/")[-1] else (logits[:, 1:], own[:, 1:])


def choose(paths, tables, clicks):
    """On validation: three cut levels for arm "one", the best fixed output for arm "three"."""
    several = [i for i, c in enumerate(clicks) if len(c["valid"]) > 1]
    chosen = {}
    for path in paths:
        logits, _ = network_answers(path, tables, clicks)
        if logits.shape[1] == 1:
            share = 1 / (1 + np.exp(-logits[:, 0]))
            grids = [against_valid(share[i] > LEVELS[:, None, None], clicks[i]["valid"]) for i in several]
            triples = {t: np.mean([g[list(t)].max(0).mean() for g in grids]) for t in combinations(range(len(LEVELS)), 3)}
            best = max(triples, key=triples.get)
            chosen[path] = dict(levels=[float(LEVELS[i]) for i in best], score=float(triples[best]))
        else:
            fixed = [np.mean([against_valid(logits[i, k:k + 1] > 0, c["valid"]).mean() for i, c in enumerate(clicks)]) for k in range(3)]
            chosen[path] = dict(output=int(np.argmax(fixed)), score=[float(f) for f in fixed])
    return chosen


def simple_answers(picture_for, click, settings):
    """Masks offered by the old methods and the index of the delivered one (None: a set without a pick)."""
    def grown(name):
        s = settings[name]
        values = s["value"] if isinstance(s["value"], list) else [s["value"]]
        return [simple.grow(picture_for(s["smooth"], s["space"]), click["row"], click["column"], t) for t in values]
    def discs(name):
        values = settings[name]["value"]
        return [simple.disc(click["row"], click["column"], r) for r in (values if isinstance(values, list) else [values])]
    return {"grown region (tuned for closest)": grown("grow closest"), "grown region (tuned for wanted)": grown("grow wanted"),
            "three grown regions": grown("grow three"), "blind disc": discs("disc wanted"), "three blind discs": discs("disc three")}


def score_all(paths, tables, clicks, chosen, settings):
    """rows[method] = one line per click: closest valid, wanted, best of three; the last two for both kinds of wishes."""
    rows, ready, extra = {}, {}, {}
    def add(method, table, handed, count):
        equal = three_scores(table, handed or 0, wishes(count))
        whole = three_scores(table, handed or 0, wishes(count, True))
        nothing = np.nan
        single = (equal[0], equal[1], whole[1]) if handed is not None else (nothing,) * 3
        rows.setdefault(method, []).append((*single, *((equal[2], whole[2]) if len(table) == 3 else (nothing,) * 2)))
    for i, c in enumerate(clicks):
        def picture_for(smooth, space, n=c["table"]):
            key = n, smooth, space
            if key not in ready:
                ready[key] = simple.prepare(tables[n][0], smooth, space)
            return ready[key]
        valid, count = c["valid"], len(c["valid"])
        between = against_valid(valid, valid)
        add("perfect outline, one pick", between, int(np.argmax(between.mean(1))), count)
        for method, masks in simple_answers(picture_for, c, settings).items():
            add(method, against_valid(masks, valid), 0 if len(masks) == 1 else None, count)
        add("perfect outline, our grid", against_valid([through_grid(v) for v in valid], valid), int(np.argmax(between.mean(1))), count)
    for path in paths:
        logits, own = network_answers(path, tables, clicks)
        name = path.split("/")[-1].removesuffix(".pt")
        if logits.shape[1] == 1:
            share = 1 / (1 + np.exp(-logits[:, 0]))
            extra[name] = dict(shares=[[float(s[c["valid"][0]].mean())] + [float(s[b & ~a].mean()) for a, b in zip(c["valid"], c["valid"][1:])]
                                       for s, c in zip(share, clicks)])
        else:
            extra[name] = dict(own=own.tolist(), real=[against_valid(l > 0, c["valid"]).tolist() for l, c in zip(logits, clicks)])
        for i, c in enumerate(clicks):
            valid, count = c["valid"], len(c["valid"])
            if logits.shape[1] == 1:
                add(name, against_valid(logits[i] > 0, valid), 0, count)
                cuts = share[i] > np.array(chosen[path]["levels"])[:, None, None]
                add(name + " cut three times", against_valid(cuts, valid), None, count)
            else:
                table = against_valid(logits[i] > 0, valid)
                add(name, table, int(own[i].argmax()), count)
                add(name + " fixed output", table, chosen[path]["output"], count)
    return {k: np.array(v) for k, v in rows.items()}, extra


def paired(a, b, tables_of, draws=2000):
    """Mean difference a - b and a 95% interval that draws whole pictures again."""
    r, d = np.random.default_rng(0), a - b
    names = np.unique(tables_of)
    sums, counts = (np.array([w[tables_of == n].sum() for n in names]) for w in (d, np.ones_like(d)))
    pick = r.integers(len(names), size=(draws, len(names)))
    means = sums[pick].sum(1) / counts[pick].sum(1)
    return d.mean(), *np.quantile(means, [.025, .975])


if __name__ == "__main__":
    what, paths = sys.argv[1], sys.argv[2:]
    seed, count = {"settings": (31, 300), "test": (41, 400)}[what]
    tables = [cups.table(seed, i) for i in range(count)]
    clicks = cups.one_click_per_part(tables, seed)
    settings = json.load(open("simple-settings.json"))
    if what == "settings":
        chosen = choose(paths, tables, clicks)
        json.dump(chosen, open("chosen.json", "w"), indent=1)
        print(json.dumps(chosen, indent=1))
    chosen = json.load(open("chosen.json"))
    rows, extra = score_all(paths, tables, clicks, chosen, settings)
    json.dump(dict(rows={k: v.tolist() for k, v in rows.items()}, extra=extra,
                   clicks=[{k: v for k, v in c.items() if k != "valid"} | dict(meanings=len(c["valid"])) for c in clicks]),
              open(f"scores-{what}.json", "w"))
    place = np.array([c["place"] for c in clicks])
    pattern = np.array([c["patterned"] for c in clicks])
    for column, title in enumerate(("closest valid (1 mask)", "wanted, equal wishes (1 mask)", "wanted, 70% whole (1 mask)",
                                    "best of three, equal wishes (3 masks)", "best of three, 70% whole (3 masks)")):
        print(f"\n{title}\n{'':34}" + "".join(f"{p + ' ' + k:>14}" for p in cups.PLACES for k in ("plain", "striped")))
        print(f"{'clicks':34}" + "".join(f"{((place == p) & (pattern == k)).sum():>14}" for p in cups.PLACES for k in (False, True)))
        for method, v in rows.items():
            if not np.isnan(v[0, column]):
                print(f"{method:34}" + "".join(f"{v[(place == p) & (pattern == k), column].mean():14.3f}" for p in cups.PLACES for k in (False, True)))
    print()
    nested = np.isin(place, ["coffee", "foam"])
    of = np.array([c["table"] for c in clicks])
    for run in sorted(n.split("-")[1] for n in rows if n.startswith("three-") and " " not in n):
        for against in (f"one-{run} cut three times", "three grown regions"):
            if against in rows:
                for name, keep in [("coffee and foam", nested)] + [(p, place == p) for p in ("coffee", "foam")]:
                    m, low, high = paired(rows[f"three-{run}"][keep, 3], rows[against][keep, 3], of[keep])
                    print(f"best of three, {name}: three-{run} minus {against}: {m:+.3f}  [{low:+.3f}, {high:+.3f}]")
