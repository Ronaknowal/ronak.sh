"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.
The revision is one above the row now in the ledger, and that row is kept unchanged in previousRevisions."""
import copy, datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/belief-rl-reading-flow/"
ID = "meta-rl-pearl-varibad-context-based-adaptation"
paths = ["src/learn/data/topics/belief-rl.jsx"] + [LABS + n for n in ("BrlShared.jsx", "BrlFigures.jsx", "BrlLabs.jsx", "belief-rl-reader.css")]
paths += ["src/learn/data/belief-rl-model.js", "src/learn/data/belief-rl-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/belief-rl/**/*", recursive=True) if os.path.isfile(p) and "__pycache__" not in p)
current = json.load(open("docs/teaching/lesson-delivery-progress.json", encoding="utf8"))["topics"].get(ID)
earlier = []
if current:
    earlier = copy.deepcopy(current.get("previousRevisions", []))
    earlier.append({k: v for k, v in current.items() if k != "previousRevisions"})
row = {"topicId": ID, "row": {
    "revision": (current["revision"] + 1) if current else 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "BrlFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Closure check of the re-review round-1 corrections, then close implementation."}}
if earlier:
    row["row"]["previousRevisions"] = earlier
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files, revision", row["row"]["revision"])
