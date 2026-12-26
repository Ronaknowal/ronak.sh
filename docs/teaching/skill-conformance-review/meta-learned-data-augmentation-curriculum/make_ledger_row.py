"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.
The row is the current ledger row's revision + 1; the current row is kept unchanged in previousRevisions."""
import copy, datetime, glob, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/learned-data-reading-flow/"
ID = "meta-learned-data-augmentation-curriculum"
paths = ["src/learn/data/topics/learned-data.jsx"] + [LABS + n for n in ("LdatShared.jsx", "LdatFigures.jsx", "LdatLabs.jsx", "place.js", "ldat-reader.css")]
paths += ["src/learn/data/learned-data-model.js", "src/learn/data/learned-data-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/learned-data/**/*", recursive=True) if os.path.isfile(p))
ledger = json.load(open("docs/teaching/lesson-delivery-progress.json", encoding="utf8"))
def find(o):
    if isinstance(o, dict):
        if ID in o and isinstance(o[ID], dict) and "revision" in o[ID]: return o[ID]
        for v in o.values():
            r = find(v)
            if r is not None: return r
    return None
current = find(ledger)
previous = [copy.deepcopy(r) for r in current.get("previousRevisions", [])]
kept = {k: v for k, v in current.items() if k != "previousRevisions"}
row = {"topicId": ID, "row": {
    "revision": current["revision"] + 1, "deliveryMode": "full", "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "LdatFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent recheck of the corrections after re-review round 1, then close implementation.",
    "previousRevisions": previous + [kept]}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files; revision", row["row"]["revision"])
