"""The trainings behind the tables. All but `draw` need a graphics card. python trainings.py PART [--folder runs]

draw    : draws the towns and keeps them in the folder, so that the card does not wait for them
check   : 100 steps with 100 networks for the time, and 400 steps of town 903 against the saved log of the pilot
search  : towns 906 and 907, 4800 steps
final   : experiment A, towns 11 to 20, ten arms, 4800 steps; in the same stack the first round
          of experiment R, 2400 steps
rounds  : experiment R, the second round, 2400 steps
sorting : experiment B, towns 11 to 20, five arms, 2400 steps, plain start
sorting-rescaled : the same five arms with a rescaled start
Every part leaves files whose names hold town, arm and settings. score.py reads them; it needs no card.
"""
import argparse
import json
import pathlib
import sys
import time

import numpy as np
import torch

from houses import town
from networks import DEFAULT, features, shares_of, train

TUNING, FINAL, DRAWERS = [906, 907], list(range(11, 21)), 64
MISSING = {"no slow copy": dict(m=0), "no forecast": dict(forecast=0), "no forecast, faster copy": dict(forecast=0, m=.9),
           "both sides corrected": dict(one_sided=0, m=0), "neither part": dict(forecast=0, m=0)}
PLAIN = {"all parts, plain start": dict(rescaled=0), "all parts, plain start, batch normalisation": dict(rescaled=0, batchnorm=1)}
FIXED = {"fixed random copy": dict(m=1, fresh=1), "fixed random copy, same photograph": dict(m=1, fresh=1, same=1)}
PUSHES = {"centred and sharp": {}, "sharp only": dict(centre=0), "centred only": dict(tau_t=.1),
          "neither push": dict(centre=0, tau_t=.1), "no slow copy": dict(m=0)}
SORTING = {a: {**r, "rescaled": 0} for a, r in PUSHES.items()}
SORTING_RESCALED = {a + ", rescaled start": r for a, r in PUSHES.items()}


def kept(folder, number):
    """A town from the folder, drawn and kept if it is not there yet."""
    file = folder / f"houses{number}.npz"
    if not file.exists():
        t = town(number); np.savez(file, pool=t["pool"], train=t["train"]["x"], test=t["test"]["x"])
    return np.load(file)


def name_of(arm, r, number, steps):
    r = {**DEFAULT, **r}
    return f"town{number}_{arm.replace(' ', '-').replace(',', '')}_rate{r['rate']:g}_m{r['m']:g}_n{steps}"


def go(folder, plan, numbers, steps, drawers=0, teachers=None, seed=0, extra=(), device="cuda"):
    """plan: a list of (arm, settings) for each of the towns `numbers`; extra: a list of (town, arm, settings).
    Trains everything in one stack and saves features and log."""
    jobs = [(n, arm, r) for n in numbers for arm, r in plan] + list(extra)
    towns = list(dict.fromkeys(n for n, _, _ in jobs))
    began, data = time.time(), [dict(kept(folder, n)) for n in towns]
    runs = [dict(r, town=towns.index(n)) for n, _, r in jobs]
    seeds = [n + seed for n, _, _ in jobs]
    w, t, o, log = train([d["pool"] for d in data], runs, seeds, steps, drawers, teachers, device=device)
    trained, read = time.time() - began, {}
    for part in ("train", "test"):
        some = [features(np.stack([data[r["town"]][part] for r in runs[i:i + 10]]), [p[i:i + 10] for p in w], runs[i:i + 10], device) for i in range(0, len(runs), 10)]
        read[part] = [np.concatenate(q) for q in zip(*some)]
    for i, r in enumerate(runs):
        number, arm, settings = jobs[i]
        length = r.get("steps", steps)
        file = folder / (name_of(arm, settings, number, length) + ".npz")
        rows = log[i][log[i][:, 0] < length]
        out = dict(train=read["train"][0][i], test=read["test"][0][i], z=read["test"][1][i], log=rows)
        if drawers:
            out["shares"] = shares_of(data[r["town"]]["test"][None], [p[i:i + 1] for p in t], o[i:i + 1], {**DEFAULT, **r}["tau_t"], {**DEFAULT, **r}["centre"], device)[0]
        if "round" in arm:
            out.update({f"w{k}": p[i].cpu().numpy() for k, p in enumerate(w)})        # the next round learns from these
        temporary = file.with_name(file.stem + ".tmp.npz")
        np.savez(temporary, **out); temporary.replace(file)
    print(f"{len(runs)} networks, {steps} steps: trained in {trained:.0f} s, all in {time.time() - began:.0f} s, {device}", flush=True)


def check(folder):
    old = np.load(folder / "p6_903.npz")
    arms = [dict(), dict(m=0), dict(forecast=0), dict(forecast=0, m=.9), dict(one_sided=0), dict(forecast=0, m=0), dict(m=1),
            dict(rescaled=0), dict(rescaled=0, batchnorm=1), dict(rescaled=0, batchnorm=1, forecast=0, m=0)]
    pools = [kept(folder, n)["pool"] for n in (903, 902)]
    runs = [dict(r, town=k) for k in (1, 0) for r in arms]             # two towns together: the stack must keep them apart
    log = train(pools, runs, [902] * 10 + [903] * 10, 2400, stop=401)[3][10:]
    for i, name in enumerate(old["names"]):
        print(f"{name:28s} loss and spread after 400 steps: pilot {old['log'][i, 10, 1]:.4f} {old['log'][i, 10, 2]:.4f}   now {log[i, 10, 1]:.4f} {log[i, 10, 2]:.4f}")
    pools = [kept(folder, n)["pool"] for n in range(900, 910)]
    for again in range(2):
        began = time.time()
        train(pools, [dict(r, town=k) for k in range(10) for r in arms], [900 + k for k in range(10) for _ in arms], 100)
        torch.cuda.synchronize(); print(f"100 networks, 100 steps: {time.time() - began:.1f} s, {torch.cuda.max_memory_allocated() / 1e9:.1f} GB", flush=True)


def search_plan(rates=(3e-4, 1e-3, 3e-3, 1e-2)):
    plan = [(f"{a}, m {m}", dict(s, rate=r, m=m)) for a, s in {"all parts": {}, **PLAIN}.items() for m in (.99, .996) for r in rates]
    plan += [("fixed random copy", dict(FIXED["fixed random copy"], rate=r)) for r in rates]
    return plan + [(a, dict(MISSING[a], rate=r)) for a in ("both sides corrected", "neither part") for r in (3e-4, 3e-3) if r in rates]


def chosen():
    return json.loads((pathlib.Path(__file__).parent / "chosen.json").read_text())


def final(folder, numbers):
    c = chosen()
    base, fixed = c["all parts"], {**c["fixed random copy"], **FIXED["fixed random copy"]}
    plan = [("all parts", base)] + [(a, {**base, **s}) for a, s in MISSING.items()]
    plan += [(a, {**c["fixed random copy"], **s}) for a, s in FIXED.items()] + [(a, {**c[a], **s}) for a, s in PLAIN.items()]
    plan += [("round 1", {**fixed, "steps": 2400})]
    # The best rate of the fixed copy lay at the edge of the search. So .03 is trained here too, in the choosing towns
    # and in the final ones. Only the choosing towns decide which of the two rates is read: score.py choose.
    wider = [(a, {**r, "rate": .03}) for a, r in plan if a in FIXED or a == "round 1"]
    go(folder, plan + wider, numbers, 4800, extra=[(n, "fixed random copy", {**fixed, "rate": .03}) for n in TUNING])


def rounds(folder, numbers):
    """The second round of experiment R: a new student learns from the finished student of round one."""
    s = {**chosen()["fixed random copy"], "m": 1}
    before = [np.load(folder / (name_of("round 1", s, n, 2400) + ".npz")) for n in numbers]
    teachers = [torch.as_tensor(np.stack([b[f"w{q}"] for b in before]), device="cuda") for q in range(8)]
    go(folder, [("round 2", s)], numbers, 2400, teachers=teachers, seed=1000)


def sorting(folder, numbers):
    go(folder, list(SORTING.items()), numbers, 2400, DRAWERS)


def sorting_rescaled(folder, numbers):
    go(folder, list(SORTING_RESCALED.items()), numbers, 2400, DRAWERS)


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("part", choices=["draw", "check", "search", "final", "rounds", "sorting", "sorting-rescaled"])
    a.add_argument("--folder", default="runs", type=pathlib.Path); a.add_argument("--towns", type=int, nargs="+", default=FINAL)
    a = a.parse_args(); a.folder.mkdir(exist_ok=True)
    if a.part == "draw":
        for number in TUNING + FINAL:
            kept(a.folder, number)
        sys.exit()
    if not torch.cuda.is_available():
        sys.exit("no graphics card")
    torch.cuda.set_per_process_memory_fraction(.6)
    if a.part == "check":
        check(a.folder)
    elif a.part == "search":
        go(a.folder, search_plan(), TUNING, 4800)
    else:
        {"final": final, "rounds": rounds, "sorting": sorting, "sorting-rescaled": sorting_rescaled}[a.part](a.folder, a.towns)
