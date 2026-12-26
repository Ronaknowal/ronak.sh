"""All runs behind the lesson. Each call appends lines to runs/<part>.jsonl and ends with the processor seconds it used.
python runs.py grid  <common> <clients> <world> <plan> [<rate:decay,...>]   12 settings of one plan, or those named; clients of group 'choose'
python runs.py again <common> <clients> <world> <plan> <rate:decay,...>
python runs.py ready <common> <clients> <world>              the ready products and the untrained body, all their settings
python runs.py final <world>                                 every arm with runs/settings-first.json, clients of group 'score'
python runs.py more  <world>                                 the arms whose setting changed after the first review, with settings.json
python runs.py control <world> ...                           the learned habit with its spread, and with one pull for every direction
A setting is rate:decay, or rate:decay:decay of the corrections. Plan "practise, three marks" practises with 3 marks instead of 10.
"""
import json, pathlib, sys, time
import painter as p
import numpy as np

HERE = pathlib.Path(__file__).parent
RATES, DECAYS = (.003, .01, .03), (.3, 1, 3, 10)
STOPS, EVENS = {20: (150, 500, 1000, 1500)}, (0, .1, .3, 1)
THREE, FULL = "practise, three marks", "shared plus correction, all steps"
KS = (1, 3, 5, 10, 30, 100)
PULLS = [round(10 ** (i / 2), 4) for i in range(-6, 9)] + [1e6]      # .001 to 10,000, and "marks do not count"


def error(forecast, truth):
    return round(float(((forecast - truth) ** 2).mean()), 5)


def score_habit(Z, y, clients, evens, ks, rounds=60, describer=None):
    x, marks, ask, truth = clients
    a, b, out = describer(x[:, :max(ks)]), describer(ask), {}
    for even in evens:
        habit = p.learn_habit(Z, y, even, rounds)
        row = {0: error(b @ habit[0], truth)}
        for K in ks:
            row[K] = error(p.by_habit(habit, a[:, :K], marks[:, :K], b), truth)
        out[even] = row
    return out


def score_own(clients, usual, ks, pulls, describer):
    x, marks, ask, truth = clients
    a, b = describer(x[:, :max(ks)]), describer(ask)
    out = {0: [error(b @ usual, truth)]}
    for K in ks:
        mine = pulls[K] if isinstance(pulls, dict) else pulls
        rule = p.own_rules(a[:, :K], marks[:, :K], b, usual, mine) if len(mine) > 1 or K > 45 else [p.own_rule(a[:, :K], marks[:, :K], b, usual, mine[0])]
        out[K] = [error(f, truth) for f in rule]
    return out


def write(part, row):
    (HERE / "runs").mkdir(exist_ok=True)
    with open(HERE / "runs" / f"{part}.jsonl", "a") as f:
        f.write(json.dumps(row) + "\n")


def pairs(text):
    return [tuple(float(v) for v in s.split(":")) for s in text.split(",")]


def trained(world, plan, arm, stops):
    plan, K = ("practise", 3) if plan == THREE else ("shared plus correction" if plan == FULL else plan, 10)
    return p.train(world, plan, arm["rate"], arm["decay"], stops=stops, K=K, own_decay=arm.get("own_decay"))


def tune(part, common, clients, seed, plan, settings, full):
    world = p.World(seed, common, clients); choose = world.new_clients("choose", 300 if full else 150)
    stops = STOPS.get(clients, (1500,))
    for rate, decay, *own_decay in settings:
        t = time.process_time(); own_decay = own_decay[0] if own_decay else decay
        for stop, (body, usual) in trained(world, plan, dict(rate=rate, decay=decay, own_decay=own_decay), stops).items():
            f = lambda x: p.describe(body, x)
            row = dict(common=common, clients=clients, world=seed, plan=plan, rate=rate, decay=decay, own_decay=own_decay, stop=stop)
            row["habit"] = score_habit(f(world.x), world.y, choose, EVENS if full or clients == 20 else (0,), KS[:4], 60 if full else 25, f)
            if full:
                row["own"] = score_own(choose, usual, KS, PULLS, f)
            row["seconds"] = round(time.process_time() - t, 2); t = time.process_time()
            write(part, row)


def ready(common, clients, seed):
    world = p.World(seed, common, clients); choose = world.new_clients("choose"); start = p.new_body(seed * 100)
    for name, f in (("products", p.products), ("untrained", lambda x: p.describe(start, x))):
        Z = f(world.x)
        row = dict(arm=name, common=common, clients=clients, world=seed, habit=score_habit(Z, world.y, choose, EVENS, KS[:4], 60, f),
                   own=score_own(choose, p.pooled_layer(Z, world.y), KS, PULLS, f))
        if name == "products":
            row["alone"] = score_own(choose, np.zeros(45), KS, PULLS, f)
        write("ready", row)


def final(seed, part="final"):
    chosen = json.load(open(HERE / ("runs/settings-first.json" if part == "final" else "settings.json")))
    if part == "more":
        first = json.load(open(HERE / "runs/settings-first.json"))
        same = lambda cell, name, arm: {"own_decay": arm.get("decay"), **first[cell].get(name, {})} == {"own_decay": arm.get("decay"), **arm}
        chosen = {cell: {name: arm for name, arm in arms.items() if not same(cell, name, arm)} for cell, arms in chosen.items() if cell != "0.9/200"}
        for name in ("practise", "shared plus correction", "same ten", "untrained", "one answer"):      # what is left of a quality nobody asked for
            if name not in chosen["0/200"]:
                world = p.World(seed, 0, 200); arm = first["0/200"][name]
                body = p.new_body(seed * 100) if name == "untrained" else trained(world, name, arm, (1500,))[1500][0]
                write("gloss", dict(world=seed, arm=name, gloss=round(float(p.gloss_held(lambda x: p.describe(body, x), world)), 3)))
    begin = time.process_time()
    for cell, arms in chosen.items():
        common, clients = (float(v) for v in cell.split("/")); clients = int(clients)
        if common == .9 and seed != 920:                                 # cut to keep the time limit, see data-provenance.md
            continue
        world = p.World(seed, common, clients); score = world.new_clients("score")
        far = world.new_clients("score", new_share=.5) if cell == "0/200" else None
        jobs = {name: arm for name, arm in arms.items()}
        for name, arm in jobs.items():
            t = time.process_time()
            if name in p.PLANS + (THREE, FULL):
                body, usual = trained(world, name, arm, (arm["stop"], 1500) if arm["stop"] < 1500 else (1500,))[arm["stop"]]
                f = lambda x: p.describe(body, x)
            elif name == "untrained":
                body = p.new_body(seed * 100); f = lambda x: p.describe(body, x); usual = p.pooled_layer(f(world.x), world.y)
            elif name == "true qualities":
                f = lambda x: p.with_one(world.qualities(x)); usual = p.pooled_layer(f(world.x), world.y)
            else:
                f = p.products; usual = np.zeros(45) if name == "marks alone" else p.pooled_layer(f(world.x), world.y)
            pulls = {K: [arm["pulls"][str(K)]] for K in KS}
            row = dict(world=seed, common=common, clients=clients, arm=name, own={K: v[0] for K, v in score_own(score, usual, KS, pulls, f).items()})
            if name != "marks alone":
                row["habit"] = score_habit(f(world.x), world.y, score, (arm["even"],), KS, 60, f)[arm["even"]]
                row["held"] = [round(float(v), 3) for v in p.held(f, world)]
            if far:
                row["far"] = {K: v[0] for K, v in score_own(far, usual, KS[3:], pulls, f).items()}
            row["seconds"] = round(time.process_time() - t, 2)
            if part == "more" and far:
                write("gloss", dict(world=seed, arm=name, gloss=round(float(p.gloss_held(f, world)), 3)))
            write(part, row)
    print("world", seed, "seconds", round(time.process_time() - begin, 1), flush=True)


def control(seed):
    """Which part of the learned habit helps? The eye of practising (200 clients, no agreement) and the true qualities, each with
    the habit as it is, and with its spread made even: the same average, but one pull for every direction."""
    chosen = json.load(open(HERE / "settings.json"))["0/200"]["practise"]
    world = p.World(seed, 0, 200); score = world.new_clients("score")
    body = trained(world, "practise", chosen, (1500,))[1500][0]
    eyes = {"practise": lambda x: p.describe(body, x), "true qualities": lambda x: p.with_one(world.qualities(x))}
    for name, f in eyes.items():
        for even, row in score_habit(f(world.x), world.y, score, (0, 1), KS, 60, f).items():
            write("control", dict(world=seed, eye=name, even=even, habit=row))
    write("gloss", dict(world=seed, arm="products", gloss=round(float(p.gloss_held(p.products, world)), 3)))


if __name__ == "__main__":
    part, rest = sys.argv[1], sys.argv[2:]
    if part == "grid":
        tune("grid", float(rest[0]), int(rest[1]), int(rest[2]), rest[3], pairs(rest[4]) if rest[4:] else [(r, d) for r in RATES for d in DECAYS], False)
    elif part == "again":
        tune("again", float(rest[0]), int(rest[1]), int(rest[2]), rest[3], pairs(rest[4]), True)
    elif part == "ready":
        ready(float(rest[0]), int(rest[1]), int(rest[2]))
    elif part == "control":
        for seed in rest:
            control(int(seed))
    else:
        for seed in rest:
            final(int(seed), part)
    with open(HERE / "runs" / "seconds.txt", "a") as f:
        f.write(f"{round(time.process_time(), 1)} {' '.join(sys.argv[1:])}\n")
