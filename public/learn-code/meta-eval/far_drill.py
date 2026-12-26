"""Two drills that lie farther from the hill: python far_drill.py -> runs/far_drill.json

far drill: bumps between 21 and 30 degrees, cut to zero below 18.
lake drill: the change "new on hot days" itself, size 2.
This control was added after the test, to check whether the warm drill lay far enough from the hill. The settings are chosen as in
settings.py (worlds 1 to 3, five widths times 30 dial values, 5 noted days) and scored on the worlds
of the test. The widths 0.7 and 1 are tried as well, to see whether the list of widths was too short."""
import json
import time
import numpy as np
from kiosks import GRID, METHODS, Kiosks, SHAPES, learn_habit, new_kiosks, past_notes, typical_miss
from settings import DIALS, HERE, WIDTHS

DRILLS = {"far drill": ("far drill", 2), "lake drill": ("hot", 2)}
NAMES = ("learned habit", "pull to the average")
WIDER = [0.7, 1.0]


def scores(past, xs, ys, name, width, dials, these):
    return [float(typical_miss(METHODS[name](xs, ys, width, d, past), width, these).mean()) for d in dials]


def main():
    start, table = time.process_time(), {}
    for world in (1, 2, 3):
        x, y = past_notes(world)
        past = {w: learn_habit(x, y, w) for w in WIDTHS + WIDER}
        kiosks, xs, chance = new_kiosks(world)
        for drill, how in DRILLS.items():
            these = kiosks.changed(*how)
            ys = these.boxes(xs[:, :5]) + chance[:, :5]
            for name in NAMES:
                for w in WIDTHS + WIDER:
                    table.setdefault(f"{drill}|{name}|{w}", []).append(scores(past, xs[:, :5], ys, name, w, DIALS[name], these))
    chosen, wider = {}, {}
    for drill in DRILLS:
        for name in NAMES:
            for target, widths in ((chosen, WIDTHS), (wider, WIDTHS + WIDER)):
                best = min((v, w, d) for w in widths for v, d in zip(np.mean(table[f"{drill}|{name}|{w}"], 0), DIALS[name]))
                target[f"{drill}|{name}"] = [best[1], best[2]]
            print(drill, name, "picks", chosen[f"{drill}|{name}"], "with two more widths", wider[f"{drill}|{name}"], flush=True)
    print(f"{time.process_time() - start:.1f} s for the choice", flush=True)

    probe = Kiosks(np.random.default_rng([0, 9]), 4000)
    below = {}
    for kind in ("drill", "warm drill", "far drill", "hot"):
        square = SHAPES[kind](probe, GRID[None]) ** 2
        square = square / square.sum(1, keepdims=True)
        below[kind] = [float(square[:, GRID < 0.4].sum(1).mean()), float(square[:, (GRID >= 0.4) & (GRID < 0.6)].sum(1).mean())]

    out, need = {}, sorted({w for c in (chosen, wider) for w, _ in c.values()})
    for world in range(101, 121):
        x, y = past_notes(world)
        past = {w: learn_habit(x, y, w) for w in need}
        kiosks, xs, chance = new_kiosks(world)
        for cell, how in (("parks 0", ("parks", 0)), ("cold 3", ("cold", 3)), ("hot 3", ("hot", 3))):
            these = kiosks.changed(*how)
            ys = these.boxes(xs[:, :5]) + chance[:, :5]
            for label, picks in (("", chosen), ("|wider", wider)):
                for key, (w, d) in picks.items():
                    out.setdefault(f"{key}|{cell}{label}", []).extend(scores(past, xs[:, :5], ys, key.split("|")[1], w, [d], these))
    seconds = time.process_time() - start
    (HERE / "runs/far_drill.json").write_text(json.dumps({"chosen": chosen, "wider": wider, "weight": below, "scores": table, "worlds": out}))
    with open(HERE / "runs/seconds.txt", "a") as f:
        f.write(f"far_drill.json {seconds:.1f}\n")
    parks = json.loads((HERE / "runs/worlds.json").read_text())
    for key, rows in out.items():
        name, cell = key.split("|")[1:3]
        gap = np.array(rows) - [parks[str(w)][f"{cell}|5|parks|{name}"][0] for w in range(101, 121)]
        print(f"{key:48s} {np.mean(rows):.3f}   against the parks choice {gap.mean():+.3f} +- {2.093 * gap.std(ddof=1) / 20 ** 0.5:.3f}")
    print({k: [round(v, 3) for v in q] for k, q in below.items()}, "share of the squared curve below 12, from 12 to 18 degrees")
    print(f"{seconds:.1f} s")


if __name__ == "__main__":
    main()
