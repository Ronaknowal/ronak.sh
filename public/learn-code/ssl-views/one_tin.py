"""One tin of buttons, two change lists, one ruler. Runs on a processor in about two minutes."""
import torch

import rules
from buttons import tin
from encoder import features, pretrain, start
from ssl_eval import blank_columns, check_groups, few_label_draws, few_label_probe, twin_score

data = tin(1)                                             # pool, train, val, test: four separate sets of buttons
check_groups(**{name: part["button"] for name, part in data.items()})
train, test = data["train"], data["test"]

# 1. Views: every step sees two changed versions of 128 photographs. No label is read here.
pool = torch.tensor(data["pool"]["x"])
fresh = start([1])
encoders = {"untrained": fresh}
for reach in (0, 60):                                     # how far a view may turn the colour, in degrees
    encoders[f"colour turned by up to {reach}"], _ = pretrain(pool[None], fresh, [reach], steps=800)

# 2. Features: h for every photograph, and two rivals that need no training.
tables = {name: [features(w, torch.tensor(part["x"])[None])[0] for part in (train, test)] for name, w in encoders.items()}
tables["pixels"] = [part["x"].reshape(len(part["x"]), -1) for part in (train, test)]
tables["hand-made ring"] = [rules.ring_waves(part["x"]) for part in (train, test)]

# 3. The ruler: the same labelled buttons for everyone.
draws = {task: few_label_draws(train[task], train["button"], per_class=8, repeats=20, seed=1) for task in ("four", "blue")}
print(f"{'':32s}{'holes':>7s}{'colour':>8s}{'twin':>7s}{'dropped':>9s}")
for name, (a, b) in tables.items():
    score = [(few_label_probe(a, train[task], b, draws[task]) == test[task]).mean() for task in draws]
    print(f"{name:32s}{score[0]:7.3f}{score[1]:8.3f}{twin_score(b, test['button']):7.3f}{blank_columns(a).sum():9d}")
