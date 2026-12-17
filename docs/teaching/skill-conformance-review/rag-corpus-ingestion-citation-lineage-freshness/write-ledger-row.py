"""Write ledger-row-proposal.json with SHA-256 of the raw on-disk bytes of every file the lesson renders.

Run from the repository root: python -B docs/teaching/skill-conformance-review/rag-corpus-ingestion-citation-lineage-freshness/write-ledger-row.py
"""
import datetime
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[4]
folder = Path(__file__).resolve().parent
files = [
    "src/learn/data/topics/rag-ingestion.jsx",
    "src/learn/components/lesson-labs/RagIngestShared.jsx",
    "src/learn/components/lesson-labs/RagIngestDrawings.jsx",
    "src/learn/components/lesson-labs/RagIngestLabs.jsx",
    "src/learn/components/lesson-labs/rag-ingestion.css",
    "src/learn/data/rag-ingestion-models.js",
    "src/learn/data/rag-ingestion-data.js",
] + sorted(str(p.relative_to(root)).replace("\\", "/") for p in (root / "public/learn-code/rag-ingestion").iterdir() if p.is_file())
row = {
    "topicId": "rag-corpus-ingestion-citation-lineage-freshness",
    "row": {
        "revision": 1,
        "deliveryMode": "full",
        "record": "docs/teaching/skill-conformance-review/rag-corpus-ingestion-citation-lineage-freshness/review.md",
        "content": {
            "status": "complete",
            "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "manuscript": "src/learn/data/topics/rag-ingestion.jsx",
            "visualSpecifications": "src/learn/components/lesson-labs/RagIngestDrawings.jsx",
            "files": {f: hashlib.sha256((root / f).read_bytes()).hexdigest() for f in files},
        },
        "implementation": {"status": "in-progress"},
        "nextAction": "Independent review of the new lesson against review.md; then close implementation and add the topic to the deep-research registry.",
    },
}
(folder / "ledger-row-proposal.json").write_text(json.dumps(row, indent=2) + "\n", encoding="utf-8")
print(f"{len(files)} files hashed")
