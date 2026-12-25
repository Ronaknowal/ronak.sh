"""Collect the CartPole runs: runs.json for the public folder, a small JS module for the page.

    python -B make_results.py <tuning folder> <final folder>
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
PUBLIC = ROOT / "public/learn-code/policy-gradients"
sys.path.insert(0, str(PUBLIC))
from a2c import ARMS                                   # noqa: E402
from compare import interval, iqm, load                # noqa: E402

out, page = {}, {}
for name, folder in zip(("tuning", "final"), sys.argv[1:3]):
    out[name] = [{k: ([round(x, 3) for x in v] if isinstance(v, list) else round(v, 3) if isinstance(v, float) else v)
                  for k, v in log.items()}
                 for logs in load(folder).values() for log in logs]
(PUBLIC / "runs.json").write_text("{\n" + ",\n".join(
    f'"{k}": [\n' + ",\n".join(json.dumps(r) for r in v) + "\n]" for k, v in out.items()) + "\n}\n", encoding="utf-8")

for (arm, alpha), logs in load(sys.argv[2]).items():
    logs.sort(key=lambda g: g["seed"])
    ev, score = np.array([g["evaluation"] for g in logs]), np.array([g["score"] for g in logs])
    page[arm] = {"alpha": alpha, "iqm": round(float(iqm(score))), "low": round(float(interval(score)[0])),
                 "high": round(float(interval(score)[1])), "middle": [round(float(x)) for x in iqm(ev.T)],
                 "curves": [[round(x) for x in row] for row in ev.tolist()]}
text = "/* CartPole runs of the policy gradient lesson, made by make_results.py from runs.json. */\nexport const cartpoleRuns = {\n"
text += "".join(f"  {arm}: {json.dumps(page[arm])},\n" for arm in ARMS if arm in page) + "};\n"
(ROOT / "src/learn/data/policy-gradients-results.js").write_text(text, encoding="utf-8", newline="\n")
print({a: (p["alpha"], p["iqm"], p["low"], p["high"], len(p["curves"])) for a, p in page.items()})
