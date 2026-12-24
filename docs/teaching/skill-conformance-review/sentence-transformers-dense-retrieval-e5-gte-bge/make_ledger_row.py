"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/sentence-transformers-reading-flow/"
paths = ["src/learn/data/topics/sentence-transformers.jsx"] + [LABS + n for n in ("StShared.jsx", "StFigures.jsx", "StLabs.jsx", "sentence-transformers.css")]
paths += ["src/learn/data/sentence-transformers-model.js", "src/learn/data/sentence-transformers-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/sentence-transformers/*") if os.path.isfile(p))
row = {"topicId": "sentence-transformers-dense-retrieval-e5-gte-bge", "row": {
    "revision": 1, "deliveryMode": "full",
    "record": "docs/teaching/skill-conformance-review/sentence-transformers-dense-retrieval-e5-gte-bge/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "StFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
