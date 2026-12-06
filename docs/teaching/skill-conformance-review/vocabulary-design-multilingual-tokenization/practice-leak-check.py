"""Practice A and C leak check against every reachable lab state.

python -B practice-leak-check.py

Practice A: masses news 121, forum 25, legal 4; 20 draws.
  The mass lab (alpha .5 fixed, integer masses 0..100, alpha=1 reference shown)
  must not reproduce the full share triple at either alpha.
Practice C: V 50,257 -> 100,514, d 1,600, T 1,200 -> 975.
  The storage lab (V 32,000..256,000 step 1,000; d 256..8,192 step 256; tied or
  untied) must not print the parameter count or MiB; the work lab (baseline
  V 32,000, T 1,000; candidate V step 1,000, candidate T 1..2,000) must not
  print the pair ratio, and no combination of the practice's own numbers
  (either V rounded to a slider step, either T) may print the head ratio 1.625.
  1.625 needs V x T = 52,000,000 in the lab; T 975 would need V 53,333 (not a
  step) and T 1,200 would need V 43,333. The ratio remains a dense value the lab
  can show for an unrelated state (e.g. V 52,000, T 1,000).
"""
from fractions import Fraction
from math import floor, sqrt


def fmt(value, digits):
    # formatNeural: Number(value.toFixed(digits)).toString()
    return repr(float(f"{value:.{digits}f}"))


def apportion(shares, total):
    quotas = {k: v * total for k, v in shares.items()}
    result = {k: floor(q) for k, q in quotas.items()}
    order = sorted(quotas, key=lambda k: (-(quotas[k] - result[k]), k))
    for k in order[: total - sum(result.values())]:
        result[k] += 1
    return result


masses = {"news": 121, "forum": 25, "legal": 4}
answers = {}
for alpha in (1, 0.5, 0):
    w = {k: (v ** alpha if v > 0 else 0) for k, v in masses.items()}
    s = sum(w.values())
    shares = {k: v / s for k, v in w.items()}
    answers[alpha] = (shares, apportion(shares, 20))
    print("A alpha", alpha, {k: round(v, 4) for k, v in shares.items()}, answers[alpha][1])
assert answers[1][1] == {"news": 16, "forum": 3, "legal": 1}
assert answers[0.5][1] == {"news": 12, "forum": 6, "legal": 2}
assert answers[0][1] == {"news": 6, "forum": 7, "legal": 7}
zero = {"news": 121, "forum": 25}
for alpha in (1, 0.5, 0):
    w = {k: v ** alpha for k, v in zero.items()}
    tot = sum(w.values())
    print("A legal=0 alpha", alpha, apportion({k: v / tot for k, v in w.items()}, 20))

target = {a: tuple(fmt(100 * answers[a][0][k], 2) for k in masses) for a in (1, 0.5)}
hits = []
for a in range(101):
    for b in range(101):
        for c in range(101):
            m = (a, b, c)
            if not any(m):
                continue
            for alpha in (1, 0.5):
                w = [x ** alpha if x > 0 else 0 for x in m]
                s = sum(w)
                if tuple(fmt(100 * x / s, 2) for x in w) == target[alpha]:
                    hits.append((alpha, m))
print("A mass-lab triples reproducing a practice share triple:", hits)
assert not hits

V, d, T0, T1 = 50257, 1600, 1200, 975
params = V * d
mib = Fraction(params * 2, 2 ** 20)
print("C params", params, "MiB", float(mib), "untied", float(2 * mib))
storage = set()
for k in range(32, 257):
    for m in range(1, 33):
        p = k * 1000 * m * 256
        for tables in (1, 2):
            storage.add(p * tables)
assert params not in storage and 2 * params not in storage
mib_strings = {fmt(p * 2 / 2 ** 20, 3) for p in storage}
assert fmt(float(mib), 3) not in mib_strings and fmt(float(2 * mib), 3) not in mib_strings
head = 2 * Fraction(T1, T0)
pair = Fraction(T1, T0) ** 2
print("C head", float(head), "pair", float(pair))
pairs = {fmt((t / 1000) ** 2, 4) for t in range(1, 2001)}
assert fmt(float(pair), 4) not in pairs
head_s = fmt(float(head), 4)
own_v = {round(v / 1000) * 1000 for v in (V, 2 * V)} | {floor(v / 1000) * 1000 for v in (V, 2 * V)} | {floor(v / 1000) * 1000 + 1000 for v in (V, 2 * V)}
own_t = {T0, T1}
own_hits = [(v, t, fmt(t * v / 32000000, 4)) for v in own_v for t in own_t if fmt(t * v / 32000000, 4) == head_s or fmt((t / 1000) ** 2, 4) == fmt(float(pair), 4)]
for v in sorted(own_v):
    for t in sorted(own_t):
        print("  lab V", v, "T", t, "-> head", fmt(t * v / 32000000, 4), "pairs", fmt((t / 1000) ** 2, 4))
print("C own-number lab states printing the head or pair answer:", own_hits)
assert not own_hits
dense = [(v, t) for v in range(32000, 256001, 1000) for t in (T0, T1) if fmt(t * v / 32000000, 4) == head_s]
print("C lab states at the practice's T values printing 1.625:", dense)
assert not dense
print("C work-lab baseline T is fixed at 1,000, so the practice baseline 1,200 cannot be set")
print("all checks passed")
