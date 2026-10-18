"""Design fixtures for the Category Theory reading-flow revision (design r2).

Sections A–M carry design r1's values; sections changed or added for design r2
(corrections to independent-design-review-r1.md) are marked "r2". Every number or
finite claim that design-r1.md or design-r2.md states is computed here with the
standard library only. Run:  python -B design-fixtures-r2.py
Exhaustive checks are labelled as finite checks; they do not replace the
general proofs the lesson gives.
"""
from fractions import Fraction as Q
from itertools import product, permutations

def section(title):
    print('\n== ' + title)

# A. Typed composition (lab L1 defaults) ------------------------------------
section('A. composition on three-element sets')
cycle, flip, merge = (1, 2, 0), (2, 1, 0), (0, 0, 2)
compose = lambda g, f: tuple(g[f[x]] for x in range(len(f)))  # g after f
f, g, h = cycle, merge, flip
left, right = compose(h, compose(g, f)), compose(compose(h, g), f)
print('h∘(g∘f) =', left, ' (h∘g)∘f =', right, ' equal:', left == right)
print('path of 0:', [0, f[0], g[f[0]], h[g[f[0]]]])
print('g∘f =', compose(g, f), ' f∘g =', compose(f, g), ' equal:', compose(g, f) == compose(f, g))
# order example used in prose
fx, gx = (lambda x: x + 1), (lambda x: 2 * x)
print('g(f(4)) =', gx(fx(4)), ' f(g(4)) =', fx(gx(4)))
# exhaustive associativity over all functions on a 3-set (finite check)
funcs = list(product(range(3), repeat=3))
assoc = all(compose(c, compose(b, a)) == compose(compose(c, b), a) for a in funcs for b in funcs for c in funcs)
print('associativity on all', len(funcs) ** 3, 'triples of 3-set functions:', assoc)

# B. Categories from familiar structures ------------------------------------
section('B. preorder (divisibility on divisors of 12) as a category')
D = [1, 2, 3, 4, 6, 12]
arrows = [(a, b) for a in D for b in D if b % a == 0]
print('objects:', len(D), ' arrows (a divides b):', len(arrows), ' non-identity:', len(arrows) - len(D))
# at most one arrow per pair -> every arrow monic and epic; 2->4 has no inverse
print('arrow 2→4 exists:', (2, 4) in arrows, ' inverse 4→2 exists:', (4, 2) in arrows)
section('B2. matrices as a category (finite integer check)')
def matmul(X, Y):
    return [[sum(X[i][k] * Y[k][j] for k in range(len(Y))) for j in range(len(Y[0]))] for i in range(len(X))]
M1 = [[1, 2], [0, 1], [3, -1]]        # arrow 2 → 3 (a 3×2 matrix)
M2 = [[2, 0, 1], [1, 1, 0]]           # arrow 3 → 2
M3 = [[1, -1], [4, 2], [0, 5], [1, 1]]  # arrow 2 → 4
print('(M3 M2) M1 =', matmul(matmul(M3, M2), M1))
print('M3 (M2 M1) =', matmul(M3, matmul(M2, M1)))
print('composite type: 2 → 4 has shape', len(matmul(M3, matmul(M2, M1))), 'x', len(M1[0]))
section('B3. free category on a graph')
# A→B only: arrows id_A, id_B, f.  Add g: B→A: paths of every length.
def paths(length):  # all composable words of the given length in the graph A⇄B
    edges = {'f': ('A', 'B'), 'g': ('B', 'A')}
    words = [((), v) for v in 'AB'] if length == 0 else []
    if length:
        for word in product(edges, repeat=length):
            ok = all(edges[word[i]][1] == edges[word[i + 1]][0] for i in range(length - 1))
            if ok:
                words.append((word, edges[word[0]][0]))
    return words
print('composable paths of length 0..5:', [len(paths(n)) for n in range(6)], '(nonzero at every length → infinitely many arrows)')
section('B4. one-sided inverse')
i_map, r_map = {0: 0}, {0: 0, 1: 0}
print('r∘i on {0}:', {x: r_map[i_map[x]] for x in i_map}, ' i∘r on {0,1}:', {y: i_map[r_map[y]] for y in r_map})

# C. A schema instance as a functor; the List functor ------------------------
section('C. schema instance (lab L2)')
sensors = ['s0', 's1', 's2']
device_of = {'s0': 'd0', 's1': 'd1', 's2': 'd1'}
site_of = {'d0': 'North', 'd1': 'South'}
direct = {'s0': 'North', 's1': 'North', 's2': 'South'}   # s1 deliberately wrong
via = {s: site_of[device_of[s]] for s in sensors}
print('via device:', via, ' stored direct:', direct)
print('violations:', [s for s in sensors if via[s] != direct[s]])
section('C2. List functor laws (finite check on all functions 3→3, lists up to length 3)')
lists = [list(t) for n in range(4) for t in product(range(3), repeat=n)]
lmap = lambda fn, xs: [fn[x] for x in xs]
law_id = all(lmap((0, 1, 2), xs) == xs for xs in lists)
law_comp = all(lmap(compose(b, a), xs) == lmap(b, lmap(a, xs)) for a in funcs for b in funcs for xs in lists)
print('identity law:', law_id, ' composition law:', law_comp, ' lists checked:', len(lists))

# D. Naturality --------------------------------------------------------------
section('D. naturality of reverse, length; failure of sort')
rev_nat = all(lmap(fn, xs[::-1]) == lmap(fn, xs)[::-1] for fn in funcs for xs in lists)
len_nat = all(len(lmap(fn, xs)) == len(xs) for fn in funcs for xs in lists)
sort_fail = [(fn, xs) for fn in funcs for xs in lists if lmap(fn, sorted(xs)) != sorted(lmap(fn, xs))]
print('reverse natural on all', len(funcs) * len(lists), 'cases:', rev_nat, ' length natural:', len_nat)
print('sort counterexamples:', len(sort_fail), ' e.g. map (2,1,0) on [2,0,1]: sort then map',
      lmap(flip, sorted([2, 0, 1])), ' map then sort', sorted(lmap(flip, [2, 0, 1])))
section('D2. equivariance is naturality (cyclic shift on length-4 signals)')
shift = lambda x: x[-1:] + x[:-1]          # the group generator acting on signals
def circ_conv(x, kern):                    # circular cross-correlation with a 3-tap kernel
    n = len(x)
    return [sum(kern[j] * x[(i + j - 1) % n] for j in range(3)) for i in range(n)]
def weighted(x):                           # position-dependent weights: not equivariant
    return [v * (i + 1) for i, v in enumerate(x)]
xsig, kern = [1, 0, 2, -1], [1, 2, -1]
print('conv(shift x) =', circ_conv(shift(xsig), kern), ' shift(conv x) =', shift(circ_conv(xsig, kern)))
print('weighted(shift x) =', weighted(shift(xsig)), ' shift(weighted x) =', shift(weighted(xsig)))

# E. Universal constructions ------------------------------------------------
section('E. product candidates over A={0,1}, B={0,1} (lab L4)')
def mediators(points, a, b):
    return [p for p in points if p[1] == (a, b)]
cands = {
    'all four pairs once': [('p00', (0, 0)), ('p01', (0, 1)), ('p10', (1, 0)), ('p11', (1, 1))],
    'remove p00': [('p01', (0, 1)), ('p10', (1, 0)), ('p11', (1, 1))],
    'duplicate q00': [('p00', (0, 0)), ('q00', (0, 0)), ('p01', (0, 1)), ('p10', (1, 0)), ('p11', (1, 1))],
}
for name, pts in cands.items():
    counts = {ab: len(mediators(pts, *ab)) for ab in product((0, 1), repeat=2)}
    print(f'{name:20s} mediator counts {counts}  product: {all(c == 1 for c in counts.values())}')
section('E2. pullback (join on site) for the design worked example')
sens_site = {'s0': 'N', 's1': 'N', 's2': 'S'}
tech_site = {'t0': 'N', 't1': 'S', 't2': 'S'}
pb = [(s, t) for s in sens_site for t in tech_site if sens_site[s] == tech_site[t]]
print('compatible pairs:', pb, ' count:', len(pb), ' of', len(sens_site) * len(tech_site))
section('E3. ordinary union is not a coproduct')
print('A=B={x}; maps to {0,1}: x↦0 and x↦1. Union {x} admits functions', [{'x': 0}, {'x': 1}],
      '— neither restricts to both; tagged union {(L,x),(R,x)} has exactly one: {(L,x):0,(R,x):1}')

# F. Homology functor (from the TDA prerequisite) ---------------------------
section('F. triangle edges → filled triangle over F2')
# H1(boundary triangle) = ker ∂1 / im ∂2 with no 2-simplices: dim 1. Filled: im ∂2 = cycle: dim 0.
d1 = [[1, 0, 1], [1, 1, 0], [0, 1, 1]]  # rows vertices, columns edges 01,12,02 (mod 2)
cycle_chain = [1, 1, 1]
boundary = [sum(d1[r][c] * cycle_chain[c] for c in range(3)) % 2 for r in range(3)]
print('∂1(cycle) mod 2 =', boundary, ' → cycle; H1(edges) dim 1, H1(filled) dim 0, induced map rank 0')

# G. Monoidal / parallel and Option (Kleisli) --------------------------------
section('G. interchange law in Set (r2: evaluate both sides on actual pairs)')
pair_map = lambda p, q: (lambda ax: (p[ax[0]], q[ax[1]]))          # p × q on pairs
comp_fn = lambda second, first: (lambda z: second(first(z)))
sample = funcs[:9]
inter = all(comp_fn(pair_map(hh, kk), pair_map(ff, gg))((a, x)) == pair_map(compose(hh, ff), compose(kk, gg))((a, x))
            for ff in sample for gg in sample for hh in sample for kk in sample
            for a in range(3) for x in range(3))
print('(h×k)∘(f×g) = (h∘f)×(k∘g) on', len(sample) ** 4 * 9, 'evaluated pairs:', inter)
section('G2. Option pipeline: nonnegative → reciprocal → add one')
def nonneg(x): return x if x >= 0 else None
def recip(x): return None if x == 0 else Q(1, 1) / x
def add1(x): return x + 1
def kleisli(*stages):
    def run(x):
        for st in stages:
            if x is None:
                return None
            x = st(x)
        return x
    return run
for x in (-4, 0, 4, 5):
    print('input', x, '→', kleisli(nonneg, recip, add1)(Q(x)))
section('G3. Kleisli associativity on all partial functions 2→2 (as Option-valued)')
opts = list(product([None, 0, 1], repeat=2))
def kc(g, f):  # g after f, Option-valued
    return tuple(None if f[x] is None else g[f[x]] for x in range(2))
print('triples checked:', len(opts) ** 3, ' associative:',
      all(kc(c, kc(b, a)) == kc(kc(c, b), a) for a in opts for b in opts for c in opts))

# H. Finite stochastic maps -------------------------------------------------
section('H. composition of channels (keep 3/4, flip 1/4)')
P = [[Q(3, 4), Q(1, 4)], [Q(1, 4), Q(3, 4)]]
PP = [[sum(P[i][k] * P[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
print('two-stage channel rows:', [[str(v) for v in row] for row in PP], ' rows sum:', [sum(r) for r in PP])
section('H2. copy one draw vs two independent draws')
for p in (Q(1, 2), Q(1, 4), Q(3, 10)):
    copy = [1 - p, 0, 0, p]
    indep = [(1 - p) ** 2, (1 - p) * p, p * (1 - p), p * p]
    print(f'p={p}: copy {[str(v) for v in copy]}  independent {[str(v) for v in indep]}  disagree {indep[1] + indep[2]}')
section('H3. Bayes reversal is not an inverse channel (prior 1/2,1/2 through P)')
prior = [Q(1, 2), Q(1, 2)]
q = [sum(prior[x] * P[x][y] for x in range(2)) for y in range(2)]
R = [[prior[x] * P[x][y] / q[y] for x in range(2)] for y in range(2)]
roundtrip = [[sum(P[x][y] * R[y][x2] for y in range(2)) for x2 in range(2)] for x in range(2)]
print('P then reverse R gives rows', [[str(v) for v in r] for r in roundtrip], '(not the identity)')

# I. Tangent maps and reverse derivatives ---------------------------------
section('I. chain rule keeps the base point')
f1, df1 = (lambda x: x + 1), (lambda x: 1)
g1, dg1 = (lambda y: y * y), (lambda y: 2 * y)
x0 = 0
print('composite derivative at 0:', dg1(f1(x0)) * df1(x0), ' wrong (g′ at x):', dg1(x0) * df1(x0))
section('I2. tangent / cotangent example f=x², g=y³ at x=2, v=−1, w=2')
fx2, dfx2, gy3, dgy3 = (lambda x: x * x), (lambda x: 2 * x), (lambda y: y ** 3), (lambda y: 3 * y * y)
v, w = -1, 2
t1 = dfx2(2) * v; t2 = dgy3(fx2(2)) * t1
c1 = dgy3(fx2(2)) * w; c0 = dfx2(2) * c1
print('tangent', v, '→', t1, '→', t2, ' cotangent', w, '→', c1, '→', c0, ' pairing', w * t2, c0 * v)
section('I3. parameter used twice: prediction w(wx+b), half squared error')
wv, xv, bv, yv = 2, 3, 1, 10
pred = wv * (wv * xv + bv); err = pred - yv
print('prediction', pred, ' loss', Q(err * err, 2), ' dL/dw', err * (2 * wv * xv + bv), ' dL/db', err * wv)
section('I4. lens composition reproduces the reverse chain rule')
# A lens is (forward, backward) with backward(x, dy) -> dx; compose: backward uses saved f(x).
lens_f = (fx2, lambda x, dy: dfx2(x) * dy)
lens_g = (gy3, lambda y, dz: dgy3(y) * dz)
def lens_compose(lg, lf):
    return (lambda x: lg[0](lf[0](x)), lambda x, dz: lf[1](x, lg[1](lf[0](x), dz)))
comp = lens_compose(lens_g, lens_f)
print('composite lens at x=2: forward', comp[0](2), ' backward(2, dz=2)', comp[1](2, 2))

# J. Image / preimage adjunction (exhaustive finite check) -------------------
section('J. image ⊣ preimage for f: {a,b,c,d} → {0,1,2,3}, a,b↦0, c↦1, d↦2 (3 unreached)')
fmap = {'a': 0, 'b': 0, 'c': 1, 'd': 2}
src, tgt = list(fmap), [0, 1, 2, 3]
subsets = lambda xs: [frozenset(x for i, x in enumerate(xs) if m >> i & 1) for m in range(1 << len(xs))]
img = lambda S: frozenset(fmap[x] for x in S)
pre = lambda T: frozenset(x for x in src if fmap[x] in T)
ok = all((img(S) <= T) == (S <= pre(T)) for S in subsets(src) for T in subsets(tgt))
print('f(S)⊆T ⇔ S⊆f⁻¹(T) for all', len(subsets(src)) * len(subsets(tgt)), 'pairs:', ok)
print('unit example S={a}: f⁻¹(f(S)) =', sorted(pre(img({'a'})))
      , ' counit example T={0,3}: f(f⁻¹(T)) =', sorted(img(pre({0, 3}))))
inter_fail = img({'a'} & {'b'}) == img({'a'}) & img({'b'})
print('image preserves intersection of {a},{b}?', inter_fail)

# K. Yoneda on the category of sets {∅, 1, 2} with all functions -------------
section('K. Yoneda count: natural transformations h_2 ⇒ h_2')
objs = {0: [], 1: [0], 2: [0, 1]}
def homs(X, Y):  # all functions X → Y as tuples
    return list(product(objs[Y], repeat=len(objs[X])))
def precompose(u, v):  # u: X→A, v: Y→X  ↦  u∘v : Y→A
    return tuple(u[v[y]] for y in range(len(v)))
A = 2
families = 1
for X in objs:
    families *= len(homs(X, A)) ** len(homs(X, A))
natural = 0
comps = {X: homs(X, A) for X in objs}
choice_lists = [list(product(comps[X], repeat=len(comps[X]))) for X in objs]
for c0 in choice_lists[0]:
    for c1 in choice_lists[1]:
        for c2 in choice_lists[2]:
            theta = {0: dict(zip(comps[0], c0)), 1: dict(zip(comps[1], c1)), 2: dict(zip(comps[2], c2))}
            good = all(theta[Y][precompose(u, v)] == precompose(theta[X][u], v)
                       for X in objs for Y in objs for u in comps[X] for v in homs(Y, X))
            natural += good
print('candidate families:', families, ' natural:', natural, ' |Hom(2,2)| =', len(homs(2, 2)))

# M. Practice values changed from the text ------------------------------------
section('M. practice 7: changed pullback')
ps = {'s0': 'N', 's1': 'S', 's2': 'S'}
pt = {'t0': 'N', 't1': 'N', 't2': 'S'}
print('compatible pairs:', [(s, t) for s in ps for t in pt if ps[s] == pt[t]])
section('M2. practice 13: two candidate maps against the cyclic shift')
pair_sum = lambda x: [x[0] + x[1], x[1] + x[2], x[2] + x[3], x[3] + x[0]]
first_only = lambda x: [x[0], 0, 0, 0]
probe = [3, -1, 0, 2]
print('pair_sum: map∘shift', pair_sum(shift(probe)), ' shift∘map', shift(pair_sum(probe)))
print('first_only: map∘shift', first_only(shift(probe)), ' shift∘map', shift(first_only(probe)))
all_ok = all(pair_sum(shift(list(x))) == shift(pair_sum(list(x))) for x in product(range(-1, 2), repeat=4))
print('pair_sum equivariant on all 81 signals in {-1,0,1}^4:', all_ok)
section('M3. practice 14: lens composite for f(x)=3x+1, g(y)=sin y at x=0, dz=1')
import math
lf = (lambda x: 3 * x + 1, lambda x, dy: 3 * dy)
lg = (math.sin, lambda y, dz: math.cos(y) * dz)
c14 = lens_compose(lg, lf)
print('forward', round(c14[0](0), 6), ' backward', round(c14[1](0, 1), 6), ' = 3cos(1)')

# L. Capstone migration -------------------------------------------------------
section('N. r2 corrections')
# N1 lens worked example with its own values (not practice 10's)
cl = lens_compose(lens_g, lens_f)
print('N1 lens f=x², g=y³ at x=1, dz=1: forward', cl[0](1), ' backward', cl[1](1, 1))
# N1b static cotangent preset in C16 for f=x+1, g=y² at x=1, q=1
fa, dfa, ga, dga = (lambda x: x + 1), (lambda x: 1), (lambda y: y * y), (lambda y: 2 * y)
q0 = 1
print('N1b C16 cotangent lane at x=1, q=1:', q0, '→', dga(fa(1)) * q0, '→', dfa(1) * dga(fa(1)) * q0,
      ' (forward point 1 → 2 → 4)')
# L6 live values at a few x for f=x+1 then y²: correct vs wrong derivative
print('N1c L6 x→(correct g′(f(x))·f′(x), wrong g′(x)·f′(x)):',
      [(x, dga(fa(x)) * dfa(x), dga(x) * dfa(x)) for x in (-2, -1, 0, 1, 2)])
# N2 practice 7 replacement data (5 pairs; s0,t1 incompatible)
ps2 = {'s0': 'N', 's1': 'S', 's2': 'S'}
pt2 = {'t0': 'N', 't1': 'S', 't2': 'S'}
pairs7 = [(s, t) for s in ps2 for t in pt2 if ps2[s] == pt2[t]]
print('N2 practice 7 pairs:', pairs7, ' count', len(pairs7), ' (s0,t1) compatible:', ('s0', 't1') in pairs7)
# N3 practice 9 at p = 1/3 (L5 slider moves in 5 % steps, so 1/3 is unreachable)
p = Q(1, 3)
print('N3 p=1/3 copy', [str(v) for v in (1 - p, 0, 0, p)], ' independent',
      [str(v) for v in ((1 - p) ** 2, (1 - p) * p, p * (1 - p), p * p)], ' disagreement', 2 * p * (1 - p))
print('N3 slider values (5 % steps) include 1/3?', any(Q(k, 20) == p for k in range(21)))
# N5 group bridge: shift^k for k=0..3 commutes with convolution; generator suffices
def shift_k(x, k):
    for _ in range(k):
        x = shift(x)
    return x
print('N5 conv∘shift^k = shift^k∘conv for k=0..3:',
      [circ_conv(shift_k(xsig, k), kern) == shift_k(circ_conv(xsig, kern), k) for k in range(4)])
print('N5 shift^4 = identity:', shift_k(xsig, 4) == xsig)
print('N5 invariance (trivial output action): sum(x) =', sum(xsig), ' sum(shift x) =', sum(shift(xsig)))
# N12 triangle identities' content on the L7 map, and preimage ⊣ ∀_f
print('N12 f(f⁻¹(f(S))) = f(S) for all 16 S:', all(img(pre(img(S))) == img(S) for S in subsets(src)))
print('N12 f⁻¹(f(f⁻¹(T))) = f⁻¹(T) for all 16 T:', all(pre(img(pre(T))) == pre(T) for T in subsets(tgt)))
forall = lambda S: frozenset(y for y in tgt if all(x in S for x in src if fmap[x] == y))
print('N13 preimage ⊣ ∀_f on all 256 pairs:',
      all((pre(T) <= S) == (T <= forall(S)) for S in subsets(src) for T in subsets(tgt)),
      ' ∀_f({a,c}) =', sorted(forall({'a', 'c'})))
# N14 L3 with the element map fixed at flip: which lists does sort pass on?
passes = [xs for xs in lists if lmap(flip, sorted(xs)) == sorted(lmap(flip, xs))]
print('N14 sort passes with flip on', len(passes), 'of', len(lists), 'lists; all have ≤1 distinct value:',
      all(len(set(xs)) <= 1 for xs in passes))
# N17 practice 11 changed: map a,b→0, c→1 into {0,1,2}; S={b,c}
f11 = {'a': 0, 'b': 0, 'c': 1}
S11 = {'b', 'c'}
img11 = {f11[x] for x in S11}
print('N17 practice 11: f(S) =', sorted(img11), ' f⁻¹(f(S)) =', sorted(x for x in f11 if f11[x] in img11),
      ' f(f⁻¹({0,2})) =', sorted({f11[x] for x in f11 if f11[x] in {0, 2}}))
# N9 fan-out: the reverse derivative of copying adds the two contributions
use_inner = err * xv * wv          # through the inner w (in wx+b), times outer w
use_outer = err * (wv * xv + bv)   # through the outer multiplying w
print('N9 dL/dw split: outer use', use_outer, '+ inner use', use_inner, '=', use_outer + use_inner)

section('L. data migration: merge North/South into Region')
old_s, old_t = {'s0': 'North', 's1': 'South'}, {'t0': 'North', 't1': 'South'}
old_pairs = [(s, t) for s in old_s for t in old_t if old_s[s] == old_t[t]]
ren_s, ren_t = {'s0': 'S0', 's1': 'S1'}, {'t0': 'T0', 't1': 'T1'}
site_map = {'North': 'Region', 'South': 'Region'}
new_s = {ren_s[s]: site_map[v] for s, v in old_s.items()}
new_t = {ren_t[t]: site_map[v] for t, v in old_t.items()}
new_pairs = [(s, t) for s in new_s for t in new_t if new_s[s] == new_t[t]]
images = sorted({(ren_s[s], ren_t[t]) for s, t in old_pairs})
print('old pairs', len(old_pairs), ' new pairs', len(new_pairs), ' images of old pairs', len(images),
      ' surjective:', len(images) == len(new_pairs))
