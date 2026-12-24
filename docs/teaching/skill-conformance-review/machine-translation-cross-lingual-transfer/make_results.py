"""Collect numbers of finished runs into src/learn/data/machine-translation-results.js.

usage: python -B make_results.py RUN_FOLDER TRANSFER_FOLDER   (the folders where the public programmes were run)
Candidate texts come only from messages written for the lesson.
"""
import json, os, re, sys
import numpy as np
RUN, TRANSFER = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, RUN); sys.dont_write_bytecode = True
os.chdir(RUN)
from metrics import chrf, bleu, paired_bootstrap

out = {}
arms = [("alone", "Catalan alone"), ("blank", "+ English, blank source"), ("slovak", "+ Slovak"), ("spanish", "+ Spanish")]
out["lowResource"] = {"arms": []}
out["lowResource"]["floors"] = [{"name": name, "chrf": round(chrf(json.load(open(os.path.join(TRANSFER, f"floor-{key}.json")))["chrf"]), 2)}
                                for key, name in (("copy", "copy the source"), ("nearest", "nearest message"))]
for key, name in arms:
    rows = [json.load(open(os.path.join(TRANSFER, f"counts-{key}-{s}.json"))) for s in range(3)]
    out["lowResource"]["arms"].append({"name": name, "chrf": [round(chrf(r["chrf"]), 2) for r in rows], "bleu": [round(bleu(r["bleu"]), 2) for r in rows]})

a, b = json.load(open("counts-search-chrF.json"))
value, (low, high), draws = paired_bootstrap(a, b, chrf)
step = 0.1
start = np.floor(min(draws.min(), 0) / step) * step - step
stop = max(draws.max(), 0) + 2 * step
edges = np.arange(start, stop, step)
bins = np.histogram(draws, edges)[0]
assert bins.sum() == len(draws)
out["bootstrapBins"] = {"from": round(float(edges[0]), 3), "step": step, "bins": bins.tolist()}
a, b = json.load(open("counts-search-BLEU.json"))
v2, (l2, h2), _ = paired_bootstrap(a, b, bleu)
out["searchDifference"] = {"chrf": dict(value=round(value, 3), low=round(low, 3), high=round(high, 3)), "bleu": dict(value=round(v2, 3), low=round(l2, 3), high=round(h2, 3))}
out["candidateSets"] = json.load(open("candidates.json", encoding="utf8"))["lab"]
text = "/* Saved numbers of the machine translation programmes. Made by make_results.py; do not edit by hand. */\n"
for k, v in out.items():
    text += f"export const {k} = {json.dumps(v, ensure_ascii=False)};\n"
open(os.path.join(ROOT, "src/learn/data/machine-translation-results.js"), "w", encoding="utf8", newline="\n").write(text)
print(text[:3000])
