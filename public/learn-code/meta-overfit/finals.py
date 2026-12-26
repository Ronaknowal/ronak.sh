"""E2, final runs. choose_settings() freezes one setting per arm and cell from
worlds 501 and 502. Then one call per cell: python -B finals.py <cell> [worlds]."""
import json, sys, time
import numpy as np
from nets import *
from tune import CELLS, READER, READER_2, START, START_2, STOPS, name, world_of

ALL_STOPS = STOPS + [3000]
PLAIN = dict(rate=0.003, decay=0)
KINDS = ("straight", "squares")
RULES = {"average": ([9], [0]), "examples alone": ([9], [9]), "pull": ([9], range(10)),
         "look alone": (range(9), [0]), "look + trust": (range(9), range(10))}


def scores_of(c, arm):
    """Mean over the two tuning worlds: rows are the 12 settings, columns the stops 10 to 3000."""
    rows = []
    for file in (f"runs/tune-{c}.json", f"runs/tune2-{c}.json"):
        runs = json.load(open(file))
        s = (np.array(runs["501"][arm]) + np.array(runs["502"][arm])) / 2
        rows.append(np.pad(s, ((0, 0), (0, len(ALL_STOPS) - s.shape[1])), constant_values=np.inf))
    return np.concatenate(rows)


def settings_of(arm):
    one, two = {**READER, **START}, {**READER_2, **START_2}
    return one[arm] + two[arm]


def choose_settings():
    frozen = {}
    for c, cell in enumerate(CELLS):
        runs, here = json.load(open(f"runs/tune-{c}.json")), {}
        for arm in {**READER, **START}:
            s = scores_of(c, arm)
            k, t = np.unravel_index(s.argmin(), s.shape)
            here[arm] = dict(setting=settings_of(arm)[k], stop=ALL_STOPS[t], score=float(s[k, t]))
        for kind in KINDS:
            s = (np.array(runs["501"]["rules"][kind]) + np.array(runs["502"]["rules"][kind])) / 2
            for rule, (rows, cols) in RULES.items():
                part = s[np.ix_(rows, cols)]
                i, j = np.unravel_index(part.argmin(), part.shape)
                here[f"{rule}, {kind}"] = dict(ridge=float((RIDGE + [np.inf])[list(rows)[i]]),
                                               leftover=float(LEFTOVER[list(cols)[j]]), score=float(part[i, j]))
        frozen[name(cell)] = here
    return frozen


def final_world(c, seed, frozen, carried):
    cell = CELLS[c]
    here, w = frozen[name(cell)], world_of(cell, seed)
    truth, own, out = w["new_line"], own_line(w["new_examples"]), {}
    for kind, f in (("straight", None), ("squares", squares)):
        look = {} if f is None else dict(look=f(w["look"]), new_look=f(w["new_look"]))
        inside = choose(w, look.get("look"))[0]
        for rule in RULES:
            s = here[f"{rule}, {kind}"]
            a, t = answer(w, s["ridge"], s["leftover"], **look)
            b, u = answer(w, *inside[rule][1:], **look)
            out[f"{rule}, {kind}"] = dict(new=typical_miss(a, truth), trust=t.tolist(),
                                          inside=typical_miss(b, truth), inside_trust=u.tolist())
    out["list"] = dict(new=typical_miss(list_rule(own_line(w["photos"].mean(2)), own, noise_of_line(w["photos"])), truth))
    out["exact best"] = dict(new=typical_miss(exact_best(w)[0], truth), trust=exact_best(w)[1].tolist())
    for kind, arms in (("reader", READER), ("start", START)):
        plan = {arm: (here[arm]["setting"], here[arm]["stop"]) for arm in arms}
        first = "reader" if kind == "reader" else "start and step"
        plan[first + ", untouched"] = (PLAIN, 1000)
        plan[first + ", untrained"] = (PLAIN, 0)
        if kind == "reader":
            plan["no look, untouched"] = (dict(PLAIN, look=0), 1000)
            s = carried["reader, imagined scales"]
            plan["reader, imagined scales as at ten"] = (s["setting"], s["stop"])
        for long in (False, True):                 # the same start and the same batches in both groups
            part = {arm: v for arm, v in plan.items() if (v[1] > 1000) == long}
            if not part:
                continue
            stops = ALL_STOPS if long else STOPS
            models = train(kind, w, [s for s, _ in part.values()], stops, seed * 10 + c)
            read = {t: readings_of(w, models[t]) for t in [0] + stops}
            for a, (arm, (_, stop)) in enumerate(part.items()):
                out[arm] = read[stop][a]
                if "untouched" in arm:
                    out[arm]["along"] = [[read[t][a][k] for k in ("training", "past", "new")] for t in [0] + stops]
    return out


if __name__ == "__main__":
    frozen = json.load(open("runs/settings.json"))
    c, worlds = int(sys.argv[1]), int(sys.argv[2])
    t0 = time.process_time()
    out = {str(s): final_world(c, s, frozen, frozen["0|10"]) for s in range(601, 601 + worlds)}
    out["seconds"] = round(time.process_time() - t0, 1)
    json.dump(out, open(f"runs/final-{c}.json", "w"))
    print(name(CELLS[c]), "processor seconds", out["seconds"], flush=True)
