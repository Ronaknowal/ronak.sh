"""Practice-leak and notation scan for the Landmark Architectures lesson.

Usage: python -B leak-check.py <sweep-text.json> <sweep-states.json> [more states.json ...]

The sweep files come from a browser pass over the built page: the rendered body text with
the practice section removed, the practice text, and the text of every reachable lab state.
Each practice task's answers and distinctive setup phrases are searched in the body, in
every lab state, in the linked data-provenance.md, in calculated-inputs.json and
saved-feature-maps.json (values and keys) and in the two downloadable programs
(values and keys). The old leaked answers are searched too, so a regression shows up.
Exit status 1 when anything is found.
"""
import json
import pathlib
import re
import sys

ASSETS = pathlib.Path(__file__).resolve().parents[4] / 'public' / 'learn-assets' / 'landmark-architectures-lenet-alexnet-vgg-resnet-efficientnet'

PRACTICE = {
    '1 head budget': ['34,572', '34572', '972', '2,880', '2880', 'plant-disease', 'plant disease', '80 channels', '12-class', '41,484', '1,164'],
    '2 small-kernel stacks': ['78,400', '78400', '12,400', '12400', '179,200', '179200', '172,800', '10,800', '40→20', '40 → 20', '20→40', '20 → 40', '40→80', '40 → 80', '80→40', '80 → 40', '7×7 convolution from 40', '6.3 times', '2.3 times'],
    '3 repair the merge': ['N×48×8×8', 'N × 48 × 8 × 8', '24→48', '24 → 48', '1,152'],
    '4 class-map question': ['[[-1,0],[4,-1]]', '[[-1, 0], [4, -1]]', '[[−1, 0], [4, −1]]', '[−1,2]', '[−1, 2]', 'bias −0.5', 'bias -0.5'],
    '5 speed chart': ['9.0 ms', '2.5 ms', '11.0 ms', 'batch 128', 'float16', 'dominates both', '76.1%', '77.4%', '75.0%', 'data-centre GPU'],
    '6 failed adaptation': ['fc1', 'fc2', 'requires_grad=False', 'linear probe'],
    '7 next experiment': ['5,000-parameter', '60,000'],
    '8 MBConv count': ['31,290', '31290', '10,080', '6,480', '5,050', '9,680', '240 × 28 × 28', '40 × 28 × 28', 'features[3][1]'],
    'old leaks (must be gone)': ['36C²', '36,864', '25,600', '43,911', '3,591', 'seven-class', 'seven-network submission involving extra pretraining is'],
}
NOTATION = [r'(?<![A-Za-z0-9_])[A-Za-z]_[A-Za-z{(](?![A-Za-z0-9]*[_.(])', r'\^', r'\\[a-z]+\{', r'\bundefined\b', r'\bNaN\b', r'\bnull\b', r'\bInfinity\b']
AUTHOR = ['recorded', 'supplied', 'retained', 'preserved', 'witness', 'executed', 'was not executed', 'for this revision', 'were read for', 'checked for this bridge', 'manuscript', 'packet', 'author-check', 'fixture', 'unchanged', 'original']


def find(term, text):
    if re.fullmatch(r'[\d,.]+', term):
        return re.search(r'(?<![\d,.])' + re.escape(term) + r'(?![\d])', text) is not None
    return term in text


def main():
    texts = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    states = []
    for f in sys.argv[2:]:
        states += json.loads(pathlib.Path(f).read_text(encoding='utf-8'))
    provenance = (ASSETS / 'data-provenance.md').read_text(encoding='utf-8')
    calculated = (ASSETS / 'calculated-inputs.json').read_text(encoding='utf-8')
    calc_numbers = set()
    def walk(o, key=''):
        if isinstance(o, dict):
            for k, v in o.items():
                calc_numbers.add(k)
                walk(v, k)
        elif isinstance(o, list):
            for v in o:
                walk(v, key)
        elif isinstance(o, (int, float)):
            calc_numbers.add(f'{o:,}' if float(o).is_integer() else str(o))
            if float(o).is_integer():
                calc_numbers.add(str(int(o)))
    walk(json.loads(calculated))
    calc_text = '\n'.join(sorted(calc_numbers))
    calc_numbers.clear()
    walk(json.loads((ASSETS / 'saved-feature-maps.json').read_text(encoding='utf-8')))
    saved_text = '\n'.join(sorted(calc_numbers))
    programs = '\n'.join((ASSETS / name).read_text(encoding='utf-8') for name in ('architecture-experiments.py', 'landmark_builders.py'))
    sources = {'body': texts['body'], 'provenance': provenance, 'calculated-inputs.json': calc_text,
               'saved-feature-maps.json': saved_text, 'programs': programs}
    for s in states:
        sources[f"lab {s['lab']} [{s['state']}]"] = s['text']
    found = []
    for task, terms in PRACTICE.items():
        for term in terms:
            for name, text in sources.items():
                if find(term, text):
                    found.append((task, term, name))
    # report a term once per source family
    seen = set()
    for task, term, name in found:
        family = name.split(' [')[0]
        if (task, term, family) in seen:
            continue
        seen.add((task, term, family))
        print(f'LEAK? practice {task}: "{term}" in {name}')
    notation = []
    for name, text in [('body', texts['body']), ('practice', texts['practice'])] + [(f"lab {s['lab']} [{s['state']}]", s['text']) for s in states]:
        for pattern in NOTATION:
            m = re.search(pattern, text)
            if m:
                notation.append((name, pattern, text[max(0, m.start() - 30):m.end() + 30].replace('\n', ' ')))
    for n in notation[:40]:
        print('NOTATION', n)
    author = []
    for name, text in [('body', texts['body']), ('practice', texts['practice']), ('provenance', provenance)]:
        for word in AUTHOR:
            for m in re.finditer(r'\b' + re.escape(word), text, flags=re.I):
                author.append((name, word, text[max(0, m.start() - 50):m.end() + 40].replace('\n', ' ')))
    for a in author:
        print('WORD', a)
    print(f'{len(seen)} possible leaks, {len(notation)} notation hits, {len(author)} wording hits across {len(states)} lab states')
    return 1 if seen or notation else 0


if __name__ == '__main__':
    sys.exit(main())
