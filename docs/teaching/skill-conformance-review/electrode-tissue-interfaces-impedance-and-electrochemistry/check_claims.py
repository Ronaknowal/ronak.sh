"""Checks the lesson "Electrode-Tissue Interfaces, Impedance and Electrochemistry" against its raw results.

    python check_claims.py              every check; exit code 1 if any fails
    python check_claims.py --selftest   runs the page checks on a copy of the results with numbers changed;
                                        it must report failures (proves the checker can fail)

What is checked (nothing in the repository is rewritten; reruns happen in a temporary folder):
  1. the data module equals what make_results.py builds from results.json;
  2. interface.py, pores.py and library_route.py, run again, print exactly the saved outputs; one
     E1 electrode of fit.py, run again, reproduces its saved raw fits; summarize.py, run again on the
     saved raw fits, rebuilds results.json and prints the saved summary;
  3. the labs' JavaScript equals the Python programs (check_labs.mjs);
  4. the practice answers equal what is computed here, and stand in their solutions;
  5. on the rendered page (evidence/page-text.txt and page-labels.txt, saved by check_page.mjs): every
     sentence in CLAIMS holds its number, derived here from results.json; every range is rounded
     outward from the unrounded value; every failed line is named in the answer and in Readiness;
     no practice answer stands in the body, the drawings or the lab readouts.
"""
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'neuro-interfaces')
MODULE = os.path.join(ROOT, 'src', 'learn', 'data', 'neuro-interfaces-results.js')
RUNS = os.path.join(HERE, 'runs')
EVIDENCE = os.path.join(HERE, 'evidence')
sys.stdout.reconfigure(encoding='utf-8')
ENV = dict(os.environ, OMP_NUM_THREADS='1', OPENBLAS_NUM_THREADS='1', MKL_NUM_THREADS='1', PYTHONDONTWRITEBYTECODE='1', PYTHONIOENCODING='utf-8')
failures, passed = [], 0


def check(ok, message):
    global passed
    if ok:
        passed += 1
    else:
        failures.append(message)


def read(path):
    with open(path, encoding='utf-8') as handle:
        return handle.read()


def down(v, k=2):
    return f'{math.floor(v * 10 ** k + 1e-9) / 10 ** k:.{k}f}'


def up(v, k=2):
    return f'{math.ceil(v * 10 ** k - 1e-9) / 10 ** k:.{k}f}'


def d(v, k=2):
    return f'{v:.{k}f}'


def page_checks(res, text, labels, readouts=''):
    """Sentences on the rendered page against numbers derived from results.json."""
    E1, E2, L, X, B = res['E1'], res['E2'], res['lines'], res['E3']['extremes'], res['byhand']
    e1_seen = [c for c in E1 if c['f_low'] <= c['f_ct']]
    e1_far = [c for c in E1 if c['f_low'] >= 100 * c['f_ct']]
    unseen = [c for c in E2 if 1 / (2 * math.pi * c['tau_d']) <= c['f_low']]
    low = [c for c in E2 if c['f_low'] == 0.01]
    r1k = [c['rule_1k_over_truth'] for c in E1]
    four_u = [c['four']['ratio_median'] for c in unseen]
    k3 = L['3']['pooled']
    short = [c for c in E2 if c['f_low'] > 0.1 / (2 * math.pi * c['tau_d'])]
    six_short_k, six_short_n = sum(c['six']['covers']['k'] for c in short), sum(c['six']['covers']['n'] for c in short)
    L5w, L1 = L['5']['rest_missing_and_wide'], L['1']
    passed_lines = [k for k in '12345' if L[k]['passed']]
    claims = [
        # opening
        f"of the true value in our simulated electrodes",
        f"{down(min(r1k), 4)} to {up(max(r1k), 3)}",
        f"{down(min(four_u))} to {up(max(four_u))} of the truth (medians over 20 spectra each)",
        f"covered the truth in {k3['k']} of {k3['n']} spectra",
        f"in all {L['4']['pooled']['n']} spectra",
        f"{down(min(c['lowest_over_truth_median'] for c in low))} to {up(max(c['lowest_over_truth_median'] for c in low))} of the truth, closer than the fit",
        f"by up to {round(X['storage']['high'])} times in our pore model",
        f"was within {(res['E3']['matched_worst']['value'] - 1) * 100:.0f} %",
        "Three of the five lines we fixed before the runs failed",
        f"covered the truth in {six_short_k} of {six_short_n} spectra but almost never warned when it missed: {L5w['n'] - L5w['k']} of its {L5w['n']} misses there had narrow intervals",
        # section 3
        f"{d(B['helmholtz_low'], 1)} to {d(B['helmholtz_high'], 1)} µF/cm² [ours]",
        f"this is {d(B['debye_nm'], 3)} nm [ours]",
        f"together {d(B['stern_low'], 1)} to {d(B['stern_high'], 1)} µF/cm² [ours]",
        f"that is {round(B['disc_cdl_uF_cm2'])} µF/cm² [ours], {d(B['disc_over_helmholtz'][0], 1)} to {d(B['disc_over_helmholtz'][1], 1)} times",
        # section 5 and 6
        f"{d(B['thermal_mV'], 2)} mV at 37 °C [ours]",
        f"= {d(B['rho_el_ohm_m'], 2)} Ω·m [ours]",
        "6 kΩ [ours]",
        # section 10
        f"in all {len(e1_seen)} such cells",
        f"within a factor 1.25 in every spectrum ({L1['pooled_within']['k']} of {L1['pooled_within']['n']})",
        f"covered the truth in at least {100 * L1['worst_covers']:.1f} % of the spectra of each cell",
        f"In the {len(short)} cells it could not reach, its medians ran from {down(min(c['six']['ratio_median'] for c in short))} to {up(max(c['six']['ratio_median'] for c in short))}, against {down(min(c['lowest_over_truth_median'] for c in short))} to {up(max(c['lowest_over_truth_median'] for c in short))} for the lowest-frequency reading in the same cells",
        f"{['none', 'one', 'two', 'three', 'four', 'five'][len(passed_lines)]} (line{'s' if len(passed_lines) > 1 else ''} {' and '.join(passed_lines)}) passed",
        f"intervals covered in {L1['pooled_covers']['k']} of {L1['pooled_covers']['n']}, but only {L1['chance']['worst_k']} of 40 in the worst cell (line 1 failed)",
        f"misses with narrow intervals (line 5 failed)",
        "pores much faster than the delay, or pulses much longer than it",
        f"covered the truth in {', '.join(str(c['four']['covers']['k']) for c in e1_far)} of 40 spectra",
        f"line 1, {'passed' if L['1']['passed'] else 'failed'}",
        f"line 2, {'passed' if L['2']['passed'] else 'failed'}",
        f"line 3, {'passed' if L['3']['passed'] else 'failed'}",
        f"line 4, a check: {'passed' if L['4']['passed'] else 'failed'}",
        f"line 5, {'passed' if L['5']['passed'] else 'failed'}",
        f"pooled over those cells the interval covered in {L['1']['pooled_covers']['k']} of {L['1']['pooled_covers']['n']}",
        f"with probability {d(L['1']['chance']['p_one_cell'], 3)}",
        f"about {d(L['1']['chance']['expected_cells'], 1)} such cells are expected by chance",
        f"the experiments took {d(res['cpu_seconds_fits'] / 60, 1)} processor minutes",
        # section 12
        f"pore time is {d(res['E3']['storage_crosses_2'])} times the pulse width",
        f"it reached {d(X['storage']['high'], 1)} times [ours]",
        f"was at most {d(X['naive']['high'])} times",
        f"at most {d(res['E3']['matched_worst']['value'], 3)}, at a pore time {d(res['E3']['matched_worst']['ratio'])} times the pulse",
        f"ran from {d(X['imag_1k']['low'])} to {d(X['imag_1k']['high'])} times",
        f"from {d(X['c_e_1k']['low'])} to {d(X['c_e_1k']['high'])} times",
        f"the largest value on our grid was {d(res['E3']['measured_max']['value'])}, for a {round(res['E3']['measured_max']['t_w'] * 1e6)} µs pulse",
        # section 13
        f"= {d(B['shannon_table1'][4]['q_uC'])} µC",
        f"= {d(B['shannon_table1'][4]['k_recomputed'], 3)}, the table’s 1.75",
        f"{d(B['shannon_table1'][4]['area_cm2'], 3)} cm²",
    ]
    for sentence in claims:
        check(sentence in text, f'page: missing “{sentence}”')
    # nonlinearity table
    for a, v in B['nonlinearity'].items():
        check(f"{a} mV\t{100 * v:.{3 if v < 0.01 else 1}f} %" in text or f"{a} mV {100 * v:.{3 if v < 0.01 else 1}f} %" in text.replace('\n', ' '), f'page: nonlinearity row {a} mV')
    # E1 table: each row's label names its own electrode (built from the run's name, not from the page's code)
    def ohm(v):
        for u, s_ in ((1e9, 'GΩ'), (1e6, 'MΩ'), (1e3, 'kΩ'), (1, 'Ω')):
            if v >= u:
                return f"{float(f'{v / u:.3g}'):g} {s_}"
    expected = set()
    for c in E1:
        site = '67 kΩ site' if c['name'].startswith('67 kOhm') else f"1.2 MΩ, n {c['n']:.2f}"
        expected.add((f"{site}, leak {ohm(c['r_ct'])}", f"{c['f_low']:g} Hz", f"{c['f_low'] / c['f_ct']:.3f}"))
    # the table may be laid out as rows (tabs) or as cards (one cell per line, headings between): read the words after each label
    words = [w.strip() for w in re.split(r'[\t\n]', text.split('E1: the four-part fit on spectra made by the four-part model')[1].split('E2, a part missing')[0]) if w.strip()]
    rows = []
    for i, w in enumerate(words):
        if re.fullmatch(r'(67 kΩ site|1\.2 MΩ, n 0\.\d\d), leak .+', w):
            after = [v for v in words[i + 1:i + 6] if v not in ('lowest frequency', 'lowest ÷ corner')]
            rows.append((w, after[0], after[1]))
    check(len(rows) >= 10, f'E1 table: only {len(rows)} labelled rows found')
    check(any(r[0].startswith('67 kΩ site') for r in rows) and any(r[0].startswith('1.2 MΩ') for r in rows), 'E1 table: the site or the wire is not named')
    for r in rows:
        check(r in expected, f'E1 table: row “{" | ".join(r)}” does not match its electrode in results.json')
    # failed lines named in the answer and in Readiness
    failed = [k for k in '12345' if not L[k]['passed']]
    if failed:
        named = f"line{'s' if len(failed) > 1 else ''} " + (', '.join(failed[:-1]) + ' and ' + failed[-1] if len(failed) > 1 else failed[0])
        check(f"{named} failed. " in text, 'answer: failed lines not named')
        check(f"{named} failed, as section 14 explains" in text, 'readiness: failed lines not named')
    # bounds: the printed range must contain the unrounded values
    check(float(down(min(four_u))) <= min(four_u) and float(up(max(four_u))) >= max(four_u), 'bound: four-part range')
    # practice answers must not stand in the body (text before the practice), drawings or readouts
    body = text.split('Practice\n')[0] if 'Practice\n' in text else text
    for answer in PRACTICE_ANSWERS:
        for place, where in (('body', body), ('drawings', labels), ('readouts', readouts)):
            check(answer not in where, f'leak: practice answer “{answer}” in the {place}')


# ---------------------------------------------------------------- practice answers
PRACTICE = {
    1: (70 * 4 * 0.002, 0.56 / (4 * 0.0002)),                                   # rho, plateau of the small disc
    2: (math.sqrt(0.02 * 10 ** 1.5), math.sqrt(0.02 * 10 ** 1.5) / 100e-6 / 1e3),  # uC per phase, mA
    5: (4 / (0.6 * 2 * math.pi ** 2 * 1000 * 0.2) * 1e3,),                       # mm
    6: (50 / (2 * math.pi * 3000) * 1e3, math.sqrt(math.pi * 0.15 / 2.65) / 2),   # ms, fraction
}
x7 = 0.2
for _ in range(60):
    x7 -= (math.sinh(x7) / x7 - 1.01) / ((x7 * math.cosh(x7) - math.sinh(x7)) / x7 ** 2)
PRACTICE[7] = (x7, 2 * 26.73 * x7 / 2)
PRACTICE_ANSWERS = ['0.56 Ω·m', '700 Ω', '7.95 mA', '0.795 µC', '1.69 mm', '2.65 ms', '6.54 mV', '0.211']


def practice_checks(text):
    want = {1: ['0.56', '700'], 2: ['0.795', '7.95'], 5: ['1.69'], 6: ['2.65', '0.211'], 7: ['0.2446', '6.54']}
    got = {1: [d(PRACTICE[1][0]), d(PRACTICE[1][1], 0)], 2: [d(PRACTICE[2][0], 3), d(PRACTICE[2][1])], 5: [d(PRACTICE[5][0])],
           6: [d(PRACTICE[6][0]), d(PRACTICE[6][1], 3)], 7: [d(PRACTICE[7][0], 4), d(PRACTICE[7][1])]}
    for k in want:
        check(want[k] == got[k], f'practice {k}: computed {got[k]}, page says {want[k]}')
        for v in want[k]:
            check(v in text, f'practice {k}: {v} not in its solution')


# ---------------------------------------------------------------- reruns
def rerun():
    tmp = tempfile.mkdtemp()
    try:
        for name in os.listdir(CODE):
            if name.endswith('.py'):
                shutil.copy(os.path.join(CODE, name), tmp)
        for prog, out in (('interface.py', 'interface.stdout.txt'), ('pores.py', 'pores.stdout.txt'), ('library_route.py', 'library_route.stdout.txt')):
            r = subprocess.run([sys.executable, '-B', prog], cwd=tmp, env=ENV, capture_output=True, text=True, encoding='utf-8')
            check(r.returncode == 0, f'{prog} failed: {r.stderr[-300:]}')
            check(r.stdout.replace('\r\n', '\n') == read(os.path.join(CODE, out)).replace('\r\n', '\n'), f'{prog}: output differs from {out}')
        r = subprocess.run([sys.executable, '-B', 'fit.py', 'E1', '0'], cwd=tmp, env=ENV, capture_output=True, text=True, encoding='utf-8')
        fresh, saved = json.load(open(os.path.join(tmp, 'fit_E1_0.json'))), json.load(open(os.path.join(RUNS, 'fit_E1_0.json')))
        fresh.pop('cpu_seconds'); saved.pop('cpu_seconds')
        check(fresh == saved, 'fit.py E1 0: raw fits differ from the saved run')
        for name in os.listdir(RUNS):
            if name.startswith('fit_'):
                shutil.copy(os.path.join(RUNS, name), tmp)
        r = subprocess.run([sys.executable, '-B', 'summarize.py', '.'], cwd=tmp, env=ENV, capture_output=True, text=True, encoding='utf-8')
        check(r.stdout.replace('\r\n', '\n') == read(os.path.join(CODE, 'summarize.stdout.txt')).replace('\r\n', '\n'), 'summarize.py: output differs')
        a, b = json.load(open(os.path.join(tmp, 'results.json'))), json.load(open(os.path.join(CODE, 'results.json')))
        a['E3'].pop('cpu_seconds', None); b['E3'].pop('cpu_seconds', None)       # processor time differs from run to run
        check(a == b, 'summarize.py: results.json differs')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def module_check():
    tmp = tempfile.mkdtemp()
    try:
        src = read(os.path.join(HERE, 'make_results.py')).replace("(root / 'src/learn/data/neuro-interfaces-results.js')", f"(__import__('pathlib').Path(r'{tmp}') / 'm.js')")
        exec(compile(src, 'make_results', 'exec'), {'__file__': os.path.join(HERE, 'make_results.py'), '__name__': 'x'})
        check(read(os.path.join(tmp, 'm.js')) == read(MODULE), 'data module differs from make_results.py output')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    res = json.loads(read(os.path.join(CODE, 'results.json')))
    text = read(os.path.join(EVIDENCE, 'page-text.txt')).replace('\u00a0', ' ')
    labels = read(os.path.join(EVIDENCE, 'page-labels.txt'))
    readouts = read(os.path.join(EVIDENCE, 'page-readouts.txt'))
    check(readouts.count('\n') > 100, 'page-readouts.txt holds too few readouts')
    if '--selftest' in sys.argv:
        bad = json.loads(json.dumps(res))
        bad['byhand']['debye_nm'] *= 1.01
        bad['E3']['extremes']['storage']['high'] += 3
        bad['lines']['1']['passed'] = True
        page_checks(bad, text, labels)
        print(f'self-test: {len(failures)} failures reported (must be > 0)')
        sys.exit(0 if failures else 1)
    module_check()
    rerun()
    r = subprocess.run(['node', os.path.join(HERE, 'check_labs.mjs')], cwd=ROOT, capture_output=True, text=True)
    check(r.returncode == 0, 'check_labs.mjs failed: ' + r.stdout[-300:])
    # full pass (Dec 2026): disc sizes of the data behind Shannon's line, converted from the areas Cogan et al. give
    d_small, d_big = 2 * math.sqrt(0.02 / math.pi) * 10, 2 * math.sqrt(0.5 / math.pi) * 10   # mm
    check(round(d_small, 1) == 1.6 and round(d_big, 1) == 8.0, f'disc diameters {d_small:.2f} and {d_big:.2f} mm')
    check('0.02 to 0.5 cm², 1.6 to 8 mm across [ours, from the areas]' in text, 'disc sizes sentence on the page')
    check('“typically chosen between 1.5 and 2.0”' in text and 'at 1.85' in text, 'Cogan 2016 constant range on the page')
    check(any('1.6 to 8 mm across' in l for l in labels.splitlines()) or '1.6 to 8 mm across' in labels, 'disc label in the drawing')
    practice_checks(text)
    page_checks(res, text, labels, readouts)
    print(f'{passed} checks passed, {len(failures)} failed')
    for f in failures:
        print('FAIL', f)
    sys.exit(1 if failures else 0)
