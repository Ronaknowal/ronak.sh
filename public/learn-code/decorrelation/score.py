"""Reads what trainings.py saved and measures it with ssl_eval.py.

python score.py labels            offices 110 and 111: networks trained on the labels alone, twelve settings
python score.py choose [--more]   offices 110 and 111: settings for every arm and every rival, written to chosen.json
python score.py labels-final      offices 1000 to 1009: the same with the chosen setting
python score.py measure           offices 1000 to 1009: results.json and answers.npz
python score.py checks            offices 110 and 111: three times as many steps; the wide head at three rates
python score.py tables            prints the tables of the lesson from results.json
Add --folder where the trainings were saved, and --office N to do one office only (several can run at once).
"""
import argparse
import json
import pathlib

import numpy as np

import trainings as t
from cases import PROPERTIES, office
from ssl_eval import blank_columns, few_label_draws, few_label_probe, interval, linear_probe, spread_and_rank

HERE = pathlib.Path(__file__).parent
DRAWS = 20                                                    # sets of 8 + 8 labels for each property
SAVED = {}


def few_labels(train, test, data, number):
    """Right answers: property x draw x asked photograph. The draws are the same for every set of features."""
    has, asked = data["train"]["has"], data["test"]["has"]
    right = []
    for k in range(6):
        rows = few_label_draws(has[:, k], np.arange(len(has)), 8, DRAWS, [number, k])
        right.append(few_label_probe(train, has[:, k], test, rows) == asked[:, k])
    return np.array(right)


def all_labels(train, test, data):
    return np.array([linear_probe(train, data["train"]["has"][:, k], test) == data["test"]["has"][:, k] for k in range(6)])


def moving_units(h):
    return int((h.std(0) > 1e-5 * np.sqrt((h ** 2).mean())).sum())


def measure(train, test, data, number, name):
    few, every = few_labels(train, test, data, number), all_labels(train, test, data)
    SAVED[f"{number}|{name}|few"], SAVED[f"{number}|{name}|all"] = few.sum(1).astype(np.uint8), np.packbits(every)
    return dict(few=few.mean(), all=every.mean(), few_each=few.mean((1, 2)).round(4).tolist(), all_each=every.mean(1).round(4).tolist(),
                dropped=int(blank_columns(train).sum()))


def measure_file(file, data, number, name):
    f = np.load(file)
    out = measure(f["train"], f["test"], data, number, name)
    spread, rank = spread_and_rank(f["test"])
    return out | dict(h_spread=spread, h_rank=rank, moving=moving_units(f["test"]), z_std=float(np.median(f["z_std"])),
                      z_spread=float(f["z_spread"]), z_rank=float(f["z_rank"]), loss=float(f["loss"][-20:].mean()))


def path(folder, arm, rate, setting, number, d=32, B=128, n=800, shift=1.5, unit="relu"):
    return folder / (t.name_of(arm, rate, setting, number, d, B, n, shift, unit) + ".npz")


# ------------------------------------------------------------------ rivals

def rival_grid(data, only=None):
    """{name: {setting: features}} for the closed forms; `only` keeps the chosen setting."""
    from rivals import DIRECTIONS, PCA_DIRECTIONS, RIDGES, fit_cca, fit_pca
    tr, te, out = data["train"], data["test"], {"pca": {}, "cca": {}}
    wanted = lambda name, key: only is None or list(only[name]) == list(key)
    mean, U = fit_pca(data["pool"])
    for k in PCA_DIRECTIONS:
        if wanted("pca", (k,)):
            out["pca"][(k,)] = ((tr["x"] - mean) @ U[:, :k], (te["x"] - mean) @ U[:, :k])
    for ridge in RIDGES:
        if only is None or only["cca"][0] == ridge:
            mean, W, _ = fit_cca(data["pool"], ridge)
            for k in DIRECTIONS:
                if wanted("cca", (ridge, k)):
                    out["cca"][(ridge, k)] = ((tr["x"] - mean) @ W[:, :k], (te["x"] - mean) @ W[:, :k])
    return out


def labels_only(folder, numbers, only=None):
    """Networks trained on 8 + 8 labels alone: 6 properties x DRAWS networks, eight photographs of every labelled case.
    Saves right answers, property x draw x asked photograph, for each pair of rate and steps."""
    from rivals import LABEL_RATES, LABEL_STEPS, with_labels
    for number in numbers:
        for shift in (1.5, 3):
            file = folder / f"labels_shift{shift:g}_office{number}.npz"
            if file.exists():
                continue
            data = office(number, shift)
            tr, te, out = data["train"], data["test"], {}
            rng = np.random.default_rng([number, 5])
            photos = np.stack([tr["cases"].photograph(np.arange(len(tr["x"])), rng, shift) for _ in range(8)], 1)
            rows = np.concatenate([few_label_draws(tr["has"][:, k], np.arange(len(tr["x"])), 8, DRAWS, [number, k]) for k in range(6)])
            which = np.repeat(np.arange(6), DRAWS)
            answer = te["has"][:, which].T.astype(bool)
            for rate in LABEL_RATES:
                steps = [s for s in LABEL_STEPS if only is None or list(only[f"relu {shift:g}"]["labels"]) == [rate, s]]
                if steps:
                    parts = [with_labels(photos[rows[i:i + 40]], tr["has"][rows[i:i + 40], which[i:i + 40, None]], te["x"], rate, steps, number, t.DEVICE) for i in range(0, len(rows), 40)]
                    out |= {json.dumps([rate, s]): (np.concatenate([p[s] for p in parts]) == answer).reshape(6, DRAWS, -1) for s in steps}
            np.savez_compressed(file, **out)
            print("labels only", number, shift, {k: round(float(v.mean()), 3) for k, v in out.items()}, flush=True)


def rivals_few(data, number, folder):
    out = {name: {json.dumps(k): float(few_labels(*v, data, number).mean()) for k, v in g.items()} for name, g in rival_grid(data).items()}
    saved = np.load(folder / f"labels_shift{data['shift']:g}_office{number}.npz")
    return out | {"labels": {k: float(saved[k].mean()) for k in saved}}


# ------------------------------------------------------------------ choosing

def choose(folder, numbers, more):
    """One file per office, so that offices can run side by side; put together by `chosen`."""
    for number in numbers:
        file = folder / f"tuning-{number}.json"
        out = json.loads(file.read_text()) if file.exists() else {}           # what was scored before is kept
        for key, arms in (("relu 1.5", t.ARMS), ("leaky 1.5", t.ARMS), ("relu 3", ("vicreg", "barlow"))):
            unit, shift = key.split()[0], float(key.split()[1])
            data = office(number, shift)
            for arm, rate, setting in t.grid(more):
                if arm in arms and f"{key}|{arm}|{rate}|{setting}" not in out:
                    f = np.load(path(folder, arm, rate, setting, number, shift=shift, unit=unit))
                    out[f"{key}|{arm}|{rate}|{setting}"] = float(few_labels(f["train"], f["test"], data, number).mean())
            file.write_text(json.dumps(out)); print("office", number, key, len(out), "settings scored", flush=True)
            if unit == "relu" and not any(k.startswith(f"{key}|labels|") for k in out):
                for name, g in rivals_few(data, number, folder).items():
                    out |= {f"{key}|{name}|{k}": v for k, v in g.items()}
        file.write_text(json.dumps(out)); print("office", number, len(out), "settings scored", flush=True)


def chosen(folder):
    offices = [json.loads((folder / f"tuning-{n}.json").read_text()) for n in t.TUNING]
    table = {k: [o[k] for o in offices] for k in offices[0]}
    groups = {}
    for k, v in table.items():
        key, name, *setting = k.split("|")
        groups.setdefault((key, name), {})[tuple(setting)] = v
    out = {"arms": {}, "rivals": {}}
    for (key, name), g in groups.items():
        best = max(g, key=lambda s: np.mean(g[s]))
        setting = json.loads(best[0]) if len(best) == 1 else [float(x) for x in best]
        out["arms" if name in t.ARMS else "rivals"].setdefault(key, {})[name] = setting
        print(f"{key:9s} {name:21s} chosen {str(setting):15s} mean {np.mean(g[best]):.3f}   all trials " +
              " ".join(f"{'/'.join(s) if len(s) > 1 else s[0]}:{np.mean(v):.3f}" for s, v in g.items()))
    (HERE / "chosen.json").write_text(json.dumps(out, indent=1) + "\n")


# ------------------------------------------------------------------ the ten offices

def one_office(folder, number):
    from rivals import measurements
    c, out = t.chosen(), {}
    for key, arms in c["arms"].items():
        unit, shift = key.split()[0], float(key.split()[1])
        data = office(number, shift)
        out[f"{key}|untrained"] = measure_file(folder / f"untrained_d32_shift{shift:g}_{unit}_office{number}.npz", data, number, f"{key}|untrained")
        for arm, v in arms.items():
            out[f"{key}|{arm}"] = measure_file(path(folder, arm, *v, number, shift=shift, unit=unit), data, number, f"{key}|{arm}")
        if unit == "relu":
            tr, te = data["train"]["x"], data["test"]["x"]
            for name, (a, b) in {"pixels": (tr, te), "measurements": (measurements(tr), measurements(te))}.items():
                out[f"{key}|{name}"] = measure(a, b, data, number, f"{key}|{name}")
            for name, g in rival_grid(data, c["rivals"][key]).items():
                (v,) = g.values()
                out[f"{key}|{name}"] = measure(*v, data, number, f"{key}|{name}")
            v = np.load(folder / f"labels_shift{shift:g}_office{number}.npz")[json.dumps(c["rivals"][key]["labels"])]
            SAVED[f"{number}|{key}|labels|few"] = v.sum(1).astype(np.uint8)
            out[f"{key}|labels"] = dict(few=float(v.mean()), few_each=v.mean((1, 2)).round(4).tolist())
    data = office(number)
    rate = c["arms"]["relu 1.5"]["barlow"][0]
    for d in t.WIDTHS:
        for label, off in [(f"strictness {s}", s / (d - 1)) for s in t.STRICT + [255] * (d == 32)] + [(f"weight {o}", o) for o in t.FIXED]:
            out[f"width|{d}|{label}"] = measure_file(path(folder, "barlow", rate, off, number, d=d), data, number, f"width|{d}|{label}")
    for d in (32, 512):
        for B, n in ((128, 800), (32, 800), (32, 3200)):
            out[f"batch|{d}|{B}|{n}"] = measure_file(path(folder, "barlow", rate, 3 / (d - 1), number, d=d, B=B, n=n), data, number, f"batch|{d}|{B}|{n}")
    (folder / f"scores-{number}.json").write_text(json.dumps(out)); np.savez_compressed(folder / f"answers-{number}.npz", **SAVED)
    print("office", number, "measured", flush=True)


def together(folder):
    parts = [json.loads((folder / f"scores-{n}.json").read_text()) for n in range(1000, 1010)]
    tidy = lambda v: float(f"{v:.5g}") if isinstance(v, float) else v
    out = {k: {m: [tidy(p[k][m]) for p in parts] for m in parts[0][k]} for k in parts[0]}
    (HERE / "results.json").write_text(json.dumps(out) + "\n")
    answers = {}
    for n in range(1000, 1010):
        answers |= dict(np.load(folder / f"answers-{n}.npz"))
    np.savez_compressed(HERE / "answers.npz", **answers)


def checks(folder):
    c, rows = t.chosen()["arms"]["relu 1.5"], {}
    for number in t.TUNING:
        data = office(number)
        for arm, v in c.items():
            for n in (800, 2400):
                r = measure_file(path(folder, arm, *v, number, n=n), data, number, "check")
                rows.setdefault(f"{arm:21s} {n:4d} steps", []).append((r["few"], r["z_rank"], r["h_rank"], r["moving"]))
        r = measure_file(folder / f"untrained_d32_shift1.5_relu_office{number}.npz", data, number, "check")
        rows.setdefault("untrained", []).append((r["few"], r["z_rank"], r["h_rank"], r["moving"]))
        for rate in t.RATES:
            r = measure_file(path(folder, "barlow", rate, .5, number, d=512), data, number, "check")
            rows.setdefault(f"barlow d 512 weight .5 rate {rate}", []).append((r["few"], r["z_rank"], r["h_rank"], r["moving"]))
    for k, v in rows.items():
        print(f"{k:36s} 8+8 labels {' '.join(f'{x[0]:.3f}' for x in v)}   directions of z {' '.join(f'{x[1]:.1f}' for x in v)}"
              f"   of h {' '.join(f'{x[2]:.1f}' for x in v)}   moving units {' '.join(str(x[3]) for x in v)}")


# ------------------------------------------------------------------ tables

def tables():
    R = json.loads((HERE / "results.json").read_text())
    def row(k, against=None):
        r = R[k]
        text = f"{k:32s} 8+8 {np.mean(r['few']):.3f} ({min(r['few']):.3f} to {max(r['few']):.3f})"
        if "all" in r:
            text += f"  all {np.mean(r['all']):.3f}"
        if "z_rank" in r:
            text += f"  z: directions {np.mean(r['z_rank']):5.1f} ({min(r['z_rank']):.1f} to {max(r['z_rank']):.1f}) std {np.median(r['z_std']):.1e}  h: directions {np.mean(r['h_rank']):.1f}  moving {np.mean(r['moving']):.1f}  dropped {max(r['dropped'])}"
        if against:
            text += "   minus %s %+.3f (%+.3f to %+.3f)" % (against.split("|", 1)[1], *interval(np.subtract(r["few"], R[against]["few"])))
        print(text)
    for key in ("relu 1.5", "leaky 1.5", "relu 3"):
        print(f"\n--- {key}")
        for k in R:
            if k.startswith(key + "|"):
                row(k, f"{key}|vicreg" if k != f"{key}|vicreg" else f"{key}|untrained")
    print("\n--- width")
    for k in R:
        if k.startswith("width|"):
            row(k, "relu 1.5|untrained")
    print("\n--- batch")
    for k in R:
        if k.startswith("batch|"):
            row(k)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("part", choices=["labels", "labels-final", "choose", "chosen", "measure", "together", "checks", "tables"])
    a.add_argument("--folder", default="runs", type=pathlib.Path); a.add_argument("--office", type=int); a.add_argument("--more", action="store_true")
    a = a.parse_args()
    if a.part == "labels":
        labels_only(a.folder, t.TUNING)
    elif a.part == "labels-final":
        labels_only(a.folder, [a.office] if a.office else t.FINAL, t.chosen()["rivals"])
    elif a.part == "choose":
        choose(a.folder, [a.office] if a.office else t.TUNING, a.more)
        if not a.office:
            chosen(a.folder)
    elif a.part == "chosen":
        chosen(a.folder)
    elif a.part == "measure":
        for n in [a.office] if a.office else t.FINAL:
            SAVED.clear(); one_office(a.folder, n)
        if not a.office:
            together(a.folder); tables()
    elif a.part == "together":
        together(a.folder)
    elif a.part == "checks":
        checks(a.folder)
    else:
        tables()
