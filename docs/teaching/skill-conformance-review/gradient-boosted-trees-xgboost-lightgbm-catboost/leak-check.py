"""Practice-leak check for the gradient-boosted-trees lesson (exercises 1, 2, 4, 6, 7, 10, 11, 13, 15, 16).

Usage: python -B leak-check.py <rendered-page-text.txt> [<lab-state-text.txt> ...]

The page text is the rendered innerText of the lesson (all disclosures open). Everything before the
practice heading is the body; the lab-state files hold the text of every figure in every swept state
(each numeric field at its minimum and maximum, every select option and every action button).
Each answer or setup phrase below must not occur in the body or in any lab state. Comparison ignores
whitespace, so "[1,1,1,6,6]" and "[1, 1, 1, 6, 6]" are the same phrase, and a numeric phrase must not
be part of a longer number (".45" does not match "2.45"). The §8 trace [.50, .42, .44, .43, .45] shares the
digits .45 with exercise 15 in an unrelated role, so that phrase is checked as "= .45".
"""
import re, sys

PHRASES = {
    1: ['10.72', '9.64', 't ≤ 18', '11.5 kWh', '= .78'],
    2: ['[1, 1, 1, 6, 6]', '[1, 2, 3, 3, 5]', '2.16', '322/75', '53/15', '[2.2, 2.2, 2.2, 4.2, 4.2]'],
    4: ['[2, 2, 2, 2, 7, 7]', '[2, 2, 7, 7, 7, 7]', 'boundaries 1.5 and 4.5'],
    6: ['[.61, .55, .55, .57, .53, .52]', 'Tie-accepting rule'],
    7: ['[0, 0, 0, 1]', 'logit −3', '4.484', '5.270', '2.564', '1.817', '−2.103', '.810297', '.180707', '2.249', 'log(1/3)'],
    10: ['argmax(axis=0)', '(3,) and (100,)', 'smoke test'],
    11: ['a = 24', '1/25', '1/7', '.142857', 'q = .8'],
    13: ['[−3, −1, 0, 2, 9]', '17.6', 'replace the 9 by 90'],
    15: ['[C, A, C, C, A]', '[1, 0, 0, 1, 1]', 'prior .4', '= .45', '5/6', '14/12', '5.2083', '2.0833', '1.1667', '12.5/15'],
    16: ['mixing-batch', 'plant', '7.5 MPa', '6.1 versus 6.4'],
}

squash = lambda s: re.sub(r'\s+', '', s)
page = open(sys.argv[1], encoding='utf-8').read()
cut = page.find('11. Practise transfer')
if cut < 0: raise SystemExit('practice heading not found')
body, practice = page[:cut], page[cut:]
states = ''.join(open(p, encoding='utf-8').read() for p in sys.argv[2:])
sources = {'body': squash(body), 'lab states': squash(states)}
failures = 0
for exercise, phrases in PHRASES.items():
    for phrase in phrases:
        if squash(phrase) not in squash(practice):
            print(f'exercise {exercise}: phrase not in practice (stale list): {phrase}'); failures += 1
        q = squash(phrase)
        pattern = ('(?<![0-9.])' if q[0].isdigit() or q[0] == '.' else '') + re.escape(q) + ('(?![0-9])' if q[-1].isdigit() else '')
        for name, text in sources.items():
            m = re.search(pattern, text)
            if m:
                i = m.start(); print(f'LEAK exercise {exercise} in {name}: {phrase!r} … {text[max(0, i - 40):i + 40]}'); failures += 1
print('checked', sum(map(len, PHRASES.values())), 'phrases against body', len(body), 'chars and lab states', len(states), 'chars;', 'failures', failures)
sys.exit(1 if failures else 0)
