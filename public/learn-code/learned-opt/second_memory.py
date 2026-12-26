"""The second memory as one more dial, on the tuning pianos of tuning.py; and the same freedom for the finished learned rules.

python second_memory.py home     writes runs/tune4_home.json. It starts from runs/tune_home.json, tries all neighbours of the best setting
with every second memory, and goes on until the best setting has scored neighbours on both sides in every dial.
python second_memory.py learned  second memory and an extra ratio for the finished rules, at home; writes runs/tune4_learned.json
"""
import json, sys, time
from itertools import product
import numpy as np
from rules import F, RULES, CosineAdam, NetworkRule, exam, logit
from tuning import PIANOS, USES, dials

SEEDS = (21, 22, 23, 24, 25)
STEPS, RATIOS = [round(.02 * 2 ** k, 6) for k in range(-3, 11)], [2. ** k for k in range(-4, 8)]
FIRST, SECOND = [0., .2, .5, .75, .9, .95, .975, .9875], [0., .25, .5, .7, .8, .9, .95, .99, .997, .999]
AXES, LIST = (STEPS, FIRST, RATIOS, SECOND), (.7, .8, .9, .95, .99, .997)


def four(step, memory, ratio, second): x = dials(step, memory, ratio); x[2] = logit(max(second, 1e-9)); return x


def near(axis, i): return [j for j in (i - 1, i, i + 1) if 0 <= j < len(axis)]


def tune(use):
    net, turns, loud, seed, _, _ = USES[use]; at = lambda axis, v: int(np.argmin([abs(a - v) for a in axis]))
    score = {(at(STEPS, s), at(FIRST, m), at(RATIOS, r), at(SECOND, .99)): e for s, m, r, e in json.load(open(f"runs/tune_{use.replace(' ', '_')}.json"))["scores"]}
    def run(todo):
        todo = [q for q in dict.fromkeys(todo) if q not in score]
        for i in range(0, len(todo), 32):
            part = todo[i:i + 32]; e = exam(CosineAdam(0, 4), np.array([four(*(a[j] for a, j in zip(AXES, q))) for q in part]), net, turns, seed, PIANOS, loud).mean(1); score.update(zip(part, e.tolist()))
        return len(todo)
    one, best = RATIOS.index(1.), {}; pick = lambda free: min((q for q in score if free or q[2] == one), key=score.get)
    for free in (False, True):
        s, m, r, _ = pick(free)
        run(product(near(STEPS, s), near(FIRST, m), near(RATIOS, r) if free else [r], [SECOND.index(b) for b in LIST]))
    while True:                     # both rivals share all scores
        new = 0
        for free in (False, True):
            q = pick(free); new += run([q[:k] + (j,) + q[k + 1:] for k in range(4) if free or k != 2 for j in near(AXES[k], q[k])])
        if not new: break
    return score, {"3 dials, second memory": pick(False), "4 dials": pick(True)}, sum(q[2] == one for q in score)


class Changed(NetworkRule):
    """The finished network rule, every block multiplied by a constant."""
    def __init__(self, factor=(1, 1, 1, 1)): super().__init__(); self.times = np.array(factor)
    def change(self, w, g, t, clock): return super().change(w, g, t, clock) * self.times[self.net.block].astype(F)


def ratio(r): return np.array([r ** .5, r ** .5, r ** -.5, r ** -.5])


def finished(name, seed, second=None):
    theta = np.load(f"runs/{name}_{seed}_100.npz")["theta"]
    if second is not None: theta = theta.copy(); theta[2] = logit(second)
    return theta


if __name__ == "__main__":
    for use in sys.argv[1:]:
        c = time.process_time()
        if use == "learned":
            net, turns, loud, seed, _, _ = USES["home"]; mean = lambda make, name, b=None: float(np.mean([exam(make(), finished(name, s, b), net, turns, seed, PIANOS)[0].mean() for s in SEEDS]))
            out = {name: {"as learned": mean(RULES[name], name), **{str(b): mean(RULES[name], name, b) for b in LIST}} for name in RULES}
            out["network, ratio"] = {str(r): mean(lambda: Changed(ratio(r)), "network") for r in (1, 1.5, 2, 3, 4, 6, 8)}
            json.dump(out, open("runs/tune4_learned.json", "w")); print({k: {a: round(10 ** e, 4) for a, e in v.items()} for k, v in out.items()})
        else:
            score, best, three = tune(use); value = lambda q: [a[j] for a, j in zip(AXES, q)]
            json.dump({"use": use, "best": {k: value(q) for k, q in best.items()}, "settings tried": {"3 dials, second memory": three, "4 dials": len(score)}, "scores": [[*value(q), round(e, 5)] for q, e in score.items()], "cpu": time.process_time() - c}, open(f"runs/tune4_{use.replace(' ', '_')}.json", "w"))
            print(use, {k: (value(q), round(10 ** score[q], 4)) for k, q in best.items()}, three, len(score), "settings")
        print(f"  {time.process_time() - c:.1f} s", flush=True)
