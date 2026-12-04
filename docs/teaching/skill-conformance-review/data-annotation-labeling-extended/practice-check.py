"""Practice-leak check for data-annotation-labeling-extended (run with python -B).

1. Recomputes every practice answer exactly with fractions.
2. Enumerates every reachable state of both labs and builds the set of strings
   each state prints, formatted as the page formats them:
   evidence lab (prior .5 and A .9/.9 fixed; B's sensitivity and specificity in
   twentieths 1..19; B's 0 counted once or twice = 722 states): both posterior
   class fractions, both posterior decimals (3 places), every mass-line value
   (up to 8 places), every factor (2 places, also the slider outputs) and the
   readout likelihood ratio (2 places, always >= 1);
   audit lab (difficult share 0..100 %, difficult items audited 0..40 in 5s =
   909 states): pooled fraction and percentage, weighted percentage, stratum rates.
3. Asserts that no lab state prints a practice 1 or practice 3 answer string
   (both class fractions, both decimals, masses and their sum, ratios). The
   practice 1 solution writes its complements as (1 − .72) and (1 − .81), so no
   derived factor string is printed.
4. Optionally scans rendered page text (JSON with key page.text) for answers and
   setup phrases before the practice section.

usage: python -B practice-check.py [rendered.json]
"""
import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction as F


def rnd(x, places):
    """JS Number(x.toFixed(places)) for an exact fraction, trailing zeros dropped."""
    q = Decimal(x.numerator) / Decimal(x.denominator)
    text = format(q.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP).normalize(), 'f')
    return text


def prob(x, places=2):
    """The page's probability format: no leading zero below 1."""
    text = rnd(x, places)
    return text[1:] if text.startswith('0.') else text


def frac(x):
    return str(x.numerator) if x.denominator == 1 else f'{x.numerator}/{x.denominator}'


def pct(x, places=1):
    return rnd(100 * x, places) + '%'


# ---------------------------------------------------------------- practice answers
prior, P, Q = F(3, 10), (F(93, 100), F(72, 100)), (F(81, 100), F(88, 100))  # (sensitivity, specificity)
m1 = prior * P[0] * (1 - Q[0])
m0 = (1 - prior) * (1 - P[1]) * Q[1]
p1 = m1 / (m0 + m1)
rP, rQ = P[0] / (1 - P[1]), Q[1] / (1 - Q[0])
assert p1 == F(5301, 22549) and rQ > rP
p3_pooled = F(2 + 8 + 18, 120)
p3_weighted = F(7, 10) * F(2, 40) + F(25, 100) * F(8, 40) + F(5, 100) * F(18, 40)
assert p3_weighted == F(43, 400)
answers = {
    'p1': {frac(p1), frac(1 - p1), prob(p1, 3), prob(1 - p1, 3), prob(m1, 8), prob(m0, 8), prob(m0 + m1, 8),
           rnd(rP, 2), rnd(rQ, 2)},
    'p2': {frac(F(8, 11)), frac(F(7, 9))},
    'p3': {frac(p3_pooled), pct(p3_pooled), pct(p3_weighted, 2), pct(p3_weighted), rnd(p3_weighted, 4)},
}

# ---------------------------------------------------------------- evidence lab strings
evidence = {'fractions': set(), 'decimals': set(), 'masses': set(), 'factors': set(), 'ratios': set()}
where = {}
for sens in range(1, 20):
    for spec in range(1, 20):
        x = 20 - sens
        for copy in (0, 1):
            tag = f'B sens {prob(F(sens, 20))} spec {prob(F(spec, 20))} copy {copy}'
            z, o = F(1, 2), F(1, 2)
            found = {'masses': {prob(z, 8), prob(o, 8)}, 'factors': {prob(F(sens, 20)), prob(F(spec, 20))}}
            for f0, f1 in [(F(2, 20), F(18, 20))] + [(F(spec, 20), F(x, 20))] * (1 + copy):
                found['factors'] |= {prob(f0), prob(f1)}
                z, o = z * f0, o * f1
                found['masses'] |= {prob(z, 8), prob(o, 8)}
            post = o / (z + o)
            found['fractions'] = {frac(post), frac(1 - post)}
            found['decimals'] = {prob(post, 3), prob(1 - post, 3)}
            r = F(spec, x)
            found['ratios'] = {rnd(max(r, 1 / r), 2)}
            for kind, values in found.items():
                evidence[kind] |= values
                for value in values:
                    where.setdefault(value, tag)

# ---------------------------------------------------------------- audit lab strings
audit = set()
for share in range(101):
    for n in range(0, 41, 5):
        w = (F(100 - share, 100), F(share, 100))
        rates = (F(1, 10), F(2, 5) if n else None)
        pooled = F(2 + 2 * n // 5, 20 + n)
        audit |= {frac(pooled), pct(pooled), pct(rates[0])}
        if rates[1] is not None:
            audit.add(pct(rates[1]))
        if n or share == 0:
            weighted = w[0] * rates[0] + (w[1] * rates[1] if n else 0)
            audit.add(pct(weighted))

lab_strings = set().union(*evidence.values()) | audit
report = {
    'answers': {k: sorted(v) for k, v in answers.items()},
    'evidence_states': 722, 'audit_states': 909,
    'p1_hits': {a: where.get(a, 'audit') for a in answers['p1'] & lab_strings},
    'p3_hits': {a: where.get(a, 'audit') for a in answers['p3'] & lab_strings},
    'p2_coincidences': {a: where.get(a, 'audit') for a in answers['p2'] & lab_strings},
}
assert not report['p1_hits'], report['p1_hits']
assert not report['p3_hits'], report['p3_hits']

if len(sys.argv) > 1:
    text = json.load(open(sys.argv[1], encoding='utf-8'))['page']['text']
    body = text.split('8. Practice: interrogate the evidence')[0]
    # Section 3's E-step prints a class-1 mass of 7/30, a different quantity from
    # practice 3's pooled rate; the solution writes that rate as 28/120, so the body
    # scan looks for 28/120 and reports any 7/30 occurrences separately.
    report['body_7_30_occurrences'] = body.count('7/30')
    phrases = sorted((answers['p1'] | answers['p3'] | {'8/11', '28/120'}) - {'7/30'}) + [
        'spam', 'moderator', '.8 and .3', 'studio', 'night photo', 'customer upload', 'three-stratum']
    report['body_hits'] = {p: body.count(p) for p in phrases if len(p) > 3 and p in body}
    assert not report['body_hits'], report['body_hits']
print(json.dumps(report, indent=1))
