"""Works out every practice answer of the cable lesson and checks that the page's solutions print
the same digits (searched in the topic source).  Exit status 1 on a mismatch.  Writes nothing."""
import math, os, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', '..', '..', '..', 'src', 'learn', 'data', 'topics', 'cable.jsx'), encoding='utf-8').read()
fails = []
def need(text, why):
    print(f'{why}: {text}')
    if text not in src:
        fails.append(f'{why}: "{text}" not in the solution')

# 1. thin basal dendrite
lam = math.sqrt(0.5e-4 / (4 * 100 * (1 / 30) * 1e-3)) * 1e4
need(f'= {lam / 1e4:.4f} cm = {lam:.1f} µm', '1 length constant')
need(f'{lam:.1f} × ln 2 = {lam * math.log(2):.1f} µm', '1 halving')
need(f'1/cosh(300/{lam:.1f}) = {1 / math.cosh(300 / lam):.3f}', '1 sealed 300 um')
# 2. short and long
need(f'1/cosh(0.3) = {1 / math.cosh(0.3):.3f} and 1/cosh(1.5) = {1 / math.cosh(1.5):.3f}', '2 shares')
need(f'a loss of {100 * (1 - 1 / math.cosh(0.3)):.1f} %', '2 loss')
# 3. fork
p, a, b = 3 ** 1.5, 1.5 ** 1.5, 2 ** 1.5
need('<M>{"3^{1.5}"}</M> = ' + f'{p:.3f}; ' + '<M>{"1.5^{1.5} + 2^{1.5}"}</M> = ' + f'{a:.3f} + {b:.3f} = {a + b:.3f}', '3 sums')
need('<M>{"(' + f'{p:.3f} - {a:.3f}' + ')^{2/3}"}</M> = ' + f'{(p - a) ** (2 / 3):.3f} µm', '3 daughter')
for raw in ('3^1.5', '^(2/3)', '1e5 ×'):
    if raw in src:
        fails.append(f'raw notation "{raw}" still in the page source')
# 4. d_lambda
lf = 1e5 * math.sqrt(1 / (4 * math.pi * 100 * 150 * 1))
ratio = 500 / (0.1 * lf)
n = int((ratio + 0.9) / 2) * 2 + 1
need(f'= {lf:.1f} µm; 500/(0.1 × {lf:.1f}) = {ratio:.2f}; int(({ratio:.2f} + 0.9)/2) × 2 + 1 = {n}', '4 count')
need(f'Run again with {3 * n} compartments', '4 tripled')
# 5. bound
need(f'4.0/500 = {4.0 / 500:.4f} pC and 4.0/350 = {4.0 / 350:.5f} pC: between {4000 / 500:.1f} and {4000 / 350:.1f} fC', '5 bound')
# 6. wrapped: (1 / 0.5)^2
need(f'It grows {round((1 / 0.5) ** 2)} times'.replace('4 times', 'four times'), '6 factor')
print(f'{len(fails)} failures')
for x in fails:
    print('FAIL', x)
sys.exit(1 if fails else 0)
