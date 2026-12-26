"""All trainings behind the tables. python trainings.py tune | final | longer   [--folder runs] [--quick]

tune   : tins 200 to 202, scored on their validation buttons. Chooses the settings of the network that is
         trained on labels only, and checks whether 800 steps are enough to compare two reaches.
final  : tins 1000 to 1009. Saves features and answers; score.py reads them.
longer : the same tins, reaches 0 and 60 trained three times as long.
The networks of one group are trained side by side (see encoder.py), all groups on the same device.
"""
import argparse
import json
import pathlib
import time

import numpy as np
import torch

from buttons import tin
from encoder import answers, features, pretrain, start, supervised
from ssl_eval import few_label_draws, few_label_probe

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(.6)
else:
    torch.set_num_threads(1)

REACHES = [0, 30, 60, 90, 120, 180]
STEPS = 800                                     # the same for every reach
LONG = 2400
CHECKPOINTS = [600, 1200, 2400, 4800]
RATES = [.0003, .001, .003, .01, .03]
PER_CLASS = 8
HEADS = {"plain": 0., "leaky": .1}


def card(arrays):
    return torch.as_tensor(np.stack(arrays), device=DEVICE)


def train_encoders(tins, data, reaches, steps, **how):
    """One network for every tin and reach. The reaches of one tin start from the same weights."""
    plan = [(t, r) for t in tins for r in reaches]
    w0 = start([t for t, _ in plan])
    out, losses = [], []
    for i in range(0, len(plan), 30):
        part = plan[i:i + 30]
        w, loss = pretrain(card([data[t]["pool"]["x"] for t, _ in part]), [p[i:i + 30] for p in w0],
                           [r for _, r in part], steps, seed=i, **how)
        out.append(w); losses.append(loss)
    return plan, [torch.cat(p) for p in zip(*out)], np.concatenate(losses)


def tables(w, plan, data, **how):
    """h of every network for the labelled, validation and test buttons of its own tin."""
    return {s: np.concatenate([features([p[i:i + 1] for p in w], card([data[t][s]["x"]]), **how)
                               for i, (t, _) in enumerate(plan)]) for s in ("train", "val", "test")}


def train_with_labels(tins, data, rates, pretrained, checkpoints, on, repeats=2):
    """From scratch and from the pretrained weights, with the same pictures, changes and rates."""
    plan = [(t, d, arm, r) for t in tins for d in range(repeats) for arm in ("scratch", "tuned") for r in rates]
    rows = {t: few_label_draws(data[t]["train"]["four"], data[t]["train"]["button"], PER_CLASS, 20, t) for t in tins}
    fresh = start([t for t, *_ in plan], head=1)
    for i, (t, _, arm, _) in enumerate(plan):
        if arm == "tuned":
            for new, old in zip(fresh[:6], pretrained[t][:6]):
                new[i] = old
    x = card([data[t]["train"]["x"][rows[t][d]] for t, d, *_ in plan])
    y = card([data[t]["train"]["four"][rows[t][d]].astype(np.float32) for t, d, *_ in plan])
    result = {}
    for step, w in supervised(x, y, fresh, [60.] * len(plan), [r for *_, r in plan], checkpoints, seed=PER_CLASS):
        for i, key in enumerate(plan):
            said = answers([p[i:i + 1] for p in w], card([data[key[0]][on]["x"]]))[0]
            result[(*key, step)] = said == data[key[0]][on]["four"]
    return result


def longer_or_faster(data, steps):
    """Tuning tins: are 800 steps enough to compare two reaches? Returns the encoders of reach 60."""
    plan, w, loss = train_encoders(list(data), data, [0, 60], steps)
    h = tables(w, plan, data)
    for i, (t, r) in enumerate(plan):
        tr, va = data[t]["train"], data[t]["val"]
        score = [np.mean(few_label_probe(h["train"][i], tr[k], h["val"][i],
                                         few_label_draws(tr[k], tr["button"], 8, 20, t)) == va[k]) for k in ("four", "blue")]
        print(f"tin {t}  reach {r:3d}  {steps} steps  loss {loss[i, -20:].mean():.3f}   8 labels: holes {score[0]:.3f}  "
              f"colour {score[1]:.3f}", flush=True)
    return {t: [p[i].cpu() for p in w] for i, (t, r) in enumerate(plan) if r == 60}


def search(data, encoders, checkpoints):
    """Tuning tins: the same grid of rates and steps for both arms. Keeps the highest mean of each."""
    result = train_with_labels(list(data), data, RATES, encoders, checkpoints, "val")
    chosen = {}
    for arm in ("scratch", "tuned"):
        table = {(rate, step): [v.mean() for k, v in result.items() if k[2:] == (arm, rate, step)]
                 for rate in RATES for step in checkpoints}
        for (rate, step), s in table.items():
            print(f"{arm:7s}  rate {rate:<6}  {step:4d} steps  mean {np.mean(s):.3f}  each {' '.join(f'{v:.2f}' for v in s)}", flush=True)
        chosen[arm] = max(table, key=lambda k: np.mean(table[k]))
    print("chosen", chosen, flush=True)
    return chosen


def tune(folder, quick):
    data = {t: tin(t) for t in (200, 201, 202)}
    encoders = longer_or_faster(data, 20 if quick else STEPS)
    if not quick:
        longer_or_faster(data, LONG)
    chosen = search(data, encoders, [10, 20] if quick else CHECKPOINTS)
    if not quick:
        (pathlib.Path(__file__).parent / "chosen.json").write_text(json.dumps(chosen))


def final(folder, quick):
    tins, steps = ([200, 201], 20) if quick else (list(range(1000, 1010)), STEPS)
    chosen = json.loads((pathlib.Path(__file__).parent / "chosen.json").read_text())
    data = {t: tin(t) for t in tins}
    folder.mkdir(exist_ok=True)
    plan, w, loss = train_encoders(tins, data, REACHES, steps)
    np.savez(folder / "dial.npz", tin=[t for t, _ in plan], reach=[r for _, r in plan], loss=loss, **tables(w, plan, data))
    print(f"dial done after {time.time() - BEGAN:.0f} s", flush=True)
    sixty = {t: [p[i].cpu() for p in w] for i, (t, r) in enumerate(plan) if r == 60}
    plan = [(t, 0) for t in tins]
    fresh = [p.to(DEVICE) for p in start(tins)]
    np.savez(folder / "untrained.npz", tin=tins, z=tables(fresh, plan, data, leak=0.)["test"], **tables(fresh, plan, data))
    for name, leak in HEADS.items():
        plan, w, loss = train_encoders(tins, data, [60], steps, find_partner=False, leak=leak)
        np.savez(folder / f"agree-{name}.npz", tin=tins, loss=loss, z=tables(w, plan, data, leak=leak)["test"],
                 double=tables(w, plan, data, double=True)["test"], **tables(w, plan, data))
    print(f"agreement only done after {time.time() - BEGAN:.0f} s", flush=True)
    saved = {}
    for name, choice in (("searched", chosen), ("first try", dict(scratch=[.001, 300], tuned=[.001, 300]))):
        for arm, (rate, step) in choice.items():
            for k, v in train_with_labels(tins, data, [rate], sixty, [20 if quick else step], "test").items():
                if k[2] == arm:
                    saved[f"{name}|{arm}|{k[0]}|{k[1]}"] = np.packbits(v)
    np.savez(folder / "labels.npz", **saved)


def longer(folder, quick):
    tins, steps = ([200, 201], 40) if quick else (list(range(1000, 1010)), LONG)
    data = {t: tin(t) for t in tins}
    folder.mkdir(exist_ok=True)
    plan, w, loss = train_encoders(tins, data, [0, 60], steps)
    np.savez(folder / "longer.npz", tin=[t for t, _ in plan], reach=[r for _, r in plan], loss=loss, **tables(w, plan, data))


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("mode", choices=["tune", "final", "longer"]); a.add_argument("--folder", default="runs", type=pathlib.Path)
    a.add_argument("--quick", action="store_true", help="a few steps on tuning tins: only to see that all parts run")
    a = a.parse_args()
    BEGAN = time.time()
    dict(tune=tune, final=final, longer=longer)[a.mode](a.folder, a.quick)
    print(f"device {DEVICE}, {time.time() - BEGAN:.0f} s", flush=True)
