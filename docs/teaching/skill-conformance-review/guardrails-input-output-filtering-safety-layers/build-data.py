"""Write src/learn/data/guardrails-data.js from the saved programme outputs.

Run from the repository root: python -B docs/teaching/skill-conformance-review/guardrails-input-output-filtering-safety-layers/build-data.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
CODE = ROOT / "public/learn-code/guardrails"
scores = json.loads((CODE / "injection_scores.json").read_text(encoding="utf-8"))
pii = json.loads((CODE / "pii_spans.json").read_text(encoding="utf-8"))

data = {
    "scores": [[r["category"], r["label"], r["score"], int(r["signature"])] for r in scores],
    "pii": pii,
}
out = ROOT / "src/learn/data/guardrails-data.js"
out.write_text("// Generated from the saved outputs in public/learn-code/guardrails/\n"
               "// (injection_scores.json, pii_spans.json). Do not edit by hand.\n"
               "export const GUARD_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
               encoding="utf-8", newline="\n")
print(f"wrote {out.relative_to(ROOT)}: {len(scores)} scores, {len(pii)} PII messages")
