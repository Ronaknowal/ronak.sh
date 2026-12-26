"""The rules that a new method has to beat, in one fresh world with one fresh training.
Run: python -B rules.py <world>        then: python -B rules_report.py"""
import json
import sys
import time
import numpy as np
import torch
from sklearn.linear_model import LogisticRegression
from cards import score, score_all_ways
from glyphs import make_glyphs, rows_of, sample_episodes, split_signs
from net import feats, make_encoder, train
from rivals import centre, stroke_features

torch.set_num_threads(1)
SETTINGS = {"5 ways, 1 shot": (5, 1), "5 ways, 5 shots": (5, 5), "20 ways, 1 shot": (20, 1), "20 ways, 5 shots": (20, 5)}
# Chosen on validation signs of world 0 by tune.py, before any world below was opened.
RATE = 2e-3
PENALTY = {"raw pixels": 0.01, "centred pixels": 0.1, "stroke directions": 100.0, "untrained encoder": 100.0, "trained encoder": 10.0}


def simple_measurements(images):
    """Amount of ink, height and width of each drawing, each divided by its usual spread."""
    ink = images.reshape(-1, 20, 20) > 64
    rows, cols = ink.any(2), ink.any(1)
    height = 20 - rows[:, ::-1].argmax(1) - rows.argmax(1)
    width = 20 - cols[:, ::-1].argmax(1) - cols.argmax(1)
    table = np.stack([images.reshape(-1, 400).mean(1), height, width], 1).astype(np.float32)
    return table / table.std(0)


def describe(world, seed, rate=RATE):
    pixels = world.flat()
    rows, labels = rows_of(world, split_signs(world)["train"])
    encoder = train(pixels[rows], labels, seed=seed, rate=rate)
    return {"three measurements": simple_measurements(world.images), "raw pixels": pixels, "centred pixels": centre(pixels),
            "stroke directions": stroke_features(pixels), "untrained encoder": feats(make_encoder(seed), pixels, unit_length=True),
            "trained encoder": feats(encoder, pixels, unit_length=True)}


def fitted(table, cards, penalty):
    """Accuracy of a logistic regression fitted to the examples of each card."""
    way, shot = cards.support.shape[1:]
    label = np.arange(way)
    out = []
    for support, query in zip(cards.support, cards.query):
        model = LogisticRegression(C=penalty, max_iter=1000).fit(table[support.ravel()], np.repeat(label, shot))
        out.append((model.predict(table[query.ravel()]).reshape(way, -1) == label[:, None]).mean())
    return np.array(out)


if __name__ == "__main__":
    seed, start = int(sys.argv[1]), time.perf_counter()
    world = make_glyphs(seed)
    test = split_signs(world)["test"]
    tables = describe(world, seed)
    result = {"world": seed, "mean": {}, "logistic": {}, "shots": {}}
    for i, (name, (way, shot)) in enumerate(SETTINGS.items()):
        cards = sample_episodes(world, np.random.default_rng([seed, i]), test, 600, way, shot, 15)
        result["mean"][name] = {k: score(t, cards).round(4).tolist() for k, t in tables.items()}
        if name == "5 ways, 5 shots":
            result["logistic"] = {k: fitted(tables[k], cards, c).round(4).tolist() for k, c in PENALTY.items()}
    cards = sample_episodes(world, np.random.default_rng([seed, 9]), test, 600, 5, 1, 15, one_script=True)
    result["mean"]["one script"] = {k: score(t, cards).round(4).tolist() for k, t in tables.items()}
    for shot in (1, 2, 5, 10):                                        # every number of ways from the same 20-way cards
        cards = sample_episodes(world, np.random.default_rng([seed, 20, shot]), test, 200, 20, shot, 10)
        result["shots"][shot] = {rule: {k: score_all_ways(tables[k], cards, rule).mean(0).round(5).tolist()
                                        for k in ("raw pixels", "stroke directions", "trained encoder")} for rule in ("mean", "nearest")}
    json.dump(result, open(f"runs/rules-{seed}.json", "w"))
    print(f"world {seed}, {time.perf_counter() - start:.0f} s:", {k: round(float(np.mean(v)), 3) for k, v in result["mean"]["5 ways, 1 shot"].items()})
