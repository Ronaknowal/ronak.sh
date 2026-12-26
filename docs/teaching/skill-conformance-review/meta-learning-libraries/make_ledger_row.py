"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.
The revision is one above the row now in the ledger, and that row is kept unchanged in previousRevisions."""
import copy, datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/meta-libs-reading-flow/"
ID = "meta-learning-libraries"
paths = ["src/learn/data/topics/meta-libs.jsx"] + [LABS + n for n in ("MlibShared.jsx", "MlibFigures.jsx", "MlibLabs.jsx", "mlib-reader.css")]
paths += ["src/learn/data/mlib-model.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/meta-libs/**", recursive=True) if os.path.isfile(p) and "__pycache__" not in p.replace("\\", "/").split("/"))
current = json.load(open("docs/teaching/lesson-delivery-progress.json", encoding="utf8"))["topics"].get(ID)
earlier = []
if current:
    earlier = copy.deepcopy(current.get("previousRevisions", []))
    kept = {k: v for k, v in current.items() if k != "previousRevisions"}
    earlier.append(kept)
row = {"topicId": ID, "row": {
    "revision": (current["revision"] + 1) if current else 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "MlibFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Closure check of the round-1 corrections, then close implementation."}}
if earlier:
    row["row"]["previousRevisions"] = earlier
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files, revision", row["row"]["revision"])
