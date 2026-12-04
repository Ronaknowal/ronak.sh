"""Copy two validation digits' Monte Carlo summaries from the published run into a small data file.

Reads public/learn-assets/dropout-droppath-stochastic-depth/calculated-inputs.json (written by
dropout-experiments.py with PyTorch 2.14.0) and digits-400.csv; writes
src/learn/data/dropout-mc-summaries.json. Values are copied unchanged; nothing is recomputed.
Run from the repository root: python -B docs/teaching/skill-conformance-review/dropout-droppath-stochastic-depth/make-mc-summaries.py
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
ASSETS = ROOT / "public/learn-assets/dropout-droppath-stochastic-depth"
data = json.loads((ASSETS / "calculated-inputs.json").read_text(encoding="utf-8"))
rows = {int(r["source_id"]): r for r in csv.DictReader((ASSETS / "digits-400.csv").open(encoding="utf-8"))}
ids = data["split"]["validation_source_ids"]
mc = data["monte_carlo"]
out = {"versions": data["versions"], "draws": mc["draws"], "specimens": []}
for source in (299, 251):
    i = ids.index(source)
    out["specimens"].append({
        "id": source,
        "target": mc["targets"][i],
        "pixels": [int(rows[source][f"pixel_{k}"]) for k in range(64)],
        "mean": mc["mean_probabilities"][i],
        "std": mc["probability_std"][i],
        "predictiveEntropy": mc["predictive_entropy"][i],
        "disagreement": mc["disagreement"][i],
    })
    assert int(rows[source]["digit"]) == mc["targets"][i]
(ROOT / "src/learn/data/dropout-mc-summaries.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
print({s["id"]: (s["target"], max(range(10), key=lambda k: s["mean"][k]), round(s["predictiveEntropy"], 6), round(s["disagreement"], 6)) for s in out["specimens"]})
