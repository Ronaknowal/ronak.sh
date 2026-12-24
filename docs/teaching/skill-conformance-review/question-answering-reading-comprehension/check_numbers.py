"""python -B check_numbers.py : page, saved outputs, page model and Python agree."""
import json, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = "public/learn-code/question-answering/"
sys.path.insert(0, P)
from archive import PASSAGES
from score_answers import exact, token_f1
page = open("src/learn/data/topics/question-answering.jsx", encoding="utf8").read()
# 1. code quoted on the page is in the programs
for name, body in re.findall(r'filename="from (\w+\.py)">\{`(.*?)`\}', page, re.S):
    source = open(P + name, encoding="utf8").read(); body = body.replace("\\`", "`")
    lines = [l.strip() for l in body.split("\n") if l.strip()]
    print("quoted code", name, all(l in source for l in lines), [l for l in lines if l not in source])
# 2. fast programs print their stored output again
for name in ("archive.py", "score_answers.py", "archive_two.py"):
    got = subprocess.run([sys.executable, "-B", name], cwd=P, capture_output=True, encoding="utf8", env={**os.environ, "PYTHONUTF8": "1"}).stdout
    print("output", name, got.split() == open(P + name + ".stdout.txt", encoding="utf8").read().split())
# 3. page model equals Python
pairs = [("31 metres", "it is 31 metres tall"), ("31 metres", "about 100 feet"), ("nineteen years", "ninety years"), ("paid by the council", "not paid by the council"),
         ("Peter Lisle and Noor Haddad", "Noor Haddad and Peter Lisle"), ("the Pellow Company", "Pellow Company"), ("", ""), ("", "x"), ("a boat boat", "boat"), ("don't", "dont")]
js = "import('./src/learn/data/question-answering-model.js').then(m=>console.log(JSON.stringify({l:m.lighthouse,s:%s.map(([a,g])=>{const r=m.score(a,g);return [r.exact,r.f1]})})))" % json.dumps(pairs)
out = json.loads(subprocess.run(["node", "-e", js], capture_output=True, encoding="utf8").stdout)
print("lighthouse text", out["l"] == PASSAGES["lighthouse"][1])
print("scores", all(bool(e) == bool(exact(g, [a])) and abs(f - token_f1(g, [a])) < 1e-9 for (a, g), (e, f) in zip(pairs, out["s"])))
# 4. numbers in the drawings equal the outputs
r = open("src/learn/data/question-answering-results.js", encoding="utf8").read()
sh = open(P + "shortcuts.py.stdout.txt", encoding="utf8").read()
h, a = sh.split("archive: 46 questions")
for part, text in (("headline", h), ("archive", a)):
    row = r[r.index(part + ": {"):]; drawn = sorted(int(x) for g in re.findall(r"right: \[([\d, ]+)\]", row)[:5] for x in g.split(","))
    print("shares", part, drawn == sorted(int(x) for x in re.findall(r"^  (?:rule|reader|same).*? {2,}(\d+)  \d\.\d{3}$", text, re.M)))
m = json.loads(re.search(r"margins = (.*?);\n", r)[1])
for k, v in m["bins"].items(): print("bins", k, {a: sum(b) for a, b in v.items()})
# 5. repairs: saved answers graded again, printed table, drawing, and the hash in the plan
import hashlib
from repairs import WAYS
short = [("rule", "rule")] + [(w, w) for w in WAYS]
for part, file, out, args in (("repairs", "first_answers.json", "repairs.py.stdout.txt", "archive.json"), ("second", "second_answers.json", "repairs.second.stdout.txt", "archive_two.json")):
    rows = json.load(open(P + file, encoding="utf8"))["answerable"]
    count = [[sum(bool(exact(x["rule"], x["accepted"])) for x in rows)]] + [[sum(bool(exact(x["reader"][s][w], x["accepted"])) for x in rows) for s in range(3)] for w in WAYS]
    text = open(P + out, encoding="utf8").read().split("headline test")[0]
    printed = [[int(x) for x in re.findall(r"(\d+) \(\d+\)", l)] for l in text.split("\n") if re.match(r"  (rule, name|reader, )", l)]
    row = r[r.index(part + ": {"):]; drawn = [[int(x) for x in g.split(",")] for g in re.findall(r"right: \[([\d, ]+)\]", row)[:5]]
    print("repairs", part, count == printed == drawn, count)
print("plan names the archive", hashlib.sha256(open(P + "archive_two.json", "rb").read()).hexdigest() in open(P + "second_test_plan.md", encoding="utf8").read())
