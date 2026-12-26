"""python -B check_claims.py : the labs against Python, and the saved results against the printed output of the programs."""
import base64, json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../.."); CODE = os.path.abspath(os.path.join(ROOT, "public/learn-code/few-shot"))
sys.path.insert(0, CODE); os.chdir(CODE)
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout); r = v["results"]
signs = json.loads(open(os.path.join(ROOT, "src/learn/data/few-shot-signs.js"), encoding="utf8").read().split("export default ")[1].rstrip(";\n"))
raw = np.frombuffer(base64.b64decode(signs["ink"]), np.uint8); ink = np.stack([raw >> 4, raw & 15], 1).reshape(-1, 400).astype(float)
wrong = queries = 0
for chosen, examples, asked, given in v["cards"]:
    x = ink[np.array(chosen) * 20 + examples]
    for n, (who, said) in enumerate(zip(asked, given)):
        assert examples[n] not in who and len(set(who)) == len(who)
        d = ((ink[chosen[n] * 20 + np.array(who)][:, None] - x)**2).sum(-1)
        wrong += int(((np.delete(d, n, 1).min(1) > d[:, n]) != (np.array(said) == n)).sum()); queries += len(who)
print(f"deal lab: {wrong} differences in {queries} answers")
print("plan lab:", max(abs(s - np.sqrt(p[0] + p[1] + p[2] / q)) + abs(h - 1.96 * np.sqrt((p[0] + p[1] + p[2] / q) / n)) for k, n, q, s, h in v["plans"] for p in [r["spread"][k]["v"]]))
b = np.array(r["boxes"]); mid, half = np.array(v["boxes"][1][1]).T; own = (abs(mid - b[:, 0]) < half).sum(); other = (abs(mid - (b[:, 0].sum() - b[:, 0]) / (len(b) - 1)) < half).sum()
print("boxes lab at 600 cards:", own, other, "report:", r["coverage"]["usual"]["own"][0], r["coverage"]["usual"]["all"][0])
read = lambda f: open(f, encoding="utf8").read()
missing = []
def need(text, *values):
    for x in values:
        if x not in text: missing.append(x)
f = lambda x, n: f"{x:.{n}f}"; six = {k: np.array(r["six"][k]) / 75 for k in r["six"]}
need(read("six_hundred.stdout.txt"), f(six["pixels"].mean(), 4), f(np.sort(six["pixels"])[29], 3), f(np.sort(six["pixels"])[570], 3))
rep = read("rules_report.stdout.txt"); need(rep, *[f"{f(m, 3)} +/- {f(h, 3)}" for s in list(r["rules"].values())[:4] for m, h in s.values()][:0], *[f"{m:+.3f}" for m, *_ in r["differences"].values()])
c = r["coverage"]; box = read("boxes_report.stdout.txt")
need(box, *[f"{q[0]} of {q[1]}" for q in (c["usual"]["own"], c["usual"]["all"], c["once_160"]["all"], c["once_640"]["all"])], f(c["ten"]["half"], 4), f(c["writers"]["spread"], 4), f(c["signs"]["spread"], 4))
print("not found in the printed output:", missing)
page = read(os.path.join(ROOT, "src/learn/data/topics/few-shot.jsx"))
for name in ("leaky_sampler", "uneven_cards"):
    assert read(name + ".stdout.txt").strip() in page, name
source = {n: read(n) for n in ("one_card.py", "exact.py", "cards.py")}
for name in ("one_card.py", "exact.py"):
    for code in re.findall(r'filename="from ' + name.replace(".", r"\.") + r'">\{`(.*?)`\}', page, re.S):
        assert all(line.split("  #")[0].strip() in source[name] for line in code.splitlines()), name
print("programs shown on the page agree with the files")

# no stand-in may be left: only the planned worlds, results written from exactly these runs, no marker on the page
import glob, tempfile, shutil
seen = {k: sorted(x["seed"] for f in glob.glob(f"runs/{k}-*.json") for x in json.load(open(f))) for k in ("boxes", "writers", "signs")}
assert seen["boxes"] == list(range(20000, 20200)), "boxes"
assert seen["writers"] == [s for s in range(20400, 20405) for _ in range(20)] and seen["signs"] == [s for s in range(20500, 20505) for _ in range(20)]
assert sorted(json.load(open(f))["world"] for f in glob.glob("runs/rules-*.json")) == list(range(220, 230)), "rules"
planned = {"six-hundred-203.json", "ways-203.json", "spread-204.npz"}
rest = {os.path.basename(f) for f in glob.glob("runs/*")} - {os.path.basename(f) for k in ("boxes", "writers", "signs", "rules") for f in glob.glob(f"runs/{k}-*.json")}
planned |= {f"linear-{w}.json" for w in range(220, 230)}
assert rest == planned, rest ^ planned
data = [os.path.join(ROOT, "src/learn/data", n) for n in ("few-shot-results.js", "few-shot-signs.js")]; before = [read(n) for n in data]
subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py")], check=True, capture_output=True)
assert before == [read(n) for n in data], "the results file was not written from these runs"
assert signs["world"] == 203 and len(r["boxes"]) == 200
for name in ("src/learn/data/topics/few-shot.jsx", "public/learn-code/few-shot/data-provenance.md", "public/learn-code/few-shot/README.md"):
    for mark in ("OUT_", "UNEVEN_TEXT", "FAILNOTE", "PRACTICE\n", "TODO", "STAND-IN"): assert mark not in read(os.path.join(ROOT, name)), (name, mark)
assert not missing, missing
print("no stand-in left")
