"""All trainings behind the tables of the lesson.

    python runs.py socks | lists | digits          (python data.py socks ... first)

Saves the features of every network in saved/socks, saved/lists or saved/digits; score.py measures them. settings.json holds the learning rate and
the temperature that each kind of training led to on drawers 110 to 112.
"""

import json, os, sys, time
import numpy as np
import study
import ssl_eval

SEEDS = list(range(1000, 1010))
SET = json.load(open("settings.json"))
FOLDER = "saved/" + sys.argv[1]
os.makedirs(FOLDER, exist_ok=True)
start = time.time()


def go(name, *a, **k):
    study.train(*a, save=FOLDER + "/" + name, **k)
    study.torch.cuda.empty_cache()
    print(name, len(a[2]), "networks", round(time.time() - start), "s", flush=True)


def nets(name, **x):
    rate, tau = SET[name]
    return study.grid(SEEDS, lr=[rate], tau=[tau], arm=[name], **x)


def few_labels(data, classes):
    return {
        s: ssl_eval.few_label_draws(data["ylab"][i, :, 0].cpu().numpy(), np.arange(1200), classes, 5, s)
        for i, s in enumerate(SEEDS)
    }


def socks():
    d = study.load("socks", SEEDS)
    go("untrained", "untrained", d, study.grid(SEEDS, arm=["untrained"]), 1)
    # how many strangers
    go("strangers", "batch", d, sum([nets(f"k{k}", k=[k]) for k in (1, 4, 16, 64)], []) + nets("k0"), 1500)
    go("longer", "batch", d, nets("k1", k=[1]) + nets("k0"), 6000, looks=(250, 500, 1000, 1500, 3000, 4500))
    # temperature
    rate = SET["k0"][0]
    go(
        "temperature",
        "batch",
        d,
        study.grid(SEEDS, lr=[rate], tau=[0.03, 0.05, 0.1, 0.2, 0.5, 1.0], arm=["tau"]),
        1500,
    )
    go("temperature1", "batch", d, study.grid(SEEDS, lr=[rate], tau=[1.0], arm=["tau"]), 6000)
    # look-alikes
    same = study.grid(SEEDS, lr=[rate], tau=[SET["k0"][1]], arm=["same setting"], out=["look-alikes", "random"])
    go("alike", "batch", d, nets("look-alikes", out=["look-alikes"]) + nets("random", out=["random"]) + same, 1500)
    # heads
    go("linear", "batch", d, nets("linear"), 1500, head="linear")
    go("none", "batch", d, nets("none"), 1500, head="none")
    # labels alone
    rate, steps = SET["sup5"]
    go(
        "labels",
        "sup",
        d,
        study.grid(SEEDS, lr=[rate], draw=[0, 1, 2, 3, 4], arm=["sup5"]),
        steps,
        few=few_labels(d, 5),
    )


def lists():
    d = study.load("socks", SEEDS)
    go("list32", "list", d, nets("l32", m=[0.99]), 8000, length=32)
    own = sum([nets(f"m{m}", m=[m]) for m in (0.0, 0.9, 0.99, 0.999)], [])
    go("list1024", "list", d, own + nets("same rate", m=[0.0, 0.9]), 8000, length=1024)
    # every key of the list computed anew in each step
    go("renewed", "list", d, nets("same rate", m=[0.0]), 8000, length=1024, refresh=True)
    go("batch32", "oneway", d, nets("one0", still=[0]) + nets("one1", still=[1]), 8000)


def digits():
    d = study.load("digits", SEEDS)
    go("untrained", "untrained", d, study.grid(SEEDS, arm=["untrained"]), 1)
    for name, out in (("d-none", "none"), ("d-look-alikes", "look-alikes"), ("d-random", "random")):
        go(name, "batch", d, nets(name, out=[out]), 1500)
    go(
        "d-tau",
        "batch",
        d,
        study.grid(SEEDS, lr=[SET["d-none"][0]], tau=[0.05, 0.1, 0.2, 0.5, 1.0], arm=["d-tau"]),
        1500,
    )
    for c in (1, 5):
        rate, steps = SET[f"d-sup{c}"]
        go(
            f"labels{c}",
            "sup",
            d,
            study.grid(SEEDS, lr=[rate], draw=[0, 1, 2, 3, 4], labels=[c]),
            steps,
            few=few_labels(d, c),
        )


if __name__ == "__main__":
    {"socks": socks, "lists": lists, "digits": digits}[sys.argv[1]]()
