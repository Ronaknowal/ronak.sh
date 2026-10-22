"""Write ledger-row-proposal.json for the 2026-10-20 skill-conformance corrections: a new
revision with content complete and implementation in progress, preserving the current row
unchanged in previousRevisions. The coordinator
applies it to docs/teaching/lesson-delivery-progress.json.

Run from the application root: python -B <this file>
"""
import datetime
import hashlib
import json
from pathlib import Path

TOPIC = 'f-divergences-integral-probability-metrics'
HERE = 'docs/teaching/math-foundations-reading-flow/' + TOPIC
root = Path('.')
sha = lambda p: hashlib.sha256((root / p).read_bytes()).hexdigest()

ledger = json.loads((root / 'docs/teaching/lesson-delivery-progress.json').read_text(encoding='utf-8'))
current = ledger['topics'][TOPIC]
previous = list(current.get('previousRevisions', []))
previous.append({k: v for k, v in current.items() if k != 'previousRevisions'})

lesson = 'src/learn/components/lesson-labs/'
files = [
    f'{HERE}/reading-flow-manuscript-r2.md',
    f'{HERE}/content-prepared/visual-specifications-r1.md',
    f'{HERE}/reading-flow-revision.md',
    f'{HERE}/convert-manuscript-r2.py',
    f'{HERE}/check-new-numbers-r2.py',
    f'{HERE}/check-conformance-corrections.py',
    f'{HERE}/check-conformance-corrections-browser.cjs',
    f'docs/teaching/math-foundations-reading-flow/skill-conformance-review/{TOPIC}.md',
    'src/learn/data/topics/f-divergences-integral-probability-metrics.jsx',
    lesson + 'DivergenceReadingLesson.jsx',
    lesson + 'DivergenceReadingDrawings.jsx',
    lesson + 'DivergenceReadingElements.jsx',
    lesson + 'DivergenceRatioDrawings.jsx',
    lesson + 'DivergenceObserverDrawings.jsx',
    lesson + 'DivergenceKernelDrawings.jsx',
    lesson + 'DivergenceSamplingDrawings.jsx',
    lesson + 'DivergenceCriticDrawings.jsx',
    lesson + 'DivergenceApplicationDrawings.jsx',
    lesson + 'divergence-reading.css',
    'src/learn/data/divergence-reading-models.js',
    'src/learn/data/divergence-ipm-models.js',
    'src/learn/data/divergences-iris-data.js',
] + sorted(str(p.as_posix()) for p in (root / 'public/learn-assets/divergences').iterdir() if p.is_file())

now = datetime.datetime.now(datetime.timezone.utc).isoformat()
row = {
    'revision': current['revision'] + 1,
    'deliveryMode': 'full',
    'record': f'docs/teaching/math-foundations-reading-flow/skill-conformance-review/{TOPIC}.md',
    'content': {
        'status': 'complete',
        'completedAt': now,
        'manuscript': f'{HERE}/reading-flow-manuscript-r2.md',
        'visualSpecifications': f'{HERE}/content-prepared/visual-specifications-r1.md',
        'files': {p: sha(p) for p in files},
    },
    'implementation': {'status': 'in-progress'},
    'nextAction': 'Reviewer confirms skill-conformance corrections; coordinator integration.',
    'previousRevisions': previous,
}
out = root / HERE / 'ledger-row-proposal.json'
out.write_text(json.dumps({'topic': TOPIC, 'row': row}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('wrote', out, 'revision', row['revision'], len(files), 'content files')
