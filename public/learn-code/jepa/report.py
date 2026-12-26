"""Every number of the measured part of the page, from the saved runs. NumPy.

    python report.py                    reads runs/results.json
    python report.py --collect <dir>    first gathers the logs and scores of study.py and score.py into runs/results.json
    python report.py --choose           writes chosen.json: the learning rate of every arm, from the search alone
"""
import json, sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
RUNS = HERE / "runs" / "results.json"
LABEL = {"waves": "waves without their place", "waves-placed": "waves with their place", "brightness": "brightness",
         "slow-copy": "slow copy's features", "never-updated": "features of a copy that never moves"}


def collect(folder):
    scores, rows = json.loads((folder / "scores.json").read_text()), []
    for path in sorted(folder.glob("log_*.json")):
        r = json.loads(path.read_text()); s = scores[r["name"]]
        rows.append({**{k: r[k] for k in ("target", "how", "world", "without", "rate", "seed", "steps")}, "search": r["seed"] < 1000,
                     "two": [s[str(t)]["2"] for t in r["steps"]], "ten": [s[str(t)]["10"] for t in r["steps"]], "blank": [s[str(t)]["blank"] for t in r["steps"]],
                     **{k: [None if v is None else [round(q, 4) for q in v] if isinstance(v, list) else round(v, 5) for v in r[k]] for k in ("loss", "spread_target", "spread_own", "target_holds", "own_holds")}})
    rivals = folder / "rivals.json"
    RUNS.parent.mkdir(exist_ok=True)
    RUNS.write_text(json.dumps(dict(networks=rows, rivals=json.loads(rivals.read_text()) if rivals.exists() else []), separators=(",", ":")).replace('{"target"', '\n{"target"').replace('{"seed"', '\n{"seed"'))


def pick(data, **want):
    """Networks with these settings, by seed."""
    rows = [r for r in data["networks"] if all(r[k] == v for k, v in want.items())]
    return sorted(rows, key=lambda r: r["seed"])


def at(rows, step, key="two"):
    return np.array([r[key][r["steps"].index(step)] for r in rows], float)


def interval(d):
    """Mean of paired differences and its 95% t interval."""
    d = np.asarray(d); half = {10: 2.262, 5: 2.776}[len(d)] * d.std(ddof=1) / len(d) ** 0.5
    return f"{d.mean():+.3f} [{d.mean() - half:+.3f}, {d.mean() + half:+.3f}], above 0 in {(d > 0).sum()} of {len(d)}"


def choose(data):
    found = {}
    for how in ("blocks", "scattered"):
        for target in ("brightness", "slow-copy", "never-updated"):
            mean = {rate: np.mean([at(pick(data, search=True, target=target, how=how, rate=rate), t).mean() for t in (1500, 2000)]) for rate in (1e-3, 2e-3)}
            found[f"{target}-{how}"] = 2e-3 if mean[2e-3] > mean[1e-3] + 0.005 else 1e-3
            print(f"{target:14s} {how:10s} rate .001: {mean[1e-3]:.3f}   rate .002: {mean[2e-3]:.3f}   chosen {found[f'{target}-{how}']}")
    holes = {}
    for target in ("brightness", "slow-copy"):
        mean = {how: np.mean([at(pick(data, search=True, target=target, how=how, rate=found[f"{target}-{how}"]), t).mean() for t in (1500, 2000)]) for how in ("blocks", "scattered")}
        holes[target] = max(mean, key=mean.get)
        print(f"{target:14s} better holes in the search: {holes[target]}")
    return dict(rates=found, holes=holes)


def row(name, rows, steps):
    print(f"  {name:36s}" + "".join(f"{at(rows, t).mean():7.3f}/{at(rows, t, 'ten').mean():.3f}" for t in steps))


def main(data):
    chosen = json.loads((HERE / "chosen.json").read_text()); rate, holes = chosen["rates"], chosen["holes"]
    final = lambda target, how="blocks", world="quilts", without=None, r=None: pick(data, search=False, target=target, how=how, world=world, without=without, rate=r or rate[f"{target}-{how}"])
    rival = lambda name, world, key="2": np.array([q[key] for q in data["rivals"] if q["world"] == world and q["rival"] == name])
    print("Share of new pictures whose cloth is named rightly, mean of ten seeds. 2 labels per cloth / 10 labels per cloth. Chance .125.\n")
    print("SEARCH (seeds 201, 202; validation pictures)"); choose(data)
    for world in ("quilts", "cloth"):
        print(f"\nWITHOUT TRAINING, {world}")
        for name in ("pixels", "frequency rule, by piece", "frequency rule, whole picture", "frequency rule, blurred"): print(f"  {name:36s}{rival(name, world).mean():7.3f}/{rival(name, world, '10').mean():.3f}")
        start = final("brightness", world=world); print(f"  {'untrained encoder':36s}{at(start, 0).mean():7.3f}/{at(start, 0, 'ten').mean():.3f}")
    print("\nE1 WAVES, quilts, blocks, rate .001; steps 0, 250, 500")
    free, placed = final("waves", r=1e-3), final("waves-placed", r=1e-3)
    for name, rows in (("waves", free), ("waves-placed", placed)):
        row(LABEL[name], rows, (0, 250, 500)); print("    seeds at 500:", *(f"{v:.3f}" for v in at(rows, 500)))
        print(f"    loss, last 250 steps {at(rows, 500, 'loss').mean():.3f}; share of cloth in the target {np.mean([r['target_holds'][-1][0] for r in rows]):.3f}")
    print("  without minus with place at 500:", interval(at(free, 500) - at(placed, 500)))
    steps = (0, 500, 1000, 1500, 2000, 2500)
    print("\nQUILTS; steps", *steps)
    arms = [("brightness", "blocks"), ("slow-copy", "blocks"), ("never-updated", "blocks"), ("brightness", "scattered"), ("slow-copy", "scattered")]
    got = {a: final(*a) for a in arms}
    for a, rows in got.items():
        row(f"{a[0]}, {a[1]}, rate {rate['-'.join(a)]}", rows, steps); print("    seeds at 2,500:", *(f"{v:.3f}" for v in at(rows, 2500)))
        print(f"    loss, last 250 steps {at(rows, 2500, 'loss').mean():.3f}; the plain answer (at every place the average over all pictures) costs {(at(rows, 2500, 'spread_target') ** 2).mean():.3f}")
    v = {a: at(rows, 2500) for a, rows in got.items()}; w = {a: at(rows, 2500, "ten") for a, rows in got.items()}
    rule = rival("frequency rule, whole picture", "quilts")
    for name, a, b in (("E2 slow copy minus brightness, both with blocks", v["slow-copy", "blocks"], v["brightness", "blocks"]),
                       ("   the same with 10 labels", w["slow-copy", "blocks"], w["brightness", "blocks"]),
                       (f"E3 slow copy ({holes['slow-copy']}) minus brightness ({holes['brightness']})", v["slow-copy", holes["slow-copy"]], v["brightness", holes["brightness"]]),
                       ("   both with scattered holes", v["slow-copy", "scattered"], v["brightness", "scattered"]),
                       ("   slow copy, blocks minus scattered", v["slow-copy", "blocks"], v["slow-copy", "scattered"]),
                       ("   brightness, blocks minus scattered", v["brightness", "blocks"], v["brightness", "scattered"]),
                       ("E4 never updated minus slow copy, blocks", v["never-updated", "blocks"], v["slow-copy", "blocks"]),
                       ("   frequency rule, whole picture, minus slow copy, blocks", rule, v["slow-copy", "blocks"]),
                       ("   frequency rule, whole picture, minus brightness, scattered", rule, v["brightness", "scattered"])):
        print(f"  {name}: {interval(a - b)}")
    print("\nE5 UNCUT CLOTH, blocks; steps", *steps)
    whole = {t: final(t, world="cloth") for t in ("brightness", "slow-copy")}
    for t, rows in whole.items(): row(LABEL[t], rows, steps); print("    seeds at 2,500:", *(f"{q:.3f}" for q in at(rows, 2500)))
    cost = {t: v[t, "blocks"] - at(rows, 2500) for t, rows in whole.items()}
    for t in cost: print(f"  quilts minus cloth, {LABEL[t]}: {interval(cost[t])}")
    print(f"  slow copy minus brightness on cloth: {interval(at(whole['slow-copy'], 2500) - at(whole['brightness'], 2500))}")
    top = max(q.mean() for q in [v["brightness", "blocks"], v["slow-copy", "blocks"], *(at(r, 2500) for r in whole.values())])
    print(f"  difference of gains: {interval(cost['slow-copy'] - cost['brightness'])}; highest arm {top:.3f}: " + ("NOT to be interpreted" if top > 0.95 else "may be interpreted"))
    print("  frequency rule, blurred, minus slow copy on cloth:", interval(rival("frequency rule, blurred", "cloth") - at(whole["slow-copy"], 2500)))
    print("\nE6 SHARE OF CLOTH in the target, blocks: mean at steps", *steps)
    for t in ("slow-copy", "never-updated", "brightness"):
        rows = got[t, "blocks"]; held = np.array([[r["target_holds"][r["steps"].index(q)][0] for q in steps] for r in rows])
        print(f"  {LABEL[t]:36s}" + "".join(f"{q:7.3f}" for q in held.mean(0)), "  at 2,500:", *(f"{q:.2f}" for q in held[:, -1]))
    print("  slow copy above .5:", sum(r["target_holds"][-1][0] > 0.5 for r in got["slow-copy", "blocks"]), "of 10; never updated below .1:", sum(r["target_holds"][-1][0] < 0.1 for r in got["never-updated", "blocks"]), "of 10")
    print("\nE7 GUARDS, quilts, blocks, 1,500 steps: loss, spread of the target over pictures at one place, score")
    for name, rows in (("all parts", got["slow-copy", "blocks"]), ("both sides corrected", final("slow-copy", without="one-sided")), ("no slow copy", final("slow-copy", without="slow-copy")), ("not told where", final("slow-copy", without="told-where"))):
        score, start = at(rows, 1500), at(rows, 0)
        print(f"  {name:22s} loss {at(rows, 1500, 'loss').mean():.4f}  spread {at(rows, 1500, 'spread_target').mean():.3f}  score {score.mean():.3f}/{at(rows, 1500, 'ten').mean():.3f}  untrained {start.mean():.3f}; below its start in {(score < start).sum()} of 10; spread below .05 in {(at(rows, 1500, 'spread_target') < 0.05).sum()} of 10")
        print("    spreads", *(f"{q:.3f}" for q in at(rows, 1500, "spread_target")), "| scores", *(f"{q:.2f}" for q in score))


if __name__ == "__main__":
    if "--collect" in sys.argv: collect(Path(sys.argv[-1]))
    data = json.loads(RUNS.read_text())
    if "--choose" in sys.argv: (HERE / "chosen.json").write_text(json.dumps(choose(data)))
    elif "--collect" not in sys.argv: main(data)
