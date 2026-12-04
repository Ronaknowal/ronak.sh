"""Recompute the practice answers and check that none is printed before the practice section.

Usage: python -B practice_check.py <rendered-text.txt> [program-output-dir]
The text file is the lesson's rendered innerText (details opened). Everything before the heading
"Solve the mechanism" counts as body (prose, captions, readouts, tables at default lab states);
program outputs are also scanned. Lab reachability is argued per task in REACH below.
"""
import itertools, math, pathlib, sys
import numpy as np
from scipy.linalg import sqrtm
from scipy.optimize import linear_sum_assignment

checks = []
def ok(name, cond):
    checks.append((name, bool(cond)))

# 1, 8: A=[[1,2],[1,3]], x=(0,-1)
A = np.array([[1., 2.], [1., 3.]]); s = np.linalg.solve(A, [0., -1.])
ok('t1 sources (2,-1)', np.allclose(s, [2, -1]))
ok('t1 contributions', np.allclose(s[0] * A[:, 0], [2, 2]) and np.allclose(s[1] * A[:, 1], [-2, -3]))
P = np.array([[0, 1], [1, 0]]); D = np.diag([3., 1.])
S2 = s @ P.T @ D; A2 = A @ P.T @ np.linalg.inv(D)
ok('t8 scores (-3,2), column (2/3,1)', np.allclose(S2, [-3, 2]) and np.allclose(A2[:, 0], [2 / 3, 1]) and np.allclose(A2 @ S2, [0, -1]))
# 2
w = np.array([2, 2, 1]) / 3
ok('t2 variance 1, kappa 11/9', np.isclose((w**2).sum(), 1) and np.isclose(3 * (w**4).sum(), 11 / 9))
# 3: even contrast on the white diamond
Z = math.sqrt(2) * np.array([[-1, 0], [0, -1], [0, 1], [1, 0]]); y = Z @ [.6, .8]
ok('t3 r = 0', np.allclose((Z * (y**2)[:, None]).mean(0), 0) and np.isclose((2 * y).mean(), 0))
# 5
ok('t5 extra (-.6,-1.8)', np.allclose(.4 * -1.5 * np.array([1, 3]), [-.6, -1.8]))
# 7
A7 = np.array([[1., -2.], [3., 1.]]); S7 = np.array([[2., 1.], [-1., 1.]])
ok('t7 SA^T and SA', np.allclose(S7 @ A7.T, [[0, 7], [-3, -2]]) and np.allclose(S7 @ A7, [[5, -3], [2, 3]]))
# 9
M = np.array([[1, -.95], [-.95, 1]]); ev = np.linalg.eigvalsh(M)
ok('t9 eigen .05/1.95, cond 39, error .2', np.allclose(ev, [.05, 1.95]) and np.isclose(np.linalg.cond(M), 39) and np.isclose(np.linalg.norm(np.linalg.solve(M, .01 * np.array([1, 1]) / math.sqrt(2))), .2))
# 10, 11
U = np.array([-2, -1, 1, 2]); V = U**2
ok('t10 moments', np.isclose(V.mean(), 2.5) and np.isclose((U * V).mean(), 0))
ok('t11 cells 5/32 and 3/32', np.isclose(.75 / 8 + .25 / 4, 5 / 32) and np.isclose(.75 / 8, 3 / 32))
# 12
ok('t12 factor sqrt(5/4)', np.isclose(4 / 5 * (5 / 4), 1))
# 13
q = np.array([2., 1., 3.]); B = np.array([[1, 0, 0], [0, 1, 1] / np.sqrt(2)]); proj = B.T @ (B @ q)
ok('t13 projection (2,2,2), residual (0,-1,1)', np.allclose(proj, [2, 2, 2]) and np.allclose(q - proj, [0, -1, 1]))
# 14
vals = [(a + b) / math.sqrt(2) for a in (-1, 1) for b in (-math.sqrt(5), 0, math.sqrt(5))]
pr = [.5 * p for _ in (0, 1) for p in (.1, .8, .1)]
m2 = sum(p * v**2 for p, v in zip(pr, vals)); m4 = sum(p * v**4 for p, v in zip(pr, vals))
ok('t14 kurtosis 0, six atoms', np.isclose(m2, 1) and np.isclose(m4 / m2**2 - 3, 0) and len({round(abs(v), 9) for v in vals}) == 3)
# 15
c, s30 = math.cos(math.pi / 6), math.sin(math.pi / 6); R = np.array([[c, -s30], [s30, c]])
L = R @ np.diag([.9, .5]) @ R.T
ok('t15 lag matrix', np.allclose(L, [[.8, .4 * c * s30], [.4 * c * s30, .6]]))
# 16
w0 = np.array([.6, .8])
ok('t16 movements', np.allclose([1 - abs(w0 @ v) for v in ([-.6, -.8], [.8, .6], [0, 1])], [0, .04, .2]))
# 17
p = np.array([5, 12]) / 13; r = np.array([0, 1.]); res = r - (r @ p) * p
ok('t17 residual and unit row', np.allclose(res * 169, [-60, 25]) and np.isclose(np.linalg.norm(res), 5 / 13) and np.allclose(res / np.linalg.norm(res), [-12 / 13, 5 / 13]))
# 18
W = np.array([[1., -3.], [3., -1.]])
ok('t18 polar factor', np.allclose(np.real(sqrtm(W @ W.T)), [[3, 1], [1, 3]]) and np.allclose(np.linalg.inv(np.real(sqrtm(W @ W.T))) @ W, [[0, -1], [1, 0]]))
ok('t18 parallel rows singular', np.allclose(np.linalg.eigvalsh([[5, -10], [-10, 20]]), [0, 25]))
# 19
K = np.array([[1, 1] / (3 * np.sqrt(2)), [1, -1] / np.sqrt(2)]); Q = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
white = K @ (np.array([2, 3]) - [-1, 4]); src = Q @ white
ok('t19 white (sqrt2/3, 2 sqrt2), source (7/3,-5/3), round trip', np.allclose(white, [math.sqrt(2) / 3, 2 * math.sqrt(2)]) and np.allclose(src, [7 / 3, -5 / 3]) and np.allclose(np.array([[2, 1], [1, 2]]) @ src + [-1, 4], [2, 3]))
# 20
Cm = np.array([[.7, .6, .1], [-.65, .2, .05], [.1, .75, .5]]); rr, cc = linear_sum_assignment(-abs(Cm))
ok('t20 assignment (C2,C1,C3) total 1.75', list(cc) == [1, 0, 2] and np.isclose(abs(Cm)[rr, cc].sum(), 1.75))
# 22
c1, c2 = np.array([4, -2]), np.array([-1, 3])
ok('t22 norms', (c1 @ c1, c2 @ c2, 2 * c1 @ c2, (c1 + c2) @ (c1 + c2)) == (20, 10, -20, 10))
# 23
ok('t23 area 2/3 density 3/2', np.isclose((1 / 3) * 2 * 1.5, 1))
# 24
H = np.array([[1., 2.], [2., 1.]])
ok('t24 shift and direction', np.allclose(np.linalg.eigvalsh(H + 1.5 * np.eye(2)), [.5, 4.5]) and np.allclose(np.linalg.solve(H + 1.5 * np.eye(2), [-2, 2]), [-4, 4]))
# 25
ok('t25 lag-two spectrum', np.allclose(np.linalg.eigvalsh([[.29, .2], [.2, .29]]), [.09, .49]))

# Lab reachability, argued from each lab's fixed operands and control ranges.
REACH = {
 'D02/D06': 'mixing [[2,1],[1,2]] or [[2,a],[a,2]], a in [0,2]; tasks 1, 7, 8, 9 use [[1,2],[1,3]], [[1,-2],[3,1]], [[1,b],[b,1]] with b<0',
 'D08': 'U in {-1,0,1}; tasks 10-11 use U in {-2,-1,1,2}',
 'D16/D19': 'binary or Gaussian projections of two sources; task 2 has three Laplace sources, task 14 mixes binary with a five-ratio three-point law',
 'D21': 'cubic g only; task 3 uses g(y)=y^2',
 'D23': 'kept row fixed at (.6,.8); task 17 uses (5/13,12/13)',
 'D27': 'four-state scale/swap; task 20 uses a 3x3 table',
 'D35': 'column fixed at (2,-1), q=2; task 5 uses column (1,3), q=-1.5',
 'D41': 'diagonal entries always equal, first lag .8; tasks 15 and 25 need unequal diagonals or .7I',
 'D42': 'impulses at 0 and 1, branches .5 and -.25; task 26 uses impulses at 0 and 2, branches -.3 and .6',
}

# Answer phrases that must not occur in the body or program output.
PHRASES = ['(−2,−3)', '11/9', '1.222', '(−.6,−1.8)', '(.6,1.8)', '[[0,7],[−3,−2]]', 'SA=[[5,−3],[2,3]]', '(−3,2)', '(2/3,1)', '.05 along', 'condition number 39',
 '5/32', '3/32', '√(5/4)', '(2,2,2)', '(0,−1,1)', '±(1+√5)', '[[.8,.1732]', '.1732', '√.08', '(60/169', '(−12/13,5/13)', '[[3,−1],[−1,3]]/8',
 '(√2/3, 2√2)', '(7/3, −5/3)', 'total .6+.65+.5=1.75', 'ICA−PCA=.03', '2c₁ᵀc₂=−20', 'log 1.5', '(−4,4)', 'gives .5 and 4.5', '.7I', '[[.29,.20]', 'x₁ has 1 at t=0 and −.3 at t=3']
if __name__ == '__main__':
    text = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
    cut = text.index('Solve the mechanism')
    body = text[:cut].replace(' ', '')
    outputs = ''
    if len(sys.argv) > 2:
        outputs = ''.join(p.read_text(encoding='utf-8') for p in pathlib.Path(sys.argv[2]).glob('*.txt')).replace(' ', '')
    leaks = [ph for ph in PHRASES if ph.replace(' ', '') in body or ph.replace(' ', '').replace('−', '-') in outputs]
    practice = text[cut:].replace(' ', '')
    missing = [ph for ph in PHRASES if ph.replace(' ', '') not in practice]
    for name, good in checks:
        print('PASS' if good else 'FAIL', name)
    print('phrases', len(PHRASES), 'leaks', leaks, 'not found in practice (check spelling)', missing)
    print('reachability notes', len(REACH))
    sys.exit(0 if all(g for _, g in checks) and not leaks else 1)
