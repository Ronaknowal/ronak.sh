"""python -B check_practice.py : recomputes every practice answer; code tasks are read from the page source and run."""
import contextlib, io, os, re
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(HERE, "../../../../src/learn/data/topics/meta-split.jsx"), encoding="utf8").read()
code = {name: text for name, text in re.findall(r'filename="([\w ]+\.py)">\{`(.*?)`\}', page, re.S)}

past = np.array([[[0, 0], [6, 2]], [[4, 3], [10, 1]]], float)         # Eva, Finn: pitch +6, length +-2
W = ((past - past.mean(1, keepdims=True)) ** 2).mean((0, 1)); assert list(W) == [9, 1]
for name, q in (("Finn", (6, 0)), ("stranger", (0, 2))):
    d = lambda c, s: float((((np.array(q) - c) ** 2) / s).sum())
    print("2", name, "plain", d((0, 0), np.ones(2)), d((6, 1), np.ones(2)), "ruler", d((0, 0), W), d((6, 1), W))

species, recordist = [m.ravel() for m in np.meshgrid(np.arange(24), np.arange(15), indexing="ij")]
genus = species // 3; g = np.digitize(genus, [4, 6]); r = np.digitize(recordist, [9, 11])
print("3", [int(((g == k) & (r == k)).sum()) for k in range(3)], "unused", int((g != r).sum()), (g != r).mean())


def run(text):
    out = io.StringIO()
    with contextlib.redirect_stdout(out): exec(text, {})
    return out.getvalue().strip()


faulty = code["turned.py"]; print("4 faulty  ", run(faulty))
repaired = code["turned_repaired.py"]; tail = faulty[faulty.index("past, exam ="):]
print("4 repaired", run("import numpy as np\n" + repaired + "\n" + tail))
print("7", run(code["judge.py"]))
try: run(code["judge.py"] + "\njudge(past, exam, ['pen'])")
except ValueError as e: print("7 refuses:", e)
