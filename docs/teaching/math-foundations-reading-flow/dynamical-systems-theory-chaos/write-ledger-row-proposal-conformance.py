"""Write ledger-row-proposal.json for the skill-conformance corrections (2026-10-20).

Run from the application root:
python -B docs/teaching/math-foundations-reading-flow/dynamical-systems-theory-chaos/write-ledger-row-proposal-conformance.py
The current ledger row is preserved unchanged as the last entry of previousRevisions.
"""
import copy
import datetime
import hashlib
import json
import pathlib

topic_id = 'dynamical-systems-theory-chaos'
folder = pathlib.Path('docs/teaching/math-foundations-reading-flow') / topic_id
ledger = json.loads(pathlib.Path('docs/teaching/lesson-delivery-progress.json').read_text(encoding='utf-8'))
current = ledger['topics'][topic_id]
history = copy.deepcopy(current.get('previousRevisions', []))
preserved = {key: value for key, value in copy.deepcopy(current).items() if key != 'previousRevisions'}
history.append(preserved)

programmes = sorted((folder / 'content-prepared/programmes-r3').glob('*'))
files = [
    'src/learn/data/topics/dynamical-systems-theory-chaos.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsLaterSections.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsReadingFlow.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsReadingPrimitives.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsStateDrawings.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsLandscapeDrawings.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsPlaneDrawings.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsMapDrawings.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsTentDrawings.jsx',
    'src/learn/components/lesson-labs/DynamicalSystemsNumericsDrawings.jsx',
    'src/learn/components/lesson-labs/dynamical-systems-reading.css',
    'src/learn/data/dynamical-systems-models.js',
    'src/learn/data/dynamical-systems-reading-models.js',
    'src/learn/data/dynamical-systems-reading-examples.js',
    'src/learn/data/curriculum/blueprints/dynamical-systems-theory-chaos.js',
    'docs/teaching/math-foundations-reading-flow/skill-conformance-review/dynamical-systems-theory-chaos.md',
    str(folder / 'reading-flow-revision.md'),
    str(folder / 'build-reading-examples-r3.py'),
    str(folder / 'check-conformance-corrections.py'),
    str(folder / 'check-conformance-corrections-browser.cjs'),
    str(folder / 'write-ledger-row-proposal-conformance.py'),
    *[str(path) for path in programmes if path.is_file()],
]


def digest(path):
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()


row = {
    'revision': current['revision'] + 1,
    'deliveryMode': 'full',
    'record': 'docs/teaching/math-foundations-reading-flow/skill-conformance-review/dynamical-systems-theory-chaos.md',
    'content': {
        'status': 'complete',
        'completedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'manuscript': 'src/learn/data/topics/dynamical-systems-theory-chaos.jsx',
        'visualSpecifications': 'docs/teaching/math-foundations-reading-flow/dynamical-systems-theory-chaos/reading-flow-revision.md',
        'files': {pathlib.PurePosixPath(pathlib.Path(path).as_posix()).as_posix(): digest(path) for path in files},
    },
    'implementation': {'status': 'in-progress'},
    'nextAction': 'Reviewer confirms skill-conformance corrections; coordinator integration.',
    'previousRevisions': history,
}
(folder / 'ledger-row-proposal.json').write_text(json.dumps(row, indent=2, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
print('wrote revision', row['revision'], 'with', len(row['content']['files']), 'hashed files')
