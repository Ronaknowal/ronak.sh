"""The runs of the lesson. Settings come from runs/settings.jsonl (shops 200 to 202); the scored shops are 0 to 9.

python finals.py bleed [tables,first] | odd [...] | long bleed joined,tables | few-settings | few | small | starts

A line that is already in runs/ is not run again."""
import json, os, sys
from train import save, train

PAPERS, DECAYS = (10, 30), (0.1, 1.0)
FEW = ("joined", "products", "first", "tables")
mean = lambda v: sum(v) / len(v)


def read(name):
    return [json.loads(line) for line in open(f"runs/{name}.jsonl")]


def best(world, arm):
    """split, step size and (where it is not 2) depth or degree with the lowest mean error on the three setting shops"""
    rows = [r for r in read("settings") if (r["world"], r["arm"]) == (world, arm)]
    r = min(rows, key=lambda r: mean(r["error"]))
    if (world, arm) == ("bleed", "tables"):              # chosen on ten setting shops: the narrowest writer is not safe
        more = read("settings_more_shops")
        total = lambda r: sum(r["error"]) + sum(next(q["error"] for q in rows if (q["size"], q["step"], q.get("hidden")) == (r["size"], r["step"], 1)))
        r = min(more, key=total)
    return (r["size"], r["step"]), {k: r[k] for k in ("hidden", "degree") if k in r}


def show(row):
    print(row["world"], row["arm"], row["size"], row["step"], row["steps"], row["past"], row["decay"], row.get("start", ""),
          f"{mean(row['error']):.5f}", *([f"stopped {mean(row['stopped']):.5f}"] if "stopped" in row else []), f"{row['seconds']} s", flush=True)


def go(name, *a, **k):
    want = dict(zip(("world", "arm", "size", "step", "steps", "seeds", "past", "decay"), a))
    old = read(name) if os.path.exists(f"runs/{name}.jsonl") else []
    if any(all(r.get(q) == v for q, v in want.items()) and all(r.get(q, 2) == v for q, v in k.items() if q != "look") and (k.get("hidden") or r.get("hidden", 2) == 2) for r in old):
        return
    row, _ = train(*a, **k)
    save(name, row)
    show(row)


if __name__ == "__main__":
    what, ten, five, three = sys.argv[1], list(range(10)), list(range(5)), [200, 201, 202]
    if what in ("bleed", "odd"):
        every = ("joined", "shifts", "scales", "products", "curves", "first", "tables")
        for arm in sys.argv[2].split(",") if len(sys.argv) > 2 else every:
            if (what, arm) not in (("odd", "shifts"), ("bleed", "curves")):
                a, k = best(what, arm)
                go("final", what, arm, *a, 1500, ten, **k)
    if what == "long":
        for arm in sys.argv[3].split(","):
            a, k = best(sys.argv[2], arm)
            go("long", sys.argv[2], arm, *a, 4500, five, **k)
    if what == "few-settings":
        for arm in FEW:                                   # decay is chosen with 10 past papers and kept for 30
            for decay in DECAYS:
                a, k = best("bleed", arm)
                go("few_settings", "bleed", arm, *a, 1500, three, 10, decay, look=100, **k)
    if what == "few":
        for past in PAPERS:
            for arm in FEW:
                a, k = best("bleed", arm)
                rows = [r for r in read("few_settings") if (r["arm"], r["size"], r.get("hidden", 2)) == (arm, a[0], k.get("hidden", 2))]
                decay = min(rows, key=lambda r: mean(r["stopped"]))["decay"]
                go("few", "bleed", arm, *a, 1500, five, past, decay, look=100, **k)
    if what == "small":                                   # the products net with a seventh of the weights
        (size, step), _ = best("bleed", "products")
        go("small", "bleed", "products", size, step, 1500, ten, width=18)
    if what == "starts":
        for start in ("usual", "fan-in", "base"):
            for step in (0.01, 0.03) + ((0.1,) if start == "usual" else ()):
                go("starts", "bleed", "tables", 8, step, 600, [0, 1, 2], start=start, width=64)
