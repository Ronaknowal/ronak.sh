"""Write ledger-row-proposal.json for the skill-conformance corrections (revision 5).

The current effective row (revision 4, from docs/teaching/lesson-delivery-progress.json) is kept
unchanged at the end of previousRevisions. Usage: python -B make-ledger-row-proposal-r1.py
"""
import copy
import datetime
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
TOPIC = "functional-analysis-rkhs"
FILES = [
    "src/learn/data/topics/functional-analysis-rkhs.jsx",
    "src/learn/components/lesson-labs/FunctionalAnalysisDrawings.jsx",
    "src/learn/components/lesson-labs/FunctionalAnalysisLabs.jsx",
    "src/learn/components/lesson-labs/functional-analysis-labs.css",
    "src/learn/data/functional-analysis-models.js",
    "src/learn/data/functional-analysis-examples.js",
    "src/learn/data/functional-analysis-capstone-data.js",
    "src/learn/data/functional-analysis-library-output.js",
    "public/learn-assets/functional-analysis/kernel_ridge_library.py",
    "src/learn/data/curriculum/blueprints/functional-analysis-rkhs.js",
    "docs/teaching/math-foundations-reading-flow/skill-conformance-review/functional-analysis-rkhs.md",
]


def find(node):
    if isinstance(node, dict):
        if TOPIC in node and isinstance(node[TOPIC], dict):
            return node[TOPIC]
        if node.get("topic") == TOPIC or node.get("id") == TOPIC:
            return node
        for value in node.values():
            found = find(value)
            if found:
                return found
    elif isinstance(node, list):
        for value in node:
            found = find(value)
            if found:
                return found
    return None


progress = json.loads((ROOT / "docs/teaching/lesson-delivery-progress.json").read_text(encoding="utf-8"))
current = copy.deepcopy(find(progress))
assert current and current["revision"] == 4, current and current.get("revision")
earlier = current.pop("previousRevisions", [])
digest = lambda rel: hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()
row = {
    "revision": 5,
    "deliveryMode": "full",
    "record": "docs/teaching/math-foundations-reading-flow/skill-conformance-review/functional-analysis-rkhs.md",
    "content": {
        "status": "complete",
        "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "manuscript": "src/learn/data/topics/functional-analysis-rkhs.jsx",
        "visualSpecifications": "docs/teaching/math-foundations-reading-flow/functional-analysis-rkhs/design-r2.md",
        "files": {rel: digest(rel) for rel in FILES},
    },
    "implementation": {"status": "in-progress"},
    "nextAction": "Reviewer confirms skill-conformance corrections; coordinator integration.",
    "previousRevisions": earlier + [current],
}
out = pathlib.Path(__file__).with_name("ledger-row-proposal.json")
out.write_text(json.dumps(row, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("wrote", out, "previous revisions:", [r["revision"] for r in row["previousRevisions"]])
