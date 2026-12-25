"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/mdp-reading-flow/"
paths = ["src/learn/data/topics/mdp.jsx"] + [LABS + n for n in ("MdpShared.jsx", "MdpFigures.jsx", "MdpLabs.jsx", "mdp-reader.css")]
paths += ["src/learn/data/mdp-models.js"] + sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/mdp/*") if os.path.isfile(p))
topic = "mdps-bellman-equations-dynamic-programming"
row = {"topicId": topic, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{topic}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "MdpFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
