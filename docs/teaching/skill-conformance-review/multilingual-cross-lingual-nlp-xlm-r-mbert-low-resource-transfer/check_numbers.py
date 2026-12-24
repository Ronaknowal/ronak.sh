"""Every number with one decimal in the result paragraphs must stand in known_words-table.txt (or be a listed exception)."""
import os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open("src/learn/data/topics/multilingual-nlp.jsx", encoding="utf-8").read()
table = set(re.findall(r"\d+\.\d", open("public/learn-code/multilingual-nlp/known_words-table.txt").read()))
def part(a, b): return page[page.index(a):page.index(b)]
text = (part("The texts are short news items", "Step 2: what fixes the points in mBERT and XLM-R?\"}</H3>").split("<Output")[0]
        + part("Take the lab of section 4 again", "That is the twin. Real models") + part("Back to the constructed twin", "Stopping is also a result"))
print("not in the table:", sorted({n for n in re.findall(r"\d+\.\d", text)} - table))
out = re.findall(r"<Output file=\"known_words.py[^>]*>\{`(.*?)`\}", page, re.S)
full = open("public/learn-code/multilingual-nlp/known_words-table.txt").read()
print("outputs are parts of the file:", [o in full for o in out])

# What the browser SHOWS (evidence/displayed.json, made by check_displayed.mjs) against the same table, as text.
import json
here = "docs/teaching/skill-conformance-review/multilingual-cross-lingual-nlp-xlm-r-mbert-low-resource-transfer/"
shown = json.load(open(here + "evidence/displayed.json", encoding="utf-8"))
row, lead = {}, {}
for l in full.splitlines():
    m = re.match(r"(\S.*?)\s+([\d.]+)   splits +([\d.]+) to +([\d.]+)$", l)
    if m: row[m[1]] = m.groups()[1:]
    m = re.match(r"(real|random) +(\d+) articles +(\d+) pairs +([+-][\d.]+)", l)
    if m: lead[f"{m[1]}|{m[2]}|{m[3]}"] = m[4]
bad, seen = [], 0
def same(text, key, i=0, table=row):
    global seen; seen += 1
    want = table[key] if table is lead else row[key][i]
    if text != want: bad.append((key, i, text, want))
names = ["real|30000", "real|5000", "real|1000", "random|30000"]
for s in shown["pairs"]:
    c, n = names[s["kind"]], s["n"]
    m = re.search(r"rotation gets (\d+\.\d)% \(single splits (\d+\.\d) to (\d+\.\d)\)", s["readout"])
    for i in range(3): same(m[i + 1], f"rotation|{c}|{n}", i)
    if n:
        m = re.search(r"listed words alone get (\d+\.\d)%, so the rotation is (\d+\.\d) points (ahead|behind)", s["readout"])
        same(m[1], f"listed|{c}|{n}"); same(("+" if m[3] == "ahead" else "-") + m[2], f"{c}|{n}", table=lead)
    for p, a, b in re.findall(r"(\d+) pairs: rotation (\d+\.\d)(?:, listed words (\d+\.\d))?", s["label"]):
        same(a, f"rotation|{c}|{p}")
        if b: same(b, f"listed|{c}|{p}")
for p, a, b in re.findall(r"(\d+) percent wrong: rotation (\d+\.\d), listed words (\d+\.\d)", shown["wrong"]): same(a, f"wrong|rotation|{p}"); same(b, f"wrong|listed|{p}")
for n, a, b in re.findall(r"(\d+): together (\d+\.\d), alone (\d+\.\d|not possible)", shown["labels"]):
    same(a, f"both|{n}" if n != "0" else "rotation|real|30000|100")
    if n != "0": same(b, f"labels|{n}")
for cells in shown["labelTable"]:
    n = cells[0].replace(",", ""); same(cells[1], f"both|{n}" if n != "0" else "rotation|real|30000|100")
    if n != "0": same(cells[2], f"labels|{n}")
for f in shown["floors"]: same(f, "most common topic")
print(seen, "displayed values, different:", bad)
