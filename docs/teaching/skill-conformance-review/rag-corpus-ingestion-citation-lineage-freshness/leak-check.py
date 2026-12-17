"""Practice leak check: answer and setup phrases of each practice task against the lesson body,
drawing and lab sources, lab data and every programme and saved output.

Run from the repository root: python -B docs/teaching/skill-conformance-review/rag-corpus-ingestion-citation-lineage-freshness/leak-check.py
Lab states are generated from rag-ingestion-data.js by the lab models, so a phrase absent from that
data, the models and the lab sources cannot appear in any lab state.
"""
import glob
from pathlib import Path

root = Path(__file__).resolve().parents[4]
topic = (root / "src/learn/data/topics/rag-ingestion.jsx").read_text(encoding="utf-8")
start, end = topic.index('data-lesson-ending="practice"'), topic.index('data-lesson-ending="further-learning"')
sources = {
    "body": topic[:start] + topic[end:],
    "labs": "".join((root / f).read_text(encoding="utf-8") for f in [
        "src/learn/components/lesson-labs/RagIngestLabs.jsx", "src/learn/components/lesson-labs/RagIngestDrawings.jsx",
        "src/learn/data/rag-ingestion-models.js", "src/learn/data/rag-ingestion-data.js"]),
    "programmes": "".join(Path(f).read_text(encoding="utf-8") for f in glob.glob(str(root / "public/learn-code/rag-ingestion/*"))),
}
PRACTICE = {
    1: ["Face masks", "leaflet", "visiting-hours", "positional", "leaflet#2", "5 chunks are embedded"],
    2: ["paralegal", "2, 5, 7", "rank 10", "27 candidates", "15%", "4 / 0.15"],
    3: ["airline", "baggage", "09:07", "09:15", "09:32", "25 stale minutes", "8 stale minutes", "55 minutes", "40 minutes"],
    4: ["refund", "7c1e", "a41f", "d09b", "212–268", "four-day-old", "seven days"],
    5: ["2026-11-02", "S3", "10 weeks", "1 embedded, 1 reused", "no longer permitted for this user"],
    6: ["tenants", "top 8", "prompt builder", "12 hours", "rebuilt from scratch every night"],
}
for task, phrases in PRACTICE.items():
    for p in phrases:
        hits = [name for name, text in sources.items() if p.lower() in text.lower()]
        print(f"practice {task}: {p!r:36s} {', '.join(hits) if hits else 'absent'}")
