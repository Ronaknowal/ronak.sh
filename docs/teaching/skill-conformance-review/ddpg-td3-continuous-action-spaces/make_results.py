"""python -B make_results.py : writes src/learn/data/ddpg-td3-results.js from the programs and the saved runs."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/ddpg-td3"))
import compare as c
import greenhouse as g
short = lambda v: [round(float(x), 3) for x in v]
delay = {k: short(g.delay_runs(*a)[:41]) for k, a in dict(every=(.05,), second=(.05, 2), half=(.025,), fifth=(.05, 5)).items()}
runs = {grp: {arm: dict(final=short(c.final(r["evaluation"])), level=short(c.final(r["level"])), added=short(c.final(r["added"])),
                        evaluation=[short(x) for x in r["evaluation"]]) for arm, r in c.named(grp).items()}
        for grp in ("blur0", "blur1", "blur2", "pendulum")}
with open(os.path.join(ROOT, "src/learn/data/ddpg-td3-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Results of the programs in public/learn-code/ddpg-td3/.\n\n"
            "// greenhouse.py, delay_runs with actor step 0.05: k after each critic update, from 0 to 40.\n"
            f"export const delayPaths = {json.dumps(delay)};\n\n"
            "// runs/*.json: for each world and arm, one number for each run (mean of the last two checks), and the return at every check.\n"
            f"export const runs = {json.dumps(runs)};\n")
print({k: {a: len(v["final"]) for a, v in w.items()} for k, w in runs.items()})
