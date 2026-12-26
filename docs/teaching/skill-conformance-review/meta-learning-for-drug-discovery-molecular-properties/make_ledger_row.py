"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/molecule-meta-reading-flow/"
ID = "meta-learning-for-drug-discovery-molecular-properties"
paths = ["src/learn/data/topics/molecule-meta.jsx"] + [LABS + n for n in ("MmoShared.jsx", "MmoFigures.jsx", "mmo-reader.css")]
paths += ["src/learn/data/molecule-meta-results.js", "src/learn/data/molecule-meta-page-data.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/molecule-meta/**/*", recursive=True) if os.path.isfile(p))
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "MmoFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
