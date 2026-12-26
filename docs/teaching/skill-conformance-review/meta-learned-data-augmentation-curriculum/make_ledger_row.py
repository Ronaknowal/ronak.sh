"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/learned-data-reading-flow/"
ID = "meta-learned-data-augmentation-curriculum"
paths = ["src/learn/data/topics/learned-data.jsx"] + [LABS + n for n in ("LdatShared.jsx", "LdatFigures.jsx", "LdatLabs.jsx", "place.js", "ldat-reader.css")]
paths += ["src/learn/data/learned-data-model.js", "src/learn/data/learned-data-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/learned-data/**/*", recursive=True) if os.path.isfile(p))
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "LdatFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
