"""Write ledger-row-proposal.json for Topology & TDA revision 6 (skill-conformance corrections) (the coordinator applies it).

Run from anywhere: python -B make-ledger-proposal-r6.py
Preserves the current ledger row and its history under previousRevisions.
"""
import datetime
import hashlib
import json
import pathlib
import sys

sys.dont_write_bytecode = True
ROOT = pathlib.Path(__file__).resolve().parents[4]
TOPIC = 'topology-topological-data-analysis-tda'
FOLDER = f'docs/teaching/math-foundations-reading-flow/{TOPIC}'
FILES = [
    'src/learn/components/lesson-labs/TopologyReadingLesson.jsx',
    'src/learn/components/lesson-labs/TopologyReadingDrawings.jsx',
    'src/learn/components/lesson-labs/TopologyApplicationDrawings.jsx',
    'src/learn/components/lesson-labs/TopologyReadingLabs.jsx',
    'src/learn/components/lesson-labs/TopologyReadingKit.jsx',
    'src/learn/components/lesson-labs/topology-reading.css',
    f'src/learn/data/topics/{TOPIC}.jsx',
    'src/learn/data/topology-tda-models.js',
    'src/learn/data/topology-tda-examples.js',
    'src/learn/data/topology-tda-library-output.js',
    'src/learn/data/topology-reading-models.js',
    'src/learn/data/topology-reading-data.js',
    'src/learn/data/topology-reading-fixtures.js',
    'src/learn/data/topology-reading-outputs.js',
    'public/learn-assets/topology-tda/gudhi_rips.py',
    'public/learn-assets/topology-tda/digits_cubical.py',
    'public/learn-assets/topology-tda/outlier_dtm.py',
    'public/learn-assets/topology-tda/persistence_image_contrast.py',
    f'{FOLDER}/design-r1.md',
    f'{FOLDER}/design-r2.md',
    f'{FOLDER}/design-fixtures-r2.py',
    f'{FOLDER}/design-fixtures-r2.stdout.txt',
    f'{FOLDER}/independent-design-review-r1.md',
    f'{FOLDER}/reading-flow-revision.md',
    f'{FOLDER}/record-library-outputs-r5.py',
    f'{FOLDER}/content-fixtures-r5.py',
    f'{FOLDER}/check-content-r5.mjs',
    f'{FOLDER}/check-programmes-r5.py',
    f'{FOLDER}/browser-check-r5.cjs',
    f'{FOLDER}/check-practice-r6.py',
    f'{FOLDER}/check-lab-reach-r6.mjs',
    f'{FOLDER}/check-gh-r6.py',
    f'{FOLDER}/browser-check-r6.cjs',
    'docs/teaching/math-foundations-reading-flow/skill-conformance-review/topology-topological-data-analysis-tda.md',
]
ledger = json.loads((ROOT / 'docs/teaching/lesson-delivery-progress.json').read_text(encoding='utf-8'))
current = ledger['topics'][TOPIC]
history = list(current.get('previousRevisions', []))
history.append({key: value for key, value in current.items() if key != 'previousRevisions'})
row = {
    'revision': 6,
    'deliveryMode': 'full',
    'record': 'docs/teaching/math-foundations-reading-flow/skill-conformance-review/topology-topological-data-analysis-tda.md',
    'content': {
        'status': 'complete',
        'completedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'manuscript': 'src/learn/components/lesson-labs/TopologyReadingLesson.jsx',
        'visualSpecifications': f'{FOLDER}/design-r1.md',
        'files': {path: hashlib.sha256((ROOT / path).read_bytes()).hexdigest() for path in FILES},
    },
    'implementation': {'status': 'in-progress'},
    'nextAction': 'Reviewer confirms skill-conformance corrections; coordinator integration.',
    'previousRevisions': history,
}
(ROOT / FOLDER / 'ledger-row-proposal.json').write_text(json.dumps({'topic': TOPIC, 'row': row}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('proposal written:', len(FILES), 'files; previous revisions', [r.get('revision') for r in history])
