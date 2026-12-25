"""python -B make_results.py : writes src/learn/data/sac-results.js from the saved fresh runs.
Row 16's runs (DDPG, TD3 at blur 1) are read from public/learn-code/ddpg-td3/runs/."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/sac"))
import compare as c
first = sys.argv[1] if len(sys.argv) > 1 else "1000"
short = lambda v: [round(float(x), 3) for x in v]
pick = lambda r: dict(final=short(c.final(r["evaluation"])), added=short(c.final(r["added"])), level=short(c.final(r["level"])))
out = {f"{g} x{t:g} {temp}": pick(r) for (g, t, temp, step), r in c.load(first).items()}
other = os.path.join(ROOT, "public/learn-code/ddpg-td3/runs")
for arm, name in (("DDPG", "blur1-ddpg-0.001-1000-10.json"), ("TD3", "blur1-td3-0.0001-1000-10.json"), ("TD3 0.003", "blur1-td3-0.003-1000-10.json")):
    r = json.load(open(os.path.join(other, name), encoding="utf8"))
    assert r["seeds"] == list(range(1000, 1010))
    out["rooms1 " + arm] = pick(r)
with open(os.path.join(ROOT, "src/learn/data/sac-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Results of public/learn-code/sac/compare.py and, for DDPG and TD3, of public/learn-code/ddpg-td3/compare.py:\n"
            "// one number for each run, the mean of the last two checks.\n"
            f"export const runs = {json.dumps(out)};\n")
print({k: len(v["final"]) for k, v in out.items()})
