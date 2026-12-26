"""Run worlds with the frozen settings: python worlds.py 101 120 -> runs/worlds.json

One world: 120 past kiosks, 400 new ones, 20 noted days each. Every kind of change uses the
same 400 kiosks, the same days and the same chance. Every number is a mean over 400 kiosks."""
import json
import sys
import time
from pathlib import Path
import numpy as np
from kiosks import (METHODS, GRID, NOISE, NUMBERS, adapt, describe, fine_tuned, learn_habit, new_kiosks,
                    own_notes, past_notes, typical_miss)

HERE = Path(__file__).parent
CELLS = [("parks", 0)] + [(kind, size) for kind in ("busier", "cold", "hot") for size in (1, 2, 3)] \
        + [("less when hot", size) for size in (3, 4, 6)]
PASTS = {"12 hills of size 2": (12, 2), "12 hills of size 3": (12, 3), "120 hills of size 3": (120, 3)}
CURVE_DAYS = list(range(1, 13)) + [15, 20]
CURVE_STEPS = [0, 1, 3, 10, 30, 100, 300, 1000, 3000, 10000]


def report(miss, without):
    """Mean over kiosks, share of kiosks harmed (worse than the average kiosk), mean of the worst tenth."""
    return [float(miss.mean()), float((miss > without).mean()), float(np.sort(miss)[-len(miss) // 10:].mean())]


def one_world(world, chosen, keep=None):
    start, out = time.process_time(), {}
    x, y = past_notes(world)
    widths = sorted({w for w, _ in chosen.values()} | {0.2})
    past = {w: learn_habit(x, y, w) for w in widths}
    other_pasts = {name: learn_habit(*past_notes(world, *how), 0.2) for name, how in PASTS.items()}
    kiosks, xs, chance = new_kiosks(world)
    average = describe(GRID, 0.2) @ past[0.2][0]
    spread = describe(GRID, 0.2) @ past[0.2][1] @ describe(GRID, 0.2).T
    three = np.linalg.eigh(spread)[1][:, -3:]        # the three directions in which past kiosks differ most
    for kind, size in CELLS:
        cell = f"{kind} {size}"
        these = kiosks.changed(kind, size)
        ys = these.boxes(xs) + chance
        gap = these.boxes(GRID[None]) - average
        out[f"{cell}|distance"] = float(np.sqrt((gap ** 2).mean()))
        out[f"{cell}|outside"] = float(np.sqrt(((gap - gap @ three @ three.T) ** 2).mean()))
        for k in (5, 10):
            for chosen_on in ("parks", "drill", "warm drill"):
                width, dial = chosen[f"{chosen_on}|{k}|average kiosk"]
                without = typical_miss(METHODS["average kiosk"](xs, ys, width, dial, past), width, these)
                for name, method in METHODS.items():
                    width, dial = chosen[f"{chosen_on}|{k}|{name}"]
                    miss = typical_miss(method(xs[:, :k], ys[:, :k], width, dial, past), width, these)
                    out[f"{cell}|{k}|{chosen_on}|{name}"] = report(miss, without)
                    if keep is not None and cell in ("parks 0", "cold 3"):
                        keep[f"{cell}|{k}|{chosen_on}|{name}"] = miss.astype("float32")
            for name, habit in other_pasts.items():
                miss = typical_miss(adapt(xs[:, :k], ys[:, :k], 0.2, *habit)[0], 0.2, these)
                out[f"{cell}|{k}|past with {name}"] = report(miss, without)
            miss = typical_miss(adapt(xs[:, :k], ys[:, :k], 0.2, *past[0.2])[0], 0.2, these)
            out[f"{cell}|{k}|past with no hills"] = report(miss, without)
        if cell in ("parks 0", "cold 3"):
            for k in CURVE_DAYS:                      # settings of 5 days up to 7 days, of 10 days after that
                for name in ("own notes alone", "pull to the average", "learned habit"):
                    width, dial = chosen[f"parks|{5 if k <= 7 else 10}|{name}"]
                    miss = typical_miss(METHODS[name](xs[:, :k], ys[:, :k], width, dial, past), width, these)
                    out[f"{cell}|day {k}|{name}"] = report(miss, without)
            for steps in CURVE_STEPS:
                miss = typical_miss(fine_tuned(xs[:, :5], ys[:, :5], 0.2, steps, past), 0.2, these)
                out[f"{cell}|steps {steps}"] = report(miss, without)

    # the alarm: six noted days, of which `cold` lie between 0 and 9 degrees and the rest between 15 and 30
    rng = np.random.default_rng([world, 3])
    usual, usual_x, usual_chance = new_kiosks(world, 1000, purpose=4)
    for cold in (0, 1, 2):
        place = lambda u: np.where(np.arange(6) < cold, 0.3 * u, 0.5 + 0.5 * u)
        m, S, s2 = past[0.2]
        ux = place(usual_x[:, :6])
        limit = np.quantile(adapt(ux, usual.boxes(ux) + usual_chance[:, :6], 0.2, m, S, s2)[1], 0.95)
        kx = place(xs[:, :6])
        for kind, size in (("parks", 0), ("cold", 3)):
            these = kiosks.changed(kind, size)
            ky = these.boxes(kx) + chance[:, :6]
            w, surprise, _ = adapt(kx, ky, 0.2, m, S, s2)
            width, dial = chosen["parks|5|own notes alone"]
            own = typical_miss(own_notes(kx, ky, width, dial, past), width, these)
            out[f"{kind} {size}|{cold} cold of 6"] = {
                "alarm": float((surprise > limit).mean()), "own notes alone": float(own.mean()),
                "learned habit": float(typical_miss(w, 0.2, these).mean()),
                "average kiosk": float(typical_miss(np.broadcast_to(m, (these.n, NUMBERS)), 0.2, these).mean())}
    out["seconds"] = time.process_time() - start
    return out


def main():
    first, last = int(sys.argv[1]), int(sys.argv[2])
    target = sys.argv[3] if len(sys.argv) > 3 else "worlds.json"
    chosen = json.loads((HERE / "runs/settings.json").read_text())
    path = HERE / "runs" / target
    results = json.loads(path.read_text()) if path.exists() else {}
    for world in range(first, last + 1):
        keep = {} if world == 101 else None
        results[str(world)] = one_world(world, chosen, keep)
        path.write_text(json.dumps(results))
        if keep:
            np.savez_compressed(HERE / "runs/kiosks_of_world_101.npz", **keep)
        with open(HERE / "runs/seconds.txt", "a") as f:
            f.write(f"{target} {world} {results[str(world)]['seconds']:.1f}\n")
        print(world, f"{results[str(world)]['seconds']:.1f} s", flush=True)


if __name__ == "__main__":
    main()
