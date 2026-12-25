"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/pomdp-reading-flow/"
paths = ["src/learn/data/topics/pomdp.jsx"] + [LABS + n for n in ("PomShared.jsx", "PomFigures.jsx", "PomLabs.jsx", "pomdp-reader.css")]
paths += ["src/learn/data/pomdp-models.js", "src/learn/data/pomdp-results.js"] + sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/pomdp/*") if os.path.isfile(p))
topic = "partial-observability-belief-states-recurrent-policies"
row = {"topicId": topic, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{topic}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "PomFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
