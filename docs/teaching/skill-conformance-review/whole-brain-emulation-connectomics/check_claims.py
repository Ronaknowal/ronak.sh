"""Checks of the lesson Whole-Brain Emulation & Connectomics. Writes nothing in the repository (temporary folder only).
  1. judge.py, run again into a temporary folder, reproduces the results module and judge.stdout.txt byte for byte.
  2. connectome_sim.py run again for world 3501 (base) reproduces that run of runs.json.
  3. The second lab's data (world 3501) agrees with runs.json.
  4. The page's JavaScript port of the five-cell circuit agrees with hub.json (node check_hub_port.mjs).
  5. The rendered page text (evidence/page.txt, written by check_page.mjs ... text) holds every simulated number it
     prints from the results module, the success-line verdicts, the binomial values of the box in section 7, and the
     quoted source figures; and no practice answer appears outside the practice section.
Usage: OMP_NUM_THREADS=1 python check_claims.py
"""
import json, os, re, subprocess, sys, tempfile, shutil
import numpy as np
from scipy.stats import binom

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'neuro-connectome')
DATA = os.path.join(ROOT, 'src', 'learn', 'data')
fails = []
def ok(cond, what):
    print(('ok    ' if cond else 'FAIL  ') + what)
    if not cond:
        fails.append(what)

# 1. judge again, into a temporary folder
tmp = tempfile.mkdtemp()
try:
    env = dict(os.environ, JUDGE_OUT_JS=os.path.join(tmp, 'r.js'), OMP_NUM_THREADS='1')
    out = subprocess.run([sys.executable, '-B', os.path.join(CODE, 'judge.py')], env=env, capture_output=True, text=True, encoding='utf-8').stdout
    ok(out == open(os.path.join(CODE, 'judge.stdout.txt'), encoding='utf-8').read(), 'judge.py reprints judge.stdout.txt byte for byte')
    ok(open(os.path.join(tmp, 'r.js'), encoding='utf-8').read() == open(os.path.join(DATA, 'neuro-connectome-results.js'), encoding='utf-8').read(), 'judge.py rewrites the results module byte for byte')
finally:
    shutil.rmtree(tmp)

# 2. one run again
sys.dont_write_bytecode = True  # no cache files in the deployed folder
sys.path.insert(0, CODE)
from connectome_sim import run  # noqa: E402
runs = json.load(open(os.path.join(CODE, 'runs.json')))
saved = next(r for r in runs if r['cond'] == 'base' and r['seed'] == 3501)
again = run(3501, 'base')
ok(again['res'] == saved['res'] and again['settings'] == saved['settings'], 'connectome_sim.py reproduces world 3501 (base) exactly')

# 3. the second lab against runs.json
txt = open(os.path.join(DATA, 'neuro-connectome-lab2.js'), encoding='utf-8').read()
lab2 = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
ok(all(abs(lab2['mean_score'][a][i] - saved['res'][a][i]) < 1e-12 for a in lab2['mean_score'] for i in (0, 1)), 'lab 2 means equal world 3501 of runs.json')
ok(all(abs(np.mean([s['score'][a][0] for s in lab2['stims']]) - saved['res'][a][0]) < 6e-4 for a in lab2['mean_score']), 'lab 2 per-stimulation correlations average to the run (rounding only)')

# 4. the circuit port
r = subprocess.run(['node', os.path.join(HERE, 'check_hub_port.mjs')], capture_output=True, text=True, encoding='utf-8')
ok(r.returncode == 0 and '21 of 21 points agree' in r.stdout, 'JavaScript circuit equals hub_circuit.py on 21 points')

# 5. the rendered page
page = open(os.path.join(HERE, 'evidence', 'page.txt'), encoding='utf-8').read().replace('\r\n', '\n')
rj = open(os.path.join(DATA, 'neuro-connectome-results.js'), encoding='utf-8').read()
R = json.loads(rj[rj.index('{'):rj.rindex('}') + 1])
f3 = lambda v: '—' if v != v else ('.000' if abs(v) < 0.0005 else (f'{v:.3f}'.replace('0.', '.', 1) if v >= 0 else '−' + f'{-v:.3f}'.replace('0.', '.', 1)))
M = lambda c, a, s='corr': f3(R['summary'][c]['arms'][a][s]['median'])
body, practice = page.split('\nPractice\n', 1) if '\nPractice\n' in page else (page, '')
need = {
    'bare map, base': M('base', 'bare map'), 'walks, base': M('base', 'walks'), 'one hop, base': M('base', 'one hop'),
    'map + rates, base': M('base', 'map + rates'), 'half rates, base': M('base', 'map + half rates'), 'shuffled, base': M('base', 'shuffled map + rates'),
    'look-up, base': M('base', 'look-up'), 'blend, base': M('base', 'blend'), 'look-up rise': M('base', 'look-up', 'rise'), 'map + rates rise': M('base', 'map + rates', 'rise'),
    'train5 look-up': M('train5', 'look-up'), 'modular0 look-up': M('modular0', 'look-up'), 'spread0 gap bare': M('spread0_gap', 'bare map'),
    'state03 limit': M('state03', 'limit, training state'), 'state03 re-measured': M('state03', 'map + rates re-measured'), 'state03 one hop': M('state03', 'one hop'),
    'realistic drop': f3(R['drops']['err_realistic']['map + rates']['median']), 'heavy map + rates': M('err_heavy', 'map + rates'),
}
for k, v in need.items():
    ok(v in body, f'page body prints {k} = {v}')
for l in R['lines']:
    pat = re.compile(r'line ' + l['id'] + r'\b.{0,60}?' + ('held' if l['pass_'] else 'failed'))
    ok(bool(pat.search(body)) or (l['id'] == 'D1'), f"line {l['id']} printed as {'held' if l['pass_'] else 'failed'}")
ok(f"{binom.sf(4, 5, .77):.3f}" in body and f"{binom.sf(4, 10, .77):.3f}" in body, 'section 7 box: 0.271 and 0.987 as computed')
sources = ['127,978', '53 million', '∼130 million', '0.72', '0.77', 'between 92% and 96%', '87%', '94%', '185 neurons', '12%', '1.5%', '57,216', '16,087',
           '133.7 million', '149.8 M', '104 cells', '75,909', '601 neurons', '86 billion', '3,000 neurons', '302', '385', '91%', '164', '84%', '734', '31 cell types', '127,400']  # 127,978 / 53 million: the preprint, still printed beside the published counts
for s in sources:
    ok(s in body, f'source figure “{s}” on the page')
# Full pass (29 Dec 2026): sources read since the first build, and the arithmetic printed on them.
# Buhmann et al. 2021, Fig. 2e (calyx, threshold 5 synapses): TP 1965, TN 212, FP 28, FN 74; edge accuracy .96 (calyx), .92
# (lateral horn) against a neuron-proximity baseline .39 and .69. Dorkenwald et al. 2024 (Nature): 139,255 neurons, 54.5 million
# synapses between them, 0.0175 mm³ of neuropil. Randi et al. 2023 (abstract): 23,427 pairs. Buhmann et al. 2020: (4, 4, 40) nm.
TP, TN, FP, FN = 1965, 212, 28, 74
for s in ['1,965 real strong connections found', '74 missed', '28 reported as strong', '212 pairs', '138 projection neurons', '528 Kenyon cells',
          '0.39 in the calyx and 0.69 in the lateral horn, against 0.96 and 0.92', '139,255 neurons', '54.5 million', '0.0175 mm³', '23,427 pairs', '4 × 4 × 40 nm',
          'many synapses are polyadic']:
    ok(s in body, f'full-pass source figure “{s}” on the page')
ok(TP + TN + FP + FN == 2279 and '2,279' in body, 'the four calyx counts add to 2,279, as printed')
ok(f'{100 * (TP + TN) / 2279:.1f}%' in body, f'pairs right: {(TP + TN) / 2279:.4f} printed as {100 * (TP + TN) / 2279:.1f}%')
ok(f'74 of {TP + FN:,} real strong connections missed ({100 * FN / (TP + FN):.1f}%)' in body, 'missed share 74 / 2,039 printed as computed')
ok(f'28 of {TP + FP:,} reported ones false ({100 * FP / (TP + FP):.1f}%)' in body, 'false share 28 / 1,993 printed as computed')
ok(abs((TP + TN) / 2279 - 0.96) < 0.005, 'the counts reproduce the paper\'s edge accuracy of 0.96')
ok(f'{0.0175 ** (1 / 3):.2f} mm on a side' in body, f'cube of 0.0175 mm³: side {0.0175 ** (1 / 3):.4f} mm')
p7 = binom.sf(4, 7, .77)
ok(f'probability {p7:.3f}' in body and f'about {round(100 * (1 - p7))}% of the time' in body, f'detector drawing: P(X ≥ 5 | 7, 0.77) = {p7:.4f}, complement {1 - p7:.3f}')
ok('27 December 2026' in page and '29 December 2026' in page, 'reference dates of both reading passes on the page')
ok('\nPractice\n' in page, 'the practice section was found, so the leak checks below look at the body only')
for leak in ['0.655', '.655', '0.3932', '0.2621', 'by about 0.05', 'about 0.02 higher', '8 of the 10 worlds']:
    ok(leak not in body, f'practice answer “{leak}” not in the body before the practice section')
vals = [v for s in lab2['stims'] for a in s['score'].values() for v in a] + [v for a in lab2['mean_score'].values() for v in a]
meds = [R['summary'][c]['arms'][a]['corr']['median'] for c in ['base', 'err_miss12', 'err_miss25', 'err_false1', 'err_sign6', 'err_realistic', 'err_heavy'] for a in R['summary'][c]['arms']]  # what the runs drawing and Lab 3 can show
for x in (0.655,):
    ok(not any(abs(v - x) < 0.0005 for v in vals), f'practice number {x} is no lab 2 state')
    ok(not any(abs(v - x) < 0.0005 for v in meds), f'practice number {x} is no median the labs or tables can show')
ok('practice_mixed' not in body, 'the practice script and its output are linked only from the practice section')
pm = open(os.path.join(CODE, 'practice_mixed.stdout.txt'), encoding='utf-8').read()
ok('positive in 8 of 10' in pm and 'mean +0.048' in pm, 'practice 3 solution (8 of the 10 worlds, about 0.05) agrees with practice_mixed.stdout.txt')
labels = open(os.path.join(HERE, 'evidence', 'labels.txt'), encoding='utf-8').read()
for leak in ['0.655', '.655']:
    ok(leak not in labels, f'practice answer “{leak}” not in drawing labels')
print(f'\n{len(fails)} failures')
sys.exit(1 if fails else 0)
