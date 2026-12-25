"""The comparisons of section 7. Every call trains one arm and writes one file into runs/.

python compare.py tune  stored shift        seeds 0 to 3, step sizes 0.001 and 0.003
python compare.py more  stored shift        the same seeds with step size 0.01, added to the file of "tune"
python compare.py final stored shift        seeds 2000 to 2009, with the step size that did best there
python compare.py after stored shift        seeds 4000 to 4009, for the small weights of the matching task (run later)
Sets: stored (1,000 stored steps), stored-500, stored-3000, playing. "swap" is the encoder swap.
"""
import json
import pathlib
import sys
import time

import numpy as np
import torch

from pixel_dqn import Memory, Players, first_weights, new_head, train

RUNS = pathlib.Path(__file__).with_name("runs")
ENCODERS = pathlib.Path(__file__).with_name("encoders")          # made by the runs, not published
TUNING, FINAL = range(4), dict(final=range(2000, 2010), after=range(4000, 4010))
STEP_SIZES = dict(tune=[1e-3, 3e-3], more=[1e-2])
ARMS = {
    "true state": dict(input="state"),
    "untrained": None,                                           # an encoder with its first weights, new head
    "plain": {},
    "shift": dict(change="shift"),
    "shift, batch 64": dict(change="shift", batch=64),
    "DrQ": dict(change="shift", target_views=2, value_views=2),
    "shift + matching 0.001": dict(change="shift", matching=0.001),
    "shift + matching 0.003": dict(change="shift", matching=0.003),
    "shift + matching 0.1": dict(change="shift", matching=0.1),
    "shift + matching 0.3": dict(change="shift", matching=0.3),
    "shift + matching 1": dict(change="shift", matching=1.0),
    "mirror": dict(change="mirror"),
    "mirror and exchange": dict(change="mirror and exchange"),
}
SETS = {"stored": {}, "stored-500": dict(stored_steps=500), "stored-3000": dict(stored_steps=3000),
        "playing": dict(playing=True, check_every=1000)}
SWAPPED = ("plain", "shift", "mirror and exchange")


def path(phase, set_name, arm):
    return RUNS / f"{phase}-{set_name}-{arm.replace(', ', '-').replace(' + ', '-').replace(' ', '-')}.json"


def chosen_step_size(set_name, arm):
    """The step size with the higher mean of the main number on the tuning seeds."""
    if set_name.startswith("stored-"):
        set_name = "stored"                                      # other amounts of data keep the settings
    rows = json.loads(path("tune", set_name, arm).read_text())["runs"]
    mean = {size: np.mean([r["checks"][-1] for r in rows if r["step_size"] == size])
            for size in sorted({r["step_size"] for r in rows})}
    return max(mean, key=mean.get)


def stored_steps(seeds, steps=1000):
    memory, players = Memory(len(seeds), steps), Players(seeds, steps)
    for _ in range(steps):
        players.step(memory)
    return memory


def encoders(phase, arm):
    """Weights saved after the last update, for the seeds of this phase and the chosen step size."""
    size = chosen_step_size("stored", arm)
    if phase == "final":
        return torch.load(ENCODERS / f"final-{arm}.pt")
    phase = next(p for p, sizes in STEP_SIZES.items() if size in sizes)
    first = STEP_SIZES[phase].index(size) * len(TUNING)
    return {n: x[first:first + len(TUNING)] for n, x in torch.load(ENCODERS / f"{phase}-{arm}.pt").items()}


def run(phase, set_name, arm):
    seeds = list(FINAL.get(phase, TUNING))
    sizes = [chosen_step_size(set_name, arm)] if phase in FINAL else STEP_SIZES[phase]
    all_seeds, all_sizes = seeds * len(sizes), np.repeat(sizes, len(seeds))
    start = time.process_time()
    if set_name == "swap" or arm == "untrained":
        if arm == "untrained":
            w = first_weights([np.random.default_rng(np.random.SeedSequence([s, 0])) for s in all_seeds], "pixels")
        else:
            w = {n: x.repeat(len(sizes), 1, 1) for n, x in encoders(phase, arm).items()}
        memory = stored_steps(all_seeds)
        result, _ = new_head(w, memory, all_seeds, all_sizes)
    else:
        result, w, memory = train(all_seeds, all_sizes, **SETS[set_name], **ARMS[arm])
        if phase != "after" and set_name == "stored" and arm in SWAPPED:
            ENCODERS.mkdir(exist_ok=True)
            torch.save(w, ENCODERS / f"{phase}-{arm}.pt")
    seconds = round(time.process_time() - start, 1)
    rows = [dict(seed=int(s), step_size=float(z), **{k: np.asarray(v[i], float).round(4).tolist()
                                                     for k, v in result.items()})
            for i, (s, z) in enumerate(zip(all_seeds, all_sizes))]
    for size in sizes:
        last = [r["checks"][-1] for r in rows if r["step_size"] == size]
        print(f"{phase} {set_name} {arm}, step size {size}: mean {np.mean(last):.3f}  runs {np.round(last, 2)}"
              f"  {seconds:.0f} s", flush=True)
    kind = phase if phase in FINAL else "tune"
    file = path(kind, set_name, arm)
    if phase == "more":
        before = json.loads(file.read_text())
        rows, seconds = before["runs"] + rows, before["processor_seconds"] + seconds
    RUNS.mkdir(exist_ok=True)
    file.write_text(json.dumps(dict(set=set_name, arm=arm, phase=kind,
                                    processor_seconds=round(seconds, 1), runs=rows), indent=1))


if __name__ == "__main__":
    run(*sys.argv[1:4])
