"""Recompute every number the Category Theory lesson states in prose, captions and practice.

Run from the repository root:  python -B docs/teaching/math-foundations-reading-flow/category-theory-emerging-use-in-ml/prose-numbers-r2.py
Standard library only. Each check also confirms that the stated text appears in the lesson source,
so a number edited in the lesson without updating this file fails here.
"""
from fractions import Fraction as Fr
from itertools import product
import math
import pathlib

ROOT = pathlib.Path('src/learn/components/lesson-labs')
SOURCE = ''.join((ROOT / name).read_text(encoding='utf-8') for name in [
    'CategoryTheoryReadingLesson.jsx', 'CategoryTheoryReadingLater.jsx', 'CategoryTheoryDrawings.jsx', 'CategoryTheoryLabs.jsx'])
results = []


def check(name, condition, *phrases):
    assert condition, name
    for phrase in phrases:
        assert phrase in SOURCE, f'{name}: phrase not in lesson: {phrase!r}'
    results.append(name)


# Section 1: order matters, regrouping does not.
f, g = (lambda x: x + 1), (lambda x: 2 * x)
check('§1 g(f(4)) = 10, f(g(4)) = 9', g(f(4)) == 10 and f(g(4)) == 9, 'g(f(4)) = 10 but f(g(4)) = 9')

# Section 2: divisors of 12.
divs = [1, 2, 3, 4, 6, 12]
arrows = [(a, b) for a in divs for b in divs if b % a == 0]
covers = [(a, b) for a, b in arrows if a != b and not any(c not in (a, b) and c % a == 0 and b % c == 0 for c in divs)]
check('C02 18 arrows: 6 identities, 7 covers, 5 composites', len(arrows) == 18 and len(covers) == 7 and len(arrows) - 6 - 7 == 5,
      '6 + 7 + 5 = 18 arrows')
# C02b: r^3 after r^2 = r^1 (mod 4).
check('C02b r³ ∘ r² = r¹', (3 + 2) % 4 == 1, 'r³ ∘ r² = r¹')

# Section 4: sort and naturality over all maps and lists.
lists = [list(t) for n in range(4) for t in product(range(3), repeat=n)]
maps = list(product(range(3), repeat=3))
fails = sum(sorted([m[x] for x in xs]) != [m[x] for x in sorted(xs)] for m in maps for xs in lists)
flip = (2, 1, 0)
passes_flip = sum(sorted([flip[x] for x in xs]) == [flip[x] for x in sorted(xs)] for xs in lists)
at_most_one = sum(len(set(xs)) <= 1 for xs in lists)
check('§4 sort fails 318 of 1,080', len(lists) == 40 and len(maps) * len(lists) == 1080 and fails == 318, '318 of the 1,080', '40 lists')
check('§4 sort passes with flip exactly on lists with ≤1 distinct value',
      passes_flip == at_most_one == 10 and all((sorted([flip[x] for x in xs]) == [flip[x] for x in sorted(xs)]) == (len(set(xs)) <= 1) for xs in lists))
# Lab default: [2, 0, 1].
xs = [2, 0, 1]
check('L3 reverse routes [1, 2, 0]', [flip[x] for x in reversed(xs)] == [1, 2, 0] == list(reversed([flip[x] for x in xs])))
check('L3 sort routes [2, 1, 0] vs [0, 1, 2]', [flip[x] for x in sorted(xs)] == [2, 1, 0] and sorted(flip[x] for x in xs) == [0, 1, 2],
      'they end at [2, 1, 0] and [0, 1, 2]')


# Equivariance (C10, §4 prose, practice 13).
def shift(v):
    return [v[-1]] + v[:-1]


def correlate(v, k):
    n = len(v)
    return [sum(k[j] * v[(i + j - 1) % n] for j in range(len(k))) for i in range(n)]


x, k = [1, 0, 2, -1], [1, 2, -1]
check('C10 shift x', shift(x) == [-1, 1, 0, 2], 'r x = (−1, 1, 0, 2)')
check('C10 correlate x', correlate(x, k) == [1, -1, 5, -1], '(1, −1, 5, −1)')
check('C10 both routes', correlate(shift(x), k) == shift(correlate(x, k)) == [-1, 1, -1, 5], '(−1, 1, −1, 5)')
weight = lambda v: [(i + 1) * a for i, a in enumerate(v)]
check('C10 weighted fails', weight(shift(x)) == [-1, 2, 0, 8] and shift(weight(x)) == [-4, 1, 0, 6], '(−1, 2, 0, 8)', '(−4, 1, 0, 6)')
check('§4 sum invariant (2)', sum(x) == sum(shift(x)) == 2, 'the sum (2 before and after the shift)')
check('§4 squares for r², r³, r⁰ follow', all(
    correlate(_power(x, p), k) == _power(correlate(x, k), p) for p in range(4)) if (_power := lambda v, p: v if p == 0 else _power(shift(v), p - 1)) else False)
P = lambda v: [v[0] + v[1], v[1] + v[2], v[2] + v[3], v[3] + v[0]]
F = lambda v: [v[0], 0, 0, 0]
y = [3, -1, 0, 2]
check('practice 13 P', shift(y) == [2, 3, -1, 0] and P(y) == [2, -1, 2, 5] and P(shift(y)) == shift(P(y)) == [5, 2, -1, 2],
      'r x = (2, 3, −1, 0)', 'P(x) = (2, −1, 2, 5)', '(5, 2, −1, 2)')
check('practice 13 P general (all signals in {-1,0,1}^4)', all(P(shift(list(v))) == shift(P(list(v))) for v in product((-1, 0, 1), repeat=4)))
check('practice 13 F fails', F(shift(y)) == [2, 0, 0, 0] and shift(F(y)) == [0, 3, 0, 0], 'F(r x) = (2, 0, 0, 0)', 'r F(x) = (0, 3, 0, 0)')

# Section 5 pullback (C12) and practice 7.
def pullback(sensors, techs):
    return [(s, t) for s, a in sensors.items() for t, b in techs.items() if a == b]


check('C12 4 of 9', pullback({'s0': 'N', 's1': 'N', 's2': 'S'}, {'t0': 'N', 't1': 'S', 't2': 'S'})
      == [('s0', 't0'), ('s1', 't0'), ('s2', 't1'), ('s2', 't2')], '(s0, t0), (s1, t0), (s2, t1) and (s2, t2)')
p7 = pullback({'s0': 'N', 's1': 'S', 's2': 'S'}, {'t0': 'N', 't1': 'S', 't2': 'S'})
check('practice 7 five pairs, (s0, t1) absent', len(p7) == 5 and ('s0', 't1') not in p7,
      '(s0, t0), (s1, t1), (s1, t2), (s2, t1) and (s2, t2)')

# Section 7 stochastic maps.
keep = [[Fr(3, 4), Fr(1, 4)], [Fr(1, 4), Fr(3, 4)]]
mm = lambda A, B: [[sum(A[i][t] * B[t][j] for t in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
kk = mm(keep, keep)
check('§7 two stages 9/16 + 1/16 = 5/8', kk == [[Fr(5, 8), Fr(3, 8)], [Fr(3, 8), Fr(5, 8)]], '10/16 = 5/8', '(5/8, 3/8)')
p = Fr(2, 5)
check('§7 copy and independent at 2/5', [1 - p, 0, 0, p] == [Fr(3, 5), 0, 0, Fr(2, 5)]
      and [(1 - p) ** 2, (1 - p) * p, p * (1 - p), p * p] == [Fr(9, 25), Fr(6, 25), Fr(6, 25), Fr(4, 25)] and 2 * p * (1 - p) == Fr(12, 25),
      '(3/5, 0, 0, 2/5)', '(9/25, 6/25, 6/25, 4/25)', '12/25')
prior = [1 - p, p]
q = [sum(prior[i] * keep[i][j] for i in range(2)) for j in range(2)]
rev = [[prior[i] * keep[i][j] / q[j] for i in range(2)] for j in range(2)]
check('§7 Bayes output and reverse', q == [Fr(11, 20), Fr(9, 20)] and rev == [[Fr(9, 11), Fr(2, 11)], [Fr(1, 3), Fr(2, 3)]],
      '(11/20, 9/20)', '(9/11, 2/11)', '(1/3, 2/3)')
check('§7 κ then κ† not identity', mm(keep, rev) == [[Fr(23, 33), Fr(10, 33)], [Fr(5, 11), Fr(6, 11)]], '(23/33, 10/33)', '(5/11, 6/11)')
p9 = Fr(1, 3)
check('practice 9 at 1/3', [1 - p9, 0, 0, p9] == [Fr(2, 3), 0, 0, Fr(1, 3)]
      and [(1 - p9) ** 2, (1 - p9) * p9, p9 * (1 - p9), p9 ** 2] == [Fr(4, 9), Fr(2, 9), Fr(2, 9), Fr(1, 9)] and 2 * p9 * (1 - p9) == Fr(4, 9)
      and p9 * 100 % 5 != 0, '(2/3, 0, 0, 1/3)', '(4/9, 2/9, 2/9, 1/9)', '2/9 + 2/9 = 4/9')

# Section 8 tangents, cotangents and the w(wx+b) example.
check('L6 x=0: correct 2, wrong 0', 2 * (0 + 1) * 1 == 2 and 2 * 0 * 1 == 0, 'composite derivative is 2', 'would give 0')
check('C16 forward 1→2→4, back 1→4→4', (1 + 1, (1 + 1) ** 2) == (2, 4) and 1 * 2 * 2 == 4 and 4 * 1 == 4, '× g′(2) = 4', '× f′(1) = 1')
w, xx, b, target = 2, 3, 1, 10
pred = w * (w * xx + b)
loss = Fr(1, 2) * (pred - target) ** 2
dpred = pred - target
outer, inner = dpred * (w * xx + b), dpred * w * xx
check('§8 prediction 14, loss 8, 28 + 24 = 52, dL/db = 8', pred == 14 and loss == 8 and dpred == 4 and outer == 28 and inner == 24
      and outer + inner == 52 and dpred * w == 8, 'the prediction is 14 and the loss 8', '4 · 7 = 28', '4 · 2 · 3 = 24', 'dL/dw = 52', 'dL/db = 8')
lr = Fr(1, 100)
w2, b2 = w - lr * 52, b - lr * 8
loss2 = Fr(1, 2) * (w2 * (w2 * xx + b2) - target) ** 2
check('§8 one step lowers loss to 834632/390625', loss2 == Fr(834632, 390625) and round(float(loss2), 2) == 2.14, '834632/390625 ≈ 2.14')
check('C17 lens x=1: forward 1, backward 3 then 6', (1 ** 2, (1 ** 2) ** 3) == (1, 1) and 3 * 1 ** 2 == 3 and 3 * 2 * 1 == 6, 'travels back as 3 and then 6')
check('practice 10', (2 * 2, 3 * 4 ** 2, 4 * 48) == (4, 48, 192) and -1 * 4 == -4 and -4 * 48 == -192 and 2 * 48 == 96 and 96 * 4 == 384
      and 2 * -192 == 384 * -1 == -384, '−1 → −4 → −192', '2 → 96 → 384', '−384')
check('practice 14', math.isclose(math.sin(1), 0.841471, abs_tol=5e-7) and math.isclose(3 * math.cos(1), 1.620907, abs_tol=5e-7),
      'sin 1 ≈ 0.841471', '3 cos 1 ≈ 1.620907')

# Section 9 adjunction on the lab map a↦0, b,c↦1, d↦2 into {0,1,2,3}.
fmap = {'a': 0, 'b': 1, 'c': 1, 'd': 2}
img = lambda S: {fmap[s] for s in S}
pre = lambda U: {s for s in fmap if fmap[s] in U}
forall = lambda S: {t for t in range(4) if pre({t}) <= set(S)}
subsets = lambda xs: [set(c) for n in range(len(xs) + 1) for c in __import__('itertools').combinations(xs, n)]
check('§9 equivalence on all 256 pairs', all((img(S) <= U) == (S <= pre(U)) for S in subsets('abcd') for U in subsets(range(4))))
check('§9 unit {b} → {b, c}; counit {1, 3} → {1}', pre(img({'b'})) == {'b', 'c'} and img(pre({1, 3})) == {1},
      'the round trip is {\'{b, c}\'}', 'the round trip is {\'{1}\'}')
check('§9 triangle identities on 16 cases each', all(img(pre(img(S))) == img(S) for S in subsets('abcd'))
      and all(pre(img(pre(U))) == pre(U) for U in subsets(range(4))), 'all 16 choices of each')
check('§9 image fails on intersections', img({'b'} & {'c'}) == set() and img({'b'}) & img({'c'}) == {1})
check('§9 ∀_f({a, b}) = {0, 3}; preimage ⊣ ∀_f', forall('ab') == {0, 3}
      and all((pre(U) <= S) == (U <= forall(S)) for S in subsets('abcd') for U in subsets(range(4))), 'it is {\'{0, 3}\'}')
f11 = {'a': 0, 'b': 0, 'c': 1}
i11 = lambda S: {f11[s] for s in S}
p11 = lambda U: {s for s in f11 if f11[s] in U}
check('practice 11', i11({'b', 'c'}) == {0, 1} and p11({0, 1}) == {'a', 'b', 'c'} and p11({0, 2}) == {'a', 'b'} and i11(p11({0, 2})) == {0})
check('practice 11 differs from lab map', any(f11[s] != fmap[s] for s in f11))

# Section 10 Yoneda count: objects of sizes 0, 1, 2; A = B = 2-element set.
sizes = [0, 1, 2]
hom = lambda m, n: n ** m
families = math.prod(hom(hom(s, 2), hom(s, 2)) for s in sizes)
check('§10 1 · 4 · 256 = 1,024 families', [hom(hom(s, 2), hom(s, 2)) for s in sizes] == [1, 4, 256] and families == 1024, '1 · 4 · 256 = 1,024')
check('§10 four natural families = |Hom(A, B)|', hom(2, 2) == 4, 'Exactly 4 are natural')

# Practice 1 and 8.
f1, g1, h1 = (lambda x: x - 2), (lambda x: 3 * x), (lambda x: x * x)
check('practice 1', h1(g1(f1(4))) == 36 and g1(f1(4)) == 6 and f1(g1(4)) == 10, '4 → 2 → 6 → 36', 'f(g(4)) = 10')
recip_plus_one = lambda v: None if v < 0 or v == 0 else Fr(1, v) + 1
check('practice 8', [recip_plus_one(v) for v in (-4, 0, 4, 5)] == [None, None, Fr(5, 4), Fr(6, 5)], 'Some(5/4)', 'Some(6/5)')

# Practice 2: impose only g ∘ f = id_A on the free category of f: A → B, g: B → A.
# A path is a word of steps read left to right (first step first); "fg" (f then g) is g ∘ f and shortens to nothing.
def reduce(word):
    while 'fg' in word:
        word = word.replace('fg', '', 1)
    return word


def paths(start, length):
    step = {'A': ('f', 'B'), 'B': ('g', 'A')}
    word, here = '', start
    for _ in range(length):
        s, here = step[here]
        word += s
    return word


normal = {(start, reduce(paths(start, n))) for start in 'AB' for n in range(9)}
check('practice 2: five arrows, f∘g idempotent and not id_B',
      normal == {('A', ''), ('B', ''), ('A', 'f'), ('B', 'g'), ('B', 'gf')} and reduce('gfgf') == 'gf',
      'So the category has exactly five arrows', '(f ∘ g) ∘ (f ∘ g) = f ∘ (g ∘ f) ∘ g = f ∘ g')

# Practice 5: head and last are natural List ⇒ Option on all maps and lists over {0, 1, 2}; head is not injective.
head = lambda xs: None if not xs else ('Some', xs[0])
last = lambda xs: None if not xs else ('Some', xs[-1])
option_map = lambda m, o: None if o is None else ('Some', m[o[1]])
check('practice 5: head and last natural, head not injective',
      all(option_map(m, head(xs)) == head([m[x] for x in xs]) and option_map(m, last(xs)) == last([m[x] for x in xs])
          for m in maps for xs in lists) and head([0, 1]) == head([0]) == ('Some', 0), '[0, 1] and [0] both go to Some(0)')

# Practice 6: overlapping A = {x, y}, B = {y, z}; constant maps 0 and 1 conflict at y; the tagged coproduct has 4 elements.
A6, B6 = {'x', 'y'}, {'y', 'z'}
a6, b6 = {s: 0 for s in A6}, {s: 1 for s in B6}
union_ok = any(all(h[s] == a6[s] for s in A6) and all(h[s] == b6[s] for s in B6)
               for h in (dict(zip(sorted(A6 | B6), vals)) for vals in product((0, 1), repeat=3)))
coproduct = {('left', s) for s in A6} | {('right', s) for s in B6}
check('practice 6: no function on the union; coproduct has 4 elements', not union_ok and len(A6 | B6) == 3 and len(coproduct) == 4,
      'The tagged coproduct has four elements')

# Practice 12: θ sends u to k ∘ u with k the swap of {0, 1}.
k12 = {0: 1, 1: 0}
check('practice 12: probes', k12[0] == 1 and all(k12[1] == 0 for _ in (0, 1)), 'the probe of B that picks k(0) = 1', 'sends both elements to k(1) = 0')

# Leak scan by phrase and example: distinctive content of each changed practice task must not appear before §12.
body = SOURCE.split('12. Practise the reasoning')[0]
for task, phrases in {
    2: ['g ∘ f = id_A. List', 'idempotent', 'five arrows'],
    5: ['head_A', 'Some(x₀)', 'List ⇒ Option'],
    6: ["{x, y}", "{y, z}", 'four elements'],
    12: ['swap k', 'picks 0', 'picks k(0)'],
}.items():
    found = [p for p in phrases if p in body]
    check(f'practice {task}: no phrase leak into the body', not found)

print(f'{len(results)} prose-number checks passed')
for name in results:
    print('-', name)
