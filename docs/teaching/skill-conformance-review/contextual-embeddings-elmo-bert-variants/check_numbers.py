"""python -B check_numbers.py (from the repository root): the page against the programs' saved results."""
import hashlib, json, re
from pathlib import Path
C = Path("public/learn-code/contextual-embeddings")
page = Path("src/learn/data/topics/contextual-embeddings.jsx").read_text(encoding="utf8")
for f in sorted(C.glob("*.stdout.txt")):
    assert f.read_text(encoding="utf8").rstrip() in page, f
js = {k: json.loads(v) for k, v in re.findall(r"^export const (\w+) = (.*);$", Path("src/learn/data/contextual-embeddings-results.js").read_text(encoding="utf8"), re.M)}
sense, crowd, probe = (json.loads((C / f"{n}-results.json").read_text(encoding="utf8")) for n in ("sense", "crowding", "probe"))
assert [js["senseCurve"]["plain"], js["senseCurve"]["crossed"], js["senseCurve"]["entry"]] == [*sense["bert"], sense["bert_entry"]]
for n, m in (("bert", "bert-base-uncased"), ("gpt", "gpt2")):
    assert all(abs(a["raw"] - b["raw"]) < 1e-4 for a, b in zip(js["crowdRows"][n], crowd[m]))
assert all(abs(a["seen"] - b["seen"]) < 0.01 and abs(a["control"] - b["control"]) < 0.01 for a, b in zip(js["probeRows"]["rows"], probe["rows"]))
assert hashlib.sha256((C / "senses.txt").read_bytes()).hexdigest().startswith("e98d4683aa07")
texts = [l.split("|")[3] for l in (C / "senses.txt").read_text(encoding="utf8").splitlines()]
assert sorted(texts) == sorted(t for w in js["senseLab"]["words"].values() for t in w["texts"])
print("page outputs, drawings, lab sentences and sentence file agree with the saved results")
