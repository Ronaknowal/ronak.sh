"""python -B fill_outputs.py : puts the saved outputs into the @@PLACES@@ of the page (first fill only)."""
import os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
PUB, PAGE = os.path.join(ROOT, "public/learn-code/decision-transformer/"), os.path.join(ROOT, "src/learn/data/topics/decision-transformer.jsx")
read = lambda f: open(PUB + f, encoding="utf8").read().replace("\r", "").rstrip("\n")
page, ask = open(PAGE, encoding="utf8").read(), read("ask_table.stdout.txt")
part = lambda a, b: ask[ask.index(a):ask.index(b)].rstrip("\n")
for name, text in {"ASKTABLE": part("Asked, received", "\nWriters on"), "DTOUT": read("decision_transformer.stdout.txt"), "TORN": read("torn_pages.stdout.txt"),
                   "LIB": read("library_model.stdout.txt"), "HASTY": "highest 18\n[12.0, 18.0, 18.0]", "POSTER": part("The poster, asked", "\nAsk 21, steady")}.items():
    page = page.replace(f"@@{name}@@", text)
open(PAGE, "w", encoding="utf8", newline="\n").write(page); print("left:", re.findall("@@\\w+@@", page))
