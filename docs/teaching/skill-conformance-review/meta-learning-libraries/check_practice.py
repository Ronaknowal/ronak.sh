"""python -B check_practice.py : runs the code of practice 3 as printed, faulty and repaired, and works out practices 1 and 2."""
import copy, os, re, sys, time
begin = time.perf_counter()
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../..")
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/meta-libs"))
import torch
from five_checks import NOTICED, five_checks
from programs import farms, half, kitchen, network, outer_step

page = open(os.path.join(ROOT, "src/learn/data/topics/meta-libs.jsx"), encoding="utf-8").read()
code = re.search(r'filename="colleague.py">\{`(.*?)`\}', page, re.S).group(1)
one, two = re.search(r'filename="the two repaired lines">\{`(.*?)`\}', page, re.S).group(1).split("\n")
pick = lambda c, start: next(line for line in c.split("\n") if line.strip().startswith(start))
fix1 = code.replace(pick(code, "centre, spread"), "        " + one)
both = fix1.replace(pick(code, "total = total"), "        " + two)


def program(source):
    space = {}
    exec(source, space)

    def run(net, tasks):
        theta = [p for p in net.parameters()]
        guesses = []

        def predict(w, x):
            out = torch.tanh(x @ w[0].T + w[1]) @ w[2].T + w[3]
            guesses.append(out.detach().clone())
            return out
        loss = space["outer_loss"](theta, tasks, predict, 0.05)
        slope = torch.autograd.grad(loss, theta)
        return loss.item(), torch.cat([s.flatten() for s in slope]), guesses[1::2]
    return run


for name, source in (("as printed", code), ("first repair only", fix1), ("both repairs", both)):
    for n in (4, 8):
        base = network("plain", 3)
        r = five_checks(program(source), lambda: copy.deepcopy(base), farms(n, 300))
        print(f"{name:18s} {n} tasks", {k: round(v, 4) for k, v in r.items()}, "noticed:", [k for k in r if NOTICED[k](r[k])])

F = ((1, 1, 9), (2, 3, 5))
for m in ("right", "no create_graph", "scored on the trial", "written into the start"):
    net, t = kitchen(6, F)
    print(m, round(outer_step(net, t, m, alpha=.1, steps=1, miss=half)[1].item(), 6))
for judged in (1, 0):
    for record in (True, False):
        alpha, total = torch.tensor(.1, requires_grad=True), 0
        for a, b, c in ((2, 2, 8), (1, 2, 5)):
            w = torch.tensor(6., requires_grad=True)
            s, = torch.autograd.grad((w * a - a * c) ** 2 / 2, w, create_graph=record)
            x = b if judged else a
            total = total + ((w - alpha * s) * x - x * c) ** 2 / 4
        print("slope for alpha", "big pot" if judged else "trial pot", "recorded" if record else "not recorded", round(torch.autograd.grad(total, alpha)[0].item(), 6))
print(f"seconds {time.perf_counter() - begin:.1f}")
