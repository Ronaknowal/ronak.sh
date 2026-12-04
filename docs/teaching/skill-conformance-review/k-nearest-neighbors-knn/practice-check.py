"""Recompute the revised KNN practice answers and check that they are not already on the page.

Run from the repository root:
    python -B docs/teaching/skill-conformance-review/k-nearest-neighbors-knn/practice-check.py [rendered-text.txt]

The optional rendered-text file is the page's visible text (practice sections included). Without it,
the learner-visible source files are scanned instead. Every answer phrase must appear only inside the
practice section, and no lab fixture may reproduce a practice setup.
"""
import json
import math
import re
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/k-nearest-neighbors-knn.jsx'
LABS = sorted((ROOT / 'src/learn/components/lesson-labs/knn-reading-flow').glob('*.jsx'))
EXAMPLES = [ROOT / 'src/learn/data/knn-examples.js', ROOT / 'src/learn/data/knn-reading-flow-examples.js']
checks = {}


def check(name, condition, detail=''):
    checks[name] = {'pass': bool(condition), 'detail': detail}


# 1. Ties: query 5; M 3 pass, N 7 fail, P 9 fail.
rows = [('M', 3, 'pass'), ('N', 7, 'fail'), ('P', 9, 'fail')]
d = sorted(((abs(x - 5), i, lab) for i, x, lab in rows))
check('p1 k1 tie M,N at 2', d[0][0] == d[1][0] == 2 and d[0][1] == 'M')
check('p1 k3 fail 2:1', [r[2] for r in d].count('fail') == 2 and d[2][0] == 4)

# 2. Unchanged numbers.
check('p2', math.isclose(math.hypot(-2, 5), 5.385165, abs_tol=5e-7) and math.isclose(math.hypot(-2, 1), 2.236068, abs_tol=5e-7))

# 3. Exact-match-only rule.
def exact_shares(dist, labels):
    mass = [1 if v == 0 else 0 for v in dist]
    total = sum(mass)
    out = {}
    for m, lab in zip(mass, labels):
        out[lab] = out.get(lab, Fraction(0)) + Fraction(m, total)
    return out
a = exact_shares([0, .5, 0, 0], list('CACB'))
b = exact_shares([0, 0, 0, 0], list('CACB'))
check('p3 first', a == {'C': Fraction(2, 3), 'A': 0, 'B': Fraction(1, 3)}, str(a))
check('p3 second', b == {'C': Fraction(1, 2), 'A': Fraction(1, 4), 'B': Fraction(1, 4)}, str(b))

# 4. Pumps.
w = np.array([1 / 2, 1 / 4]); w /= w.sum()
check('p4', np.mean([12, 30]) == 21 and math.isclose(w @ [12, 30], 18) and np.allclose(w, [2 / 3, 1 / 3]))

# 6. Recall.
exact, approx = [11, 3, 8, 5], [3, 8, 14, 20]
lab = {11: 'A', 3: 'A', 5: 'A', 14: 'A', 20: 'A', 8: 'B'}
check('p6', len(set(exact) & set(approx)) / 4 == .5 and [lab[i] for i in exact].count('A') == 3 == [lab[i] for i in approx].count('A'))

# 8, 9 unchanged.
check('p8', math.isclose(.2 ** 5, .00032) and round(10 / .2 ** 5) == 31250)
check('p9', math.isclose(2 * .7 * .3, .42))

# 10. Storage.
check('p10', 8 * 3_000_000 * 96 == 2_304_000_000 and 3_000_000 * 96 == 288_000_000 and round(2_304_000_000 / 2 ** 30, 2) == 2.15)

# 11. PCA fractions with uncorrelated axes: verify with sklearn on exact axis data.
from sklearn.decomposition import PCA
rng = np.random.default_rng(0)
Z = rng.standard_normal((20000, 3)); Z = (Z - Z.mean(0)) / Z.std(0)
Z = np.linalg.qr(Z - Z.mean(0))[0] * math.sqrt(len(Z))  # exactly uncorrelated, unit variance
X = Z * np.sqrt([64, 4, .25])
ratio = PCA().fit(X).explained_variance_ratio_
check('p11', round(ratio[0] * 100, 2) == 93.77 and round(ratio[:2].sum() * 100, 2) == 99.63, str(ratio))

# 13. Local constant and affine fits.
def local(x, y, q, h):
    x = np.asarray(x, float); y = np.asarray(y, float); c = x - q
    log = -.5 * (c / h) ** 2; a = np.exp(log - log.max()); a /= a.sum()
    A = np.c_[np.ones_like(c), c] * np.sqrt(a)[:, None]; t = y * np.sqrt(a)
    s = np.linalg.svd(A, compute_uv=False); rank = int((s > 1e-12 * s[0]).sum())
    beta = np.linalg.lstsq(A, t, rcond=None)[0] if rank == 2 else None
    return a, a @ y, beta, rank
a2, c2, b2, _ = local([0, 2, 4], [1, 2, 7], 2, 1.5)
a3, c3, b3, _ = local([0, 2, 4], [1, 2, 7], 3, 1.5)
_, cr, br, rr = local([3, 3, 3], [1, 2, 7], 3, 1.5)
f6 = lambda v: f'{v:.6f}'
check('p13 q=2', [f6(v) for v in a2] == ['0.225610', '0.548780', '0.225610'] and f6(c2) == f6(b2[0]) == '2.902440')
check('p13 q=3', [f6(v) for v in a3] == ['0.077922', '0.461039', '0.461039'] and f6(c3) == '4.227274' and f6(b3[0]) == '4.683206' and f6(b3[1]) == '1.950383')
check('p13 repeated', rr == 1 and br is None and f6(cr) == '3.333333')
from sklearn.linear_model import LinearRegression
lr = LinearRegression().fit((np.array([0, 2, 4.]) - 3)[:, None], [1, 2, 7], sample_weight=a3)
check('p13 sklearn parity', f6(lr.intercept_) == '4.683206' and f6(lr.coef_[0]) == '1.950383')

# 14. Radius on a line.
pts = {'P': (0, 'X'), 'Q': (.2, 'X'), 'R': (.4, 'X'), 'S': (2.6, 'Y')}
dist = {k: abs(v[0] - 1.6) for k, v in pts.items()}
inside = lambda r: [k for k, v in dist.items() if v <= r]
top3 = sorted(dist, key=lambda k: (dist[k], k))[:3]
check('p14', inside(.5) == [] and inside(1.1) == ['S'] and top3 == ['S', 'R', 'Q'] and [pts[k][1] for k in top3].count('X') == 2)

# 15. Partition-tie repair.
dd = [4, 2, 1, 2, 2, 5]; k = 3
tau = sorted(dd)[k - 1]
closer = [i for i, v in enumerate(dd) if v < tau]
fill = [i for i, v in enumerate(dd) if v == tau][:k - len(closer)]
chosen = sorted(closer + fill, key=lambda i: (dd[i], i))
check('p15', tau == 2 and closer == [2] and fill == [1, 3] and chosen == [2, 1, 3])

# Leak scan: answer and setup phrases must not appear outside the practice section.
if len(sys.argv) > 1:
    text = Path(sys.argv[1]).read_text(encoding='utf-8')
    head, _, rest = text.partition('12. Practise and write a changed report')
    body = head + rest.partition('13. Connect this rule to the next model')[2]
    source = 'rendered page'
else:
    topic = TOPIC.read_text(encoding='utf-8')
    body = topic[:topic.index('data-lesson-ending="practice"')] + topic[topic.index('data-lesson-ending="next"'):]
    body += ''.join(p.read_text(encoding='utf-8') for p in LABS)
    source = 'source files'
outputs = ''.join(p.read_text(encoding='utf-8') for p in EXAMPLES)
expected = re.findall(r'"?expected"?\s*:\s*"((?:[^"\\]|\\.)*)"', outputs)
program_out = ' '.join(json.loads('"' + m + '"') for m in expected)
check('program outputs found', len(expected) >= 15, str(len(expected)))
phrases = ['2.902440', '0.225610', '0.548780', '4.227274', '4.683206', '1.950383', '0.077922', '0.461039',
           'greenhouse', 'pump', '[11, 3, 8, 5]', '3, 8, 14, 20', '2,304,000,000', '288,000,000', '2.15 GiB',
           '93.77', '99.63', 'sensor drift', 'at 2.6', 'radius 1.1', '(4, 2, 1, 2, 2, 5)', '(0, 0.5, 0, 0)',
           'M at 3', 'N at 7']
hits = {p: [where for where, t in (('body', body), ('program output', program_out)) if p in t] for p in phrases}
check('leak scan (' + source + ')', not any(hits.values()), json.dumps({p: h for p, h in hits.items() if h}))
# Lab fixtures cannot reach the new setups: the affine lab has fixtures x=(0..3), (-1,0,1), (1,1,1);
# the radius lab uses the eight 2-D cases; the duplicate lab has three rows labelled A/B only.
model = (ROOT / 'src/learn/data/knn-reading-flow-model.js').read_text(encoding='utf-8')
check('affine fixtures differ from practice 13', 'x:[0,2,4]' not in model.replace(' ', '') and 'y:[1,2,7]' not in model.replace(' ', ''))

print(json.dumps(checks, indent=1))
sys.exit(0 if all(c['pass'] for c in checks.values()) else 1)
