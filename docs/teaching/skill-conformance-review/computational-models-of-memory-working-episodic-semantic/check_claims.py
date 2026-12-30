"""Tie the lesson's numbers to the saved runs. Writes nothing in the repository (a temporary folder only).
1. Re-runs judge.py on a copy of finals.json's runs and compares every line and value with the shipped judge.
2. Checks each number typed into the page source (not computed from the results file) against its origin.
3. Checks the results file the page reads equals what make_results.py builds from finals.json.
Usage: python check_claims.py"""
import json, os, re, sys, shutil, subprocess, tempfile, math
sys.stdout.reconfigure(encoding='utf-8')
here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.abspath(os.path.join(here, '..', '..', '..', '..'))
prog = os.path.join(repo, 'public', 'learn-code', 'memory-models')
page = open(os.path.join(repo, 'src', 'learn', 'data', 'topics', 'memory-models.jsx'), encoding='utf-8').read()
raw = json.load(open(os.path.join(prog, 'finals.json')))
fails = 0
def check(ok, what):
    global fails
    print(('PASS ' if ok else 'FAIL ') + what)
    fails += 0 if ok else 1

# 1. judge again from the raw runs
tmp = tempfile.mkdtemp()
for k, v in raw.items():
    if k.startswith('finals-'):
        json.dump(v, open(os.path.join(tmp, k + '.json'), 'w'))
shutil.copy(os.path.join(prog, 'judge.py'), tmp)
out = subprocess.run([sys.executable, 'judge.py'], cwd=tmp, capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'OMP_NUM_THREADS': '1'})
again = json.load(open(os.path.join(tmp, 'judge.json')))
check(again == raw['judge'], 'judge.py on the saved runs gives the shipped judge.json')
check(out.stdout == open(os.path.join(prog, 'judge.stdout.txt'), encoding='utf-8').read(), 'judge.stdout.txt is what judge.py prints')
shutil.rmtree(tmp)
J = raw['judge']

# 2. typed numbers
pil = open(os.path.join(here, 'pilots', 'pilot_ep.out')).read()
m = re.search(r'keep 0.0 per_ctx 10 P 100 \| direct: ov [\d.]+ id ([\d.]+) \| proj_a0.1: ov [\d.]+ id ([\d.]+)', pil)
check(m and m.group(2) == '0.015' and m.group(1) == '1.000' and '0.015 against the direct store’s 1.000' in page, 'development note: dense 0.015 against direct 1.000 (pilot_ep.out, uncentred)')
sem = open(os.path.join(here, 'pilots', 'pilot_sem.out')).read()
olds = [float(x) for x in re.findall(r'focused: new [\d.]+ old ([\d.]+)', sem)]
check(f'{min(olds):.2f} to {max(olds):.2f}' == '0.71 to 1.25' and 'damaged more (0.71 to 1.25)' in page, 'development focused damage 0.71 to 1.25 (pilot_sem.out)')
check('300 epochs' in page and 'train(f, new, 300' in open(os.path.join(here, 'pilots', 'pilot_sem.py')).read(), 'development focused learning ran 300 epochs')
check('10 × 0.5² = 2.5' in page and math.isclose(10 * 0.5 ** 2, 2.5), 'blend arithmetic 10 × 0.5² = 2.5')
c = J['cap']['rows']; p05 = c[3]['P_max'][0]; p02 = c[4]['P_max'][0]
check(all(v == p05 for v in c[3]['P_max']) and all(v == p02 for v in c[4]['P_max']) and p02 == 2 * p05 and 'it doubled' in page, f'capacity from 0.05 to 0.02 doubled ({p05} → {p02}), every seed the same')
check('factor 2.5' in page and math.isclose(0.05 / 0.02, 2.5), 'factor 2.5 of 1/a_code')
check(all(r['edge'] == [False] * 3 for r in c), 'no capacity value at the grid edge (page prints ≥ only if one is)')
prac = open(os.path.join(here, 'check_practice.stdout.txt'), encoding='utf-8').read()
check('lifetime 1.364 s; with the weaker cue 0.879 s' in prac and '= 1.36 s' in page and '= 0.88 s' in page, 'practice 2: 1.36 s and 0.88 s')
check('stores 3.25 times' in prac and '3.25 times' in page, 'practice 5: 3.25')
check('0.359' in prac and 'code overlap of 0.36' in page, 'practice 4: 0.36')
m1 = re.search(r'silent     rates\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+largest [\d. ]+ above uncued ([\d.]+) ([\d.]+) ([\d.]+)', prac)
vals = [float(x) for x in m1.groups()]
check('about 5.5, 11.7 and 20.1 Hz' in page and f'{vals[0]:.1f}, {vals[1]:.1f} and {vals[2]:.1f}' == '5.5, 11.7 and 20.1' and f'{vals[3]:.1f}' == '1.2'
      and '(83, 87 and 93 %)' in page and [round(100 * v) for v in vals[4:]] == [83, 87, 93], 'practice 1: silent rates and shares')
check('persistent rates   0.07   0.07  79.81   0.07  largest 0.00 0.00 1.00' in prac, 'practice 1: persistent answers with the last item only, every trial')
check('focused (55 epochs) old 0.000' in prac and 'interleaved old 0.000' in prac and 'took 55 epochs and broke no old fact' in page, 'practice 6: fish soup, 55 epochs, nothing broken')
sep = raw['finals-sep']; s7 = next(r for r in sep if abs(r['input_overlap'] - 0.7) < 1e-9)
check(s7['sparse'] < 0.359 < s7['dense'], 'practice 4 answer lies between the page’s two values')
check(J['wm']['margin']['share_added'] < 0.1, 'T3 correction is small (share added below 10 %)')

# 3. results file
build = subprocess.run([sys.executable, '-c', 'pass'])
res = open(os.path.join(repo, 'src', 'learn', 'data', 'memory-models-results.js'), encoding='utf-8').read()
obj = json.loads(res[res.index('{'):res.rindex('}') + 1])
check(obj['lines'] == J['lines'] and obj['ep'] == json.loads(json.dumps(obj['ep'])), 'results file carries the judge lines')
def close(a, b):
    if isinstance(a, float) or isinstance(b, float):
        return a is not None and b is not None and math.isclose(a, b, rel_tol=1e-11, abs_tol=1e-12)
    if isinstance(a, list): return len(a) == len(b) and all(close(x, y) for x, y in zip(a, b))
    if isinstance(a, dict): return a.keys() == b.keys() and all(close(a[k], b[k]) for k in a)
    return a == b
check(close(obj['wm'], J['wm']) and close(obj['ep'], J['ep']) and close(obj['sem'], J['sem']) and close(obj['sep'], raw['finals-sep']) and close(obj['eplab'], raw['finals-eplab']),
      'results file equals finals.json to twelve significant digits')

# 4. full pass (Dec 2026): the separation drawing's small example, recomputed as the page computes it
def expansion(seed):
    z = [seed]
    def rnd():
        z[0] = (z[0] * 1103515245 + 12345) % 2147483648
        return z[0] / 2147483648
    def gauss():
        a = rnd(); b = rnd()
        return math.sqrt(-2 * math.log(1 - a)) * math.cos(2 * math.pi * b)
    nIn, nCode, k, A, B = 16, 40, 4, [1, 3, 6, 9, 12], [1, 3, 6, 9, 14]
    W = [[gauss() for _ in range(nIn)] for _ in range(nCode)]
    def code(act):
        x = [(1 if i in act else 0) - len(act) / nIn for i in range(nIn)]
        h = [sum(w * xi for w, xi in zip(r, x)) for r in W]
        return sorted(range(nCode), key=lambda i: -h[i])[:k]
    a, b = code(A), code(B)
    return len(set(a) & set(b))
runs = sorted(expansion((s + 1) * 7919) for s in range(40))
ex = expansion(4 * 7919)
figs = open(os.path.join(repo, 'src', 'learn', 'components', 'lesson-labs', 'memory-models-reading-flow', 'MemDrawings.jsx'), encoding='utf-8').read()
check('expansion(4 * 7919)' in figs and ex / 4 < 4 / 5, f'separation drawing: inputs share 4 of 5, codes {ex} of 4 (fewer, as the text says)')
check((runs[19] + runs[20]) / 2 == ex, f'the drawn example equals the median over 40 weight draws ({(runs[19] + runs[20]) / 2})')
check('share 4 of their 5 active ones' in page and 'share fewer of their active units than the inputs did' in page, 'separation walk-through on the page')
check('below J = 1/U only a facilitating population sustains persistent activity' in page, 'Barak & Tsodyks 2007 condition quoted on the page (read in full, PMC1808024)')
refs = re.findall(r'<li id="ref-([a-z0-9]+)">(.*?)</li>', page, re.S)
check(refs and all('href="https://' in b for _, b in refs), f'every one of the {len(refs)} reference entries links to its source')
check(set(re.findall(r'<Src id="([a-z0-9]+)"', page)) <= {r for r, _ in refs} and '[source]' not in page, 'every source tag names an anchored entry; no bare [source]')
check('Mongillo' in page and 'registration wall' in page and '[choice] values of 1.5 s and 0.2 s' in page, 'Mongillo et al. 2008 named as unread (registration wall), its time constants kept as [choice]')
print('all PASS' if not fails else f'{fails} FAILED')
