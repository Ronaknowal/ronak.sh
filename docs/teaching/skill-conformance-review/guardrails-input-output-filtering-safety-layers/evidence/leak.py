"""Search every practice answer and distinctive setup phrase in the lesson body (practice
removed, drawing text included), every swept lab state and every bundle file.

Run after check.cjs ... sweep has written body-<w>.txt and states-<w>.json:
python -B leak.py
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
BUNDLE = HERE.parents[4] / "public/learn-code/guardrails"
PRACTICE = {
    1: ["0.8157", "0.3522", "0.1627", "0.2487", "0.2373", "0.4138", "clinician", "FPR 0.21", "FNR 0.03", "1/51", "0.0196"],
    2: ["2,000,000", "2000000", "1 in 2,500", "29,988", "30,756", "691.2", "1,499.4", "0.316", "0.864", "messaging app"],
    3: ["Northwind", "create_purchase_order", "purchasing assistant", "400 units", "white-on-white"],
    4: ["add_canary", "token_hex", "leaked(", "per deployment", "per session", "attributable"],
    5: ["651.7", "652", "0.3944", "0.3928", "Portuguese", "0.89"],
    6: ["X4829173", "Ana Costa", "BK-2291", "TP1350", "read_booking", "+351", "351912345678", "travel"],
    7: ["0.355", "banking assistant", "40 tokens per second", "80 ms", "four groups of four"],
    8: ["shoot", "courier will", "violence list", "ten minutes away"],
}

sources = {}
for f in sorted(HERE.glob("body-*.txt")):
    sources[f.name] = f.read_text(encoding="utf-8")
for f in sorted(HERE.glob("states-*.json")):
    sources[f.name] = "\n".join(json.loads(f.read_text(encoding="utf-8")))
for f in sorted(BUNDLE.iterdir()):
    sources["bundle/" + f.name] = f.read_text(encoding="utf-8", errors="replace")

hits = []
for task, phrases in PRACTICE.items():
    for p in phrases:
        for name, text in sources.items():
            if p.lower() in text.lower():
                i = text.lower().index(p.lower())
                hits.append({"practice": task, "phrase": p, "where": name, "context": text[max(0, i - 40):i + 40]})
print(f"{len(sources)} sources, {sum(len(v) for v in PRACTICE.values())} phrases, {len(hits)} hits")
for h in hits:
    print(f"  practice {h['practice']} {h['phrase']!r} in {h['where']}: ...{h['context']!r}...")
(HERE / "leak.json").write_text(json.dumps(hits, indent=1), encoding="utf-8")
