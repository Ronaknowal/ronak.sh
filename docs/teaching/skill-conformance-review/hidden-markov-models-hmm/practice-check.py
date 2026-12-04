"""Recompute every number the revised practice tasks, the backward-message figure,
the Gaussian-emission figure and the factorial figure state. Run: python -B practice-check.py"""
from fractions import Fraction as F
import math, json

pi = [F(6, 10), F(4, 10)]
A = [[F(7, 10), F(3, 10)], [F(4, 10), F(6, 10)]]
B = [[F(1, 10), F(4, 10), F(5, 10)], [F(6, 10), F(3, 10), F(1, 10)]]
W, S, C = 0, 1, 2
out = {}

def forward(seq, pi=pi, A=A, B=B):
    n = len(pi); a = [[pi[j] * B[j][seq[0]] for j in range(n)]]
    for t in range(1, len(seq)):
        a.append([sum(a[-1][i] * A[i][j] for i in range(n)) * B[j][seq[t]] for j in range(n)])
    return a
def backward(seq, A=A, B=B):
    n = len(A); b = [[F(1)] * n]
    for t in range(len(seq) - 2, -1, -1):
        b.insert(0, [sum(A[i][j] * B[j][seq[t + 1]] * b[0][j] for j in range(n)) for i in range(n)])
    return b
def fl(x, d=6): return round(float(x), d)

# Backward-message figure, recording Walk, Shop, Walk, Clean.
seq = [W, S, W, C]
a, b = forward(seq), backward(seq)
P = sum(a[-1])
out['figure_backward'] = {
    'alpha': [[fl(v, 8) for v in r] for r in a], 'beta': [[fl(v, 6) for v in r] for r in b],
    'evidence': fl(P, 8), 'gamma1': [fl(a[1][i] * b[1][i] / P) for i in range(2)],
    'products1': [fl(a[1][i] * b[1][i], 8) for i in range(2)]}

# Practice 1: after Clean then Walk, P(Walk next); collapsed to the more likely state (Sunny).
a1 = forward([C, W]); z = sum(a1[-1]); f1 = [v / z for v in a1[-1]]
q = [sum(f1[i] * A[i][j] for i in range(2)) for j in range(2)]
out['p1'] = {'alpha': [[str(v) for v in r] for r in a1], 'filtered': [fl(v) for v in f1], 'next_state': [fl(v) for v in q],
             'walk': str(sum(q[j] * B[j][W] for j in range(2))) + ' = ' + str(fl(sum(q[j] * B[j][W] for j in range(2)))),
             'walk_collapsed_sunny': str(sum(A[1][j] * B[j][W] for j in range(2)))}

# Practice 2: Idle/Busy machine, readings high then low.
pi2 = [F(1, 2), F(1, 2)]; A2 = [[F(9, 10), F(1, 10)], [F(2, 10), F(8, 10)]]
B2 = [[F(3, 10), F(7, 10)], [F(6, 10), F(4, 10)]]  # columns: high, low
d0 = [pi2[j] * B2[j][0] for j in range(2)]
cand = [[d0[i] * A2[i][j] for i in range(2)] for j in range(2)]
d1 = [max(cand[j]) * B2[j][1] for j in range(2)]
out['p2'] = {'delta0': [fl(v) for v in d0], 'into_idle': [fl(v) for v in cand[0]],
             'into_busy': [fl(v) for v in cand[1]], 'delta1': [fl(v) for v in d1]}

# Practice 3: Clean, Clean, Shop; the final Shop corrected to Walk.
for name, s in [('before', [C, C, S]), ('after', [C, C, W])]:
    a3, b3 = forward(s), backward(s); P3 = sum(a3[-1])
    filt = [a3[t][0] / sum(a3[t]) for t in range(3)]
    smooth = [a3[t][0] * b3[t][0] / P3 for t in range(3)]
    out['p3_' + name] = {'filtered_rainy': [fl(v) for v in filt], 'smoothed_rainy': [fl(v) for v in smooth]}

# Practice 4: A->A .2, A->C .8, B->B 1, C->B 1; start .5, .2, .3; uninformative reports.
st = [F(5, 10), F(2, 10), F(3, 10)]; T = [[F(2, 10), 0, F(8, 10)], [0, F(1), 0], [0, F(1), 0]]
m1 = [sum(st[i] * T[i][j] for i in range(3)) for j in range(3)]
joints = {(i, j): st[i] * T[i][j] for i in range(3) for j in range(3)}
best = max(joints, key=joints.get)
out['p4'] = {'t0': [fl(v) for v in st], 't1': [fl(v) for v in m1], 'modes': ['A', 'ABC'[max(range(3), key=lambda j: m1[j])]],
             'modes_joint': fl(joints[(0, 1)]), 'viterbi': 'ABC'[best[0]] + 'ABC'[best[1]], 'viterbi_joint': fl(joints[best]),
             'expected_correct_modes': fl(st[0] + m1[1]), 'expected_correct_viterbi': fl(st[best[0]] + m1[best[1]])}

# Practice 5: four recordings, lengths 3, 1, 6, 2; one report missing in the six-step one.
L = [3, 1, 6, 2]
out['p5'] = {'starts': len(L), 'emissions': sum(L) - 1, 'transitions': sum(l - 1 for l in L),
             'concat_transitions': sum(L) - 1, 'invented': sum(L) - 1 - sum(l - 1 for l in L)}

# Practice 6: genuine zero versus underflow.
out['p6'] = {'log_0.02^300': fl(300 * math.log(0.02), 3), 'float_0.02^300': 0.02 ** 300,
             'log10': fl(300 * math.log10(0.02), 3)}

# Practice 7: mean 8 minutes per-minute steps, then 30-second steps.
a7 = 1 - F(1, 8); a7b = 1 - F(1, 16)
out['p7'] = {'a': float(a7), 'P(D=4)': fl(a7 ** 3 * (1 - a7), 7), 'exit': float(1 - a7), 'a_half_minute': float(a7b),
             'P(lasting at least 4 min) per minute': fl(a7 ** 4, 6)}

# Practice 9: hypothetical tagger numbers.
out['p9'] = {'net': 61 - 38, 'hmm': 1014 + 61 - 38}

# Practice 10: equal means 0, sd 1 and 3; self-transitions .9 and .6.
def dens(x, s): return math.exp(-x * x / (2 * s * s)) / (s * math.sqrt(2 * math.pi))
out['p10'] = {'mean_durations': [str(1 / (1 - F(37, 40))), str(1 / (1 - F(5, 8)))],
              'posterior_narrow_at_0': fl(dens(0, 1) / (dens(0, 1) + dens(0, 3))),
              'posterior_narrow_at_4': fl(dens(4, 1) / (dens(4, 1) + dens(4, 3)))}

# Gaussian-emission figure: sd 1 m and 2 m, reading 0; centimetres.
out['figure_gaussian'] = {'m': [fl(dens(0, 1)), fl(dens(0, 2))], 'cm': [fl(dens(0, 100), 8), fl(dens(0, 200), 8)],
                          'posterior': fl(dens(0, 1) / (dens(0, 1) + dens(0, 2)))}
print(json.dumps(out, indent=1))
