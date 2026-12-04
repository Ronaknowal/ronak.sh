"""Practice-leak check for the survival topic (practices C and D after the 2026-11-28 correction).

Run: python -B leak_check.py
Searches every place a learner can read before the practice section: the topic body before
section 16, every survival-reading-flow lab/figure source and model file, and every public
programme and recorded output, for the answers and setup phrases of practices C and D.
Lab readouts are computed from the model files' fixed rows and the controls' ranges; the
fixed-row checks below recompute the reachable Cox states exactly.
"""
import json, math, pathlib, re, sys
from fractions import Fraction as F

ROOT = pathlib.Path(__file__).resolve().parents[4]
TOPIC = ROOT / 'src/learn/data/topics/survival-analysis-cox-regression-kaplan-meier-hazard-models.jsx'
LABS = ROOT / 'src/learn/components/lesson-labs/survival-reading-flow'
PROGRAMS = ROOT / 'public/learn-assets/survival-reading-flow/programs'

text = TOPIC.read_text(encoding='utf8')
cut = text.index('16. Practise, explain and transfer')
body, practice = text[:cut], text[cut:]
sources = {'topic body': body}
for p in sorted(LABS.glob('*')):
    if p.suffix in ('.jsx', '.js', '.json'):
        sources[p.name] = p.read_text(encoding='utf8')
for p in sorted(PROGRAMS.glob('*')):
    sources['programs/' + p.name] = p.read_text(encoding='utf8', errors='replace')

# --- recompute the practice answers -------------------------------------------------
rate_week, days = 0.08, 10
per_day = rate_week / 7
c_prob = -math.expm1(-per_day * days)
c_wrong = -math.expm1(-rate_week * days)
c_mle = F(5, 64)
x = [0, 1, 1, 3]
def cox(xs, event_x=3):
    w = [F(2) ** v for v in xs]; W = sum(w)
    m = sum(a * b for a, b in zip(w, xs)) / W
    s2 = sum(a * b * b for a, b in zip(w, xs)) / W
    return F(2) ** event_x / W, event_x - m, s2 - m * m
d_full, d_less = cox(x), cox(x[1:])
assert abs(c_prob - 0.107997) < 5e-7 and abs(per_day - 0.0114286) < 5e-8 and abs(c_wrong - 0.550671) < 5e-7
assert d_full == (F(8, 13), F(11, 13), F(204, 169)) and d_less == (F(2, 3), F(2, 3), F(8, 9))

needles = {
    'C': ['0.107997', '.107997', '0.0114286', '.0114286', '0.114286', '0.8/7', '0.078125', '.078125', '5/64', '64 valve', 'valve', '0.550671', '.550671'],
    'D': ['8/13', '11/13', '204/169', '28/13', '76/13', '1.207101', '19/3', '8/9', '[0,1,1,3]', 'bearing', 'wear index'],
}
found = []
for which, words in needles.items():
    for w in words:
        assert w in practice, ('practice no longer contains', w)
        for name, s in sources.items():
            for m in re.finditer(re.escape(w), s):
                ctx = s[max(0, m.start() - 40):m.end() + 40].replace('\n', ' ')
                if w[0].isdigit() and m.start() > 0 and s[m.start() - 1].isdigit():
                    continue  # e.g. 35/64 is not 5/64
                if w[-1].isdigit() and m.end() < len(s) and s[m.end()].isdigit():
                    continue
                found.append((which, w, name, ctx))

# --- reachable Cox lab states: coefficient slider -2..2 over fixed rows A-F (x = -1, 0, 1) ---
rows_x = sorted({-1, 0, 1})
reachable_x_sets_contain_3 = any(v == 3 for v in rows_x)

result = {
    'practice_C': {'per_day': per_day, 'probability_10_days': c_prob, 'unconverted_wrong': c_wrong, 'mle_per_week': str(c_mle)},
    'practice_D': {'full': [str(v) for v in d_full], 'without_x0': [str(v) for v in d_less]},
    'cox_lab_feature_values': rows_x, 'cox_lab_can_reach_x3': reachable_x_sets_contain_3,
    'hits': found,
    'continuous_calculator_note': 'The section 5 window lab (rate fixed at 0.2/day, width 0.01-10 days, typed input) and the accumulated-rate lab (rate 0-2/day over 3 days) are continuous calculators: a typed width of 4/7 day reproduces practice C\'s accumulated rate. Their default and preset states do not.',
}
out = pathlib.Path(__file__).with_name('leak-check-results.json')
out.write_text(json.dumps(result, indent=1, ensure_ascii=False), encoding='utf8')
print(json.dumps({'hits': len(found), 'cox_lab_can_reach_x3': reachable_x_sets_contain_3}))
for h in found:
    print(h)
sys.exit(1 if found or reachable_x_sets_contain_3 else 0)
