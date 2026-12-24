"""How much of the loss of small nodules comes from our score? Written after the second test, with the networks unchanged.
python score_check.py <folder>   limits from the 60 validation patients, counts on the 200 test patients, scanner A"""
import json, os, sys
import torch
from marks import at_limit, limit_for, mark, tidy
from network import Finder, answer, network_parts, unpack
from prepare import cases
from scanners import A

folder = sys.argv[1]; device = 'cuda' if torch.cuda.is_available() else 'cpu'
torch.set_num_threads(4)
choice = json.load(open(os.path.join(folder, 'choices.json')))
SCORES = ('sum', 'mean', 'max')
nets, marks, patients = {}, {}, {}
for w in (1, 2, 3):
    nets[w] = Finder().to(device)
    nets[w].load_state_dict(torch.load(os.path.join(folder, f"net-{w}-{choice[f'network {w}']['rate']}.pt"), weights_only=True))
for group in ('validation', 'test'):
    patients[group] = []
    for p in cases(folder, group):
        hu, lung, truth, spacing = unpack(p['scan']); patients[group].append(p['balls'])
        for w in nets:
            probability = answer(nets[w], hu, device)
            for score in SCORES:
                marks.setdefault((group, w, score), []).append(tidy([mark(v, s, spacing, p['balls'], truth, A) for v, s in network_parts(probability, lung, score)]))
small = [[b[3] < 8 for b in balls] for balls in patients['test']]
print(f'test patients {len(small)}, nodules {sum(map(len, small))}, of them 5 to 8 mm {sum(map(sum, small))}')
print('score     set   small, any score   small, at the limit   all, at the limit   false marks per scan')
for score in SCORES:
    for w in nets:
        rows = marks['test', w, score]; counts = [len(b) for b in patients['test']]
        limit = limit_for(marks['validation', w, score], [len(b) for b in patients['validation']])
        hit = lambda low: sum(any(m[1] == i and m[0] >= low for m in row) for row, one in zip(rows, small) for i, yes in enumerate(one) if yes)
        end = at_limit(rows, counts, limit)
        print(f"{score:8s} {w:4d} {hit(-9):18d} {hit(limit):21d} {end['found']:19d} {end['false_per_scan']:22.2f}")
