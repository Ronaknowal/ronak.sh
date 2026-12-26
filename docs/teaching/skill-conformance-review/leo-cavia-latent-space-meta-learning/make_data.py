"""Turns the saved results and one trained network into the data module of the page.
usage: python -B make_data.py <folder with the trained runs>   (from the repository root)"""
import json, sys
import numpy as np
P = "public/learn-code/small-codes/"
r = json.load(open(P + "results.json"))["table"]
runs = {a: np.round(r[f"{k},5,10"]["runs"], 5).tolist() for a, k in (("maml", "maml@15000"), ("free", "free"), ("code1", "code1"), ("code2", "code2"), ("code10", "code10"), ("code40", "code40"), ("fixed2", "fixed2"), ("fixed40", "fixed40"), ("last2", "last2"), ("long", "code2@15000"))}
curves = json.load(open("public/learn-code/maml/results.json"))["table"]
levels = {"curves": round(float(np.mean(curves["curves10000,5"]["mean"])), 5)}
f = np.load(sys.argv[1] + "/code2_o0.003_a1_n15000_s0-4.npz")           # run 0, chosen before it was looked at
take = lambda k: np.round(f[k][0].reshape(-1).astype(float), 5).tolist()
net = {k: take(f"theta{i}") for i, k in enumerate(("W1", "b1", "W2", "b2", "W3"))}
net |= {"b3": take("theta5")[0], "C": np.round(f["C"][0, 0].astype(float), 5).tolist()}
all_step = json.load(open(P + "outside.json"))["family,10"]["code network, all weights,100"]["test step"]
js = lambda o: json.dumps(o, separators=(",", ":"))
open("src/learn/data/small-codes-results.js", "w", encoding="utf-8", newline="\n").write(
    "/* Written by make_data.py from the saved results of public/learn-code/small-codes. */\nimport { network } from './small-codes-model.js';\n"
    f"/* Error on new curves with 5 points after 10 steps, one number for each training run. */\nexport const RUNS = {js(runs)};\n"
    f"/* Rival without steps. */\nexport const LEVELS = {js(levels)};\n"
    f"/* Inner step sizes: of the code, and of all weights of the same network. */\nexport const ALPHA = 1, ALPHA_ALL = {all_step};\n"
    f"/* Run 0 of the code of two after 15,000 outer steps, five decimals. */\nexport const NET = network({js(net)});\n")
