"""Print the tables from the saved worlds: python report.py [runs/worlds.json]

Means are over worlds, +- is a 95% t interval over worlds. Shares are shares of kiosks."""
import json
import sys
from pathlib import Path
import numpy as np
from kiosks import METHODS
from worlds import CELLS, CURVE_DAYS, CURVE_STEPS, PASTS

HERE = Path(__file__).parent
T95 = {6: 2.571, 20: 2.093}                   # Student's t for 5 and 19 degrees of freedom


def load(path=None):
    return json.loads(Path(path or HERE / "runs/worlds.json").read_text())


def values(worlds, key, part=0):
    rows = [w[key] for w in worlds.values()]
    return np.array([r if isinstance(r, float) else r[part] for r in rows])


def interval(v):
    return v.mean(), T95[len(v)] * v.std(ddof=1) / len(v) ** 0.5


def line(name, cells):
    print(f"{name:36s}" + "".join(f"{c:>9s}" for c in cells))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    worlds = load(sys.argv[1] if len(sys.argv) > 1 else None)
    cells = [f"{kind} {size}" for kind, size in CELLS]
    short = [c.replace("less when hot", "less").replace("parks 0", "parks") for c in cells]
    mean = lambda key, part=0: f"{values(worlds, key, part).mean():.2f}"
    print(f"{len(worlds)} worlds, typical miss in boxes")
    line("", short)
    line("distance from the average kiosk", [mean(f"{c}|distance") for c in cells])
    line("of it outside the three directions", [mean(f"{c}|outside") for c in cells])
    for chosen_on in ("parks", "drill", "warm drill"):
        for k in (5, 10):
            print(f"\n{k} noted days, settings chosen on: {chosen_on}")
            for name in METHODS:
                line(name, [mean(f"{c}|{k}|{chosen_on}|{name}") for c in cells])
    for k in (5, 10):
        print(f"\n{k} noted days, learned habit without extra freedom, other past kiosks")
        for past in ("no hills", *PASTS):
            line("past with " + past, [mean(f"{c}|{k}|past with {past}") for c in cells])
    for part, what in ((1, "share of kiosks harmed (worse than the average kiosk)"), (2, "mean of the worst tenth")):
        for k in (5, 10):
            print(f"\n{what}, {k} noted days, settings chosen on parks")
            for name in METHODS:
                line(name, [mean(f"{c}|{k}|parks|{name}", part) for c in cells])
    for c in ("parks 0", "cold 3"):
        print(f"\n{c}: day by day, typical miss | share harmed")
        line("noted days", [str(k) for k in CURVE_DAYS])
        for name in ("own notes alone", "pull to the average", "learned habit"):
            line(name, [mean(f"{c}|day {k}|{name}") for k in CURVE_DAYS])
            line("   harmed", [mean(f"{c}|day {k}|{name}", 1) for k in CURVE_DAYS])
        line("steps of fine-tuning, 5 days", [str(s) for s in CURVE_STEPS])
        line("fine-tuned average", [mean(f"{c}|steps {s}") for s in CURVE_STEPS])
    print("\nalarm, six noted days")
    for c in ("parks 0", "cold 3"):
        for cold in (0, 1, 2):
            rows = [w[f"{c}|{cold} cold of 6"] for w in worlds.values()]
            print(f"{c:8s} {cold} cold: " + ", ".join(f"{n} {np.mean([r[n] for r in rows]):.2f}" for n in rows[0]))
    print("\ndifferences with 95% t intervals over worlds")
    def gap(text, a, b):
        d = values(worlds, a) - values(worlds, b)
        m, h = interval(d)
        print(f"{text:72s} {m:+.3f} +- {h:.3f}   below 0 in {(d < 0).sum()} of {len(d)}")
    for k in (5, 10):
        for c in cells:
            gap(f"habit - own notes, {c}, {k} days", f"{c}|{k}|parks|learned habit", f"{c}|{k}|parks|own notes alone")
        for c in ("parks 0", "busier 3", "cold 2", "cold 3", "hot 3"):
            for other in ("own notes alone", "learned habit"):
                gap(f"pull (drill) - {other} (drill), {c}, {k} days", f"{c}|{k}|drill|pull to the average", f"{c}|{k}|drill|{other}")
            for name in list(METHODS)[1:]:
                gap(f"{name}: drill - parks, {c}, {k} days", f"{c}|{k}|drill|{name}", f"{c}|{k}|parks|{name}")
            gap(f"learned habit: warm drill - parks, {c}, {k} days", f"{c}|{k}|warm drill|learned habit", f"{c}|{k}|parks|learned habit")
        for past in PASTS:
            gap(f"habit, past with {past} - no hills, cold 3, {k} days", f"cold 3|{k}|past with {past}", f"cold 3|{k}|past with no hills")
            gap(f"habit, past with {past} - no hills, parks, {k} days", f"parks 0|{k}|past with {past}", f"parks 0|{k}|past with no hills")
    for k in (1, 2, 3, 5):
        gap(f"own notes - average kiosk, parks, {k} days", f"parks 0|day {k}|own notes alone", "parks 0|5|parks|average kiosk")


if __name__ == "__main__":
    main()
