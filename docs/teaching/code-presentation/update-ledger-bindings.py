"""Code-block presentation follow-up: prepare or apply the central-ledger update.

Adapted from docs/teaching/table-presentation/update-ledger-bindings.py. The only behavioural
addition: --apply refuses unless presentation-review.json records passed: true.

Run from the repository root:
  python -B docs/teaching/code-presentation/update-ledger-bindings.py          # dry run, writes ledger-update-plan.json
  python -B docs/teaching/code-presentation/update-ledger-bindings.py --apply  # after the independent UI review passed

Policy (docs/teaching/LESSON-DELIVERY-LEDGER.md, "Presentation-only follow-ups"):
- A row is touched only if its content.files or implementation.reviewedFiles bind a changed file.
- It is refreshed only if it was current before the change: every bound hash matched, using
  the recorded pre-change hash for changed files and the file on disk for every other file.
- A refreshed row changes only the bindings of the changed files and gains one
  implementation.presentationReviews record. Revision, phase dates, status and acceptance stay.
- Stale, legacy and historical rows are left byte-for-byte unchanged.

Line endings: rows bind either the SHA-256 of the working-tree bytes (CRLF on this checkout)
or of the LF-normalised text (the Git blob). Both forms are accepted when checking a binding,
and a refreshed binding is written in the same form the row already used.
"""
import hashlib, json, os, sys

ROOT = os.getcwd()
HERE = 'docs/teaching/code-presentation'
LEDGER = 'docs/teaching/lesson-delivery-progress.json'
CHANGES = json.load(open(os.path.join(ROOT, HERE, 'source-changes.json'), encoding='utf-8'))['files']
RECORD = {
    'date': '2026-11-27',
    'record': HERE + '/presentation-review.json',
    'review': HERE + '/README.md',
    'scope': 'Shared code-block presentation (lesson-code.css): code and programme output in CodeBlock, PythonExample, '
             'RunnableExample and RemoteCodeBlock are sized 0.8125rem (13px at 16px) instead of a fixed 12px, so they follow the '
             'reader\'s default font; line-height 1.7; long lines still scroll inside the focusable block (never wrap) with a thin '
             'amber scrollbar and edge shadows while scrollable; bare inline <code> outside pre (lab notes, investigations, '
             'disclosures) gets JetBrains Mono at 0.9em through a zero-specificity rule instead of the browser\'s fixed 13px '
             'monospace; ligatures are off for code, pre, kbd and samp in the reader. '
             'Code text, programme output, scientific content and numerical evidence unchanged.',
}
REVIEW = os.path.join(ROOT, HERE, 'presentation-review.json')


def hashes(path):
    """(raw, lf) SHA-256 of a file on disk, or (None, None) if it does not exist."""
    full = os.path.join(ROOT, path)
    if not os.path.isfile(full): return None, None
    raw = open(full, 'rb').read()
    return hashlib.sha256(raw).hexdigest(), hashlib.sha256(raw.replace(b'\r\n', b'\n')).hexdigest()


def before_forms(path):
    change = CHANGES[path]
    return {'raw': change['before'], 'lf': change['beforeLF']}


def after_form(path, form):
    change = CHANGES[path]
    return change['after'] if form == 'raw' else change['afterLF']


def is_instruction(path):
    return path == 'AGENTS.md' or path.startswith('skills/')


NEWLINE = '\n'  # taken from the ledger's bytes in main(); the checkout may use LF or CRLF


def dump(value):
    return json.dumps(value, indent=2, ensure_ascii=False).replace('\n', NEWLINE)


def matched_before(files):
    """Every binding matched the pre-change source, in either line-ending form."""
    if not files: return False
    for path, expected in files.items():
        if is_instruction(path): continue
        forms = set(before_forms(path).values()) if path in CHANGES else set(hashes(path))
        if expected not in forms: return False
    return True


def binding_form(path, expected):
    forms = before_forms(path)
    for name, value in forms.items():
        if value == expected: return name
    return None


def main(apply):
    global NEWLINE
    if apply and json.load(open(REVIEW, encoding='utf-8')).get('passed') is not True:
        sys.exit('presentation-review.json does not record a passed independent UI review; refusing --apply')
    for path, change in CHANGES.items():
        raw, lf = hashes(path)
        if raw != change['after'] or lf != change['afterLF']:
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
            for files, key in ((cfiles, 'contentFiles'), (ifiles, 'implementationFiles')):
                if path in files:
                    form = binding_form(path, files[path])
                    delta[key][path] = {'form': form, 'before': files[path], 'after': after_form(path, form)}
        plan['refreshed'][topic] = delta
    reasons_count = {}
    for entry in plan['leftUnchanged'].values():
        for reason in entry['reasons']: reasons_count[reason] = reasons_count.get(reason, 0) + 1
    print(json.dumps({'refreshed': len(plan['refreshed']), 'leftUnchanged': len(plan['leftUnchanged']), 'reasons': reasons_count}))
    if not apply:
        with open(os.path.join(ROOT, HERE, 'ledger-update-plan.json'), 'w', encoding='utf-8', newline='\n') as f:
            json.dump({'policy': 'docs/teaching/LESSON-DELIVERY-LEDGER.md#presentation-only-follow-ups', 'record': RECORD,
                       'changedFiles': CHANGES, 'counts': {'refreshed': len(plan['refreshed']), 'leftUnchanged': len(plan['leftUnchanged']), 'reasons': reasons_count},
                       **plan}, f, indent=1, ensure_ascii=False); f.write('\n')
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
