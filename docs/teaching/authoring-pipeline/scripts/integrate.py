"""Integrate a skill-conformance topic into the delivery ledger.

Run from the repo root:
  python -B integrate.py apply <topic-id> [coordinator-changed-file ...]
  python -B integrate.py close <topic-id> "<next action>"

apply: reads docs/teaching/skill-conformance-review/<id>/ledger-row-proposal.json, drops
review records from content.files, rehashes the named coordinator-changed files, checks that
every bound hash matches disk, the revision is current + 1 and the current row is preserved
unchanged in previousRevisions, then writes the row.
close: re-checks every content hash and records the implementation as complete, binding
the review record; adds conformance fields to an existing deep-research registry entry only.
"""
import datetime
import hashlib
import json
import os
import pathlib
import sys
import time

LEDGER = pathlib.Path('docs/teaching/lesson-delivery-progress.json')
REGISTRY = pathlib.Path('docs/teaching/deep-research-registry.json')
BASE = pathlib.Path('docs/teaching/skill-conformance-review')
BASIS = ('Skill-conformance revision (November 2026): independent conformance review, corrections '
         'and reviewer closure; CI sequence and production Reader (every figure renders) passed.')


def sha(path):
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()


def write_json(path, data):
    text = json.dumps(data, indent=2, ensure_ascii=False) + '\n'
    tmp = path.with_suffix(path.suffix + '.tmp')
    tmp.write_text(text, encoding='utf-8')
    for attempt in range(10):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:
            time.sleep(0.5 * (attempt + 1))
    raise SystemExit(f'could not replace {path}')


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def apply(topic, changed):
    ledger = json.loads(LEDGER.read_text(encoding='utf-8'))
    current = ledger['topics'].get(topic)
    proposal = json.loads((BASE / topic / 'ledger-row-proposal.json').read_text(encoding='utf-8'))
    if current is None:
        # Untracked published lesson: first ledger row, revision 1, no history to preserve.
        row = proposal.get('row', proposal.get(topic, proposal))
        if row.get('revision') != 1:
            raise SystemExit(f"refusing: new row must be revision 1, got {row.get('revision')}")
        files = row['content']['files']
        for path in [p for p in files if 'skill-conformance-review/' in p.replace('\\', '/')]:
            files.pop(path)
        for path in changed:
            path = path.replace('\\', '/')
            if path in files:
                files[path] = sha(path)
        missing = [p for p in files if not pathlib.Path(p).exists()]
        stale = [p for p in files if pathlib.Path(p).exists() and sha(p) != files[p]]
        if missing or stale:
            raise SystemExit(f'refusing: missing {missing} stale {stale}')
        row.pop('previousRevisions', None)
        row['implementation'] = {'status': 'in-progress'}
        ledger['topics'][topic] = row
        ledger['updatedAt'] = now()
        write_json(LEDGER, ledger)
        print(f"applied {topic}: new row revision 1, {len(files)} content files")
        return
    row = proposal.get('row', proposal.get(topic, proposal))
    files = row['content']['files']
    for path in [p for p in files if 'skill-conformance-review/' in p.replace('\\', '/')]:
        files.pop(path)
        print('dropped review record from content:', path)
    for path in changed:
        path = path.replace('\\', '/')
        if path in files:
            files[path] = sha(path)
            print('rehashed coordinator-changed file:', path)
    missing = [p for p in files if not pathlib.Path(p).exists()]
    stale = [p for p in files if pathlib.Path(p).exists() and sha(p) != files[p]]
    if missing or stale:
        raise SystemExit(f'refusing: missing {missing} stale {stale}')
    if row.get('revision') != current.get('revision', 0) + 1:
        raise SystemExit(f"refusing: proposal revision {row.get('revision')} is not current {current.get('revision')} + 1")
    history = row.get('previousRevisions', [])
    snapshot = {k: v for k, v in current.items() if k != 'previousRevisions'}
    if not any({k: v for k, v in h.items() if k != 'previousRevisions'} == snapshot for h in history):
        raise SystemExit('refusing: current row is not preserved unchanged in previousRevisions')
    have = {h.get('revision') for h in history}
    for old in current.get('previousRevisions', []):
        if old.get('revision') not in have:
            history.append(old); have.add(old.get('revision'))
            print('restored older revision from ledger:', old.get('revision'))
    row['previousRevisions'] = sorted(history, key=lambda h: h.get('revision', 0))
    row['implementation'] = {'status': 'in-progress'}
    ledger['topics'][topic] = row
    ledger['updatedAt'] = now()
    write_json(LEDGER, ledger)
    print(f"applied {topic}: revision {current.get('revision')} -> {row['revision']}, {len(files)} content files")


def close(topic, next_action):
    ledger = json.loads(LEDGER.read_text(encoding='utf-8'))
    row = ledger['topics'][topic]
    if row['content'].get('status') != 'complete':
        raise SystemExit('content not complete')
    stale = [p for p, h in row['content']['files'].items() if sha(p) != h]
    if stale:
        raise SystemExit('content hashes changed, re-apply before closing: ' + ', '.join(stale))
    review = (BASE / topic / 'review.md').as_posix()
    if 'Closure' not in pathlib.Path(review).read_text(encoding='utf-8'):
        raise SystemExit('review record has no Closure section')
    reviewed = dict(row['content']['files'])
    reviewed[review] = sha(review)
    stamp = now()
    row['implementation'] = {'status': 'complete', 'completedAt': stamp, 'reviewedFiles': reviewed,
                             'independentReview': review}
    row['nextAction'] = next_action
    ledger['updatedAt'] = stamp
    write_json(LEDGER, ledger)
    registry = json.loads(REGISTRY.read_text(encoding='utf-8'))
    entry = registry.get('topics', {}).get(topic)
    if entry is not None:
        entry['conformanceBasis'] = BASIS
        entry['conformanceReview'] = review
        registry['updatedOn'] = stamp[:10]
        write_json(REGISTRY, registry)
    print(f'closed {topic}: {len(reviewed)} files bound', '(registry updated)' if entry is not None else '')


def touch(topic, changed):
    """Post-closure fix: refresh hashes of named files in a closed row and re-bind its review record."""
    ledger = json.loads(LEDGER.read_text(encoding='utf-8'))
    row = ledger['topics'][topic]
    if row['implementation'].get('status') != 'complete':
        raise SystemExit('row is not closed')
    files = row['content']['files']
    for path in changed:
        if path not in files:
            raise SystemExit('not a content file: ' + path)
        files[path] = sha(path)
    stale = [p for p, h in files.items() if sha(p) != h]
    if stale:
        raise SystemExit('other files changed: ' + ', '.join(stale))
    review = (BASE / topic / 'review.md').as_posix()
    row['implementation']['reviewedFiles'] = {**files, review: sha(review)}
    ledger['updatedAt'] = now()
    write_json(LEDGER, ledger)
    print('refreshed closed row', topic)


if __name__ == '__main__':
    command, topic, *rest = sys.argv[1:]
    if command == 'apply':
        apply(topic, rest)
    elif command == 'touch':
        touch(topic, rest)
    elif command == 'close':
        close(topic, rest[0] if rest else 'None in this scope. User acceptance pending.')
    else:
        raise SystemExit(__doc__)
