"""Collect the raw output of the final runs into the page's data, the lab's network and results.json.

    python make_results.py <folder with the .txt logs, compare.json and the .pt files>
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import torch

HERE = Path(__file__).resolve()
REPO = HERE.parents[4]
CODE = REPO / "public" / "learn-code" / "recurrent-meta"
sys.path.insert(0, str(CODE))
from cats import always_dry, course, fish, plain, plan, ucb  # noqa: E402

RAW = Path(sys.argv[1])
read = lambda name: (RAW / name).read_text(encoding="utf8").splitlines()
numbers = lambda line: [float(v) for v in re.findall(r"-?\d+\.\d+", line)]
exact = lambda name: numbers([l for l in read(name) if l.startswith("exact")][0])

look = json.loads((RAW / "compare.json").read_text(encoding="utf8"))
score = lambda net, what, family: [r["meals"] for r in look[net][what][family]]
nets = {net: dict(**{f: dict(own=score(net, "full", f), emptied=score(net, "emptied", f), untrained=score(net, "untrained", f), long=look[net]["long"][f],
                             fishRule=[r["agree"]["fish rule"] for r in look[net]["full"][f]], plainRule=[r["agree"]["plain rule"] for r in look[net]["full"][f]])
                     for f in ("fish", "plain")}) for net in ("fish", "plain")}

arms = {}
for file in sorted([*RAW.glob("boarding.py_*_500_5_100.txt"), *RAW.glob("boarding.py_attention_0.01_*300_3_0.txt")]):   # attention: three search runs
    lines = read(file.name)
    kind, rate = re.match(r"boarding\.py_(.+?)_(0\.\d+)", file.name).groups()
    arms[f"{kind} {'named' if 'named' in file.name else 'raw'}"] = dict(rate=float(rate), runs=len(numbers(lines[1])), steps=100 * sum(l.startswith("step") for l in lines), curve=[numbers(l) for l in lines if l.startswith("step")],
                                                                         weights=int(lines[-1].split(":")[1].replace(",", "")))
order = ["conv+attention raw", "gru named", "attention named", "gru raw", "attention raw"]
from boarding import best_possible  # noqa: E402
hiding = {k: [[float(v) for v in re.findall(r"day \d (\d\.\d+)", l)] for l in read("hiding_cat.py.txt") if name in l]
          for k, name in (("kept", "memory kept"), ("emptied", "memory emptied"))}
measured = [l.split() for l in read("measure_cats.py.txt")[2:]]

result = dict(nets=nets, histories=look["fish"]["histories"],
              course=dict(net=[r["each"] for r in look["fish"]["full"]["fish"]], best=course(fish, plan(fish)), ucb=course(fish, ucb(0.15)), dry=course(fish, always_dry)),
              byMeal=exact("train_sitter.py_by-meal.txt"), noAction=exact("train_sitter.py_no-action.txt"), hiding=hiding,
              measured=[dict(cats=int(a), meals=int(b), mean=float(c), spread=float(d), low=float(e), worst=float(f), under=int(g), of=int(i)) for a, b, c, d, e, f, g, _, i in measured],
              house=dict(best=best_possible(), arms={k: arms[k] for k in order if k in arms}))


def short(v):
    if isinstance(v, float):
        return round(v, 5)
    if isinstance(v, dict):
        return {k: short(x) for k, x in v.items()}
    return [short(x) for x in v] if isinstance(v, list) else v


(CODE / "results.json").write_text(json.dumps(result, indent=1), encoding="utf8", newline="\n")
data = REPO / "src" / "learn" / "data"
(data / "recurrent-meta-results.js").write_text("/* Made by make_results.py from the saved runs; see public/learn-code/recurrent-meta/data-provenance.md. */\nexport default "
                                                + json.dumps(short(result), separators=(",", ":")) + ";\n", encoding="utf8", newline="\n")
parts = [w[0] for w in torch.load(RAW / "sitter-fish-500.pt")]                      # run 1, chosen before the runs
names = ["keep", "reset", "write", "bKeep", "bReset", "bWrite", "out", "bOut"]
small = {n: np.round(w.numpy().astype(float), 7).tolist() if w.shape[0] > 1 else np.round(w.numpy().astype(float), 7)[0].tolist() for n, w in zip(names, parts)}
(data / "recurrent-meta-network.js").write_text("/* One trained network (run 1 of the fish cats), 3,651 numbers rounded to seven decimals. Made by make_results.py. */\nexport default "
                                                + json.dumps(small, separators=(",", ":")) + ";\n", encoding="utf8", newline="\n")
print("numbers in the lab's network:", sum(int(w.numel()) for w in parts))
print(json.dumps(short(result), indent=0)[:200])
