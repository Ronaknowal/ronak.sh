"""Which form of the simple rule: the look itself, or the look with its squares and products?

Each world chooses by itself. Both forms get their ridge strength and trust from
five folds of whole past scales, and the form with the lower held-out miss is
taken. A tie goes to the straight form, which is the simpler one. Then the chosen
form answers the 400 new scales. No network is trained here.
python -B form.py            writes runs/form.json and prints the table
"""
import json, time
import numpy as np
from scales import *
from tune import CELLS, name, world_of
from report import NETS, interval

WORLDS = range(601, 613)


def one_world(cell, seed):
    w = world_of(cell, seed)
    out = {}
    for kind, f in (("straight", None), ("squares", squares)):
        look = {} if f is None else dict(look=f(w["look"]), new_look=f(w["new_look"]))
        held, ridge, left = choose(w, look.get("look"))[0]["look + trust"]
        a, t = answer(w, ridge, left, **look)
        out[kind] = dict(held=held, new=typical_miss(a, w["new_line"]), ridge=float(ridge), trust=t.tolist())
    out["chosen"] = "squares" if out["squares"]["held"] < out["straight"]["held"] else "straight"
    return out


if __name__ == "__main__":
    t0 = time.process_time()
    runs = {name(cell): {str(s): one_world(cell, s) for s in WORLDS} for cell in CELLS}
    seconds = round(time.process_time() - t0, 1)
    json.dump(dict(runs, seconds=seconds), open("runs/form.json", "w"))
    frozen = json.load(open("runs/settings.json"))
    show = lambda d: "%6.2f +- %.2f" % interval(d)
    print("New miss in grams, means over worlds 601 to 612. Settings and form chosen inside each world.")
    for c, cell in enumerate(CELLS):
        key, r = name(cell), runs[name(cell)]
        final = json.load(open(f"runs/final-{c}.json"))
        for kind in ("straight", "squares"):                 # the same numbers as the final runs wrote down
            for s in r:
                assert abs(r[s][kind]["new"] - final[s][f"look + trust, {kind}"]["inside"]) < 1e-9
        straight, sq = (np.array([r[s][k]["new"] for s in r]) for k in ("straight", "squares"))
        took = np.array([r[s]["chosen"] == "squares" for s in r])
        chosen = np.where(took, sq, straight)
        better = straight if straight.mean() <= sq.mean() else sq
        net = min(NETS, key=lambda a: frozen[key][a]["score"])
        net_new = np.array([final[s][net]["new"] for s in r])
        print(f"\n== {key}")
        print(f"straight {straight.mean():5.2f}  squares {sq.mean():5.2f}  chosen {chosen.mean():5.2f}"
              f"  took squares in {int(took.sum())} of {len(took)} worlds")
        print("chosen minus the form with the better mean:", show(chosen - better),
              "| largest loss in one world %.2f" % (chosen - np.minimum(straight, sq)).max())
        print(f"chosen minus {net} ({net_new.mean():.2f}):", show(chosen - net_new))
    print("\nprocessor seconds", seconds)
