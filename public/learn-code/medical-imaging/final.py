"""The one look at the test patients. Every mark is written down; no setting is chosen here.
python final.py <folder> <condition> ...   one file per scanner condition; "join <output folder>" puts them together."""
import json, os, sys
import numpy as np
import torch
from drawn_chest import draw, scan
from marks import mark, tidy
from network import Finder, answer, network_parts, unpack
from prepare import cases
from rule import rule
from scanners import A, CONDITIONS, slices_to_a, pixels_to_a

folder, names = sys.argv[1], sys.argv[2:]; device = 'cuda' if torch.cuda.is_available() else 'cpu'
torch.set_num_threads(4)
if device == 'cuda':
    torch.cuda.set_per_process_memory_fraction(.6)


def path(name):
    return os.path.join(folder, 'final-' + name.replace(' ', '-') + '.json')


def save(name, rows):
    with open(path(name) + '.part', 'w') as f:
        json.dump(rows, f, separators=(',', ':'))
    os.replace(path(name) + '.part', path(name))


choice = json.load(open(os.path.join(folder, 'choices.json')))
if names[0] != 'join':
    nets = {}
    for w in (1, 2, 3):
        nets[w] = Finder().to(device)
        nets[w].load_state_dict(torch.load(os.path.join(folder, f"net-{w}-{choice[f'network {w}']['rate']}.pt"), weights_only=True))
    rng = np.random.default_rng(1)
    for name in names:
        rows = {}
        for p in cases(folder, 'test', name):
            hu, lung, truth, spacing = unpack(p['scan'])
            found = {f'network {w}': network_parts(answer(nets[w], hu, device), lung, choice[f'network {w}']['score']) for w in nets}
            for w in nets:
                found[f'rule {w}'] = rule(hu, lung, A, choice[f'rule {w}']['setting'])
            if name == 'A':
                for w in nets:
                    found[f'one-slice rule {w}'] = rule(hu, lung, A, choice[f'one-slice rule {w}']['setting'], True)
                found['random order'] = [(v, rng.random()) for v, _ in rule(hu, lung, A, choice['rule 1']['setting'])]
            for method, parts in found.items():
                limit = choice[method]['limit']
                covered = np.zeros_like(truth)
                for v, s in parts:
                    if s >= limit:
                        covered[tuple(v.T)] = True
                voxels = [int((covered & truth).sum()), int(covered.sum()), int(truth.sum())]
                rows.setdefault(method, []).append(dict(marks=tidy([mark(v, s, spacing, p['balls'], truth, A) for v, s in parts]), voxels=voxels))
        save(name, rows); print(name, 'done', flush=True)
    sys.exit()

# Highest HU of each nodule in a noise-free scan in which it lies alone in the lung: can it be seen at all?
seen = {'A': [], 'thickness': [], 'B read': []}; vessel = []
test = cases(folder, 'test')
for p in test:
    q = draw(p['seed'], p['seed'] % 2 == 0); vessel.append(round(2 * max(t[6] for t in q['tubes']), 2)); q['hu'] = np.where(q['truth'], q['hu'], -850)
    quiet = {'A': scan(q, noise=0), 'thickness': slices_to_a(scan(q, 5., 2., 0)), 'B read': pixels_to_a(slices_to_a(scan(q, 5., 1.5, 0)))}
    for k, v in quiet.items():
        for b in q['balls']:
            z, y, x = np.meshgrid((np.arange(40) + .5) * 2.5, (np.arange(96) + .5) * 2 - 96, (np.arange(96) + .5) * 2 - 96, indexing='ij', sparse=True)
            near = (z - b[0]) ** 2 + (y - b[1]) ** 2 + (x - b[2]) ** 2 <= (b[3] / 2 + 1) ** 2
            seen[k].append(round(float(v[near].max()), 1))
result = dict(choices=choice, patients=[dict(seed=p['seed'], balls=[[round(float(v), 2) for v in b[:4]] + [bool(b[4])] for b in p['balls']]) for p in test], results={n: json.load(open(path(n))) for n in CONDITIONS}, highest=seen, widest_vessel=vessel)
target = names[1]; os.makedirs(target, exist_ok=True)
with open(os.path.join(target, 'test-marks.json'), 'w') as f:
    json.dump(result, f, separators=(',', ':'))
print('written')
