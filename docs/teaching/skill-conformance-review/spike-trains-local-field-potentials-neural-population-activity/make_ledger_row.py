"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/spiketrains-reading-flow/"
ID = "spike-trains-local-field-potentials-neural-population-activity"
paths = ["src/learn/data/topics/spike-trains.jsx"] + [LABS + n for n in ("StrShared.jsx", "StrFigures.jsx", "StrLabs.jsx", "str-reader.css")]
paths += ["src/learn/data/spike-trains-model.js", "src/learn/data/spike-trains-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/spike-trains/**/*", recursive=True) if os.path.isfile(p))
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "StrFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
