"""A seventh description, added after the plan of rules.py was fixed: a linear map learned from the 360 training
signs on top of the stroke directions (linear_map.py). Same worlds and same cards as rules.py; nothing else runs again.
Run: python -B added_rule.py 220   ...   229,   then rules_report.py"""
import json
import sys
import numpy as np
from cards import score
from glyphs import make_glyphs, sample_episodes, split_signs
from linear_map import fit_linear_map
from rivals import stroke_features
from rules import SETTINGS

for seed in map(int, sys.argv[1:]):
    world = make_glyphs(seed)
    parts = split_signs(world)
    fitted = fit_linear_map(world, parts["train"])
    table, strokes = fitted(world.flat()), stroke_features(world.flat())
    saved = json.load(open(f"runs/rules-{seed}.json"))["mean"]
    result = {"world": seed, "ridge": fitted.ridge, "held_out": fitted.held_out, "mean": {}}
    for i, (name, (way, shot)) in enumerate([*SETTINGS.items(), ("one script", (5, 1))]):
        one = name == "one script"
        cards = sample_episodes(world, np.random.default_rng([seed, 9 if one else i]), parts["test"], 600, way, shot, 15, one_script=one)
        # the same cards as in rules.py: the stroke directions must score exactly what is saved
        assert np.allclose(score(strokes, cards), saved[name]["stroke directions"], atol=6e-5)
        result["mean"][name] = score(table, cards).round(4).tolist()
    json.dump(result, open(f"runs/linear-{seed}.json", "w"))
    print(f"world {seed}: ridge {fitted.ridge}", {k: round(float(np.mean(v)), 3) for k, v in result["mean"].items()}, flush=True)
