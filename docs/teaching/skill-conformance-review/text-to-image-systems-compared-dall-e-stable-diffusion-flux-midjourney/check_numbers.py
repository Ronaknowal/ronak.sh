"""python -B check_numbers.py : programs give their stored output again, the page prints that output, and the page's JavaScript agrees with Python."""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/text-to-image-systems"); page = open(os.path.join(ROOT, "src/learn/data/topics/text-to-image-systems.jsx"), encoding="utf8").read()
bad = []
for name, args in {"usable_cost": [], "score_sheet": ["votes.csv"], "plan_size": [], "prompts_as_units": [], "library_check": [], "check_facts": ["2026-12-24"]}.items():
    now = subprocess.run([sys.executable, "-B", name + ".py", *args], cwd=CODE, capture_output=True, text=True, encoding="utf8").stdout
    kept = open(os.path.join(CODE, name + ".stdout.txt"), encoding="utf8").read()
    if now != kept: bad.append(name + ": stored output differs")
for name, text in re.findall(r'<Output file="([^"]+)">\{`(.*?)`\}</Output>', page, flags=re.S):
    if text.strip() != open(os.path.join(CODE, name), encoding="utf8").read().strip(): bad.append(name + ": page differs")
js = """import {wilson,usableCost,within,crossing,prices} from '%s';
const o={w:[],c:[],t:[],x:[]};for(let n=1;n<=90;n++)for(let k=0;k<=n;k++)o.w.push([k,n,...wilson(k,n)]);
for(let i=1;i<=20;i++)for(let s=0;s<=120;s+=10){o.c.push([i,s,usableCost(prices.cheap,i/20,s),usableCost(prices.dear,i/20,s)]);}
for(let i=1;i<=20;i++)for(let n=1;n<=8;n++)o.t.push([i,n,within(i/20,n)]);o.x=[crossing(.4,.8),crossing(.4,.9),crossing(.5,.5)];console.log(JSON.stringify(o))""" % ("file:///" + ROOT.replace("\\", "/").replace(" ", "%20") + "/src/learn/data/text-to-image-systems-models.js")
got = json.loads(subprocess.run(["node", "--input-type=module", "-e", js], capture_output=True, text=True).stdout)
sys.path.insert(0, CODE); sys.stdout, keep = open(os.devnull, "w"), sys.stdout
from score_sheet import wilson; from usable_cost import cost, within
sys.stdout = keep; near = lambda a, b: abs(a - b) < 1e-9
if not all(near(a, x) and near(b, y) for k, n, a, b in got["w"] for x, y in [wilson(k, n)]): bad.append("wilson")
if not all(near(a, cost(.02, i / 20, s)) and near(b, cost(.2, i / 20, s)) for i, s, a, b in got["c"]): bad.append("cost")
if not all(near(p, within(i / 20, n)) for i, n, p in got["t"]): bad.append("within")
if not (near(got["x"][0], 32) and got["x"][2] is None): bad.append("crossing")
print("crossing at 40/80 and 40/90:", got["x"][:2]); print("problems:", bad or "none")
