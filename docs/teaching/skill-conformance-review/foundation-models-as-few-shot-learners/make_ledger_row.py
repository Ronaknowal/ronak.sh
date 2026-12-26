"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.

Content files only. The check scripts and the rendered text beside this file
are evidence and are not listed.
"""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/fm-fewshot-reading-flow/"
ID = "foundation-models-as-few-shot-learners"
paths = ["src/learn/data/topics/fm-fewshot.jsx"] + [LABS + n for n in ("FmfShared.jsx", "FmfFigures.jsx", "FmfLabs.jsx", "fmf-reader.css")]
paths += ["src/learn/data/fm-fewshot-model.js", "src/learn/data/fm-fewshot-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/fm-fewshot/**/*", recursive=True)
                if os.path.isfile(p) and "__pycache__" not in p)
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "FmfFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
