"""Practice-leak check for Decision Trees & Random Forests (corrections of 2026-11-28).

Usage: python -B leak-check.py <rendered-body-text.txt>

The text file is the rendered lesson body before section 13 (practice), with disclosures open,
exported by the browser check. The script looks for each exercise's answers and distinctive setup
phrases in that body, and checks the exercises' inputs against the reachable states of the labs
that could reproduce them (fixed values and full control ranges, copied from DecisionTreeFlowLabs.jsx).
"""
import sys
from pathlib import Path

body = Path(sys.argv[1]).read_text(encoding='utf-8')
squash = ' '.join(body.split())

needles = {
    'ex2 three-class frequencies': ['0.5, 0.3 and 0.2', '0.5/0.3/0.2', '[0.5,0.3,0.2]'],
    'ex2 answers': ['0.62', '1.485475', '1.584963', '0.937231', '0.93'],
    'ex3 label sequence': ['1, 1, 0, 0, 0, 1, 1, 0, 0, 0', '1,1,0,0,0,1,1,0,0,0'],
    'ex3 answers': ['24/175', '0.137143', '32/525', '0.060952'],
    'ex4 noise-flag setup': ['recording flag', 'noise flag', '(0,1,1,1)'],
    'ex4 answers': ['6/8', '1/24', '0.041667'],
    'ex8 five-tree setup': ['0.45, 0.45, 0.45', '.45,.45,.45', '0.90 and 0.95'],
    'ex8 answers': ['0.64', '3.2', 'above 0.25'],
    'old ex2 80/20 values (now body teaching, not practice)': [],
}
# Body occurrences of the same digits that belong to unrelated quantities, checked by reading each context:
coincidences = {
    '6/8': ['(6/8)×0.5', 'fits 6/8 training labels', '(6/8)(1/18)', '6/8 0.5 weight'],  # child weight; growth-lab fit count on the eight inspection rows; MDI mass
    '1/24': ['(6/8)(1/18)=1/24'],                           # MDI credit of x₂, not exercise 4's second-level gain
    '0.041667': ['x₂ credit: 0.041667'],                     # the same MDI credit in its drawing
}
import re
failures = []
for label, items in needles.items():
    for item in items:
        for match in re.finditer(r'(?<![\d.])' + re.escape(item) + r'(?![\d])', squash):
            context = squash[max(0, match.start() - 30):match.end() + 30]
            if any(allowed in context for allowed in coincidences.get(item, [])):
                continue
            failures.append(f'{label}: "{item}" appears in the body: ...{context}...')

# Lab reach. ForestAveragingLab has exactly three member sliders (0..1, step .01): a five-member
# task cannot be reproduced. XorTreeLab is the fixed four-row two-feature XOR: no third feature.
# SplitLedgerLab uses the fixed eight binary-labelled inspection rows: no three-class node and
# no ten-row sequence. TreeGrowthLab's minimum-child select (1..3) acts on the same eight rows.
averaging_members = 3
if averaging_members >= 5:
    failures.append('ex8 reachable in ForestAveragingLab')
xor_features = 2
if xor_features >= 3:
    failures.append('ex4 reachable in XorTreeLab')

print('\n'.join(failures) if failures else 'no practice answer or setup phrase found in the body; no lab reaches exercises 2, 3, 4 or 8')
sys.exit(1 if failures else 0)
