"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
FLOW = "src/learn/components/lesson-labs/neurorepair-reading-flow/"
ID = "neural-development-injury-and-repair-as-engineering-constraints"
paths = ["src/learn/data/topics/neurorepair.jsx"] + [FLOW + n for n in ("RepairShared.jsx", "RepairFigures.jsx", "RepairLabs.jsx", "nrep-reader.css")]
paths += ["src/learn/data/neurorepair-sources.js", "src/learn/data/neurorepair-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/neurorepair/**/*", recursive=True) if os.path.isfile(p))
assert not any("__pycache__" in p for p in paths), "a cache lies in the public folder"
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": FLOW + "RepairFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent closure review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
