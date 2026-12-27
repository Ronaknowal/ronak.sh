"""Writes ledger-row-proposal.json beside this file: SHA-256 of the raw on-disk bytes of every file the
lesson renders or ships.  python -B make_ledger_row.py"""
import datetime
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
files = ["src/learn/data/topics/oscillations.jsx", "src/learn/data/oscillations-results.js"]
flow = "src/learn/components/lesson-labs/oscillations-reading-flow"
files += [f"{flow}/{f}" for f in sorted(os.listdir(os.path.join(REPO, flow)))]
code = "public/learn-code/oscillations"
for root, _, names in os.walk(os.path.join(REPO, code)):
    for n in sorted(names):
        files.append(os.path.relpath(os.path.join(root, n), REPO).replace(os.sep, "/"))
sha = {f: hashlib.sha256(open(os.path.join(REPO, f), "rb").read()).hexdigest() for f in files}
row = {
    "topicId": "neural-oscillations-attention-in-the-brain",
    "row": {
        "revision": 1,
        "deliveryMode": "full",
        "record": "docs/teaching/skill-conformance-review/neural-oscillations-attention-in-the-brain/review.md",
        "content": {
            "status": "complete",
            "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "manuscript": "src/learn/data/topics/oscillations.jsx",
            "visualSpecifications": f"{flow}/OscFigures.jsx",
            "files": sha,
        },
        "implementation": {"status": "in-progress"},
        "nextAction": "Independent closure review of the lesson, then close implementation.",
    },
}
with open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf-8") as f:
    json.dump(row, f, indent=2, ensure_ascii=False)
    f.write("\n")
print(len(sha), "files hashed")
