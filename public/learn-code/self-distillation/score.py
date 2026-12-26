"""Reads the files that trainings.py left. Needs no graphics card. python score.py PART [--folder runs]

untouched : pixels and untrained networks (the other rivals: rivals.py)
measure : every file -> measured.json (spread, directions, scores from 8 + 8 and from all labels, entropies)
choose  : the choosing towns -> chosen.json
curves  : a few points of every log -> curves.json (used by the page)
"""
import argparse
import json
import pathlib
import re

import numpy as np

from ssl_eval import blank_columns, few_label_draws, few_label_probe, interval, linear_probe, spread_and_rank

HERE = pathlib.Path(__file__).parent
FINAL, DRAWS = range(11, 21), 20


def draws_of(has, number, k):
    return few_label_draws(has[:, k], np.arange(len(has)), 8, DRAWS, [number, k])


def scores(a, b, number, labels):
    """Share right, mean over the six questions: from 8 + 8 labels (20 draws) and from all 1500."""
    H, A = labels
    few = [np.mean(few_label_probe(a, H[:, k], b, draws_of(H, number, k)) == A[:, k]) for k in range(6)]
    every = [np.mean(linear_probe(a, H[:, k], b) == A[:, k]) for k in range(6)]
    return dict(few=float(np.mean(few)), all=float(np.mean(every)), few_each=[round(float(v), 4) for v in few])


def labels_of(number):
    from houses import Houses
    return Houses(1500, [number, 3]).has, Houses(1500, [number, 4]).has


def entropy(p):
    p = p[p > 0]
    return float(-(p * np.log(p)).sum())


def read(file, number):
    d, labels = np.load(file), labels_of(number)
    z = d["z"] / np.maximum(np.linalg.norm(d["z"], axis=1, keepdims=True), 1e-12)
    (spread, rank), (h_spread, h_rank) = spread_and_rank(z), spread_and_rank(d["test"])
    out = dict(z_spread=spread, z_rank=rank, h_spread=h_spread, h_rank=h_rank, blank=int(blank_columns(d["train"]).sum()),
               loss=float(d["log"][-1, 1]), **scores(d["train"], d["test"], number, labels))
    if "shares" in d:
        p, A = d["shares"].astype(float), labels[1]
        # Read during the last training step, from its 256 photographs, as the page's curves are.
        # A first version read them from the test photographs, but took the running mean away in the arms without centring too.
        out["own"], out["every"] = (float(v) for v in d["log"][-1, 3:5])
        if "sharp-only" in file.stem or "neither-push" in file.stem:
            return out
        g = p.argmax(1); kinds, counts = np.unique(g, return_counts=True)
        out["drawers"] = len(kinds)
        out["tells"] = [round(entropy(np.bincount(A[:, k]) / len(A)) - sum(c / len(g) * entropy(np.bincount(A[g == q, k], minlength=2) / c) for q, c in zip(kinds, counts)), 4) for k in range(6)]
    return out


def store(new):
    """Adds rows to measured.json. Run the programs one after the other: two at once could lose rows."""
    file = HERE / "measured.json"
    old = json.loads(file.read_text()) if file.exists() else {}
    old.update(new)
    file.write_text(json.dumps(dict(sorted(old.items())), indent=0) + "\n", newline="\n")


def untouched(folder, towns):
    from houses import town
    from networks import encode, rescale, start
    import torch
    torch.set_num_threads(1)
    for number in towns:
        t = town(number); a, b = t["train"]["x"], t["test"]["x"]; labels = t["train"]["has"], t["test"]["has"]
        rows = {"pixels": (a, b)}
        for name in ("untrained", "untrained, rescaled start"):
            w = start(number) if name == "untrained" else rescale(start(number), torch.as_tensor(t["pool"][:1000, 0])[None])
            rows[name] = [encode(torch.as_tensor(x)[None], w)[0].numpy() for x in (a, b)]
        store({f"town{number}_{k}": scores(*v, number, labels) for k, v in rows.items()})
        print(number, "done", flush=True)


def measure(folder, towns):
    done = json.loads((HERE / "measured.json").read_text()) if (HERE / "measured.json").exists() else {}
    for number in towns:
        for file in sorted(folder.glob(f"town{number}_*.npz")):
            if file.stem not in done and ".tmp" not in file.name:
                store({file.stem: read(file, number)})
        print(number, "done", flush=True)


def table():
    return json.loads((HERE / "measured.json").read_text())


def rate_of(key):
    return float(re.search(r"_rate([^_]+)_", key)[1])


def choose(*_):
    """The setting with the best score from 8 + 8 labels, mean of the two choosing towns. A tie: the smaller rate."""
    M, best = table(), {}
    rows = {}
    for key, v in M.items():
        found = re.match(r"town(906|907)_(.+)$", key)
        if found and "rate" in key:
            rows.setdefault(found[2], []).append(v)
    for key in sorted(rows):
        v = rows[key]; score = np.mean([r["few"] for r in v])
        print(f"{key:75s} score {score:.3f} ({', '.join('%.3f' % r['few'] for r in v)})  all labels {np.mean([r['all'] for r in v]):.3f}  spread of z {', '.join('%.3f' % r['z_spread'] for r in v)}  directions {np.mean([r['z_rank'] for r in v]):.1f}")
        arm = key.split("_")[0].split("-m-")[0]
        if arm not in best or score > best[arm][0] + 1e-9:
            best[arm] = score, dict(rate=rate_of(key), m=float(re.search(r"_m([^_]+)_", key)[1]))
    names = {"all-parts": "all parts", "all-parts-plain-start": "all parts, plain start", "fixed-random-copy": "fixed random copy",
             "all-parts-plain-start-batch-normalisation": "all parts, plain start, batch normalisation"}
    (HERE / "chosen.json").write_text(json.dumps({names[a]: best[a][1] for a in names}, indent=1) + "\n", newline="\n")
    print("\nchosen", json.loads((HERE / "chosen.json").read_text()))


def curves(folder, *_):
    out = {}
    for file in sorted(folder.glob("town1[1-9]_*.npz")) + sorted(folder.glob("town20_*.npz")):
        log = np.load(file)["log"]
        keep = np.unique(np.r_[np.arange(0, len(log), 3), 1, 2, len(log) - 1])
        drawers = "_n2400" in file.stem and "round" not in file.stem      # these also have the two entropies
        out[file.stem] = [[round(float(v), 3) for v in log[keep, c]] for c in ((0, 2, 3, 4) if drawers else (0, 2))]
    (HERE / "curves.json").write_text(json.dumps(out) + "\n", newline="\n")


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("part", choices=["untouched", "measure", "choose", "curves"])
    a.add_argument("--folder", default="runs", type=pathlib.Path); a.add_argument("--towns", type=int, nargs="+", default=list(FINAL))
    a = a.parse_args()
    {"untouched": untouched, "measure": measure, "choose": choose, "curves": curves}[a.part](a.folder, a.towns)
