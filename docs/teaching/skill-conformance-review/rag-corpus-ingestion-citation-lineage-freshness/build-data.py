"""Copy the programmes' saved results into the data module the lesson's drawings read.

Run from the repository root: python -B docs/teaching/skill-conformance-review/rag-corpus-ingestion-citation-lineage-freshness/build-data.py
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[4]
code = root / "public" / "learn-code" / "rag-ingestion"
lineage = json.loads((code / "lineage.json").read_text(encoding="utf-8"))
scores = json.loads((code / "scores.json").read_text(encoding="utf-8"))
source = json.loads((code / "kestrel_source.json").read_text(encoding="utf-8"))
data = {"lineage": lineage, "scores": scores, "questions": source["questions"], "users": source["users"]}
out = root / "src" / "learn" / "data" / "rag-ingestion-data.js"
out.write_text("// Saved results of ingest_and_update.py and permission_filter.py (public/learn-code/rag-ingestion).\n"
               "// Regenerate with build-data.py in the topic's review folder; do not edit by hand.\n"
               f"export const RAG_INGEST = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n",
               encoding="utf-8", newline="\n")
print(f"wrote {out.relative_to(root)} ({out.stat().st_size} bytes)")
