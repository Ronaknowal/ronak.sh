"""Write src/learn/data/syntactic-parsing-results.js from the saved run. Run from the repository root."""
import json, pathlib, re
here = pathlib.Path(__file__).parent
runs = json.loads((here / "evidence/parser_results.json").read_text())
log = (here / "evidence/train_parsers-output.txt").read_text()
rule = {}
for name in ("test", "unseen"):
    u, a, n = re.search(rf"baseline, {name}: UAS ([\d.]+), attachment (\d+)/(\d+)", log).groups()
    rule[name] = dict(uas=float(u), attachment=round(100 * int(a) / int(n), 1))
rows = [dict(name="usual distance", kind="rule", **rule)]
for r in runs:
    kind = "graph" if r["parser"] == "BiaffineParser" else "transition"
    rows.append(dict(name=f"{kind} parser, seed {r['seed']}", kind=kind, **{k: dict(uas=r[k]["uas"], attachment=round(100 * r[k]["attachment"][0] / r[k]["attachment"][1], 1)) for k in ("test", "unseen")}))
body = ",\n".join("  " + json.dumps(r) for r in rows)
pathlib.Path("src/learn/data/syntactic-parsing-results.js").write_text("/* Percent right in each run, from the output of train_parsers.py. */\nexport const parserRuns = [\n" + body + ",\n];\n", newline="\n")
