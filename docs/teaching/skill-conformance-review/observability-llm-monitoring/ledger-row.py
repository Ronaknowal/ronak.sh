"""Write ledger-row-proposal.json: SHA-256 of the raw on-disk bytes of every file the lesson renders."""
import datetime
import hashlib
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
TOPIC = "observability-llm-monitoring"
FILES = [
    "src/learn/data/topics/observability-llm.jsx",
    "src/learn/components/lesson-labs/ObservabilityShared.jsx",
    "src/learn/components/lesson-labs/ObservabilityDrawings.jsx",
    "src/learn/components/lesson-labs/ObservabilityLabs.jsx",
    "src/learn/components/lesson-labs/observability.css",
    "src/learn/data/llm-observability-models.js",
    "src/learn/data/llm-observability-data.js",
]
code = os.path.join(ROOT, "public", "learn-code", "llm-observability")
for dirpath, _, names in os.walk(code):
    for n in sorted(names):
        FILES.append(os.path.relpath(os.path.join(dirpath, n), ROOT).replace("\\", "/"))


def sha(rel):
    with open(os.path.join(ROOT, rel), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


row = {
    "topicId": TOPIC,
    "row": {
        "revision": 1,
        "deliveryMode": "full",
        "record": f"docs/teaching/skill-conformance-review/{TOPIC}/review.md",
        "content": {
            "status": "complete",
            "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "manuscript": FILES[0],
            "visualSpecifications": FILES[2],
            "files": {f: sha(f) for f in FILES},
        },
        "implementation": {"status": "in-progress"},
        "nextAction": "Independent review of the rewritten lesson against review.md Corrections; then close implementation.",
    },
}
out = os.path.join(os.path.dirname(__file__), "ledger-row-proposal.json")
with open(out, "w", encoding="utf-8", newline="\n") as f:
    json.dump(row, f, indent=1)
    f.write("\n")
print(len(FILES), "files hashed")
