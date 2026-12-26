"""Builds src/learn/data/systems-results.js from the programme outputs in public/learn-code/systems/.
Run from the repository root: python docs/teaching/skill-conformance-review/signals-and-systems-for-neuroengineering/make_results.py"""
import json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'systems')
OUT = os.path.join(ROOT, 'src', 'learn', 'data', 'systems-results.js')


def load(name):
    return json.load(open(os.path.join(CODE, name), encoding='utf-8'))


def finals():
    """finals.txt: the lines fixed before the runs, as each program printed them."""
    parts = ['The lines fixed before the runs (research record, section 6) and what each program printed.\n']
    for name, title in (('e1.stdout.txt', 'E1, the band on a spike'), ('e2.stdout.txt', 'E2, how far one measured response carries'),
                        ('e3.stdout.txt', 'E3, the synapse that tires')):
        text = open(os.path.join(CODE, name), encoding='utf-8').read().replace('\r\n', '\n')
        block = text[text.index('\nLINES') + 1:]
        block = block.split('\nprocessor time')[0].split('\n\n4. added')[0].split('\n\nthe cut copy, the same table')[0]
        parts.append(f'== {title} ({name})\n' + block.rstrip('\n') + '\n')
    return '\n'.join(parts)


def build():
    e1, e2, e3, worked = load('e1.json'), load('e2.json'), load('e3.json'), load('worked.json')
    # traces are for drawing only: every second point (40 us in E1, 1 ms in E2), voltages to 0.01 mV
    for c in e1['cases']:
        c['trace'] = {k: v[::2] for k, v in c['trace'].items()}
    for r in e2['rates'].values():
        if 'trace' in r:
            r['trace'] = {k: (v[::2] if k == 't_ms' else [round(x, 2) for x in v[::2]]) for k, v in r['trace'].items()}
    data = {'e1': e1, 'e2': e2, 'e3': e3, 'worked': worked}
    text = ('// Written by make_results.py (kept with the teaching records) from public/learn-code/systems/*.json.\n'
            '// Everything here is a simulation or arithmetic of ours. Do not edit by hand.\n'
            'const results = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\nexport default results;\n')
    return text


if __name__ == '__main__':
    text, fin = build(), finals()
    if len(sys.argv) > 1:
        # write into another folder (the checker compares it with the files in place)
        open(os.path.join(sys.argv[1], 'systems-results.js'), 'w', encoding='utf-8', newline='\n').write(text)
        open(os.path.join(sys.argv[1], 'finals.txt'), 'w', encoding='utf-8', newline='\n').write(fin)
        sys.exit(0)
    open(OUT, 'w', encoding='utf-8', newline='\n').write(text)
    open(os.path.join(CODE, 'finals.txt'), 'w', encoding='utf-8', newline='\n').write(fin)
    print('wrote', os.path.relpath(OUT, ROOT), len(text), 'characters, and finals.txt')
