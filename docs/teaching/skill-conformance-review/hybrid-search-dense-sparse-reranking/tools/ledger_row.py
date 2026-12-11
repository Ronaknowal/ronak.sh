"""Author tool: write ledger-row-proposal.json with SHA-256 of the raw on-disk bytes
of every lesson source file the topic renders. Run with python -B from the repo root."""
import datetime
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
HERE = Path(__file__).resolve().parents[1]
FILES = [
    "src/learn/data/topics/hybrid-search.jsx",
    "src/learn/components/lesson-labs/HybridSearchShared.jsx",
    "src/learn/components/lesson-labs/HybridSearchDrawings.jsx",
    "src/learn/components/lesson-labs/HybridSearchLabs.jsx",
    "src/learn/components/lesson-labs/HybridSearchTables.jsx",
    "src/learn/components/lesson-labs/hybrid-search-flow.css",
    "src/learn/data/hybrid-search-data.js",
] + sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "public/learn-code/hybrid-search").rglob("*")
           if p.is_file() and "__pycache__" not in p.parts)

row = {
    "topicId": "hybrid-search-dense-sparse-reranking",
    "row": {
        "revision": 1,
        "deliveryMode": "full",
        "record": "docs/teaching/skill-conformance-review/hybrid-search-dense-sparse-reranking/research-record.md",
        "content": {
            "status": "complete",
            "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "manuscript": "src/learn/data/topics/hybrid-search.jsx",
            "visualSpecifications": "src/learn/components/lesson-labs/HybridSearchDrawings.jsx",
            "files": {f: hashlib.sha256((ROOT / f).read_bytes()).hexdigest() for f in FILES},
        },
        "implementation": {"status": "in-progress"},
        "nextAction": "Independent closure review of the full rewrite (review.md Corrections); then integration.",
    },
}
(HERE / "ledger-row-proposal.json").write_text(json.dumps(row, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(len(FILES), "files hashed")
