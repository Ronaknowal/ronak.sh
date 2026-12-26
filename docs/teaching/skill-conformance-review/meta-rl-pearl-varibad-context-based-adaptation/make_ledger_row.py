"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/belief-rl-reading-flow/"
ID = "meta-rl-pearl-varibad-context-based-adaptation"
paths = ["src/learn/data/topics/belief-rl.jsx"] + [LABS + n for n in ("BrlShared.jsx", "BrlFigures.jsx", "BrlLabs.jsx", "belief-rl-reader.css")]
paths += ["src/learn/data/belief-rl-model.js", "src/learn/data/belief-rl-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/belief-rl/**/*", recursive=True) if os.path.isfile(p) and "__pycache__" not in p)
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "BrlFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
