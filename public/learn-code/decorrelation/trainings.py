"""All trainings behind the tables. python trainings.py PART [--folder runs] [--quick] [--offices 1000 1004]

tune       : offices 110 and 111, twelve trials for each arm (three rates x four settings). score.py chooses.
tune-more  : one more value on each axis, for every arm alike
final      : offices 1000 to 1009 with the chosen settings
width      : offices 1000 to 1009, Barlow's loss, three widths, seven weights each
batch      : offices 1000 to 1009, two widths, two batch sizes
checks     : offices 110 and 111, three times as many steps; and the wide head at three rates
Every network leaves one file. Its name holds every setting.
"""
import argparse
import json
import pathlib
import time

import numpy as np
import torch

from cases import office
from networks import DECAY, features, start, train
from ssl_eval import spread_and_rank

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(.6)
else:
    torch.set_num_threads(1)

TUNING, FINAL = range(110, 112), range(1000, 1010)
RATES, MORE_RATES = [.0003, .001, .003], [.0001, .01]
RATIOS, MORE_RATIOS = [.2, 1, 5, 25], [.04, 125]
OFFS, MORE_OFFS = [.005, .02, .05, .2], [.00125, .8]
DECAYS, MORE_DECAYS = [0, 1e-5, 1e-4, 1e-3], [0, 1e-2]
TAUS, MORE_TAUS = [.05, .1, .3, 1], [.02, 3]
# arm: (loss, setting -> three weights, settings, more settings). For losses with a single term the setting is the decay.
ARMS = {
    "agreement":            ("vicreg", lambda s: (1, 0, 0), DECAYS, MORE_DECAYS),
    "agreement+covariance": ("vicreg", lambda s: (1, 0, s), RATIOS, MORE_RATIOS),
    "agreement+variance":   ("vicreg", lambda s: (1, s, 0), RATIOS, MORE_RATIOS),
    "variance+covariance":  ("vicreg", lambda s: (0, 1, s), RATIOS, MORE_RATIOS),
    "vicreg":               ("vicreg", lambda s: (1, 1, s), RATIOS, MORE_RATIOS),
    "barlow":               ("barlow", lambda s: (1, s, 0), OFFS, MORE_OFFS),
    "barlow-diagonal":      ("barlow", lambda s: (1, 0, 0), DECAYS, MORE_DECAYS),
    "barlow-rest":          ("barlow", lambda s: (0, 1, 0), DECAYS, MORE_DECAYS),
    "infonce":              ("infonce", lambda s: (s, 0, 0), TAUS, MORE_TAUS),
}
LEAKS = {"relu": 0., "leaky": .1}
WIDTHS, STRICT, FIXED = [8, 32, 512], [.3, 1, 3, 10, 30], [.005, .5]


def run_of(arm, rate, setting):
    loss, weights, *_ = ARMS[arm]
    decays = ARMS[arm][2] is DECAYS
    return loss, weights(setting), rate, setting if decays else DECAY


def name_of(arm, rate, setting, number, width, batch, steps, shift, unit):
    return f"{arm}_rate{rate:g}_set{setting:.6g}_d{width}_B{batch}_n{steps}_shift{shift:g}_{unit}_office{number}"


def go(folder, number, plan, width=32, batch=128, steps=800, shift=1.5, unit="relu", data=None):
    """plan: a list of (arm, rate, setting). Networks that are already on the disk are skipped."""
    named = [(p, folder / (name_of(*p, number, width, batch, steps, shift, unit) + ".npz")) for p in plan]
    named = [(p, f) for p, f in named if not f.exists()]
    if not named:
        return
    data = data or office(number, shift)
    began, size = time.time(), 60 if width <= 128 else 12
    for k in range(0, len(named), size):
        part = named[k:k + size]
        w, loss = train(data["pool"], [run_of(*p) for p, _ in part], width, number, steps, batch, LEAKS[unit], DEVICE)
        save(part, w, loss, data, unit)
    print(f"office {number} {unit} d {width} B {batch} shift {shift}: {len(named)} networks, {time.time() - began:.1f} s", flush=True)


def save(part, w, loss, data, unit):
    (a, _), (b, z) = [features(data[s]["x"], w, LEAKS[unit], DEVICE) for s in ("train", "test")]
    for i, (_, file) in enumerate(part):
        spread, rank = spread_and_rank(z[i])
        temporary = file.with_name(file.stem + ".tmp.npz")
        np.savez(temporary, train=a[i], test=b[i], loss=loss[i], z_std=z[i].std(0), z_spread=spread, z_rank=rank)
        temporary.replace(file)


def untrained(folder, number, unit, shift=1.5):
    file = folder / f"untrained_d32_shift{shift:g}_{unit}_office{number}.npz"
    if not file.exists():
        save([(None, file)], [p.to(DEVICE) for p in start(number, 1, 32)], np.zeros((1, 1)), office(number, shift), unit)


def grid(more=False):
    plan = []
    for arm, (_, _, settings, extra) in ARMS.items():
        rates, settings = RATES + more * MORE_RATES, settings + more * extra
        plan += [(arm, r, s) for r in rates for s in dict.fromkeys(settings)]
    return plan


def tune(folder, more=False):
    for number in TUNING:
        for shift, units, arms in ((1.5, ("relu", "leaky"), ARMS), (3, ("relu",), ("vicreg", "barlow"))):
            data = office(number, shift)
            for unit in units:
                untrained(folder, number, unit, shift)
                go(folder, number, [p for p in grid(more) if p[0] in arms], shift=shift, unit=unit, data=data)


def chosen():
    return json.loads((pathlib.Path(__file__).parent / "chosen.json").read_text())


def final(folder):
    c = chosen()
    for number in FINAL:
        for key, arms in c["arms"].items():                               # key: "relu 1.5", "leaky 1.5", "relu 3"
            unit, shift = key.split()[0], float(key.split()[1])
            untrained(folder, number, unit, shift)
            go(folder, number, [(a, *v) for a, v in arms.items()], shift=shift, unit=unit)


def width(folder):
    rate = chosen()["arms"]["relu 1.5"]["barlow"][0]
    for number in FINAL:
        data = office(number)
        for d in WIDTHS:
            offs = [s / (d - 1) for s in STRICT + [255] * (d == 32)] + FIXED
            go(folder, number, [("barlow", rate, o) for o in offs], width=d, data=data)


def batch(folder):
    rate = chosen()["arms"]["relu 1.5"]["barlow"][0]
    for number in FINAL:
        data = office(number)
        for d in (32, 512):
            for b, n in ((128, 800), (32, 800), (32, 3200)):
                go(folder, number, [("barlow", rate, 3 / (d - 1))], width=d, batch=b, steps=n, data=data)


def checks(folder):
    c = chosen()["arms"]["relu 1.5"]
    for number in TUNING:
        data = office(number)
        go(folder, number, [(a, *c[a]) for a in c], steps=2400, data=data)
        go(folder, number, [("barlow", r, .5) for r in RATES], width=512, data=data)


if __name__ == "__main__":
    parts = {"tune": tune, "tune-more": lambda f: tune(f, True), "final": final, "width": width, "batch": batch, "checks": checks}
    a = argparse.ArgumentParser(); a.add_argument("part", choices=parts)
    a.add_argument("--folder", default="runs", type=pathlib.Path)
    a.add_argument("--quick", action="store_true", help="the first tuning office only: to see that the part runs")
    a.add_argument("--offices", nargs=2, type=int, help="first and last office of this call")
    a = a.parse_args(); a.folder.mkdir(exist_ok=True)
    if a.quick:
        TUNING, FINAL = range(110, 111), range(110, 111)
    if a.offices:
        TUNING = FINAL = range(a.offices[0], a.offices[1] + 1)
    began = time.time()
    parts[a.part](a.folder)
    print(f"{a.part}: device {DEVICE}, {time.time() - began:.0f} s", flush=True)
