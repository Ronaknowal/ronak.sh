"""Write ledger-row-proposal.json for the skill-conformance corrections: a new
revision whose content binds the hashes of every lesson file, with the current
ledger row preserved unchanged in previousRevisions. Run with python -B from the
repository root. Reads the ledger; never writes it."""
import copy, datetime, hashlib, json, pathlib

root = pathlib.Path(__file__).resolve().parents[4]
topic = 'mutual-information-information-bottleneck'
folder = f'docs/teaching/math-foundations-reading-flow/{topic}'
ledger = json.loads((root / 'docs/teaching/lesson-delivery-progress.json').read_text(encoding='utf8'))
current = ledger['topics'][topic]
row = copy.deepcopy(current)
history = row.pop('previousRevisions', [])
sha = lambda p: hashlib.sha256((root / p).read_bytes()).hexdigest()
files = sorted(set(current['content']['files']) | {
    f'{folder}/conformance-practice-numbers.py', f'{folder}/conformance-practice-leaks.py',
    f'{folder}/conformance-notation-scan.py', f'{folder}/conformance-information-curve.py',
    f'{folder}/conformance-knn-figure.py', f'{folder}/conformance-rendered-check.cjs'})
files = [f for f in files if (root / f).exists()]
new = {
    'revision': current['revision'] + 1,
    'deliveryMode': 'full',
    'record': current['record'],
    'content': {
        'status': 'complete',
        'completedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'manuscript': current['content']['manuscript'],
        'visualSpecifications': current['content'].get('visualSpecifications', current['record']),
        'corrections': f'docs/teaching/math-foundations-reading-flow/skill-conformance-review/{topic}.md#corrections',
        'files': {f: sha(f) for f in files},
    },
    'implementation': {'status': 'in-progress'},
    'nextAction': 'Reviewer confirms skill-conformance corrections; coordinator integration.',
    'previousRevisions': history + [current_copy for current_copy in [copy.deepcopy({k: v for k, v in current.items() if k != 'previousRevisions'})]],
}
out = root / folder / 'ledger-row-proposal.json'
out.write_text(json.dumps(new, indent=2, ensure_ascii=False) + '\n', encoding='utf8')
print('revision', new['revision'], 'files', len(new['content']['files']), 'history', [r.get('revision') for r in new['previousRevisions']])
