"""What does a network look at? Tie the surface, or a stamp, to one kind; then break the tie in the test.

python shortcut.py SEED [A|B]   trains three networks and saves their answers
python shortcut.py              prints the table over all runs
"""
import json
import sys
import time

import numpy as np

from choices import STEPS
from network import DEVICE, scores, train
from shelf import WORK, load, make_set
from split import histogram

TWO = ["mug", "tumbler"]
HOME, AWAY = {"mug": "brick", "tumbler": "gravel"}, {"mug": "gravel", "tumbler": "brick"}
tied = lambda kind, j: (HOME if j < 38 else AWAY)[kind]        # 38 of 40 objects stand on their usual surface
mixed = lambda kind, j: (HOME if j % 2 else AWAY)[kind]        # half of them
BOTTLE = 4


def stamp(pictures):
    """A small light label in the top left corner."""
    out = pictures.copy()
    out[:, 3:9, 3:15], out[:, 5:7, 5:13] = 235, 60
    return out


def test_pictures():
    pair = lambda rule, **more: make_set("test", 60, 3, 311, TWO, rule, **more)
    usual, swapped = pair(lambda k, j: HOME[k]), pair(lambda k, j: AWAY[k])
    empty = pair(lambda k, j: HOME[k], show_object=False)       # the usual surface with nothing on it
    return usual, swapped, empty, make_set("test", 20, 2, 321)


def run(seed, data):
    began, out = time.time(), {}
    usual, swapped, empty, five = test_pictures()
    y = usual["y"]
    for name, rule in [("tied", tied), ("mixed", mixed)]:
        t = make_set("train", 40, 4, {"A": 111, "B": 112}[data], TWO, rule)
        net = train(t["x"], t["y"], seed, STEPS, epochs=100, classes=2)
        out[name] = {n: [float((scores(net, d["x"]).argmax(1)[y == k] == k).mean()) for k in (0, 1)]
                     for n, d in [("usual", usual), ("swapped", swapped), ("empty", empty)]}
        if seed == 0:
            import torch
            torch.save(net.state_dict(), WORK / f"shortcut-{name}-{data}.pt")
            from sklearn.linear_model import LogisticRegression
            m = LogisticRegression(max_iter=3000).fit(histogram(t["x"]), t["y"])
            out[name]["histogram"] = [m.score(histogram(d["x"]), y) for d in (usual, swapped)]
    t = load(f"train-{data}")
    marked = (t["y"] == BOTTLE) & (t["object"] % 1000 < 38)
    x = t["x"].copy(); x[marked] = stamp(x[marked])
    net, others = train(x, t["y"], seed, STEPS), five["y"] != BOTTLE
    for n, p in [("plain", five["x"]), ("stamped", stamp(five["x"]))]:
        a = scores(net, p).argmax(1)
        out[n] = [float((a == five["y"]).mean()), float((a[others] == BOTTLE).mean())]
    (WORK / f"shortcut-{data}-{seed}.json").write_text(json.dumps(out))
    print(f"training set {data}, seed {seed}: {time.time() - began:.0f} s on {DEVICE}")


def table():
    rows = [json.loads(f.read_text()) for f in sorted(WORK.glob("shortcut-[AB]-*.json"))]
    show = lambda v: " ".join(f"{x:.2f}" for x in v)
    print("mug or tumbler, share correct (mean of the two kinds); three seeds on training set A, then three on B")
    for name in ("tied", "mixed"):
        for n, text in [("usual", "usual surfaces"), ("swapped", "surfaces swapped"), ("empty", "surface alone, 'correct' = its usual kind")]:
            print(f"  trained on {name:5}  {text:42} {show([np.mean(r[name][n]) for r in rows])}")
        first = [r[name]["histogram"] for r in rows if "histogram" in r[name]]
        print(f"  colour histogram, {name:5} (usual, swapped), sets A and B:    {show(first[0])}   {show(first[1])}")
    print("five kinds, 95% of the training bottles stamped")
    print(f"  all kinds correct, plain test pictures            {show([r['plain'][0] for r in rows])}")
    print(f"  all kinds correct, every test picture stamped     {show([r['stamped'][0] for r in rows])}")
    print(f"  other kinds called bottle, plain                  {show([r['plain'][1] for r in rows])}")
    print(f"  other kinds called bottle, stamped                {show([r['stamped'][1] for r in rows])}")


if __name__ == "__main__":
    run(int(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "A") if len(sys.argv) > 1 else table()
