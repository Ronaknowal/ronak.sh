"""Practice leak check for Inference Cost Economics & Compute Scaling.

Usage: python -B leak-check.py [rendered-text.txt]

1. Recomputes the four rewritten practices (2, 4, 12, 16) with exact decimals.
2. Shows, from the lab models' fixed constants and control ranges, that no lab state
   reproduces those practices' setups.
3. If a rendered-text dump of the page (practice solutions removed) is given, checks that
   no practice answer string appears in the body, drawing labels or lab readouts.
"""
from decimal import Decimal as D
import sys

answers = {}
# Practice 2: declared rates 3 / 0.30 / 3.75 / 6 / 15 USD per million tokens.
rates = {'uncached': D('3'), 'read': D('0.30'), 'w5': D('3.75'), 'w1h': D('6'), 'out': D('15')}
counts = {'uncached': 80, 'read': 600, 'w5': 200, 'w1h': 100, 'out': 60}
parts = {k: counts[k] * rates[k] / D(10**6) for k in counts}
total2 = sum(parts.values())
assert total2 == D('0.00267'), total2
assert 300 * D('3.75') / D(10**6) == D('0.001125')
answers[2] = ['0.00267', '0.001125']
# The request-bill lab (D02) multiplies counts by fixed rates 2 / 2.5 / 4 / 0.1 / 10; none equals 3, 0.30, 3.75, 6 or 15.
lab_rates = {D('2'), D('2.5'), D('4'), D('0.1'), D('10')}
assert not (set(rates.values()) & lab_rates)

# Practice 4: first 0.75, conditional retry 0.45, $0.02 per attempt.
first, cond, cost = D('0.75'), D('0.45'), D('0.02')
expense = cost * (1 + (1 - first))
success = first + (1 - first) * cond
assert expense == D('0.025') and success == D('0.8625')
ratio = expense / success
assert str(ratio)[:9] == '0.0289855', ratio
answers[4] = ['0.8625', '0.0289855', '0.025']
# The retry lab (D23) uses sliders whose reachable values are k/10, and a fixed $0.01 attempt cost.
reachable = {D(k) / 10 for k in range(11)}
assert first not in reachable and cond not in reachable

# Practice 12: 130,000 usable per slot, demand 300,000, one failure.
usable, demand = 130000, 300000
slots = -(-demand // usable) + 1
assert slots == 4 and (slots - 1) * usable == 390000 and (slots - 2) * usable == 260000
answers[12] = ['390,000', '260,000']
# The failure lab (D17) has 100,000 nominal tasks per replica and a usable fraction in [0, 1].
assert usable > 100000

# Practice 16: hypothetical 19-position cache for the 6-layer, 4-head, width-32, float32 checkpoint.
per_tensor = 1 * 4 * 19 * 32 * 4
assert per_tensor == 9728 and 12 * per_tensor == 116736
assert 2 * 6 * 4 * 32 * 4 == 6144
answers[16] = ['116,736', '9,728', '2,432']
# The KV labs (D06/D07) compute 2*32*h*128*P*2 bytes = 16,384*h*P; 116,736 is not a multiple of 16,384.
assert 116736 % 16384 != 0

print('practice answers recomputed; lab constants and ranges cannot reproduce practices 2, 4, 12 and 16')
if len(sys.argv) > 1:
    text = open(sys.argv[1], encoding='utf8').read()
    hits = [(k, a) for k, values in answers.items() for a in values if a in text]
    for k, a in hits:
        print(f'LEAK practice {k}: "{a}" appears outside its solution')
    print('rendered-text leaks:', len(hits))
