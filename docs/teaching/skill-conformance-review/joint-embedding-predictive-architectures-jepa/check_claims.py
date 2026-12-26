"""python -B check_claims.py [page.txt] : lab models against the Python programs; saved outputs; with the page's text also every measured number.
Take the text from a wide window (check_page.mjs with 1280 16): on a phone the tables become cards, so take narrow text only with the card headings (dt) removed.
Every number is keyed with the words around it, and page_numbers.py checks the verdict words against the unrounded intervals. --slow also repeats context_share.py.
Reads the repository and writes nothing in it."""
import json, re, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True; sys.stdout.reconfigure(encoding="utf-8")
HERE = Path(__file__).resolve().parent; PAGE = next((Path(a).resolve() for a in sys.argv[1:] if a != "--slow"), None)
from page_numbers import CODE, ROOT, v
import numpy as np
run = lambda name, *a: subprocess.run([sys.executable, "-B", name, *a], cwd=CODE, capture_output=True, text=True, check=True).stdout
labs = json.loads(subprocess.run(["node", str(HERE / "check_labs.mjs")], capture_output=True, text=True, check=True).stdout)
hand, title = {}, None
text = run("under_the_cat.py")
for line in text.splitlines():
    if line.isupper(): title = "FOUR" in line
    q = re.match(r"  (narrow|wide) +(drawing|count of changes|one word for all) +best answer \[(.*)\], cost that remains (.*)", line)
    if q: hand[q[1], title, {"drawing": "drawing", "count of changes": "count", "one word for all": "word"}[q[2]]] = ([float(z) for z in q[3].split(",")], float(q[4]))
seen = 0
for cloth, four, asked, b in labs["hand"]:
    if asked == "both": continue
    a, left = hand[cloth, four, asked]; assert a == b["answer"] and left == b["left"], (cloth, four, asked); seen += 1
print("first lab against under_the_cat.py:", seen, "states equal")
rows = {(q[0], q[1]): [float(z) for z in q[2].split()] for q in re.findall(r"seen (\w+) +(drawing|count|one word) +([\d. ]+)", text)}; names = ["narrow, way 1", "narrow, way 2", "wide, way 1", "wide, way 2", "even grey"]
assert all(rows[s, {"word": "one word"}.get(k, k)][names.index(n)] == e for s, n, k, e in labs["energies"]); print("energy drawing: all", len(labs["energies"]), "costs equal")
import torch
from holes import choose, piece_shows_nothing
assert not labs["bad"]; worst = few = 0
for count, size, how, shown, many in labs["shares"]:
    order, asked = choose(6000, torch.Generator().manual_seed(count), how, blocks=count, area=(size, size))
    want = piece_shows_nothing(order, asked); worst = max(worst, abs(want - many) if 64 - asked.sum(1).max() >= 20 else 0); few = max(few, abs(shown - many))
print(f"second lab against holes.py: largest difference {worst:.3f} where 20 patches are always free; 400 drawings against 4,000: {few:.3f}")
for name in ("under_the_cat", "quilts", "holes", "report", "context_share"):
    if name != "context_share" or "--slow" in sys.argv:
        assert run(name + ".py") == (CODE / f"{name}.stdout.txt").read_text(encoding="utf8"), name; print(name + ".stdout.txt equals a new run")
print(subprocess.run([sys.executable, "-B", str(HERE / "make_results.py"), "--check"], capture_output=True, text=True, check=True).stdout.strip())
if not PAGE: raise SystemExit
page = re.sub(r"\s+", " ", PAGE.read_text(encoding="utf8").replace("\u00a0", " ")); missing = []
squeeze = lambda t: re.sub(r"\s+", "", t); tight = squeeze(page)
for key, value in v.items():
    if key.endswith("rows"):
        for q in re.findall(r"\[(.*?)\]", value): missing += [(key, q)] * ("".join(squeeze(z) for z in re.findall(r"'(.*?)'", q)) not in tight)
    elif squeeze(value) not in tight: missing.append((key, value))
print("measured numbers of the page:", len(v), "entries;", "missing:", missing or "none")
