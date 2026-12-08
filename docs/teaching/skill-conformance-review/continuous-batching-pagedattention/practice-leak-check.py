"""Search everything a learner can reach outside the practice section for each practice's setup and answers.

Run from the repository root: python -B docs/teaching/skill-conformance-review/continuous-batching-pagedattention/practice-leak-check.py
Sources: the manuscript body before the practice heading, the lab components and browser model, every shipped
programme and saved result in the download bundle, and the observations file the labs fetch. Lab control
combinations are checked separately by sweep (see corrections in review.md); this script checks fixed text.
"""
import json, re, sys, zipfile
from pathlib import Path

ROOT = Path.cwd()
TOPIC = ROOT / 'docs/teaching/llm-architecture-training/continuous-batching-pagedattention'
manuscript = (TOPIC / 'lesson.md').read_text(encoding='utf8')
body = manuscript.split('## Practice: change the inputs and explain the state')[0]
sources = {'manuscript body': body}
for path in sorted((ROOT / 'src/learn/components/lesson-labs').glob('ContinuousBatching*.jsx')):
    sources[path.name] = path.read_text(encoding='utf8')
sources['continuous-batching-models.js'] = (ROOT / 'src/learn/data/continuous-batching-models.js').read_text(encoding='utf8')
sources['observations.json'] = (ROOT / 'public/learn-assets/continuous-batching-pagedattention/observations.json').read_text(encoding='utf8')
with zipfile.ZipFile(ROOT / 'public/learn-code/continuous-batching/continuous-batching-programs.zip') as bundle:
    for name in bundle.namelist():
        if name.endswith(('.py', '.json', '.md')):
            sources['bundle/' + name] = bundle.read(name).decode('utf8')

def compact(text):
    return re.sub(r'\s+', '', text)

# Each practice: patterns that would reveal its setup or answer. Patterns are regular expressions over
# whitespace-free text, so "[0, 1, 2, 6]" and "[0,1,2,6]" both match.
practices = {
    1: [r'\[0,1,2,6\]', r'\[4,6,3,2\]', r'Job\("?[A-D]"?,0,4\)', r'zip\(\[0,1,2,6\]'],
    2: [r'\[0,1,4,6\]', r'\[4,0,1,2,7,8\]'],
    3: [r'\[5,2,8\]'],
    4: [r'\[9,17,24\]', r'21\.875', r'64/96'],
    6: [r'\(11,6\)', r'\(12,12\)', r'parent_length":11', r'"prefix":6,"page":4', r'"prefix":12'],
    7: [r'15/8', r'17/7', r'3/14', r'log2,log5,log1', r'\[1,3,[-−]2\]'],
    8: [r'8/5', r'[-−]998\.4', r'15/8'],
    9: [r'cap30', r'"cap":30', r'ceil\(41/8\)', r'6\+6=12', r'6\+6>10', r'ceil\(81/8\)', r'length80'],
    10: [r'10,26,19', r'55=10', r'\[10,26,19\]'],
    11: [r'2\.7,4\.1', r'\[0?\.7,1\.4\]', r'2\.9'],
    12: [r'\[4,2\].*\[9\].*\[3,7\]'],
    14: [r'serving_capstone', r'capstone'],
}
failures = []
for number, patterns in practices.items():
    for name, text in sources.items():
        flat = compact(text)
        for pattern in patterns:
            hit = re.search(pattern, flat)
            if hit:
                failures.append((number, name, pattern, flat[max(0, hit.start() - 40):hit.end() + 40]))
for failure in failures:
    print('practice %d | %s | %s | ...%s...' % failure)
print(json.dumps({'sources': len(sources), 'practices': len(practices), 'hits': len(failures)}))
sys.exit(1 if failures else 0)
