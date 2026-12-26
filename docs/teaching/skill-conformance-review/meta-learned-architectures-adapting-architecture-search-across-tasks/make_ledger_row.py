"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/arch-meta-reading-flow/"
ID = "meta-learned-architectures-adapting-architecture-search-across-tasks"
paths = ["src/learn/data/topics/arch-meta.jsx"] + [LABS + n for n in ("ArmtShared.jsx", "ArmtFigures.jsx", "ArmtLabs.jsx", "armt-reader.css")]
paths += ["src/learn/data/arch-meta-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/arch-meta/**/*", recursive=True) if os.path.isfile(p))
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "ArmtFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."},
    "catalogue": {"prerequisiteIds": ["meta-learning-problem-formulation", "cross-validation-hyperparameter-tuning", "regularization-l1-l2-elastic-net-dropout"],
                  "readTime": "~45 min read + programs and practice", "status": "published"}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
