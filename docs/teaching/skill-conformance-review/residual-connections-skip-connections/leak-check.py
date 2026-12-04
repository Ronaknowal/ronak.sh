"""Practice-leak check for residual-connections-skip-connections.

Enumerates every reachable state of the lesson's numeric labs (every slider step and choice,
mirroring src/learn/data/residual-connections-model.js and residual-buildup-model.js), collects
every printed quantity, and reports any that equals a distinctive practice answer or setup value.
Also scans the lesson source outside the practice section, and the program output shown on the
page, for answer and setup phrases.

Run: python -B leak-check.py   (exit status 1 when a leak is found)
"""
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/residual-connections-skip-connections.jsx'
LABS = ROOT / 'src/learn/components/lesson-labs/ResidualConnectionsLabs.jsx'


def grid(lo, hi, step):
    n = round((hi - lo) / step)
    return [round(lo + i * step, 10) for i in range(n + 1)]


printed = []  # (value, where)


def add(where, *values):
    for value in values:
        if isinstance(value, (list, tuple)):
            add(where, *value)
        elif value is not None and math.isfinite(value):
            printed.append((float(value), where))


# Depth lab: slope -2..1 step 0.05, 1..20 blocks.
for a in grid(-2, 1, 0.05):
    for n in range(1, 21):
        m = 1 + a
        add(f'depth a={a} n={n}', m, [m ** k for k in range(n + 1)])
# Stack figure: slope -1.5..1.5 step 0.05, skips on/off, three blocks.
for a in grid(-1.5, 1.5, 0.05):
    for lam in (1, 0):
        m = lam + a
        values = [1.0]
        for _ in range(3):
            values.append(m * values[-1])
        add(f'stack a={a} skips={lam}', m, values, [a * v for v in values[:3]], [m ** (3 - k) for k in range(4)], m ** 3)
# Lambda figure: lambda 0..1.5 step 0.05, zero branches.
for lam in grid(0, 1.5, 0.05):
    add(f'lambda {lam}', lam, [lam ** k for k in range(4)], lam ** 3)
# Euler lab: step 0..3 step 0.05, ten steps, with the exact solution.
for dt in grid(0, 3, 0.05):
    add(f'euler {dt}', 1 - dt, [(1 - dt) ** k for k in range(11)], [math.exp(-dt * k) for k in range(11)], 10 * dt)
# Correction lab: rate 0..0.2 step 0.01, up to ten steps.
for rate in grid(0, 0.2, 0.01):
    W = [[0.1, 0.2], [0, -0.5]]
    x, t = [2, -1], [1, 0]
    for step in range(11):
        corr = [W[i][0] * x[0] + W[i][1] * x[1] for i in range(2)]
        y = [x[i] + corr[i] for i in range(2)]
        g = [y[i] - t[i] for i in range(2)]
        grad = [[g[i] * x[j] for j in range(2)] for i in range(2)]
        add(f'correction rate={rate} step={step}', W, corr, y, 0.5 * sum(v * v for v in g), grad)
        if rate == 0:
            break
        W = [[W[i][j] - rate * grad[i][j] for j in range(2)] for i in range(2)]
# Gate lab: alpha -1..1, first correction -1..1 (step 0.05), scalar or per-feature gate.
for alpha in grid(-1, 1, 0.05):
    for c in grid(-1, 1, 0.05):
        for kind in ('scalar', 'channel'):
            x, F = [1, 2], [c, 0.7]
            y = [x[i] + alpha * F[i] for i in range(2)]
            fg = [y[i] * F[i] for i in range(2)]
            sg = fg if kind == 'channel' else sum(fg)
            nxt = [alpha - 0.1 * v for v in fg] if kind == 'channel' else alpha - 0.1 * sg
            bg = [[alpha * y[i] * x[j] for j in range(2)] for i in range(2)]
            ny = [x[i] + (nxt[i] if kind == 'channel' else nxt) * F[i] for i in range(2)]
            add(f'gate a={alpha} c={c} {kind}', y, sg, nxt, bg, 0.5 * sum(v * v for v in y), 0.5 * sum(v * v for v in ny))
# Order lab: three placements, common shift -3..3 step 0.25.
for shift in grid(-3, 3, 0.25):
    x = [-2 + shift, 1 + shift]
    relu = [max(0, v) for v in x]
    mean = sum(x) / 2
    cen = [v - mean for v in x]
    var = sum(v * v for v in cen) / 2
    sd = math.sqrt(var + 1e-5)
    add(f'order shift={shift}', x, relu, [v / sd for v in cen])
# Projection lab and fixed figures.
for row in ([1, 1], [0, 0], [1, -1]):
    P = [[1, 0], [0, 1], row]
    skip = [P[i][0] * 2 + P[i][1] * -1 for i in range(3)]
    for corr in ([0.1, -0.2, 0.3], [0.5, 0.5, 0.5]):
        add(f'projection {row}', skip, [skip[i] + corr[i] for i in range(3)], [sum(P[i][j] * (i + 1) for i in range(3)) for j in range(2)])
add('zero-branch figure', [1, 2], [[1, 2], [2, 4]], 2.5)
add('highway', 0.7311, 0.2689, 1.4621, 1.7311, 0.1966, 1.9277, 0.1192, 1.1192)

# Distinctive practice answers (values with at least four significant digits; short decimals such as
# 0.375 or 1.9 occur by coincidence in unrelated lab states and are checked as setups below).
answers = {
    'P2': [0.024816, 2.658444, 0.015634, 0.009849],
    'P9': [1.104081, 1.762342, 2.48832e-5],
}
leaks = []
for practice, values in answers.items():
    for target in values:
        for value, where in printed:
            if abs(abs(value) - target) <= 1e-6 * target:
                leaks.append(f'{practice}: {target} printed in {where}')
                break

# Setups. P2's per-block factors 0.63 and 1.13 need slopes -0.37 and 0.13, off the 0.05 slope grid.
# P9 needs lambda = 0.9 with a nonzero branch: the lambda figure fixes the branch at 0, and the depth and
# stack labs fix lambda at 1. P4's gradients are matrices: compare whole matrices with every lab matrix.
slopes = grid(-2, 1, 0.05)
if any(abs(a + 0.37) < 1e-9 or abs(a - 0.13) < 1e-9 or abs(a - 0.12) < 1e-9 for a in slopes):
    leaks.append('a slope lab reaches a P2 or P9 slope')
p4 = [[[1, 3], [3, 9]], [[0.5, 1.5], [1.5, 4.5]], [[0.375, 1.125], [0.875, 2.625]]]
matrices = []
for rate in grid(0, 0.2, 0.01):
    W = [[0.1, 0.2], [0, -0.5]]
    for step in range(11):
        corr = [W[i][0] * 2 + W[i][1] * -1 for i in range(2)]
        g = [2 + corr[0] - 1, -1 + corr[1]]
        grad = [[g[i] * x for x in (2, -1)] for i in range(2)]
        matrices += [W, grad]
        W = [[W[i][j] - rate * grad[i][j] for j in range(2)] for i in range(2)]
for alpha in grid(-1, 1, 0.05):
    for c in grid(-1, 1, 0.05):
        y = [1 + alpha * c, 2 + alpha * 0.7]
        matrices.append([[alpha * y[i] * x for x in (1, 2)] for i in range(2)])
matrices += [[[1, 2], [2, 4]], [[0, 0], [0, 0]], [[2, -1], [-1, 0.5]]]
for m in matrices:
    for target in p4:
        if all(abs(m[i][j] - target[i][j]) < 1e-9 for i in range(2) for j in range(2)):
            leaks.append(f'P4 matrix {target} reachable in a lab')

# Phrases outside the practice section.
source = TOPIC.read_text(encoding='utf-8')
body = source[:source.index('data-lesson-ending="practice"')]
phrases = ['0.63', '1.13', '0.024816', '2.658444', '0.015634', '0.009849', '1.02', '1.104081', '1.762342', '2.48832',
           '0.375', '1.125', '0.875', '2.625', 'GELU', 'sigmoid(W', 'x=[1,3]', '[1,3]', '70/120', '115/120', 'fine-tune',
           'lambda=0.9', 'λ = 0.9', 'diag(-0.37', '-0.37', 'fine-tun', 'pruned', '-4x', '1-4', 'W_1=0']
for phrase in phrases:
    if phrase in body:
        leaks.append(f'phrase {phrase!r} in the lesson body')
labs = LABS.read_text(encoding='utf-8')
output = labs[labs.index('const programOutput'):labs.index('export function ResidualProgram')]
for phrase in phrases:
    if phrase in output:
        leaks.append(f'phrase {phrase!r} in the program output')

print(f'{len(printed)} printed quantities and {len(matrices)} lab matrices checked')
for leak in leaks:
    print('LEAK', leak)
print('no leaks' if not leaks else f'{len(leaks)} leaks')
sys.exit(1 if leaks else 0)
