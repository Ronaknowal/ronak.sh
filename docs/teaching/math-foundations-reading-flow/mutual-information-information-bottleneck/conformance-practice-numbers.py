"""Recompute every number in the rewritten practice tasks 1, 2, 4, 6, 7, 8, 9, 13
and 15 (skill-conformance corrections, 2026-10-20). Run from the repository root:
    python -B docs/teaching/math-foundations-reading-flow/mutual-information-information-bottleneck/conformance-practice-numbers.py
Writes conformance-practice-numbers.json beside this file (the leak checker reads it)."""
import csv, json, math, pathlib
from collections import Counter

here = pathlib.Path(__file__).resolve().parent
root = here.parents[3]
L2 = math.log2


def H(ps):
    return -math.fsum(p * L2(p) for p in ps if p > 0)


def H2(p):
    return H([p, 1 - p])


def mi(joint):
    px = [math.fsum(r) for r in joint]
    py = [math.fsum(r[j] for r in joint) for j in range(len(joint[0]))]
    return math.fsum(p * (L2(p) - L2(px[i]) - L2(py[j])) for i, r in enumerate(joint) for j, p in enumerate(r) if p > 0)


def cond_entropy(joint):
    return math.fsum(math.fsum(r) * H([p / math.fsum(r) for p in r]) for r in joint if math.fsum(r) > 0)


out = {}
r6 = lambda v: round(v, 6)

# P1: three sensor modes, joint rows; masses .5, .3, .2
J1 = [[.35, .15], [.045, .255], [.09, .11]]
px = [math.fsum(r) for r in J1]
py = [math.fsum(r[j] for r in J1) for j in range(2)]
rowH = [H([p / m for p in r]) for r, m in zip(J1, px)]
pmi = {(i, j): L2(p / (px[i] * py[j])) for i, r in enumerate(J1) for j, p in enumerate(r)}
neg = min(pmi, key=pmi.get)
out['P1'] = dict(px=px, py=[r6(v) for v in py], HY=r6(H(py)), rowH=[r6(v) for v in rowH], HYX=r6(cond_entropy(J1)),
                 MI=r6(mi(J1)), uniform=r6(sum(rowH) / 3), negcell=neg, negpmi=r6(pmi[neg]),
                 negcontrib=r6(J1[neg[0]][neg[1]] * pmi[neg]))
cond = [[p / m for p in r] for r, m in zip(J1, px)]
eq = [[p / 3 for p in r] for r in cond]
out['P1']['equal'] = dict(joint=[[r6(v) for v in r] for r in eq], HYX=r6(cond_entropy(eq)), MI=r6(mi(eq)))
drop = [[0, 0]] + [[.5 * p for p in r] for r in cond[1:]]
out['P1']['drop'] = dict(joint=drop, HYX=r6(cond_entropy(drop)), MI=r6(mi(drop)), uniform3=r6(sum(rowH) / 3))

# P2: P(A=1)=.6, P(B=1)=1/8 independent, Y = A AND B
pa, pb = .6, .125
J2 = [[1 - pa, 0], [pa * (1 - pb), pa * pb]]  # rows A, columns Y
JB = [[1 - pb, 0], [pb * (1 - pa), pb * pa]]  # rows B, columns Y
JAB = [[(1 - pa) * (1 - pb), 0], [(1 - pa) * pb, 0], [pa * (1 - pb), 0], [0, pa * pb]]
out['P2'] = dict(PY1=r6(pa * pb), HY=r6(H2(pa * pb)), H_A1=r6(H2(pb)), HYA=r6(cond_entropy(J2)), MI=r6(mi(J2)),
                 IBY=r6(mi(JB)), IABY=r6(mi(JAB)), IAY_given_B=r6(mi(JAB) - mi(JB)), bayes_error=r6(pa * pb))

# P4: X uniform on {-2..2}, Y = X^2; Z1=|X|, Z2=1[X>0]
xs = [-2, -1, 0, 1, 2]


def table(f):
    zs = sorted({f(x) for x in xs}); ys = sorted({x * x for x in xs})
    return [[sum(.2 for x in xs if f(x) == z and x * x == y) for y in ys] for z in zs]


T1, T2 = table(abs), table(lambda x: int(x > 0))
out['P4'] = dict(HY=r6(H([.2, .4, .4])), MI1=r6(mi(T1)), HYZ2=r6(cond_entropy(T2)), MI2=r6(mi(T2)), loss2=r6(H([.2, .4, .4]) - mi(T2)),
                 group0_entropy=r6(L2(3)))
cov = sum(.2 * x * x * x for x in xs) - sum(.2 * x for x in xs) * sum(.2 * x * x for x in xs)
out['P4']['cov'] = r6(cov)

# P6: X fair; Y flips X w.p. .05; Z-channel encoder: X=0 -> Z=0, X=1 -> Z=0 w.p. .3
e, c = .05, .3
p = {}
for x in (0, 1):
    for y in (0, 1):
        py_x = 1 - e if y == x else e
        for z in (0, 1):
            pz_x = (1.0 if z == 0 else 0.0) if x == 0 else (c if z == 0 else 1 - c)
            p[x, y, z] = .5 * py_x * pz_x
YX = [[sum(p[x, y, z] for z in (0, 1)) for x in (0, 1)] for y in (0, 1)]
YZ = [[sum(p[x, y, z] for x in (0, 1)) for z in (0, 1)] for y in (0, 1)]
# I(Y;X|Z)
ixz = 0.
for z in (0, 1):
    m = sum(p[x, y, z] for x in (0, 1) for y in (0, 1))
    ixz += m * mi([[p[x, y, z] / m for x in (0, 1)] for y in (0, 1)])
pz0 = sum(p[x, y, 0] for x in (0, 1) for y in (0, 1))
out['P6'] = dict(IYX=r6(mi(YX)), IYZ=r6(mi(YZ)), loss=r6(mi(YX) - mi(YZ)), IYX_given_Z=r6(ixz), PZ0=r6(pz0),
                 PY1_given_Z1=r6(sum(p[x, 1, 1] for x in (0, 1)) / (1 - pz0)),
                 PY1_given_Z0=r6(sum(p[x, 1, 0] for x in (0, 1)) / pz0))
# second copy: encoder outputs (X, Y2) with Y2 flipping Y w.p. .2 independently
f2 = .2
J = [[0.0] * 4 for _ in (0, 1)]  # rows y, columns (x, y2)
for x in (0, 1):
    for y in (0, 1):
        for y2 in (0, 1):
            J[y][2 * x + y2] += .5 * (1 - e if y == x else e) * (1 - f2 if y2 == y else f2)
out['P6']['IY_X_Y2'] = r6(mi(J))

# P7: Fano with rows Z0 (.06,.26,.08) mass .4 and Z1 (.33,.09,.18) mass .6
J7 = [[.06, .26, .08], [.33, .09, .18]]
dec = [max(range(3), key=lambda y: r[y]) for r in J7]
pe = 1 - sum(r[d] for r, d in zip(J7, dec))
out['P7'] = dict(decisions=dec, wrong=[[0 if y == d else v for y, v in enumerate(r)] for r, d in zip(J7, dec)], Pe=r6(pe),
                 HYZ=r6(cond_entropy(J7)), bound=r6(H2(pe) + pe * L2(2)), bound_log3=r6(H2(pe) + pe * L2(3)))
J7b = [[.06, .26, .08], [.24, .12, .24]]
decb = [max(range(3), key=lambda y: r[y]) for r in J7b]
peb = 1 - sum(r[d] for r, d in zip(J7b, decb))
out['P7']['changed'] = dict(decisions=decb, Pe=r6(peb), HYZ=r6(cond_entropy(J7b)), bound=r6(H2(peb) + peb))

# P8: signal/nuisance inputs, target copies S with flip .05
f = .05
T_S = 1 - H2(f)
out['P8'] = dict(T_keepS=r6(T_S), beta_star=r6(1 / T_S))
for b in (1, 1.5, 4):
    out['P8'][f'beta{b}'] = dict(constant=0, keepS=r6(1 - b * T_S), keepN=r6(1.0), keepBoth=r6(2 - b * T_S))
g = .15  # noisy keep-S flip
eff = f * (1 - g) + (1 - f) * g
out['P8']['noisy'] = dict(R=r6(1 - H2(g)), eff_flip=r6(eff), T=r6(1 - H2(eff)))
for b in (1.5, 4):
    out['P8']['noisy'][f'J{b}'] = r6(1 - H2(g) - b * (1 - H2(eff)))

# P9: Gibbs row r=(.4,.6), beta=1.5, d=(.2, .9) nats
r, d, beta = [.4, .6], [.2, .9], 1.5
w = [ri * math.exp(-beta * di) for ri, di in zip(r, d)]
out['P9'] = dict(weights=[r6(v) for v in w], total=r6(sum(w)), row=[r6(v / sum(w)) for v in w],
                 wrong_bits_row=[r6(ri * 2 ** (-beta * di) / sum(rj * 2 ** (-beta * dj) for rj, dj in zip(r, d))) for ri, di in zip(r, d)])

# P13: Z = 3X + E; Z' = Z/1000; quartile quantizer; XOR with P(B=1)=.3
out['P13'] = dict(MI=r6(.5 * L2(10)), shift=r6(L2(1000)), quartile_bits=2.0, I_ZA=r6(1 - H2(.3)), I_ZA_given_B=1.0)

# P15: penguins species by year
rows = list(csv.DictReader(open(root / 'public/learn-assets/mutual-information/penguins.csv', encoding='utf8')))
sp = ['Adelie', 'Chinstrap', 'Gentoo']; yr = ['2007', '2008', '2009']; isl = ['Biscoe', 'Dream', 'Torgersen']
cnt = Counter((r['species'], r['year']) for r in rows)
C = [[cnt[s, y] for y in yr] for s in sp]
N = sum(map(sum, C))
P = [[v / N for v in r] for r in C]
Cg = [[r[0], r[1] + r[2]] for r in C]
Pg = [[v / N for v in r] for r in Cg]
cond = 0.; per = {}
for i in isl:
    sub = [[sum(1 for r in rows if r['species'] == s and r['year'] == y and r['island'] == i) for y in yr] for s in sp]
    n = sum(map(sum, sub)); per[i] = (n, r6(mi([[v / n for v in r] for r in sub])))
    cond += n / N * mi([[v / n for v in r] for r in sub])
out['P15'] = dict(counts=C, N=N, MI=r6(mi(P)), counts_grouped=Cg, MI_grouped=r6(mi(Pg)), loss=r6(mi(P) - mi(Pg)),
                  per_island=per, cond_MI_given_island=r6(cond), uniform_island=r6(sum(v[1] for v in per.values()) / 3),
                  G=r6(2 * N * mi(P) * math.log(2)),
                  G_p_df4=r6(math.exp(-N * mi(P) * math.log(2)) * (1 + N * mi(P) * math.log(2))))
(here / 'conformance-practice-numbers.json').write_text(json.dumps(out, indent=1, default=str), encoding='utf8')
print(json.dumps(out, indent=1, default=str))
