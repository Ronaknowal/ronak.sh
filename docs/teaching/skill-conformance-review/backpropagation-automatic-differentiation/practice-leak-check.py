"""Practice-leak check for the Backpropagation lesson.

Usage: python -B practice-leak-check.py <body-text.txt> <lab-states.json>

body-text.txt   rendered lesson text with the practice section removed (figures, captions,
                readouts and code output included)
lab-states.json {state name: rendered text} for every reachable state of every lab and
                stepped figure (all slider steps, every choice)

Also scans every downloadable file in public/learn-assets/backpropagation/. Prints each
answer or setup phrase found anywhere outside the practice section; exits 1 if any is found.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
ASSETS = ROOT / 'public/learn-assets/backpropagation'

# Distinctive answers and setup phrases of practices 1, 3, 4, 5 and 7 (the ones the review
# found leaked), plus the remaining practices' answers.
PHRASES = {
    '1': ['1.5104', '2.752', '1.376', '1.72', '2.36', 's+2s', 's + 2s', 't = 0.8', 't=0.8', '3t^2', '3t²'],
    '2': ['(1, 4)', '[[−1, 0], [2, 4]]'],
    '3': ['(0, 2.25)', '0.9627', '0.0373', '3.2880', '3.288', '1.9253', '4.3320', '4.332', '2.1660', '2.166', '0.7220', '1.2033'],
    '4': ['(1, 2, 4)', '(0, 1, 2)', '20/3', '14/3', '362/27', '13.41', '13.407', '1.36', '(1.4, 3.4, 5.4)', '(0.4, 1.4, 1.4)'],
    '5': ['0.9155', '0.91552', '300 + x', '300+x', 'float32', 'x³ at', 'x^3', '3.1 × 10', '3.05e-05', '3.0517'],
    '6': ['(.3, 0, 1.4)', '(0.3, 0, 1.4)'],
    '7': ['(8, 20)', '(6, 18)', 'x₁²x₂', 'x_1^2x_2', 'at (1, 3)', 'He₁', 'Hutchinson', 'random-sign', 'row sums'],
    '8': ['4, 4, 2', '.4, .4, .2', '0.4, 0.4, 0.2'],
}


def main():
    body = Path(sys.argv[1]).read_text(encoding='utf-8')
    states = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
    sources = {'lesson body': body}
    sources.update({f'lab state {name}': text for name, text in states.items()})
    for path in sorted(ASSETS.iterdir()):
        if path.is_file() and path.suffix in {'.py', '.json', '.md', '.txt'}:
            sources[f'file {path.name}'] = path.read_text(encoding='utf-8')
    found = []
    for practice, phrases in PHRASES.items():
        for phrase in phrases:
            hits = [name for name, text in sources.items() if phrase in text]
            if hits:
                found.append((practice, phrase, hits[:4], len(hits)))
    for practice, phrase, hits, count in found:
        print(f'practice {practice}: {phrase!r} in {count} places, e.g. {hits}')
    print(f'{len(sources)} sources scanned, {len(found)} phrases found')
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())
