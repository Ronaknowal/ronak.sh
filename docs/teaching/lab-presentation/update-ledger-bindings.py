"""Lab presentation follow-up: prepare or apply the central-ledger update.

Run from the repository root:
  python -B docs/teaching/lab-presentation/update-ledger-bindings.py          # dry run, writes ledger-update-plan.json
  python -B docs/teaching/lab-presentation/update-ledger-bindings.py --apply  # after the independent UI review passed

Policy (docs/teaching/LESSON-DELIVERY-LEDGER.md, "Presentation-only follow-ups"):
- A row is touched only if its content.files or implementation.reviewedFiles bind a changed file.
- It is refreshed only if it was current before the change: every bound hash matched, using
  the recorded pre-change hash for changed files and the file on disk for every other file.
- A refreshed row changes only the bindings of the changed files and gains one
  implementation.presentationReviews record. Revision, phase dates, status and acceptance stay.
- Stale, legacy and historical rows are left byte-for-byte unchanged.
"""
import hashlib, json, os, sys

ROOT = os.getcwd()
HERE = 'docs/teaching/lab-presentation'
LEDGER = 'docs/teaching/lesson-delivery-progress.json'
CHANGES = json.load(open(os.path.join(HERE, 'source-changes.json'), encoding='utf-8'))['files']
RECORD = {
    'date': '2026-11-27',
    'record': HERE + '/presentation-review.json',
    'review': HERE + '/README.md',
    'scope': 'Shared lab presentation: LessonInvestigation and MechanismLab sections render inline without a frame, padding or fill; '
             'their kicker/title stay as visually hidden heading text and remain each section\'s accessible name; Stepper Reset unchanged in the control row. '
             'lesson-investigations.css, workflow-labs.css and workflow-figures.css text sizes in rem and breakpoints in em (identical at the default 16px); '
             'green/olive colours in the workflow lab and figure styles replaced by neutral charcoal/amber with the same state meanings. '
             'Scientific content, controls, control order and numerical evidence unchanged.',
}

def sha(path):
    return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest() if os.path.isfile(os.path.join(ROOT, path)) else None

def is_instruction(path):
    return path == 'AGENTS.md' or path.startswith('skills/')

NEWLINE = '\n'  # taken from the ledger's bytes in main(); the checkout may use LF or CRLF

def dump(value):
    return json.dumps(value, indent=2, ensure_ascii=False).replace('\n', NEWLINE)

def matched_before(files):
    """Every binding matched the pre-change source."""
    if not files: return False
    for path, expected in files.items():
        if is_instruction(path): continue
        actual = CHANGES[path]['before'] if path in CHANGES else sha(path)
        if actual != expected: return False
    return True

def main(apply):
    global NEWLINE
    for path, change in CHANGES.items():
        if sha(path) != change['after']:
            sys.exit(f'{path} no longer has the reviewed after-hash; re-run the review before updating the ledger')
    raw = open(os.path.join(ROOT, LEDGER), 'rb').read()
    ledger = json.loads(raw)
    NEWLINE = '\r\n' if b'\r\n' in raw else '\n'
    if (dump(ledger) + NEWLINE).encode('utf-8') != raw:
        sys.exit('ledger serialization differs from the expected format; refusing to rewrite it')
    plan = {'refreshed': {}, 'leftUnchanged': {}}
    for topic, row in ledger['topics'].items():
        content = row.get('content') or {}; implementation = row.get('implementation') or {}
        cfiles = content.get('files') or {}; ifiles = implementation.get('reviewedFiles') or {}
        bound = sorted(set(cfiles) & set(CHANGES) | set(ifiles) & set(CHANGES))
        if not bound: continue
        reasons = []
        if row.get('legacyReview'): reasons.append('legacy review row')
        if content.get('status') != 'complete': reasons.append('content not complete')
        elif not matched_before(cfiles): reasons.append('content checkpoint already stale')
        if implementation.get('status') == 'complete' and not matched_before(ifiles): reasons.append('implementation checkpoint already stale')
        if implementation.get('status') != 'complete': reasons.append('implementation not complete')
        if reasons:
            plan['leftUnchanged'][topic] = {'boundChangedFiles': bound, 'reasons': reasons}
            continue
        delta = {'contentFiles': {}, 'implementationFiles': {}}
        for path in bound:
            if path in cfiles: delta['contentFiles'][path] = {'before': cfiles[path], 'after': CHANGES[path]['after']}
            if path in ifiles: delta['implementationFiles'][path] = {'before': ifiles[path], 'after': CHANGES[path]['after']}
        plan['refreshed'][topic] = delta
    print(json.dumps({'refreshed': len(plan['refreshed']), 'leftUnchanged': len(plan['leftUnchanged'])}))
    if not apply:
        with open(os.path.join(ROOT, HERE, 'ledger-update-plan.json'), 'w', encoding='utf-8', newline='\n') as f:
            json.dump({'policy': 'docs/teaching/LESSON-DELIVERY-LEDGER.md#presentation-only-follow-ups', 'record': RECORD, 'changedFiles': CHANGES, **plan}, f, indent=1, ensure_ascii=False); f.write('\n')
        return
    before_rows = {topic: dump(row) for topic, row in ledger['topics'].items()}
    for topic, delta in plan['refreshed'].items():
        row = ledger['topics'][topic]
        for path, change in delta['contentFiles'].items(): row['content']['files'][path] = change['after']
        for path, change in delta['implementationFiles'].items(): row['implementation']['reviewedFiles'][path] = change['after']
        row['implementation'].setdefault('presentationReviews', []).append(RECORD)
    for topic, row in ledger['topics'].items():
        if topic not in plan['refreshed'] and dump(row) != before_rows[topic]:
            sys.exit(f'unexpected change to {topic}')
    with open(os.path.join(ROOT, LEDGER), 'wb') as f: f.write((dump(ledger) + NEWLINE).encode('utf-8'))
    print('applied')

if __name__ == '__main__':
    main('--apply' in sys.argv[1:])
