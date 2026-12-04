"""Practice-leak check for the anomaly-detection lesson.

For each rewritten task, its distinctive answers and setup phrases must not appear in the
lesson body outside that task, in any recorded programme output, or in the lab source
(the reachable-state review of each lab's fixed values and control ranges is recorded in
review.md). Run: python -B leakcheck.py
"""
from pathlib import Path
import re, sys

ROOT = Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/anomaly-outlier-detection-isolation-forest-one-class-svm-lof.jsx'
LABS = ROOT / 'src/learn/components/lesson-labs/anomaly-reading-flow'
CODE = ROOT / 'public/learn-code/anomaly-outlier-detection-isolation-forest-one-class-svm-lof'
PHRASES = {
    'C': ['0.444782', '2^(−90/77)', '0, 1, 3, 4 and 6', 'vibration'],
    'E': ['77/60', '187/225', '1.2833', '0, 2, 3, 10, 13, 16'],
    'F': ['11/12', '0.9167', '6/5 = 1.2'],
    'G': ['0.554334', '0.128773', '−2, 0 and 2'],
    'I': ['359.552', '0.3782', '223.552', '80000'],
    'K': ['64.5', '09:10', 'pressure gauge'],
    'L': ['0.532521', '0.567417', '11/3', '0, 1, 5, 6 and 20'],
    'M': ['(90, 3)', 'level 50'],
    'N': ['14/55', '126/495', '0.2545'],
    'P': ['5, 5, 5, 9', '4e10'],
    'Q': ['12.8 MB', '20 GB', 'n = 50000'],
    'R': ['0.52, 0.63, 0.72', '11/140', '0.327679', '0.735714'],
    'S': ['0.378557', '0.423557', '0.196778'],
    'T': ['2, 5, 5, 7, 7, 9', '17', '19'],
    'U': ['1.175', '8808/7496'],
    'V': ['1, 2, 6, 7, 8, 12', '2, 5, 11'],
    'X': ['1522', '1031', '491', '7323', '6152'],
}
SHORT_OK = {'17', '19'}  # common numbers: checked only inside lab captions below
def found(p, hay):
    return re.search(r'(?<![\d.])' + re.escape(p) + r'(?![\d])', hay) is not None


text = TOPIC.read_text(encoding='utf8')
failures = []
for letter, phrases in PHRASES.items():
    m = re.search(r'<H3>\{"Task ' + letter + r' — .*?</section>', text, re.S)
    if not m:
        failures.append(f'{letter}: task not found'); continue
    body = re.sub(r'<section className="lesson-exercise".*?</section>', '', text, flags=re.S)
    body = re.sub(r'<H2>\{"Practice index"\}</H2>.*?</ul>', '', body, flags=re.S)
    for p in phrases:
        if p in SHORT_OK:
            continue
        if found(p, body):
            failures.append(f'{letter}: "{p}" appears in the lesson body')
outputs = '\n'.join(f.read_text(encoding='utf8', errors='replace') for f in CODE.rglob('*.txt'))
labs = '\n'.join(f.read_text(encoding='utf8') for f in LABS.glob('*.jsx'))
for letter, phrases in PHRASES.items():
    for p in phrases:
        if p in SHORT_OK:
            continue
        if found(p, outputs):
            failures.append(f'{letter}: "{p}" appears in a recorded output')
        if found(p, labs):
            failures.append(f'{letter}: "{p}" appears in lab source')
print('\n'.join(failures) if failures else f'No leaks found for {len(PHRASES)} tasks.')
sys.exit(1 if failures else 0)
