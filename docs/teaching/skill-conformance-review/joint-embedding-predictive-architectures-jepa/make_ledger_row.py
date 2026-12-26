"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.
The proposal is the next revision of the current ledger row, which is kept unchanged in previousRevisions."""
import copy, datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/jepa-reading-flow/"
ID = "joint-embedding-predictive-architectures-jepa"
current = json.load(open("docs/teaching/lesson-delivery-progress.json", encoding="utf8"))["topics"][ID]
paths = ["src/learn/data/topics/jepa.jsx"] + [LABS + n for n in ("JepaShared.jsx", "JepaFigures.jsx", "JepaLabs.jsx", "jepa-reader.css")]
paths += ["src/learn/data/jepa-model.js", "src/learn/data/jepa-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/jepa/**/*", recursive=True) if os.path.isfile(p))
earlier = copy.deepcopy(current.get("previousRevisions", [])); previous = {k: v for k, v in current.items() if k != "previousRevisions"}
row = {"topicId": ID, "row": {
    "revision": current["revision"] + 1, "deliveryMode": current.get("deliveryMode", "full"), "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "JepaFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Closure recheck of the re-review corrections (hand-made rule in both forms, keyed checker, provenance wording), then close implementation.",
    "previousRevisions": earlier + [previous]}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files; revision", row["row"]["revision"])
