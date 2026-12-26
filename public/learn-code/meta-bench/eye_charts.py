"""One world of the lesson's three experiments. Run: python -B eye_charts.py 710     (needs PyTorch)

A  six readers on four strengths of the writers' habits
B  two pairs of readers on forty charts of 20 signs and five of 160, every score exact
C  three readers on four charts that differ in paper, not in signs

Every reader answers with the nearest class mean and is made once, from the past signs of the
ordinary chart. Writes runs/world-710.json.
"""
import json
import sys
import time

import numpy as np
import torch

from charts import CHARTS, altered, same_signs
from exact import exact_one_shot
from glyphs import Episodes, rows_of, sample_episodes, split_signs
from linear_map import fit_linear_map
from net import feats, train
from rivals import centre, nearest_mean_accuracy, stroke_features

FACTORS = (1, 0.25, 0.5, 1.5)
EXAMS = {"1 shot": 1, "5 shots": 5}                           # always 5 ways, 15 queries of each sign, 600 episodes


def main(seed):
    torch.set_num_threads(1)
    begin = time.process_time()
    worlds = dict(zip(FACTORS, same_signs(seed, FACTORS, scripts=62)))
    ordinary = worlds[1]
    parts = split_signs(ordinary, train=18, val=4, test=40)
    first = parts["test"][0] * 20                             # only the 800 new signs are described below
    rows, labels = rows_of(ordinary, parts["train"])
    past = ordinary.flat()[rows]

    def network(start, passes):
        encoder = train(past, labels, start, passes=passes)
        return lambda pictures: feats(encoder, pictures, unit_length=True)

    linear = fit_linear_map(ordinary, parts["train"])
    readers = {"raw pixels": lambda pictures: pictures, "centred pixels": centre, "stroke directions": stroke_features,
               "linear map": linear, "1 pass": network(seed, 1), "8 passes": network(seed, 8)}
    twin = network(seed + 50000, 8)
    out = {"seed": seed, "ridge": linear.ridge, "A": {}, "B": {}, "C": {}}

    exams = {}
    for number, (name, shot) in enumerate(EXAMS.items()):
        dealt = sample_episodes(ordinary, np.random.default_rng([seed, 9, number]), parts["test"], 600, 5, shot, 15)
        exams[name] = Episodes(dealt.signs, dealt.support - first, dealt.query - first)

    def right_answers(table):
        """Right answers in each of the 600 episodes, out of 75."""
        return {name: np.round(75 * nearest_mean_accuracy(table, exam)).astype(int).tolist() for name, exam in exams.items()}

    for factor in FACTORS:
        pictures = worlds[factor].flat()[first:]
        out["A"][str(factor)] = {name: right_answers(read(pictures)) for name, read in readers.items()}

    pictures = ordinary.flat()[first:]
    three = ("linear map", "8 passes", "stroke directions")
    rng = np.random.default_rng([seed, 6])
    for chart in CHARTS[1:]:
        changed = altered(pictures, chart, rng)
        out["C"][chart] = {name: right_answers(readers[name](changed)) for name in three}
    print(seed, "A and C", round(time.process_time() - begin), "s", flush=True)

    order = np.random.default_rng([seed, 8]).permutation(800)
    tables = {"8 passes": readers["8 passes"](pictures), "8 passes, other start": twin(pictures), "linear map": linear(pictures)}
    for size in (20, 160):
        out["B"][str(size)] = {name: [round(float(exact_one_shot(table, np.sort(signs), 20, [5])[0][0]), 6)
                                      for signs in order.reshape(-1, size)] for name, table in tables.items()}
    out["seconds"] = round(time.process_time() - begin)
    with open(f"runs/world-{seed}.json", "w", encoding="utf8", newline="\n") as file:
        json.dump(out, file, separators=(",", ":"))
    print(seed, "done", out["seconds"], "s of processor time", flush=True)


if __name__ == "__main__":
    for argument in sys.argv[1:]:
        main(int(argument))
