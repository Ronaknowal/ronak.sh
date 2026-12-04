"""Search the lesson body, drawings, lab source and programme output for Exercise B and D answers and setups.

Run from the repository root: python -B docs/teaching/skill-conformance-review/backtracking-divide-and-conquer/checks/leak_scan.py
The practice section (from the "8. Practise a new contract" heading) is excluded from the body.
Lab reach for Exercise B is covered by verify_fixes.py: every test array has a value outside the lab's -9..9 range.
"""
import re
import sys

topic = open('src/learn/data/topics/backtracking-divide-and-conquer.jsx', encoding='utf-8').read()
body = topic.split('<H2>8. Practise a new contract</H2>')[0]
sources = {
    'body': body,
    'figures': open('src/learn/components/lesson-labs/BacktrackingDivideFigures.jsx', encoding='utf-8').read(),
    'labs': open('src/learn/components/lesson-labs/BacktrackingDivideLabs.jsx', encoding='utf-8').read(),
    'programmes': open('src/learn/data/backtracking-divide-examples.js', encoding='utf-8').read(),
}
needles = [
    # Exercise B setup and answers
    '10, 0, −10, 10', '10, 0, -10, 10', '−12, −7, −7, −15', '-12, -7, -7, -15', '0, −11, 0, 0', '0, -11, 0, 0',
    '[0,4)', '[0, 4)', '[2,4)', '[2, 4)', 'longest', 'greater length',
    # Exercise D setup and answers
    'CATATO', 'CAT', '[C,A,T]', 'TOD', 'T,O,D', '(1,0)→(2,0)→(2,1)', '(1,1)→(2,1)', '(1,0) → (2,0) → (2,1)', '(1,1) → (2,1)',
]
hits = []
for name, text in sources.items():
    for needle in needles:
        for m in re.finditer(re.escape(needle), text):
            hits.append(f'{name}: {needle!r} near {text[max(0, m.start() - 40):m.end() + 40]!r}')
print('\n'.join(hits) if hits else 'no leaks found')
sys.exit(1 if hits else 0)
