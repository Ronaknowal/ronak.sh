"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.
The current ledger row is kept unchanged in previousRevisions and the revision goes up by one."""
import datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/learned-loss-reading-flow/"
ID = "meta-learned-loss-functions-regularizers"
paths = ["src/learn/data/topics/learned-loss.jsx"] + [LABS + n for n in ("MlossShared.jsx", "MlossFigures.jsx", "MlossLabs.jsx", "mloss-reader.css")]
paths += ["src/learn/data/learned-loss-model.js", "src/learn/data/learned-loss-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/learned-loss/**/*", recursive=True) if os.path.isfile(p))
current = json.load(open("docs/teaching/lesson-delivery-progress.json", encoding="utf8"))["topics"][ID]
earlier = current.get("previousRevisions", [])
kept = {k: v for k, v in current.items() if k != "previousRevisions"}
row = {"topicId": ID, "row": {
    "revision": current["revision"] + 1, "deliveryMode": current["deliveryMode"], "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "MlossFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Re-review round 2 of the corrections (re-review round 1: seven blocking items, the process-word item and four minors), then close implementation.",
    "previousRevisions": earlier + [kept]}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files; revision", row["row"]["revision"])
