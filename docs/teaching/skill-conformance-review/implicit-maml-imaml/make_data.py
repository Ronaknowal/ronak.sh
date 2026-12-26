"""python -B make_data.py [--check] : numbers of the drawings, read from the saved program outputs."""
import json, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P, OUT = "public/learn-code/implicit-maml/", "src/learn/data/imaml-results.js"
read = lambda f: open(P + f + ".stdout.txt", encoding="utf-8").read()


def linear():
    text = read("linear_world")
    parts = text.split("median error against ")[1:]
    table = lambda part: {m[1].strip(): [float(v) for v in m[2].split()] for m in re.finditer(r"^(\D*?\d* ?rounds|walk back|first-order|solved)\s+((?:\d\.\d+\s*){7})$", part, re.M)}
    return {"steps": [int(v) for v in re.search(r"^steps (.*)$", text, re.M)[1].split()], "balance": table(parts[0]), "walk": table(parts[1])}


def cost():
    out = {}
    for block in read("cost").strip().split("\n\n"):
        points, steps, walk = map(int, re.match(r"(\d+) examples, (\d+) steps; the walk alone takes (\d+) ms", block).groups())
        out[points, steps] = {"walk": walk, **{m[1].strip(): (int(m[2]), int(m[3])) for m in re.finditer(r"^  (.{17})\s*(\d+) copies\s+(\d+) ms", block, re.M)}}
    return out


if __name__ == "__main__":
    c, walks = cost(), (20, 100, 400)
    copies = {"steps": walks, **{name: {way: [c[n, s][way][0] for s in walks] for way in c[10, 20] if way != "walk"} for name, n in (("few", 10), ("many", 1000))}}
    text = ("/* Written by make_data.py from the saved outputs of linear_world.py and cost.py. */\n"
            f"export const ERRORS = {json.dumps(linear())};\nexport const COPIES = {json.dumps(copies)};\n")
    if "--check" in sys.argv:
        assert open(OUT, encoding="utf-8").read() == text, "the page's data differ from the outputs"
        print("data module agrees with the outputs")
    else:
        open(OUT, "w", encoding="utf-8", newline="\n").write(text)
        print(text)
