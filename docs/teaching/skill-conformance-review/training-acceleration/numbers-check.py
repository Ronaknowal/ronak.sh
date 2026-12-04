"""Recompute every number the Training Acceleration lesson states, and check that no
practice answer is a reachable lab value. Run: python -B numbers-check.py"""
from fractions import Fraction as F
from itertools import product

checks = []


def check(name, got, want):
    checks.append((name, got == want, got, want))


# §1 step drawing: weights 4, moments 8, activations 12, input 0.5 at the end of forward.
check("peak GB", 4 + 8 + 12 + F(1, 2), F(49, 2))

# §2 accumulation example.
x, y, w, lr = [1, 2, 3, 4], [2, 0, 1, 3], F(1, 2), F(1, 10)
c = [(w * a - b) * a for a, b in zip(x, y)]
check("contributions", c, [F(-3, 2), 2, F(3, 2), -4])
g = sum(c) / 4
check("full gradient", g, F(-1, 2))
check("full step", w - lr * g, F(11, 20))
check("buffer after mb1", sum(c[:3]) / 4, F(1, 2))
check("buffer after mb2", sum(c[:3]) / 4 + c[3] / 4, F(-1, 2))
mm = (sum(c[:3]) / 3 + c[3]) / 2
check("mean of means", mm, F(-5, 3))
check("mean-of-means step", w - lr * mm, F(2, 3))
check("mb1 wrong add", (sum(c[:3]) / 3) / 2, F(1, 3))

# §3 data parallel: worker 0 rows 1-2, worker 1 rows 3-4, local denominator 2.
w0 = [c[0] / 2, c[0] / 2 + c[1] / 2]
w1 = [c[2] / 2, c[2] / 2 + c[3] / 2]
check("worker buffers", (w0, w1), ([F(-3, 4), F(1, 4)], [F(3, 4), F(-5, 4)]))
check("all-reduce average", (w0[1] + w1[1]) / 2, F(-1, 2))
check("unequal local means", (sum(c[:3]) / 3, c[3]), (F(2, 3), -4))
check("unequal average", (sum(c[:3]) / 3 + c[3]) / 2, F(-5, 3))
check("global sum / count", (sum(c[:3]) + c[3]) / 4, F(-1, 2))

# §4 checkpointing counts: 3 block inputs, 2 interiors per block.
check("ordinary saved", 3 + 3 * 2, 9)
check("checkpoint peak", 3 + 2, 5)


def per_worker(params, workers, stage, activations, w_bytes=4, g_bytes=4, o_bytes=8):
    return (params * w_bytes / (workers if stage >= 3 else 1)
            + params * g_bytes / (workers if stage >= 2 else 1)
            + params * o_bytes / (workers if stage >= 1 else 1)
            + activations)


# §4 ZeRO figure (no activations) and lab statements (8 GB activations, 16 GB device).
check("ZeRO figure", [per_worker(F(1), 4, s, 0) for s in range(4)], [16, 10, 7, 4])
check("lab replicated", per_worker(F(1), 4, 0, 8), 24)
check("lab recompute only", per_worker(F(1), 4, 0, 4), 20)
check("lab ZeRO1", per_worker(F(1), 4, 1, 8), 18)
check("lab ZeRO2", per_worker(F(1), 4, 2, 8), 15)
check("lab ZeRO1+recompute", per_worker(F(1), 4, 1, 4), 14)

# Practice 1: five readings, split 2 + 2 + 1.
px, py = [2, 1, 1, 3, 2], [1, 2, 0, 1, 3]
pc = [(0 * a - b) * a for a, b in zip(px, py)]
check("practice contributions", pc, [-2, -2, 0, -3, -6])
pg = F(sum(pc), 5)
check("practice gradient", pg, F(-13, 5))
check("practice step", 0 - lr * pg, F(13, 50))
chunks = [pc[0:2], pc[2:4], pc[4:5]]
pmm = sum(F(sum(ch), len(ch)) for ch in chunks) / 3
check("practice chunk means", [F(sum(ch), len(ch)) for ch in chunks], [-2, F(-3, 2), -6])
check("practice mean of means", pmm, F(-19, 6))
check("practice wrong step", 0 - lr * pmm, F(19, 60))

# Practice 2: 2.5 B parameters, 2 + 2 + 12 bytes, 4 GPUs, 5.5 GB activations, 24 GB devices.
P, A = F(5, 2), F(11, 2)
mixed = [per_worker(P, 4, s, A, 2, 2, 12) for s in range(4)]
check("practice memory", mixed, [F(91, 2), 23, F(77, 4), F(31, 2)])
check("practice stage1+recompute", per_worker(P, 4, 1, A / 2, 2, 2, 12), F(81, 4))

# Leak check: no practice answer appears as a lab total, gradient or next weight.
lab_totals = {per_worker(F(1), W, s, act) for W in range(1, 9) for s in range(4) for act in (8, 4)}
practice_memory = set(mixed) | {per_worker(P, 4, 1, A / 2, 2, 2, 12)}
check("memory practice answers unreachable in lab", sorted(lab_totals & practice_memory), [])
lab_values = set()
for wt in [F(k, 10) for k in range(-10, 21)]:
    cc = [(wt * a - b) * a for a, b in zip(x, y)]
    for m in (1, 2, 3, 4):
        groups = [cc[i:i + m] for i in range(0, 4, m)]
        corr = sum(cc) / 4
        wrong = sum(F(sum(gr), len(gr)) for gr in groups) / len(groups)
        lab_values |= {corr, wrong, wt - lr * corr, wt - lr * wrong}
practice_accumulation = {pg, 0 - lr * pg, pmm, 0 - lr * pmm}
check("accumulation practice answers unreachable in lab", sorted(lab_values & practice_accumulation), [])

for name, ok, got, want in checks:
    print(("ok  " if ok else "FAIL") + f" {name}: {got}" + ("" if ok else f" (want {want})"))
print("all ok" if all(ok for _, ok, _, _ in checks) else "FAILURES")
