"""python -B practice_check.py : the numbers of the practice tasks, and its code as printed on the page."""
import os, re
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(HERE, "../../../../src/learn/data/topics/hierarchical-rl.jsx"), encoding="utf8").read()
has = lambda *ts: [print("NOT ON THE PAGE:", t) for t in ts if t not in page]
g = 0.9
two, four = [-sum(g ** i for i in range(k)) + g ** k * 6 for k in (2, 4)]
assert np.allclose([two, four, (two + four) / 2, -3 + g * 6], [2.96, 0.4976, 1.7288, 2.4])
has("= 2.96", "= 0.4976", "1.7288", "= 2.4 and")
assert np.isclose(1 + g * (0.75 * 4 + 0.25 * 6), 5.05); has("= 5.05")
ways = {"near": (2, 9), "far": (4, 5), "gap": (3, 4)}
doors = [ways["near"], ways["far"]]
assert min(map(sum, ways.values())) == 7 and min(map(sum, doors)) == 9 and sum(min(doors, key=lambda w: w[0])) == 11
for m, text in ((2, "0.290"), (4, "0.405")):
    assert f"{.12 * (1 + m) / (1 + .12 * m):.3f}" == text; has("= " + text)
for option, q in (("A", 5.0), ("B", 4.8)):
    print(option, [round(q - 5.0 + margin, 2) for margin in (0, 0.1, 0.5)])
code = dict(re.findall(r'<CodeBlock language="python" filename="([\w.]+)">\{`(.*?)`\}</CodeBlock>', page, re.S))
exec(compile(code["target_repaired.py"], "repaired", "exec"), {})
tests = code["target_repaired.py"][code["target_repaired.py"].index("row = dict"):].splitlines()
fails = 0
for line in (t for t in tests if t.startswith("assert")):
    try: exec(code["target.py"] + "\n" + "\n".join(tests[:2]) + "\n" + line, {})
    except AssertionError: fails += 1
iv = lambda a, b: tuple(round(a - b + z * (a * (100 - a) / 100 + b * (100 - b) / 100) ** 0.5) for z in (-1.96, 1.96))
print("task 7", [(a, b, iv(a, b)) for a, b in ((78, 74), (74, 31), (35, 31), (78, 40))])
has("78 − 74: −8 to 16", "74 − 31: 31 to 55", "35 − 31: −9 to 17", "78 − 40: 25 to 51")
gain = lambda n: (0.5 * 0.75 - 0.25 * 0.25) * n - 6
assert gain(40) == 6.5 and gain(20) > 0 > gain(19) and all(gain(n) > 0 for n in range(20, 200)); has("6.5 hours are left", "0.3125", "from 20 pieces on")
print("the faulty function fails", fails, "of 3 tests")
