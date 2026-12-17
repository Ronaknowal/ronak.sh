# Generates src/learn/data/small-lm-model.js from the shipped result files (no hand-copied numbers).
import json, math
from pathlib import Path
P = Path(r"C:\Personal Projects and files\Portfolio\Portfolio")
R = P / "public/learn-code/small-lm/results"
ev = json.loads((R / "eval/evaluation.json").read_text(encoding="utf-8"))
bl = json.loads((R / "baselines.json").read_text(encoding="utf-8"))
ts = json.loads((R / "train-summary.json").read_text(encoding="utf-8"))
rs = json.loads((R / "resume-results.json").read_text(encoding="utf-8"))
hf = (P / "public/learn-code/small-lm/hf_bridge.py.stdout.txt").read_text(encoding="utf-8").split("pretrained GPT-2")[1]
import re
gpt2_tokens = int(re.search(r"(\d+) targets \(GPT-2", hf).group(1))
gpt2_nats = float(re.search(r"([\d.]+) nats per token", hf).group(1))
gpt2_ppl = float(re.search(r"perplexity ([\d.]+)", hf).group(1))
gpt2_bpb = float(re.search(r"([\d.]+) bits per byte", hf).group(1))
loss = ts["train_loss"]
train_mean = [round(sum(loss[i:i+50]) / 50, 4) for i in range(0, len(loss), 50)]
lr = [ts["lr"][i] for i in range(0, len(ts["lr"]), 10)]
ref = rs["reference"]
branches = [{"restored": b["restored"], "diff": [round(a - r, 4) for a, r in zip(b["train_loss"], ref["train_loss"])],
             "lr": [round(x, 8) for x in b["lr"]], "first": b["first_differing_update"],
             "maxWeight": float(f"{b['max_weight_difference']:.3g}"), "tune": round(b["tune_bpb"], 4)} for b in rs["branches"]]
ex = ev["surprisal_excerpt"]
data = {
  "TEST": {k: round(v, 4) for k, v in ev["test_bpb"].items()},
  "TEST_BY_BOOK": ev["test_by_book"], "TUNE_SELECTED": round(ev["tune_bpb"], 4),
  "TEST_TARGETS": ev["test_targets"], "TEST_BYTES": ev["test_bytes"],
  "GPT2": {"tokens": gpt2_tokens, "natsPerToken": gpt2_nats, "perplexity": gpt2_ppl, "bpb": gpt2_bpb},
  "ORDERS": [{"order": int(o), "k": v["k"], "tune": round(v["tune_bpb"], 4)} for o, v in bl["orders"].items()],
  "UNIFORM_TUNE": round((19357 - 0) * math.log(257) / math.log(2) / 19321, 4),
  "CURVE": {"tune": {int(k): v for k, v in ts["tune_bpb"].items()}, "trainMean50": train_mean, "lr10": lr},
  "RESUME": {"refLr": [round(x, 8) for x in ref["lr"]], "refTune": ref["tune_bpb"], "branches": branches},
  "SAMPLES": [{"prompt": x["prompt"], "temperature": x["temperature"], "seed": x["seed"], "text": x["text"], "copied": x["longest_copied"]} for x in ev["samples"]],
  "EXCERPT": {"id": ex["id"], "text": ex["text"], "transformer": ex["transformer_nats"], "ngram": ex["ngram_nats"]},
}
js = "// Generated from public/learn-code/small-lm/results; do not edit by hand.\n"
for k, v in data.items():
    js += f"export const {k} = {json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n"
(P / "src/learn/data/small-lm-model.js").write_text(js, encoding="utf-8", newline="\n")
print(len(js), data["UNIFORM_TUNE"], data["GPT2"], len(ex["transformer_nats"]), len(ex["text"].encode()))
