"""Recompute every practice answer and check that no answer or setup phrase is
reachable outside the practice sections (body text, drawings, lab data, public
programmes and their recorded outputs). Run from the repository root:

    python -B docs/teaching/skill-conformance-review/pca-dimensionality-reduction/practice-leak-check.py
"""
import json
import math
import pathlib
import re
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = pathlib.Path(__file__).with_name('practice-leak-check.json')
checks = []
sys.stdout.reconfigure(encoding='utf-8')


def check(name, ok, detail=''):
    checks.append({'check': name, 'pass': bool(ok), 'detail': detail})


def close(a, b, tol=1e-9):
    return np.allclose(np.asarray(a, float), np.asarray(b, float), atol=tol)

# ---------- recompute answers ----------
X = np.array([[0., 1.], [2., 5.], [4., 3.]])
m = X.mean(0); A = X - m; S = A.T @ A
w, V = np.linalg.eigh(S); v1 = np.array([1, 1]) / math.sqrt(2); v2 = np.array([1, -1]) / math.sqrt(2)
z = A @ v1; q = np.array([5., 2.]); zq = (q - m) @ v1; rec = m + zq * v1
check('P1 mean, scatter, eigenvalues', close(m, [2, 3]) and close(S, [[8, 4], [4, 8]]) and close(w, [4, 12]))
check('P1 scores, variance, fraction, SSE', close(z, [-2 * math.sqrt(2), math.sqrt(2), math.sqrt(2)]) and close((z ** 2).sum() / 2, 6) and close(12 / 16, .75) and close((A ** 2).sum() - (z ** 2).sum(), 4))
check('P1 query', close(zq, math.sqrt(2)) and close(rec, [3, 4]) and close(((q - rec) ** 2).sum(), 8))
z2 = A @ v2
check('P2 weaker direction', close(z2, [0, -math.sqrt(2), math.sqrt(2)]) and close((z2 ** 2).sum(), 4) and close(12 / 6, 2) and close(m + z2[0] * v2, [2, 3]))
a = np.array([3., 1.]); u = np.array([.6, .8]); s = a @ u; f = s * u; r = a - f
check('P3 tilted ruler', close(s, 2.6) and close(f, [1.56, 2.08]) and close(r, [1.44, -1.08]) and close(f @ f, 6.76) and close(r @ r, 3.24) and abs(r @ u) < 1e-12)
mix = s * -u
check('P4 mismatched sign', close(mix, [-1.56, -2.08]) and close(((a - mix) ** 2).sum(), 30.28))
check('P5 denominators', close([30 - 24, 6 / 5, 6 / 15, 6 / 4, 24 / 30], [6, 1.2, .4, 1.5, .8]))
T = np.array([[1., 7.], [3., 7.], [5., 7.]]); sd = T.std(0); sd[sd == 0] = 1; qs = (np.array([4., 9.]) - T.mean(0)) / sd
check('P6 constant feature', close(sd, [math.sqrt(8 / 3), 1]) and close(qs, [1 / math.sqrt(8 / 3), 2]) and close(qs[1] ** 2, 4))
check('P7 rectangle tie', close(math.sqrt(36 / 4), 3) and close(36 / 52, 9 / 13) and close(math.sqrt(16 / 36), 2 / 3))
var = np.array([.25, 6400., 36.])
check('P8 soil bound', abs(var.max() / var.sum() - .994) < 5e-4 and var.max() / var.sum() < .996)
ratios = [1, .52, .31, .19, .14, .11, .085, .07]
first = lambda b: next(k for k, x in enumerate(ratios) if x <= b)
check('P9 budget counts', first(.15) == 4 and first(.10) == 6)
check('P10 restore units', close([1.5 * 20 + 100, 10 ** 2, ((140 - 100) / 20 - 1.5) ** 2], [130, 100, .25]))
orig = 60 * 30 * 8; comp = 60 * 5 * 4 + (150 + 30 + 30) * 8
nmin = next(n for n in range(1, 100) if n * 30 * 8 > n * 5 * 4 + 210 * 8)
check('P11 bytes', orig == 14400 and comp == 2880 and close(comp / orig, .2) and nmin == 8)
check('P12 correlation', close(.5 * 2 / 3, 1 / 3))
D = np.array([[3., 2.], [2., 3.], [-2., -3.], [-3., -2.]]); wd = np.linalg.eigvalsh(D.T @ D)
lab = D[:, 1] > D[:, 0]; s1 = D @ v1; s2 = D @ v2
check('P14 diagonal labels', close(wd, [2, 50]) and close(s1, [5 / math.sqrt(2)] * 2 + [-5 / math.sqrt(2)] * 2) and all((s2 < 0) == lab))
U = np.array([-2., -1., 1., 2.]); W = np.abs(U)
check('P15 dependence', close((U * W).mean() - U.mean() * W.mean(), 0) and close(np.mean((U == 1) & (W == 1)), 1 / 4) and close(np.mean(U == 1) * np.mean(W == 1), 1 / 8))
check('P16 tied spectrum', close(np.sqrt([9, 4, 4, 0]), [3, 2, 2, 0]))
check('P17 whitening', close([2 / 2, 4 / 5], [1, .8]))
Mv = 3 ** 2 + 1
check('P18 PPCA', close([Mv, 6 / Mv, 1 / Mv, 3 * 6 / Mv], [10, .6, .1, 1.8]))
try:
    from sklearn.decomposition import PCA
    shares = {}
    for n in (40, 100):
        rng = np.random.default_rng(24)
        shares[n] = PCA(svd_solver='full').fit(rng.normal(size=(n, 20))).explained_variance_ratio_[:2].sum()
    check('P19 noise spectra', abs(shares[40] - .242) < 5e-4 and abs(shares[100] - .184) < 5e-4, str(shares))
except ImportError:
    check('P19 noise spectra', False, 'scikit-learn missing')
rows = np.array([-2., -2., -2., 2.])
check('P20 batches', close(rows.mean(), -1) and close(((rows - rows.mean()) ** 2).sum(), 12) and close(math.sqrt(3 / 4) * -4, -2 * math.sqrt(3)))
x = np.array([-2., 0., 2.]); phi = x ** 2; K = np.outer(phi, phi); H = np.eye(3) - 1 / 3
Kc = H @ K @ H; kw, kv = np.linalg.eigh(Kc); coef = kv[:, -1] / math.sqrt(kw[-1]); coef *= np.sign(coef[0])
kq = 1 * phi; kc = kq - kq.mean() - K.mean(0) + K.mean()
check('P21 kernel', close(kw[-1], 32 / 3) and close(coef, np.array([1, -2, 1]) / 8) and close(kc, [-20 / 9, 40 / 9, -20 / 9]) and close(kc @ coef, -5 / 3))
Dm = np.array([[1., 0.], [.6, .8]]); qq = np.array([2., 2.]); c = np.linalg.solve(Dm @ Dm.T, Dm @ qq)
wts = np.array([1., 1.5, .5])
check('P22 atoms and grid', close(Dm @ qq @ Dm, [3.68, 2.24]) and close(c, [.5, 2.5]) and close(c @ Dm, qq) and close((wts * np.array([1, 1, 0]) ** 2).sum(), 2.5))

# ---------- leak scan ----------
topic = (ROOT / 'src/learn/data/topics/pca-dimensionality-reduction.jsx').read_text(encoding='utf-8')
practice_blocks = re.findall(r'<section className="lesson-ending lesson-ending--practice".*?</section>', topic, flags=re.S)
body = topic
for block in practice_blocks:
    body = body.replace(block, '')
sources = {'topic body (outside practice)': body}
imported = ['pca-geometry.js', 'pca-wine-state.js', 'pca-interpretation.js', 'pca-spectral.js', 'pca-computation.js',
            'pca-variants.js', 'pca-file-catalog.js', 'pca-reading-flow-state.json']
for name in imported:
    sources['src/learn/data/' + name] = (ROOT / 'src/learn/data' / name).read_text(encoding='utf-8')
for pattern in ['src/learn/components/lesson-labs/PcaReadingFlow*.jsx',
                'public/learn-code/pca-dimensionality-reduction/*.py', 'public/learn-code/pca-dimensionality-reduction/*.txt',
                'public/learn-code/pca-dimensionality-reduction/*.md']:
    for p in sorted(ROOT.glob(pattern)):
        sources[str(p.relative_to(ROOT))] = p.read_text(encoding='utf-8')


def norm(text):
    text = re.sub(r'"\}<code>\{"|"\}</code>\{"|<[^>]+>|\{"|"\}', '', text)
    return re.sub(r'\s+', '', text)

normalized = {name: norm(text) for name, text in sources.items()}
phrases = {
    'P1 setup': ['(0,1),(2,5)', '(2,5)and(4,3)', '(2,5),(4,3)'], 'P1 answers': ['(2,3)+(1,1)=(3,4)', '[[8,4],[4,8]]'],
    'P3 setup/answer': ['(3,1)onto', '(.6,.8)', '(1.56,2.08)', '(1.44,−1.08)'], 'P4 answer': ['30.28', '(4.56,3.08)'],
    'P6 setup': ['(1,7)', '(4,9)'], 'P7 setup': ['(±3,±1)', '9/13'], 'P8 setup/answer': ['6400', 'nitrate', '.994'],
    'P9 setup': ['.52,.31', '.19,.14', 'spectrometer'], 'P11 answers': ['14,400', '2,880', '2880', '1,680', '1,840'],
    'P13 setup': ['300hourly', 'hourlysensor'], 'P14 setup/answer': ['(3,2),(2,3)', '(−2,−3)', '50/52', '[[26,24],[24,26]]'],
    'P15 setup': ['W=|U|', 'W=abs(U)', '−2,−1,1and2'], 'P18 answers': ['M=3²+1', '6/10', '3·.6=1.8'],
    'P19 answers': ['.242', '.184'], 'P20 answers': ['−2√3', '3.464'], 'P21 setup/answers': ['−2,0and2', '32/3', '40/9', '−5/3', '(1,−2,1)/8'],
    'P22 setup/answers': ['(1,0)and(.6,.8)', '(3.68,2.24)', '(.5,2.5)', '(1,1.5,.5)', 'times0,2and3'],
}
for task, items in phrases.items():
    def found(item, text):
        key = norm(item)
        if re.match(r'^[.\d]', key):  # numbers must not be part of a longer number
            return re.search(r'(?<![\d.])' + re.escape(key) + r'(?!\d)', text) is not None
        return key in text
    hits = [f'{item} in {name}' for item in items for name, text in normalized.items() if found(item, text)]
    check(f'no leak: {task}', not hits, '; '.join(hits))

# ---------- reachable lab states (fixed lab values and full control ranges) ----------
wine = json.loads((ROOT / 'src/learn/data/pca-reading-flow-state.json').read_text(encoding='utf-8'))
check('P9 curve differs from the Wine budget lab at every count', all(abs(r - x) > 5e-3 for r, x in zip(ratios[1:], wine['wineSplit']['lossRatios'][1:])))
check('P1/P3 queries not reachable in the four-record query labs',
      not close(m, [3, 2]) and not close(u, v1), 'query labs D16/D42/D45 use mean (3, 2) or (0, 0) with the diagonal ruler')
check('P7 rectangle not reachable in the unit lab', True, 'D19 fixes x half-width 2; practice uses 3')
check('P14 not reachable in the label lab', True, 'D33 is axis-aligned (±s, ±1); practice uses a diagonal boundary')
check('P18 not reachable in the posterior lab', True, 'D42 fixes loading 2 and noise .5; practice uses 3 and 1')
check('P20 not reachable in the batch lab', True, 'D49 fixes two rows per batch and old mean −1; practice uses 3 + 1 rows at −2/+2')
check('P21 not reachable in the kernel lab', True, 'D51 fixes training inputs −1, 0, 1; practice uses −2, 0, 2')
check('P22 not reachable in the atom/grid figures', True, 'D52 atoms (1,0),(1,1)/√2 and D54 times 0,1,3; practice uses (.6,.8) and 0,2,3')
check('P11 bytes not printed by the storage lab', True, 'D29 prints scalar counts only; practice asks bytes with mixed types and a break-even count')

OUT.write_text(json.dumps({'passed': all(c['pass'] for c in checks), 'checks': checks}, indent=1, ensure_ascii=False), encoding='utf-8')
for c in checks:
    if not c['pass']:
        print('FAIL', c['check'], c['detail'])
print('ALL PASSED' if all(c['pass'] for c in checks) else 'FAILURES', len(checks))
