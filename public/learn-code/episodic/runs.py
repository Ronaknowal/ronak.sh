"""All trainings of the lesson. Needs PyTorch; a graphics card is used if there is one.

    python runs.py worlds 490 491 492        make the drawings and keep them (cache/)
    python runs.py floors 490 491 492        methods without a network
    python runs.py tune search again side more
        search   every one of 96 settings for the three main ways, world 490
        again    the best 8 of each again on two more worlds, and the best 4 bare ones
        side     settings of the side experiments, bare, two worlds
        more     the same for 100 writers instead of 20
    python runs.py settings                  choose, and write settings.json (needs no card)
    python runs.py final bare tuned long side five more
                                             worlds 400 to 411 with the settings of settings.json, on the test signs

Each result is one line in runs/<name>.jsonl. A job that is started again leaves out what is done, and
starts nothing new after MINUTES minutes. The number of steps never depends on the clock.
"""
import itertools
import json
import os
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get("EPISODIC_CACHE", os.path.join(HERE, "cache"))
RUNS = os.path.join(HERE, "runs")
MINUTES = float(os.environ.get("MINUTES", 8))
SEARCH, AGAIN, FINAL = 490, (491, 492), tuple(range(400, 412))
STEPS = 1000
BEGIN = time.time()
RATES = (.0013, .004, .012, .036, .108, .324)

from deal import DEALS                                                                       # noqa: E402

CARDS = {"5-way": DEALS["3 cards, 5-way 1 + 7"], "60-way": DEALS["1 card, 60-way 1 + 1"]}
WAYS = {"names": dict(kind="names"), "5-way": dict(CARDS["5-way"], kind="cards"), "60-way": dict(CARDS["60-way"], kind="cards")}
five = DEALS["3 cards, 5-way 1 + 7"]
SIDE = {
    "15-way": dict(DEALS["1 card, 15-way 1 + 7"], kind="cards"),
    "30-way": dict(DEALS["1 card, 30-way 1 + 3"], kind="cards"),
    "all pairs of the 30-way drawings": dict(DEALS["1 card, 30-way 1 + 3"], kind="pairs"),
    "names of the 5 on the card": dict(five, kind="names", only_card=True),
    "five shots": dict(DEALS["3 cards, 5-way 5 + 3"], kind="cards"),
    "five shots, one used": dict(DEALS["3 cards, 5-way 5 + 3"], kind="cards", used=1),
    "near signs together": dict(five, kind="cards", groups="together"),
    "near signs spread": dict(five, kind="cards", groups="spread"),
}


def world_of(seed):
    from glyphs import Glyphs, make_glyphs
    file = os.path.join(CACHE, f"world-{seed}.npz")
    if not os.path.exists(file):
        from near import groups_of_four
        os.makedirs(CACHE, exist_ok=True)
        world = make_glyphs(seed, writers=100)
        np.savez(file + ".part.npz", images=world.images, script=world.script, groups=groups_of_four(world))
        os.replace(file + ".part.npz", file)
    kept = np.load(file)
    world = Glyphs(kept["images"][:, :40], kept["script"], seed)
    return world, kept["images"], kept["groups"]


def done(name):
    file = os.path.join(RUNS, name + ".jsonl")
    return [json.loads(line) for line in open(file)] if os.path.exists(file) else []


def key(row):
    return json.dumps([row[k] for k in ("way", "form", "rate", "decay", "smoothing", "shifted", "writers", "steps", "world")])


def cell(way, form, rate, decay=0, smoothing=0, shifted=0, writers=20, steps=STEPS):
    return dict(way=way, form=form, rate=rate, decay=decay, smoothing=smoothing, shifted=shifted, writers=writers, steps=steps)


def work(name, cells, worlds, side="val", save=False, at_once=20):
    """Train and score every cell on every world. Cells with one deal and form share a bank."""
    import torch
    from score import exam, five_shot_exams
    from train import features, train
    device = "cuda" if torch.cuda.is_available() else "cpu"
    torch.set_num_threads(1)
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    os.makedirs(RUNS, exist_ok=True)
    seen = {key(r) for r in done(name)}
    todo = [dict(c, world=w) for c in cells for w in worlds]
    todo = [c for c in todo if key(c) not in seen]
    same = lambda c: (c["way"], c["form"], c["shifted"], c["writers"], c["steps"])
    todo.sort(key=lambda c: json.dumps([*map(str, same(c)), c["world"]]))
    box, exams = {}, {}
    for _, rows in itertools.groupby(todo, same):
        rows = list(rows)
        for start in range(0, len(rows), at_once):
            part = rows[start:start + at_once]
            if time.time() - BEGIN > 60 * MINUTES:
                print("time is up; start the same command again for the rest", flush=True)
                return False
            clock = time.time()
            for c in part:
                if c["world"] not in box:
                    box[c["world"]] = world_of(c["world"])
                    signs = np.flatnonzero((box[c["world"]][0].script >= 18) & (box[c["world"]][0].script < 22)) if side == "val" else \
                        np.flatnonzero(box[c["world"]][0].script >= 22)
                    exams[c["world"]] = signs, five_shot_exams(box[c["world"]][0], signs)
            way = {**WAYS, **SIDE}[part[0]["way"]]
            plan = dict(way, form=part[0]["form"], shifted=part[0]["shifted"], writers=part[0]["writers"])
            past = np.arange(360)
            count = max(40, part[0]["writers"])
            images = np.stack([box[c["world"]][1][:, :count] for c in part])
            groups = [box[c["world"]][2] for c in part] if "groups" in way else None
            bank, loss = train(images, past, plan, [c["world"] for c in part], part[0]["steps"], [c["rate"] for c in part],
                               [c["decay"] for c in part], [c["smoothing"] for c in part], device, groups)
            table = features(bank, images[:, :, :40])
            with open(os.path.join(RUNS, name + ".jsonl"), "a") as out:
                for i, c in enumerate(part):
                    world, (signs, cards) = box[c["world"]][0], exams[c["world"]]
                    row = dict(c, loss=float(loss[i]), device=device, scores=exam(table[i], world, signs, cards))
                    middle = table[i].view(600, 40, -1)[:360, :20].mean((0, 1))
                    if side == "test":
                        row["centred"] = exam(table[i] - middle, world, signs, cards, one_script=False)
                    out.write(json.dumps(row) + "\n")
                    if save:
                        folder = os.path.join(CACHE, "encoders")
                        os.makedirs(folder, exist_ok=True)
                        label = f"{c['way']}-{save}-{c['steps']}-world{c['world']}"
                        np.savez(os.path.join(folder, "part.npz"), **bank.weights(i))
                        os.replace(os.path.join(folder, "part.npz"), os.path.join(folder, label + ".npz"))
            del bank, table                                          # room on the card for the next group
            if device == "cuda":
                torch.cuda.empty_cache()
            print(f"{part[0]['way']}, {part[0]['form']}, shifted {part[0]['shifted']}, {len(part)} encoders: {time.time() - clock:.0f} s", flush=True)
    return True


def rank(rows, score="20-way 1-shot"):
    """Cells by their mean over the worlds in rows, best first: [(mean, worlds, cell)]."""
    groups = {}
    for r in rows:
        groups.setdefault(key(dict(r, world=0)), []).append(r)
    table = [(float(np.mean([r["scores"][score] for r in g])), len(g), {k: g[0][k] for k in cell(0, 0, 0)}) for g in groups.values()]
    return sorted(table, key=lambda t: -t[0])


def bare(c):
    return not (c["decay"] or c["smoothing"] or c["shifted"])


def every_cell(rates=RATES):
    return [cell(w, *c) for w in WAYS for c in itertools.product(("plain", "cosine"), rates, (0, .2), (0, .1), (0, 2))]


def second_round():
    """Per way: the best 8 of all cells and the best 4 bare ones, by the first world."""
    first, chosen = done("search"), []
    for w in WAYS:
        mine = rank([r for r in first if r["way"] == w])
        for c in [c for _, _, c in mine[:8]] + [c for _, _, c in mine if bare(c)][:4]:
            if c not in chosen:
                chosen.append(c)
    return chosen


def settings():
    """The choice, by validation signs only: mean over worlds 490 to 492 (main), 490 and 491 (side, more)."""
    both = done("search") + done("again")
    complete = lambda table, n: [t for t in table if t[1] == n]
    out = {"tuned": {}, "bare": {}, "side": {}, "five": {}, "more": {}}
    for w in WAYS:
        table = complete(rank([r for r in both if r["way"] == w]), 3)
        first = [c for _, _, c in rank([r for r in done("search") if r["way"] == w])]
        for label, rows in (("tuned", table), ("bare", [t for t in table if bare(t[2])])):
            out[label][w] = dict(cell=rows[0][2], score=rows[0][0], second=rows[1][2], second_score=rows[1][0], rank_in_first_round=first.index(rows[0][2]) + 1)
        table = complete(rank([r for r in done("more") if r["way"] == w]), 2)
        if table:
            out["more"][w] = dict(cell=table[0][2], score=table[0][0])
    side = done("side")
    for w in SIDE:
        table = complete(rank([r for r in side if r["way"] == w]), 2)
        out["side"][w] = dict(cell=table[0][2], score=table[0][0])
    # Section 7: for the five-shot exam each way of training is chosen by its five-shot score.
    first = [r for r in both if r["way"] == "5-way" and bare(r) and r["world"] in (490, 491)]
    for w, rows in (("5-way", first), ("five shots", side), ("five shots, one used", side)):
        table = complete(rank([r for r in rows if r["way"] == w], "20-way 5-shot"), 2)
        out["five"][w] = dict(cell=table[0][2], score=table[0][0])
    json.dump(out, open(os.path.join(HERE, "settings.json"), "w", newline="\n"), indent=1)
    return out


def floors(seeds):
    """Descriptions without a trained network, and the same encoder untrained."""
    import torch
    from linear_map import fit_linear_map
    from rivals import centre, stroke_features
    from score import exam
    from train import Bank, features
    torch.set_num_threads(1)
    for seed in seeds:
        world = world_of(seed)[0]
        raw = world.flat()
        fitted = fit_linear_map(world, np.arange(360), writers=range(20))
        encoder = Bank([seed], 360, "cpu")
        past = torch.as_tensor(world.images[:360, :20]).flatten(0, 1).float() / 255
        order = np.random.default_rng([11, seed]).permutation(7200)
        with torch.no_grad():                               # batch norm needs averages: one look at the past drawings
            for i in range(60):
                encoder(past[order[120 * i:120 * i + 120]][:, None], True)
        tables = {"raw pixels": raw, "centred pixels": centre(raw), "untrained encoder": features(encoder, world.images[None])[0],
                  "stroke directions": stroke_features(raw), "stroke directions + linear map": fitted(raw)}
        for name, table in tables.items():
            for side, signs in (("val", np.arange(360, 440)), ("test", np.arange(440, 600))):
                if side == ("test" if seed >= 490 else "val"):
                    continue                                # tuning worlds: validation signs only; final worlds: test signs only
                row = dict(method=name, world=seed, side=side, scores=exam(torch.as_tensor(np.asarray(table)), world, signs))
                if "map" in name:
                    row["ridge"] = fitted.ridge
                with open(os.path.join(RUNS, "floors.jsonl"), "a") as out:
                    out.write(json.dumps(row) + "\n")
                print(seed, name, {k: round(v, 4) for k, v in row["scores"].items()}, flush=True)


def final(parts):
    chosen = json.load(open(os.path.join(HERE, "settings.json")))
    cells = lambda label: [v["cell"] for v in chosen[label].values()]
    jobs = {
        "bare": lambda: work("final-bare", cells("bare"), FINAL, "test", save="bare"),
        "tuned": lambda: work("final-tuned", cells("tuned"), FINAL, "test", save="tuned"),
        "long": lambda: work("final-long", [dict(c, steps=3 * STEPS) for c in cells("tuned")], FINAL, "test", save="tuned"),
        "side": lambda: work("final-side", cells("side"), FINAL, "test"),
        "five": lambda: work("final-five", cells("five"), FINAL, "test"),
        "more": lambda: work("final-more", cells("more"), FINAL, "test", at_once=6),
    }
    for p in parts:
        if not jobs[p]():
            break


def tune(parts):
    jobs = {
        "search": lambda: work("search", every_cell(), [SEARCH]),
        "again": lambda: work("again", second_round(), AGAIN),
        "side": lambda: work("side", [cell(w, f, r) for w in SIDE for f in ("plain", "cosine") for r in RATES] + [cell("all pairs of the 30-way drawings", "cosine", .972)], (490, 491), at_once=12),
        "more": lambda: work("more", [cell(w, f, r, writers=100) for w in WAYS for f in ("plain", "cosine") for r in RATES], (490, 491), at_once=5),
    }
    for p in parts:
        if not jobs[p]():
            break


if __name__ == "__main__":
    what, rest = sys.argv[1], sys.argv[2:]
    if what == "worlds":
        for s in rest:
            world_of(int(s))
            print("world", s, flush=True)
    elif what == "floors":
        os.makedirs(RUNS, exist_ok=True)
        floors([int(s) for s in rest])
    elif what == "tune":
        tune(rest)
    elif what == "settings":
        print(json.dumps(settings(), indent=1))
    elif what == "final":
        final(rest)
