"""Prints the tables and the success lines from the saved runs. No training."""
import json
import numpy as np
from tune import CELLS, name

T95 = {11: 2.201}


def load():
    return {name(cell): {k: v for k, v in json.load(open(f"runs/final-{c}.json")).items() if k != "seconds"}
            for c, cell in enumerate(CELLS)}


def values(cell, arm, key="new"):
    return np.array([w[arm][key] for w in cell.values()])


def interval(d):
    return float(d.mean()), float(T95[len(d) - 1] * d.std(ddof=1) / np.sqrt(len(d)))


NETS = ["reader", "reader, imagined scales", "reader, extra decay on the look", "start and step",
        "start and step, imagined scales", "start and step, held-out scales", "no look", "plain network"]
WILD = ["reader, untouched", "start and step, untouched", "no look, untouched", "reader, untrained",
        "start and step, untrained", "reader, imagined scales as at ten"]

if __name__ == "__main__":
    data, frozen = load(), json.load(open("runs/settings.json"))
    show = lambda d: "%6.2f +- %.2f" % interval(d)
    for cell, runs in data.items():
        print("\n==", cell, "| worlds", len(runs))
        for arm in ["average", "examples alone", "pull", "look alone", "look + trust"]:
            for kind in ("straight", "squares"):
                a = f"{arm}, {kind}"
                if kind == "squares" and "look" not in arm:
                    continue
                print(f"{a:36s} new {values(runs, a).mean():5.1f}  chosen inside {values(runs, a, 'inside').mean():5.1f}"
                      f"  trust inside {values(runs, a, 'inside_trust').mean(0).round(2)}")
        for arm in ("list", "exact best"):
            print(f"{arm:36s} new {values(runs, arm).mean():5.1f}")
        print("exact trust", list(runs.values())[0]["exact best"]["trust"])
        for arm in NETS + WILD:
            print(f"{arm:36s} new {values(runs, arm).mean():5.1f}  past {values(runs, arm, 'past').mean():5.1f}"
                  f"  taken away {values(runs, arm, 'away').mean():5.1f}  training {values(runs, arm, 'training').mean():5.1f}"
                  f"  reaction {values(runs, arm, 'reaction').mean(0).round(2)}")
        picked = min(NETS, key=lambda a: frozen[cell][a]["score"])
        for kind in ("straight", "squares"):
            print(f"look + trust ({kind}) minus {picked}:", show(values(runs, f"look + trust, {kind}") - values(runs, picked)))
    print("\nSuccess lines")
    d = data["0|10"]
    print("1 reader new - past", show(values(d, "reader, untouched") - values(d, "reader, untouched", "past")),
          "| reaction / held-out trust", (values(d, "reader, untouched", "reaction").mean(0)
                                           / values(d, "look + trust, straight", "inside_trust").mean(0)).round(2))
    e = data["0|200"]
    print("2 no look, 10 minus 200 scales", show(values(d, "no look, untouched") - values(e, "no look, untouched")),
          "| reaction / held-out trust", (values(d, "no look, untouched", "reaction").mean(0)
                                           / values(d, "look + trust, straight", "inside_trust").mean(0)).round(2))
    f = data["1|200"]
    print("3 reader new - past", show(values(f, "reader") - values(f, "reader", "past")),
          "| reaction", values(f, "reader", "reaction").mean(0).round(2), "| minus plain network",
          show(values(f, "reader") - values(f, "plain network")))
    print("4 held-out scales minus start and step", show(values(d, "start and step, held-out scales") - values(d, "start and step")))
    print("5 imagined scales as at ten minus reader", show(values(f, "reader, imagined scales as at ten") - values(f, "reader")))
    rules = json.load(open("runs/rules.json"))
    R = ["average", "examples alone", "pull", "look alone", "look + trust"]
    worst = max((np.mean([w["look + trust"] for w in v]) - min(np.mean([w[r] for w in v]) for r in R), k)
                for k, v in rules.items() if k.startswith("30") and int(k.split("|")[2]) >= 20)
    print("7 look + trust behind the best rule, 20 scales or more: at most %.2f g at %s" % worst)
    for k, v in rules.items():
        if k.startswith("30"):
            print("  trust below .2 at", k[3:], np.mean([w["look + trust: trust"][0] < 0.2 for w in v]))
