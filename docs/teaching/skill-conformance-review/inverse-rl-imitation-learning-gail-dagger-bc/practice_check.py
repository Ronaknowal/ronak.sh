"""python -B practice_check.py : the answers of the practice tasks, and tests of the faulty and the repaired function on the page."""
import os, re, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/imitation"))
from growth import cost, even
page = open(os.path.join(ROOT, "src/learn/data/topics/imitation.jsx"), encoding="utf8").read()
ok = lambda *texts: [print("  on the page:" if t in page else "  NOT ON THE PAGE:", t) for t in texts]
x = {T: (T * T * .004, cost(even(.004, T), 0), cost(even(.004, T), .25)) for T in (45, 90)}   # 0.004 and 0.25 lie between the steps of the lab's sliders
print("1:", x)
ok(f"= {x[45][0]:.1f}", f"to 45 is {x[45][1]:.2f}.", f"the sum is {x[45][2]:.2f}.", "(d) {:.1f}, {:.2f} and {:.2f}.".format(*x[90]), f"case (b) by {x[90][1] / x[45][1]:.1f} and case (c) by {x[90][2] / x[45][2]:.1f}")
sig = lambda x: 1 / (1 + np.exp(-x))
a = .2 - sig(0); b = a + .2 - sig(a)
print("4:", round(np.log(.25), 3), round(a, 3), round(sig(a), 3), round(b, 3))
for e, l in ((.24, .06), (.1, .3), (.1, .15), (.1, .1)):
    J = e / (e + l); print("5:", round(J, 3), np.round([np.log(J / (1 - J)), -np.log(1 - J), np.log(J)], 3))


class Tiny:                                   # places 0, 1, 2, ...; the walk ends at `end`, the limit cuts it
    def __init__(self, end, limit): self.end, self.limit = end, limit
    def reset(self, seed=None): self.s = self.t = 0; return 0, {}
    def step(self, a):
        self.s += 1; self.t += 1; end = self.s >= self.end
        return self.s, 0.0, end, not end and self.t >= self.limit, {}


def verdicts(code):
    space = {}; exec(code, space); f, out = space["dagger"], []
    expert, wrong = lambda s: "right", lambda notes: (lambda s: "wrong")
    _, notes, _ = f(Tiny(3, 9), expert, wrong, 7)
    out += [notes[:3] == [(0, "right"), (1, "right"), (2, "right")] and len(notes) > 3, all(m == "right" for _, m in notes), len(notes) == 7]
    _, _, walks = f(Tiny(99, 4), expert, wrong, 8)
    return out + [walks[0][1] is False]


for name in ("faulty_dagger.py", "repaired_dagger.py"):
    code = re.search(r'filename="' + name + r'">\{`(.*?)`\}', page, re.S).group(1)
    print("8:", name, "old notes kept, expert's move, budget in labels, cut is no end:", verdicts(code))
