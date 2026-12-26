"""The final run of the simulated record, exactly as fixed before it was opened.

python -B final_run.py 0.25      (then 0.10) writes finals-q025.json / finals-q010.json
python -B final_run.py judge     reads both and prints the success lines (finals.txt)

Grid: design bias {0, .07, .16, .30} x dull-result publishing chance {.02, .1, .3, .8, 1}
x empty ticks {0, .5}, at a share that randomise and blind of .25 and of .10.
2,000 records per cell and true effect; true effect 0 and 0.3 share seeds:
seed = 1,700,000 + 10,000 x cell + run, the cell numbered in the order of CELLS below
(both shares together). No seed of a pilot (1000-6499) is used.
"""
import itertools, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from literature import make_record, read_record, READERS

HERE = os.path.dirname(os.path.abspath(__file__))
SHARES = [0.25, 0.10]
BIASES = [0.0, 0.07, 0.16, 0.30]
CHANCES = [0.02, 0.1, 0.3, 0.8, 1.0]
EMPTY = [0.0, 0.5]
CELLS = list(itertools.product(SHARES, BIASES, CHANCES, EMPTY))
RUNS = 2000
EFFECTS = [0.0, 0.3]
BARS = [round(0.05 * i, 2) for i in range(11)]
TUNED_BAR = 0.20      # fixed before the finals by the rule in the record (pilot seeds 3000-4999)
LAB_RUNS = 8          # records kept whole for the lab, first runs of the lab's cells
LAB_CELLS = [(0.25, b, c, 0.0) for b in BIASES for c in (0.1, 0.8)]


def run_cell(index, cell):
    share, bias, chance, empty = cell
    out = {}
    lab = []
    for effect in EFFECTS:
        go = {a: 0 for a in READERS}
        none = {a: 0 for a in READERS}
        est = {a: [] for a in READERS}
        bar = {m: 0 for m in BARS}
        drawer_studies, drawer_animals, published, dull_share = [], [], [], []
        pub_mean, drawer_mean = [], []
        for run in range(RUNS):
            rng = np.random.default_rng(1_700_000 + 10_000 * index + run)
            R = make_record(rng, effect, share_designed=share, bias=bias,
                            dull_published=chance, empty_ticks=empty)
            o = read_record(rng, R, effect)
            p = R["pub"]
            drawer_studies.append(float(1 - p.mean()))
            drawer_animals.append(float(R["n"][~p].sum() / R["n"].sum()))
            published.append(int(p.sum()))
            dull_share.append(float(1 - R["sig"][p].mean()) if p.sum() else float("nan"))
            for a in READERS:
                if o[a] is None:
                    none[a] += 1
                    continue
                est[a].append(float(o[a][0]))
                go[a] += int(o[a][1] > 0)
            lo = o["pool_published"][1]
            for m in BARS:
                bar[m] += int(lo > m)
            pub_mean.append(o["pool_published"][0])
            drawer_mean.append(o["drawer_opened"][0])
            if cell in LAB_CELLS and run < LAB_RUNS:
                lab.append({"effect": effect, "run": run,
                            "n": R["n"].tolist(), "est": np.round(R["est"], 4).tolist(),
                            "se": np.round(R["se"], 4).tolist(), "says": R["says"].astype(int).tolist(),
                            "reg": R["reg"].astype(int).tolist(), "pub": p.astype(int).tolist(),
                            "readers": {a: (None if o[a] is None else [round(float(v), 4) for v in o[a]])
                                        for a in READERS}})
        out[str(effect)] = {
            "go": {a: go[a] / RUNS for a in READERS},
            "go_count": go, "none": none,
            "median_abs_error": {a: (float(np.median(np.abs(np.array(est[a]) - effect))) if est[a] else None) for a in READERS},
            "mean_estimate": {a: (float(np.mean(est[a])) if est[a] else None) for a in READERS},
            "bar": {str(m): bar[m] / RUNS for m in BARS},
            "drawer_studies": float(np.mean(drawer_studies)), "drawer_animals": float(np.mean(drawer_animals)),
            "median_published": float(np.median(published)),
            "dull_share_of_published": float(np.nanmean(dull_share)),
            "mean_pooled_published": float(np.mean(pub_mean)), "mean_drawer_opened": float(np.mean(drawer_mean)),
        }
    return {"share": share, "bias": bias, "chance": chance, "empty": empty, "index": index,
            "result": out}, lab


def main_share(share):
    cells, labs = [], []
    for index, cell in enumerate(CELLS):
        if cell[0] != share:
            continue
        c, lab = run_cell(index, cell)
        cells.append(c)
        if lab:
            labs.append({"bias": cell[1], "chance": cell[2], "records": lab})
        print(f"cell {index:2d} share {cell[0]} bias {cell[1]} chance {cell[2]} empty {cell[3]}: "
              f"pooled false go {c['result']['0.0']['go']['pool_published']:.4f}", flush=True)
    tag = f"q{int(round(share * 100)):03d}"
    meta = {"runs": RUNS, "effects": EFFECTS, "bars": BARS, "tuned_bar": TUNED_BAR, "readers": READERS,
            "seed_rule": "1700000 + 10000 * cell index + run"}
    json.dump({"meta": meta, "cells": cells}, open(os.path.join(HERE, f"finals-{tag}.json"), "w"), indent=1)
    if labs:
        json.dump(labs, open(os.path.join(HERE, "lab_records.json"), "w"))


def wilson(k, n):
    if n == 0:
        return (0.0, 1.0)
    z = 1.959963984540054
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (c - h, c + h)


def judge():
    cells = []
    for tag in ("q025", "q010"):
        cells += json.load(open(os.path.join(HERE, f"finals-{tag}.json")))["cells"]

    def get(share, bias, chance, empty=0.0):
        for c in cells:
            if (c["share"], c["bias"], c["chance"], c["empty"]) == (share, bias, chance, empty):
                return c["result"]
        raise KeyError

    lines, verdicts = [], []

    def say(name, ok, text):
        verdicts.append(ok)
        lines.append(f"{name} {'PASSED' if ok else 'FAILED'}: {text}")

    A = get(0.25, 0.16, 0.1)
    f0, f3 = A["0.0"], A["0.3"]
    say("S1", f0["go"]["pool_published"] >= 0.20, f"pool everything published, false go {f0['go']['pool_published']:.4f} (needs >= .20)")
    ck = wilson(f0["go_count"]["checklist_only"], RUNS)
    rs = wilson(f0["go_count"]["random_same_size_as_checklist"], RUNS)
    say("S2", f0["go"]["checklist_only"] <= 0.06 and ck[1] < rs[0],
        f"checklist false go {f0['go']['checklist_only']:.4f} [{ck[0]:.4f}, {ck[1]:.4f}] against random pile of its size "
        f"{f0['go']['random_same_size_as_checklist']:.4f} [{rs[0]:.4f}, {rs[1]:.4f}]")
    tb0, tb3 = f0["bar"][f"{TUNED_BAR}"], f3["bar"][f"{TUNED_BAR}"]
    say("S3", tb0 <= 0.06 and tb3 >= f3["go"]["checklist_only"] + 0.30,
        f"bar tuned where the truth was known: false go {tb0:.4f}, true go {tb3:.4f} against checklist {f3['go']['checklist_only']:.4f}")
    B = get(0.25, 0.30, 0.1)
    say("S4", B["0.0"]["bar"][f"{TUNED_BAR}"] >= 0.15 and B["0.0"]["go"]["checklist_only"] <= 0.06,
        f"bias .30: tuned bar false go {B['0.0']['bar'][f'{TUNED_BAR}']:.4f}, checklist {B['0.0']['go']['checklist_only']:.4f}")
    C = get(0.25, 0.30, 0.1, 0.5)
    say("S5", C["0.0"]["go"]["checklist_only"] >= 0.10, f"bias .30, empty ticks .5: checklist false go {C['0.0']['go']['checklist_only']:.4f}")
    worst = []
    for b in (0.16, 0.30):
        for ch in (0.02, 0.1, 0.3, 0.8):
            for e in (0.0, 0.5):
                r = get(0.25, b, ch, e)["0.0"]["go"]
                worst.append(r["drawer_opened"] - r["pool_published"])
    Z0 = get(0.25, 0.0, 0.1)["0.0"]["go"]
    say("S6", min(worst) >= -0.02 and Z0["drawer_opened"] <= 0.05 and Z0["pool_published"] >= 0.06,
        f"drawer opened minus pooled published, smallest over bias >= .16: {min(worst):+.4f} (needs >= -.02); "
        f"bias 0: drawer opened {Z0['drawer_opened']:.4f}, pooled published {Z0['pool_published']:.4f}")
    say("S7", Z0["registered_only"] <= 0.05 and f0["go"]["registered_only"] > f0["go"]["checklist_only"],
        f"registered only: bias 0 {Z0['registered_only']:.4f}; bias .16 {f0['go']['registered_only']:.4f} against checklist {f0['go']['checklist_only']:.4f}")
    S = get(0.25, 0.16, 0.8)
    S30 = get(0.25, 0.30, 0.8)
    say("S8", S["0.0"]["go"]["adjust_by_published_bias"] <= 0.06 and S["0.3"]["go"]["adjust_by_published_bias"] >= 0.90
        and S30["0.0"]["go"]["adjust_by_published_bias"] >= 0.15,
        f"publishing chance .8: adjust by the published bias, false go {S['0.0']['go']['adjust_by_published_bias']:.4f}, "
        f"true go {S['0.3']['go']['adjust_by_published_bias']:.4f}; at bias .30 false go {S30['0.0']['go']['adjust_by_published_bias']:.4f}")
    Q = get(0.10, 0.16, 0.8)
    say("S9", Q["0.3"]["go"]["checklist_only"] <= 0.30, f"share .10, publishing chance .8: checklist true go {Q['0.3']['go']['checklist_only']:.4f} (needs <= .30)")
    say("S10", 0.10 <= S["0.0"]["drawer_studies"] <= 0.20,
        f"publishing chance .8: share of studies unpublished {S['0.0']['drawer_studies']:.4f} (needs .10 to .20; Sena et al. 2010: 214 of 1,573)")
    lines.append(f"\n{sum(verdicts)} of {len(verdicts)} success lines passed")
    print("\n".join(lines))


if __name__ == "__main__":
    if sys.argv[1] == "judge":
        judge()
    else:
        main_share(float(sys.argv[1]))
