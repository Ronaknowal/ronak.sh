"""E2, settings: twelve per arm in two rounds, on worlds 501 and 502.
python -B tune.py <cell 0 to 7> <round 1 or 2>"""
import json, sys, time
import numpy as np
from nets import *

CELLS = [(0, 10, 0), (0, 40, 0), (0, 200, 0), (0.5, 40, 0), (1, 10, 0), (1, 40, 0), (1, 200, 0), (1, 200, 1)]
STOPS = [10, 30, 100, 300, 1000]
SIX = [dict(rate=r, decay=d) for r in (0.001, 0.003) for d in (0, 0.3, 1)]
TAUS = [dict(rate=0.003, tau=t) for t in (0.1, 0.3, 0.6, 1, 2, 3)]
READER = {"reader": SIX, "reader, imagined scales": TAUS,
          "reader, extra decay on the look": [dict(rate=0.003, look_decay=d) for d in (0.3, 1, 3, 10, 30, 100)],
          "no look": [dict(s, look=0) for s in SIX]}
START = {"start and step": SIX, "start and step, imagined scales": TAUS,
         "start and step, held-out scales": [dict(rate=0.003, held=h, decay=d) for h in (0.2, 0.3, 0.5) for d in (0, 1)],
         "plain network": [dict(s, share=0) for s in SIX]}

# Round 2, added before any final world: in round 1 the strongest decay and, with 200
# scales, the last stop were still gaining more than 1 g.
SIX_2 = [dict(rate=r, decay=d) for r, d in ((0.003, 1), (0.003, 3), (0.003, 10), (0.001, 3), (0.001, 10), (0.01, 3))]
TAUS_2 = [dict(rate=0.003, tau=t, decay=d) for t in (0.3, 0.6, 1) for d in (1, 3)]
LOOK_2 = [dict(rate=0.003, look_decay=a, decay=b) for a, b in ((300, 0), (3, 1), (30, 1), (100, 1), (10, 3), (30, 3))]
READER_2 = {"reader": SIX_2, "reader, imagined scales": TAUS_2, "reader, extra decay on the look": LOOK_2,
            "no look": [dict(s, look=0) for s in SIX_2]}
START_2 = {"start and step": SIX_2, "start and step, imagined scales": TAUS_2,
           "start and step, held-out scales": [dict(rate=0.003, held=h, decay=d) for h in (0.3, 0.5) for d in (1, 3, 10)],
           "plain network": [dict(s, share=0) for s in SIX_2]}


def stops_of(cell, round_):
    return STOPS + [3000] if round_ == 2 and cell[1] == 200 else STOPS


def name(cell):
    return f"{cell[0]}|{cell[1]}" + ("|curved" if cell[2] else "")


def world_of(cell, seed):
    return make_world(seed, cell[1], cell[0], curved=bool(cell[2]))


def rule_scores(w):
    """New miss for every ridge strength and trust, straight look and squares."""
    out = {}
    for key, f in (("straight", lambda c: c), ("squares", squares)):
        v, own = noise_of_line(w["photos"]), own_line(w["new_examples"])
        m = PlainModel(f(w["look"]), own_line(w["photos"].mean(2)))
        out[key] = [[typical_miss(step(m.start(f(w["new_look"]), r), own, trust(t, v)), w["new_line"])
                     for t in LEFTOVER] for r in RIDGE + [np.inf]]
    return out


if __name__ == "__main__":
    t0 = time.process_time()
    c, round_ = int(sys.argv[1]), int(sys.argv[2])
    reader, start = (READER, START) if round_ == 1 else (READER_2, START_2)
    cell, out = CELLS[c], {}
    stops = stops_of(cell, round_)
    for seed in (501, 502):
        w = world_of(cell, seed)
        res = {"rules": rule_scores(w)}
        for kind, arms in (("reader", reader), ("start", start)):
            flat = [s for six in arms.values() for s in six]
            models = train(kind, w, flat, stops, seed * 10 + c)
            read = {t: readings_of(w, models[t]) for t in stops}
            for a, arm in enumerate(arms):
                res[arm] = [[read[t][6 * a + k]["new"] for t in stops] for k in range(6)]
        out[seed] = res
    out["seconds"] = round(time.process_time() - t0, 1)
    json.dump(out, open(f"runs/tune-{c}.json" if round_ == 1 else f"runs/tune2-{c}.json", "w"))
    print(name(cell), "processor seconds", out["seconds"], flush=True)
