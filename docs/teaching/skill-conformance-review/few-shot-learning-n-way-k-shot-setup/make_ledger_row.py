"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/few-shot-reading-flow/"
ID = "few-shot-learning-n-way-k-shot-setup"
paths = ["src/learn/data/topics/few-shot.jsx"] + [LABS + n for n in ("FslShared.jsx", "FslFigures.jsx", "FslLabs.jsx", "fsl-reader.css")]
paths += ["src/learn/data/few-shot-model.js", "src/learn/data/few-shot-results.js", "src/learn/data/few-shot-signs.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/few-shot/**/*", recursive=True) if os.path.isfile(p))
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "FslFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
