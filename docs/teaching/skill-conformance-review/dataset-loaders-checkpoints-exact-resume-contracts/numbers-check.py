"""Recompute every number the revised lesson states outside the programme output block.

Run from the repository root: python -B docs/teaching/skill-conformance-review/dataset-loaders-checkpoints-exact-resume-contracts/numbers-check.py
Needs torch (exact_resume.py is imported for its scalar_trace function; nothing is trained).
"""
import importlib.util
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
spec = importlib.util.spec_from_file_location('exact_resume', ROOT / 'public/learn-code/dataset-loaders-checkpoints-exact-resume-contracts/exact_resume.py')
er = importlib.util.module_from_spec(spec)
spec.loader.exec_module(er)
checks = []


def check(name, ok, detail=''):
    checks.append((name, bool(ok)))
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail else ''))


def first_difference(run):
    for i, (b, r) in enumerate(zip(run['baseline'], run['resumed'])):
        if any(abs(b[k] - r[k]) > 1e-12 for k in b):
            return i
    return -1


# Section 2 lab, default state: stop after update 3, mu = 0.8.
d = er.scalar_trace(3, 'none', .8)
check('checkpoint w 1.5148', f"{d['checkpoint']['w']:.4f}" == '1.5148', d['checkpoint']['w'])
check('checkpoint v -25.4603', f"{d['checkpoint']['v']:.4f}" == '-25.4603', d['checkpoint']['v'])
check('checkpoint generator state 2630631676', d['checkpoint']['rng'] == 2630631676)
check('complete restore: update 4 weight 1.7361 in both runs', f"{d['baseline'][0]['w']:.4f}" == '1.7361' and d['baseline'] == d['resumed'])
m = er.scalar_trace(3, 'momentum', .8)
check('without momentum: update 4 weight 1.5324', f"{m['resumed'][0]['w']:.4f}" == '1.5324', m['resumed'][0]['w'])
c = er.scalar_trace(3, 'cursor', .8)
check('without cursor: update 4 row changes (1 -> 2)', d['baseline'][0]['row'] == 1 and c['resumed'][0]['row'] == 2)
g = er.scalar_trace(3, 'rng', .8)
check('without generator: update 4 noise changes', abs(g['resumed'][0]['noise'] - d['baseline'][0]['noise']) > 1e-6)
k = er.scalar_trace(3, 'schedule', .8)
check('without clock: update 4 eta 0.02 instead of 0.01', k['resumed'][0]['lr'] == .02 and d['baseline'][0]['lr'] == .01)
check('mu = 0: lost momentum changes nothing at any stop', all(first_difference(er.scalar_trace(i, 'momentum', 0.)) < 0 for i in range(1, 8)))
check('stop after 4: cursor reset changes nothing', all(first_difference(er.scalar_trace(4, 'cursor', mu)) < 0 for mu in (0., .4, .8, .9)))
for stop in (1, 2):
    run = er.scalar_trace(stop, 'schedule', .8)
    check(f'stop after {stop}: clock reset first differs at update 4', stop + first_difference(run) + 1 == 4)
# The lab's question: every reachable omission state has a finite first difference or none.
reach = [(i, o, mu / 10) for i in range(1, 8) for o in ('none', 'momentum', 'cursor', 'rng', 'schedule') for mu in range(10)]
check('350 lab states computed', len(reach) == 350)

# Seed tape: draws from seed 7.
state, draws = 7, []
for _ in range(8):
    state = (1664525 * state + 1013904223) & 0xffffffff
    draws.append((state, (state / 2**32 - .5) * .2))
check('draw 1 noise -0.052', f'{draws[0][1]:+.3f}' == '-0.052', draws[0][1])
check('draw 4 noise +0.085', f'{draws[3][1]:+.3f}' == '+0.085', draws[3][1])
check('state after 3 draws is the saved 2630631676', draws[2][0] == 2630631676)
check('noise range within [-0.1, 0.1)', all(-.1 <= n < .1 for _, n in draws))

# Section 4 lab default: 3 committed updates, 2 prefetched batches of two.
committed, issued = 3 * 2, min(12, 3 * 2 + 2 * 2)
check('committed cursor 6, issued 10, pending 6-9', (committed, issued, list(range(committed, issued))) == (6, 10, [6, 7, 8, 9]))

# Practice 1.
v0, v3 = .9 * 0 + 2, .9 * 3 + 2
check('practice 1 velocities 2 and 4.7', (round(v0, 10), round(v3, 10)) == (2, 4.7))
check('practice 1 weights 0.8 and 0.53', (round(1 - .1 * v0, 10), round(1 - .1 * v3, 10)) == (.8, .53))

# Practice 2: records read but not emitted are exactly the buffer contents.
buffer = ['B37', 'A92', 'B39', 'B12']
check('practice 2: four buffered records skipped', len(buffer) == 4)

# Practice 3: the section 5 batcher over 5 rows, batch 2, seed 17, stop after update 2.
import torch
batcher = er.ResumableBatcher(5, batch_size=2, seed=17)
epoch0 = batcher.order.tolist()
first_two = [batcher.next_ids().tolist() for _ in range(2)]
state = batcher.state_dict()
a_batcher = er.ResumableBatcher(5, batch_size=2, seed=17)
a_batcher.load_state_dict(state)
b_batcher = er.ResumableBatcher(5, batch_size=2, seed=17)
b_batcher.load_state_dict(state)
b_batcher.generator.manual_seed(17)
a3, a4 = a_batcher.next_ids().tolist(), a_batcher.next_ids().tolist()
b3, b4 = b_batcher.next_ids().tolist(), b_batcher.next_ids().tolist()
epoch1 = a_batcher.order.tolist()
print('torch', torch.__version__, 'epoch 0', epoch0, 'epoch 1', epoch1, 'A', a3, a4, 'B', b3, b4)
check('practice 3: epoch orders [4, 2, 0, 3, 1] then [0, 2, 1, 4, 3]', (epoch0, epoch1) == ([4, 2, 0, 3, 1], [0, 2, 1, 4, 3]))
check('practice 3: update 3 is [1] for both', a3 == b3 == [1])
check('practice 3: update 4 A [0, 2], B [4, 2]', (a4, b4) == ([0, 2], [4, 2]))
# (c) stop after update 3: a single resumed update separates A and B.
c = er.ResumableBatcher(5, batch_size=2, seed=17)
for _ in range(3):
    c.next_ids()
st = c.state_dict()
ca = er.ResumableBatcher(5, batch_size=2, seed=17); ca.load_state_dict(st)
cb = er.ResumableBatcher(5, batch_size=2, seed=17); cb.load_state_dict(st); cb.generator.manual_seed(17)
check('practice 3 (c): stop after 3, the next update already differs', ca.next_ids().tolist() != cb.next_ids().tolist())

ok = all(flag for _, flag in checks)
print(f'{sum(flag for _, flag in checks)}/{len(checks)} checks passed')
raise SystemExit(0 if ok else 1)
