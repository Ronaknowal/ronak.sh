"""python -B make_results.py : writes src/learn/data/decision-transformer-results.js from the saved runs."""
import glob, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
PUB = os.path.join(ROOT, "public/learn-code/decision-transformer"); os.chdir(PUB); sys.path.insert(0, PUB)
import compare as c
runs = c.load(); r3 = lambda x: round(x, 3)
curves, received, untrained = {}, {}, {}
for name, rows in runs.items():
    curves[name] = [dict(highest=r["highest"], five=r["highest_on_five"], lucky=r["lucky_pages"], asked=r["asked"],
                         gotNumber=r3(r["arms"]["number network"]["received"]), gotPast=r3(r["arms"]["transformer"]["received"]),
                         number=[r3(v) for v in r["arms"]["number network"]["curve"]], past=[r3(v) for v in r["arms"]["transformer"]["curve"]]) for r in rows]
    received[name] = {arm: [r3(r["arms"][arm]["received"]) for r in rows] for arm in c.PLAN[name][0]}
    untrained[name] = {arm: r3(sum(r["arms"][arm]["untrained"] for r in rows) / len(rows)) for arm in c.PLAN[name][0]}
shares = {s: [r3(r["other_shares"][s]) for r in runs["lucky-whole"]] for s in ("0.05", "0.2", "0.4")}
text = "/* Written by make_results.py from public/learn-code/decision-transformer/runs. Do not edit. */\n"
for key, value in (("ASKS", c.ASKS), ("curves", curves), ("received", received), ("untrained", untrained), ("otherShares", shares), ("settings", json.load(open("runs/settings.json")))):
    text += f"export const {key} = {json.dumps(value)};\n"
open(os.path.join(ROOT, "src/learn/data/decision-transformer-results.js"), "w", encoding="utf8", newline="\n").write(text)
print({k: len(v) for k, v in runs.items()})
