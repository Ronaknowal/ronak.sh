"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk, as the next revision of the ledger row."""
import copy, datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/table-reader-reading-flow/"
ID = "transformer-based-meta-learners-tnp-in-context-learners"
current = json.load(open("docs/teaching/lesson-delivery-progress.json", encoding="utf8"))
current = next(v[ID] for v in (current, *[x for x in current.values() if isinstance(x, dict)]) if isinstance(v, dict) and ID in v)
paths = ["src/learn/data/topics/table-reader.jsx"] + [LABS + n for n in ("TrdShared.jsx", "TrdFigures.jsx", "TrdLabs.jsx", "table-reader.css")]
paths += ["src/learn/data/table-reader-model.js", "src/learn/data/table-reader-results.js", "src/learn/data/table-reader-network.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/table-reader/**/*", recursive=True) if os.path.isfile(p) and "__pycache__" not in p)
previous = copy.deepcopy(current.get("previousRevisions", []))
earlier = {k: v for k, v in current.items() if k != "previousRevisions"}
row = {"topicId": ID, "row": {
    "revision": current["revision"] + 1, "deliveryMode": current["deliveryMode"], "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "TrdFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Re-review round 2 of the corrections (re-review round 1: five blocking items and seven minors), then close implementation.",
    "previousRevisions": previous + [earlier]}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files, revision", row["row"]["revision"])
