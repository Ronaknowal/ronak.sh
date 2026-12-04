"""Practice-leak and answer check for the Linear & Logistic Regression lesson.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/linear-logistic-regression/practice-leak-check.py

1. Recomputes the changed practice answers (tasks 1, 2, 4, 6, 7, 8 and the
   repeated-data implementation practice) from their stated inputs.
2. Confirms each answer appears in its own solution text.
3. Searches every other learner-visible source (lesson body outside the
   practice section, drawing/lab files, recorded programme output and the
   public programmes) for each task's distinctive answers and setup phrases.
4. Reads each lab's fixed values and control ranges from source and checks
   that no reachable lab state reproduces a task's inputs.
Writes practice-leak-check.json beside this script.
"""
import json
import sys
import math
import re
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
topic = (ROOT / 'src/learn/data/topics/linear-logistic-regression.jsx').read_text(encoding='utf-8')
practice_start = topic.index('data-lesson-ending="practice"')
practice_end = topic.index('data-lesson-ending="next"')
body = topic[:practice_start] + topic[practice_end:]
practice = topic[practice_start:practice_end]
labs = (ROOT / 'src/learn/components/lesson-labs/LinearLogisticFlowLabs.jsx').read_text(encoding='utf-8')
others = {
    'lesson body (outside practice)': body,
    'LinearLogisticDrawings.jsx': (ROOT / 'src/learn/components/lesson-labs/LinearLogisticDrawings.jsx').read_text(encoding='utf-8'),
    'LinearLogisticFlowLabs.jsx': labs,
    'RegressionGeometryDrawings.jsx': (ROOT / 'src/learn/components/lesson-labs/RegressionGeometryDrawings.jsx').read_text(encoding='utf-8'),
    'RegressionInferenceDrawings.jsx': (ROOT / 'src/learn/components/lesson-labs/RegressionInferenceDrawings.jsx').read_text(encoding='utf-8'),
    'linear-logistic-examples.js (code and recorded output)': (ROOT / 'src/learn/data/linear-logistic-examples.js').read_text(encoding='utf-8'),
}
for name in ['weighted-least-squares.py', 'newton-logistic.py', 'diabetes-regression.py']:
    others['public/' + name] = (ROOT / 'public/learn-code/linear-logistic-regression' / name).read_text(encoding='utf-8')

sys.stdout.reconfigure(encoding='utf-8')
checks = []


def check(name, passed, detail=''):
    checks.append({'check': name, 'passed': bool(passed), 'detail': detail})


def solution(title):
    start = practice.index(f'title="{title}')
    return practice[start:practice.index('</Practice>', start)]


def absent(task, phrases):
    for phrase in phrases:
        found = [where for where, text in others.items() if phrase in text]
        check(f'{task}: "{phrase}" not outside its practice', not found, ', '.join(found))


# Task 1: fifth shipment E at x=4 taking 6 hours.
x = np.array([0, 1, 2, 3, 4.])
y = np.array([1, 2, 2, 4, 6.])
b1, w1 = np.linalg.lstsq(np.c_[np.ones(5), x], y, rcond=None)[0]
check('task 1 answer recomputes to b=0.6, w=1.2', abs(b1 - .6) < 1e-12 and abs(w1 - 1.2) < 1e-12, f'b={b1:.12f}, w={w1:.12f}')
s1 = solution('1. Change the training evidence')
check('task 1 solution states w=1.2 and b=0.6', 'w=12/10=1.2' in s1 and '=0.6' in s1)
absent('task 1', ['shipment E', '400 km away (x=4)', 'w=12/10'])
# Lab reach: only the changed-evidence (D in a range), leverage (one row ±2) and weighted labs refit
# the four rows; none adds a fifth row, and none of their states gives b=0.6, w=1.2.
d_range = re.search(r'name="Shipment D observed hours"[^>]*min=\{([\d.]+)\} max=\{([\d.]+)\} step=\{([\d.]+)\}', labs).groups()
reach = []
for dh in np.arange(float(d_range[0]), float(d_range[1]) + 1e-9, float(d_range[2])):
    ys = np.array([1, 2, 2, dh])
    bb, ww = np.linalg.lstsq(np.c_[np.ones(4), x[:4]], ys, rcond=None)[0]
    reach.append((round(bb, 9), round(ww, 9)))
for row in range(4):
    for change in np.arange(-2, 2.0001, .1):
        ys = np.array([1, 2, 2, 4.])
        ys[row] += change
        bb, ww = np.linalg.lstsq(np.c_[np.ones(4), x[:4]], ys, rcond=None)[0]
        reach.append((round(bb, 9), round(ww, 9)))
check('task 1 coefficients not reachable in the D-edit or leverage labs', (0.6, 1.2) not in reach, f'{len(reach)} lab states')

# Task 2: a second depot with 3, 5, 6, 10 hours.
t = np.array([3, 5, 6, 10.])
zero_mse, mean_mse = float(np.mean(t ** 2)), float(np.mean((t - t.mean()) ** 2))
check('task 2 answers recompute to 42.5 and 6.5', (zero_mse, mean_mse) == (42.5, 6.5), f'{zero_mse}, {mean_mse}')
s2 = solution('2. Distinguish baselines')
check('task 2 solution states 42.5 and 6.5', '42.5' in s2 and '= 6.5' in s2)
absent('task 2', ['3, 5, 6 and 10', '42.5', '(9 + 1 + 0 + 16)'])

# Task 4: rate 0.15, two updates from zero on the original four rows.
X = np.c_[np.ones(4), x[:4]]
y4 = np.array([1, 2, 2, 4.])
beta = np.zeros(2)
states = []
for _ in range(2):
    beta = beta - .15 * (2 * X.T @ (X @ beta - y4) / 4)
    states.append(beta.copy())
mse2 = float(np.mean((X @ beta - y4) ** 2))
lam = np.linalg.eigvalsh(2 * X.T @ X / 4)
mult = 1 - .15 * lam
check('task 4 updates recompute to (0.675,1.35) then (0.54,0.97875)', np.allclose(states[0], [.675, 1.35]) and np.allclose(states[1], [.54, .97875]), str([s.tolist() for s in states]))
check('task 4 MSE and multipliers recompute', abs(mse2 - .241255) < 5e-7 and abs(mult[0] - .910769) < 5e-7 and abs(mult[1] + .260769) < 5e-7, f'MSE={mse2:.6f}, multipliers={mult.round(6).tolist()}')
s4 = solution('4. Calculate an update')
check('task 4 solution states both updates, MSE and multipliers', all(v in s4 for v in ['(0.675, 1.35)', '(0.54, 0.97875)', '0.241255', '−0.261', '0.911']))
absent('task 4', ['0.675', '0.97875', '0.241255', '−0.261', 'rate 0.15', 'η=0.15', 'η = 0.15'])
rate_options = re.search(r'name="Learning rate η"[\s\S]*?options=\{\[(.*?)\]\} />', labs).group(1)
check('task 4 rate 0.15 is not a gradient-lab option', "'0.15'" not in rate_options, rate_options)

# Task 6: score −800, label 1.
stable = float(np.logaddexp(0, 800.))
with np.errstate(over='ignore', divide='ignore'):
    naive = float(-np.log(1 / (1 + np.exp(np.float64(800.)))))
check('task 6 stable loss is 800 and the naive route overflows to infinity', stable == 800. and math.isinf(naive), f'stable={stable}, naive={naive}')
check('task 6 clipped value is about 34.5', abs(-math.log(1e-15) - 34.54) < .01)
absent('task 6', ['−800', '-800'])
score_range = re.search(r'name="Score z" value=\{score\} onChange=\{setScore\} min=\{(-?\d+)\} max=\{(\d+)\}', labs).groups()
check('task 6 score lies outside the loss lab range', not (int(score_range[0]) <= -800 <= int(score_range[1])), str(score_range))

# Task 7: five new validation rows, missed-warning cost 3.
rows = [(.15, 0), (.3, 1), (.55, 0), (.6, 1), (.9, 1)]
costs = {}
for tau in (.5, 1 / (1 + 3)):
    fp = sum(p >= tau and label == 0 for p, label in rows)
    fn = sum(p < tau and label == 1 for p, label in rows)
    costs[tau] = fp + 3 * fn
check('task 7 costs recompute to 4 at 0.5 and 1 at 0.25', costs == {.5: 4, .25: 1}, str(costs))
s7 = solution('7. Choose and test a decision')
check('task 7 solution states both costs', '1+3×1=4' in s7 and 'cost is 1' in s7)
absent('task 7', ['W1–W5', '0.15, 0.3, 0.55', 'missed warning costs 3'])
models = (ROOT / 'src/learn/data/linear-logistic-models.js').read_text(encoding='utf-8')
lab_probabilities = sorted(float(v) for v in re.findall(r"probability: ([\d.]+)", models))
cost_options = re.search(r'name="Cost of a missed warning"[^\n]*options=\{\[(.*?)\]\}', labs).group(1)
check('task 7 rows and cost are not the threshold lab rows or options', lab_probabilities != sorted(p for p, _ in rows) and "'3'" not in cost_options, f'lab p={lab_probabilities}; costs={cost_options}')

# Task 8: all labels 0, free intercept.
s8 = solution('8. Find an existence exception')
check('task 8 solution answers no and names the diverging intercept', '<Prose>No.' in s8 and 'decreases without bound' in s8)
absent('task 8', ['all-one-label', 'all labels are 0', 'all-zero'])
check('section 8 keeps the intercept condition without the worked example', 'this guarantee assumes the intercept is penalized too' in body)

# Repeated-data implementation practice: n becomes 24.
c_new = 1 / (24 * .1)
check('repeated-data C recomputes to 0.416667', abs(c_new - .416667) < 5e-7, f'{c_new:.9f}')
impl = topic[topic.index('Implementation practice: repeat the data'):]
impl = impl[:impl.index('</details></details>')]
check('repeated-data solution states C≈0.416667', '0.416667' in impl)
outside_impl = topic.replace(impl, '')
for phrase in ['0.416667', 'three times', 'C must halve', 'Duplicate rows', 'Duplicating every row']:
    found = [where for where, text in {**others, 'lesson body (outside practice)': outside_impl}.items() if phrase in text]
    check(f'repeated-data practice: "{phrase}" not outside its practice', not found, ', '.join(found))

result = {'passed': all(c['passed'] for c in checks), 'checks': checks}
(HERE / 'practice-leak-check.json').write_text(json.dumps(result, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
for c in checks:
    print('PASS' if c['passed'] else 'FAIL', c['check'], c['detail'])
print('ALL PASSED' if result['passed'] else 'FAILURES')
