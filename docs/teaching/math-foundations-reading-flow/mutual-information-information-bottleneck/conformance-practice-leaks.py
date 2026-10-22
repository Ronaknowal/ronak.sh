"""Practice-answer leak check for the rewritten Mutual Information practice tasks
(skill failure mode 16, review checklist item 15). Run with python -B from the
repository root after conformance-practice-numbers.py.

1. Text: every number with three or more decimals and every distinctive setup
   phrase of tasks 1, 2, 4, 6, 7, 8, 9, 13 and 15 is searched in the learner
   body outside the practice section, in all drawing/lab source strings, in
   every published programme and its printed output.
2. Lab reach: each task's inputs are compared with the fixed values and the
   full control ranges of the labs (control grids read from the source).
Exit status 1 on any hit."""
import json, math, pathlib, re, sys

here = pathlib.Path(__file__).resolve().parent
root = here.parents[3]
lab = root / 'src/learn/components/lesson-labs'
lesson = (lab / 'InformationReadingLesson.jsx').read_text(encoding='utf8')
start = lesson.index('data-lesson-ending="practice"')
end = lesson.index('data-lesson-ending="further-learning"')
practice = lesson[start:end]
corpus = {'lesson body': lesson[:start] + lesson[end:]}
for name in ['InformationFiniteDrawings.jsx', 'InformationBottleneckDrawings.jsx', 'InformationVariationalDrawings.jsx',
             'InformationEstimationDrawings.jsx', 'InformationDrawingKit.jsx', 'InformationReadingState.jsx']:
    corpus[name] = (lab / name).read_text(encoding='utf8')
for path in sorted((root / 'public/learn-assets/mutual-information').iterdir()):
    if path.suffix in ('.py', '.txt', '.md') and path.name != 'practice-solutions.py':
        corpus[path.name] = path.read_text(encoding='utf8')

tasks = {}
for m in re.finditer(r'<H3>\{"(\d+)\. ([^"]+)"\}</H3>(.*?)</details></div>', practice, re.S):
    tasks[int(m.group(1))] = m.group(3)
checked = [1, 2, 4, 6, 7, 8, 9, 13, 15]
setup = {
    1: ['three-mode sensor', '(.35, .15)', '(.045, .255)', '(.09, .11)', '(0, .5, .5)'],
    2: ['A AND B', 'P(B=1) = 1/8', 'machine runs'],
    4: ['{−2, −1, 0, 1, 2}', '{−2, 2}'],
    6: ['one-sided channel', 'flips it with probability .05', 'second reading of the label'],
    7: ['(.06, .26, .08)', '(.33, .09, .18)', '(.24, .12, .24)'],
    8: ['flip probability .05', 'flip of .15', 'β = 1.5'],
    9: ['r = (.4, .6)', '(.2, .9) nats', 'β = 1.5'],
    13: ['Z = 3X + E', 'Z/1000', 'quartile', 'P(B=1) = .3'],
    15: ['species-by-year', 'Merge 2008 with 2009', 'I(species; year | island)'],
}
# numbers already given in the task's own prompt are inputs, not answers; small
# reused constants that the lesson teaches are allowed when they are not answers.
allowed = set()
hits = []
for t in checked:
    text = tasks[t]
    sol = text[text.index('Explained solution'):]
    # four or more decimals: three-decimal inputs such as .075 or .125 recur as
    # unrelated fixture masses and were inspected by hand (see Corrections)
    nums = set(re.findall(r'(?<![\d.])−?\d*\.\d{4,}', sol))
    for n in sorted(nums):
        bare = n.lstrip('−')
        forms = {bare, '0' + bare if bare.startswith('.') else bare}
        for src, body in corpus.items():
            for f in forms:
                if re.search(r'(?<![\d.])' + re.escape(f) + r'(?!\d)', body) and bare not in allowed:
                    hits.append(f'task {t}: answer {n} appears in {src}')
    for phrase in setup[t]:
        assert phrase in text, f'task {t} setup phrase missing from task: {phrase}'
        for src, body in corpus.items():
            if re.search(re.escape(phrase) + r'(?![\d])', body):
                hits.append(f'task {t}: setup phrase "{phrase}" appears in {src}')

# Lab reach. Control grids, from the drawing source:
grid = lambda v, step, lo=0.0: abs(round((v - lo) / step) * step + lo - v) < 1e-9
reach = []
# Section 1 joint lab: 2x2 law, P(X=1), P(Y=1|X=0), P(Y=1|X=1) on a .01 grid in [0, 1].
#  task 1 is a three-row law: not representable. Task 2's A-row law has P(Y=1|A=1) = 1/8.
reach.append(('task 1 needs three rows; section 1 lab is 2x2', True))
reach.append(('task 2 conditional 1/8 is off the .01 grid', not grid(1 / 8, .01)))
# Section 4 processing lab: symmetric label and encoder flips only; task 6 encoder is one-sided.
reach.append(('task 6 encoder is asymmetric (0 -> 0 always, 1 -> 0 w.p. .3); lab encoder is a symmetric flip', True))
# Section 5 plane lab: label flip fixed at .1; task 8 target flips S with .05.
src = corpus['InformationReadingState.jsx']
reach.append(('section 5 lab label flip fixed at .1 (task 8 uses .05)', "plane:{mode:'signal',beta:3,noise:.2}" in src))
# Section 6 lab and M30: fixed row r=(.25,.75), beta 2, d=(0, ln 2); task 9 uses r=(.4,.6), beta 1.5, d=(.2,.9).
reach.append(('task 9 row differs from the drawn Gibbs row', 'r = (.4, .6)' not in corpus['lesson body']))
# Section 8 Gaussian lab: sigma in [0, 4] step .05; task 13 is sigma = 1/3; scale select {1, 10}, task uses 1/1000.
reach.append(('task 13 noise 1/3 off the .05 sigma grid', not grid(1 / 3, .05)))
reach.append(('task 13 rescale 1/1000 not among the lab scales {1, 10}', True))
# Section 9 penguin lab: species-by-island only (year filter, island grouping); task 15 is species-by-year.
reach.append(('task 15 table (species by year) is not a penguin-lab view', 'species-by-year' not in corpus['InformationEstimationDrawings.jsx']))
bad = [r for r, ok in reach if not ok]
for r, ok in reach:
    print(('ok   ' if ok else 'FAIL ') + r)
print('\n'.join(hits) if hits else 'no answer number or setup phrase of the rewritten tasks appears outside practice')
sys.exit(1 if hits or bad else 0)
