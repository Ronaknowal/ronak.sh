"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/any-to-any-reading-flow/"
paths = ["src/learn/data/topics/any-to-any.jsx"] + [LABS + n for n in ("AaShared.jsx", "AaFigures.jsx", "AaLabs.jsx", "any-to-any-reader.css")]
paths += ["src/learn/data/any-to-any-model.js", "src/learn/data/any-to-any-results.json", "src/learn/data/any-to-any-trace.json"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/any-to-any/**", recursive=True) if os.path.isfile(p) and "__pycache__" not in p)
row = {"topicId": "any-to-any-models-unified-multimodal-generation", "row": {
    "revision": 1, "deliveryMode": "full",
    "record": "docs/teaching/skill-conformance-review/any-to-any-models-unified-multimodal-generation/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "AaFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
