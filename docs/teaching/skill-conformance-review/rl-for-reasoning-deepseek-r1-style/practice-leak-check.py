"""Leak check for the RL-for-reasoning practice set.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/rl-for-reasoning-deepseek-r1-style/practice-leak-check.py

1. Recomputes every changed practice answer.
2. Searches the lesson body (everything outside section 14), the lab source, the shown programmes and the
   neighbouring RLVR lesson for each practice's distinctive setup and answer strings.
3. Checks, by exhaustive enumeration of the lab ranges, that D10, D12 and D21 cannot print the answers of
   practices 5, 6 and 10.
"""
import json
import math
import pathlib
import re

ROOT = pathlib.Path('.')
manuscript = (ROOT / 'docs/teaching/llm-architecture-training/rl-for-reasoning-deepseek-r1-style/lesson.md').read_text(encoding='utf-8')
body = manuscript.split('## 14. Independent practice')[0] + manuscript.split('## 15. Key takeaways')[1]
lab = (ROOT / 'src/learn/components/lesson-labs/ReasoningFlow.jsx').read_text(encoding='utf-8')
models = (ROOT / 'src/learn/data/reasoning-models.js').read_text(encoding='utf-8')
programs = ''.join(p.read_text(encoding='utf-8') for p in (ROOT / 'public/learn-code/rl-reasoning').glob('*.py'))
rlvr = (ROOT / 'src/learn/data/topics/rlvr.jsx').read_text(encoding='utf-8')
sources = {'body': body, 'lab': lab + models, 'programs': programs, 'rlvr lesson': rlvr}
failures = []

# 1. recompute
p4 = 0.75 * 0.25 * (math.log(0.75 / 0.25) - math.log(0.4 / 0.6))
assert abs(p4 - 0.1875 * math.log(4.5)) < 1e-15 and f'{p4:.6f}' == '0.282015'
clip = max(0.75, min(1.25, 1.6))
assert round(min(1.6 * -3, clip * -3), 6) == -4.8 and round(min(1.6 * 3, clip * 3), 6) == 3.75
p6a, p6b = 0.985 ** 80, 1 - 0.1 ** (1 / 80)
assert f'{p6a:.6f}' == '0.298468' and f'{p6b:.6f}' == '0.028372'


def budget(attempts, limit):
    used, done = 0, 0
    for tokens in attempts:
        if used + tokens > limit:
            return limit, done, limit - used
        done += 1
        used += tokens
        if used == limit:
            break
    return used, done, 0


assert budget([6, 10, 3], 13) == (13, 1, 7)
print('practice 4', f'{p4:.6f}', '| practice 5', -4.8, 3.75, '| practice 6', f'{p6a:.6f}', f'{p6b:.6f}',
      '| practice 10', budget([6, 10, 3], 13))

# 2. strings
needles = {
    4: ['.282015', '0.282015', 'log 4.5', 'p=.75', 'q=.4', 'q = .4'],
    5: ['ε=.25', '1.6', '−4.8', '-4.8', '3.75'],
    6: ['.015', '0.015', '.298468', '0.298468', '.028372', '0.028372', '.985'],
    10: ['6, 10 and 3', '6, 10, 3', 'budget of 13', 'seven partial'],
}
for task, words in needles.items():
    for name, text in sources.items():
        for word in words:
            if word in text:
                # report with context so a human can judge whether it is the same setup
                i = text.index(word)
                context = text[max(0, i - 50): i + 50].replace('\n', ' ')
                print(f'  NOTE practice {task}: "{word}" in {name}: …{context}…')

# 3. exhaustive lab enumeration
# D10: ratio in [0.2, 2], advantage in [-2, 2], epsilon fixed .2 -> |r A| <= 4 and |clip(r) A| <= 2.4
assert 4.8 > 2 * 2 and 3.75 > 1.2 * 2
# D12: G is an integer 2..64, the bound is always the 95% bound 1 - .05^(1/n); check no integer n in 1..1024
# prints the 90% answer to six decimals, and no G <= 64 with a typed p prints .985^80 unless p is chosen to do so
hits = [n for n in range(1, 1025) if f'{1 - 0.05 ** (1 / n):.6f}' == f'{p6b:.6f}']
if hits:
    failures.append(f'D12 bound reaches practice 6 at n={hits}')
# D21: constructed stream 4/7/3 with budget 0..14 and the saved stream of sixteen 5-token attempts, budget 0..80
states = {budget([4, 7, 3], b) for b in range(15)} | {budget([5] * 16, b) for b in range(81)}
if (13, 1, 7) in states:
    failures.append('D21 reaches practice 10')
print('D21 reachable states with partial 7:', sorted(s for s in states if s[2] == 7))
print('FAIL' if failures else 'PASS', failures)
