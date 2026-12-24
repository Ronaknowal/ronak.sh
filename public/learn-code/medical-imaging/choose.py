"""Settings and score limits, chosen on training and validation patients only. Writes choices.json.
python choose.py <folder>"""
import json, os, sys
import numpy as np
import torch
from marks import limit_for, mark, seven, tidy, tied
from network import SCORES, Finder, answer, network_parts, unpack
from prepare import cases
from rule import rule, tune
from scanners import A

folder = sys.argv[1]; device = 'cuda' if torch.cuda.is_available() else 'cpu'
torch.set_num_threads(4)
if device == 'cuda':
    torch.cuda.set_per_process_memory_fraction(.6)


def ready(group):
    return [(*unpack(p['scan'])[:3], p['balls']) for p in cases(folder, group)]


def scored(cs, find):
    return [tidy([mark(v, s, A, c[3], c[2]) for v, s in find(c[0], c[1])]) for c in cs]


validation = ready('validation'); counts = [len(c[3]) for c in validation]; choice = {}
for one, name in ((False, 'rule'), (True, 'one-slice rule')):
    cuts = (0, 1)
    for which in (1, 2, 3):
        rows = []
        for cut, (value, setting) in tune(ready(f'train{which}'), one, cuts).items():
            m = scored(validation, lambda hu, lung: rule(hu, lung, A, setting, one)); rows.append((seven(m, counts), setting, limit_for(m, counts), value, tied(m)))
        for r in rows:
            print(f'{name:15s} set {which}  setting {r[1]}  training {r[3]:.3f}  validation {r[0]:.3f}  largest tie {r[4]:.0%}')
        best = max(rows, key=lambda r: r[0]); cuts = (best[1][2],)      # the cut chosen with set 1 is kept, like the learning rate
        choice[f'{name} {which}'] = dict(setting=best[1], limit=best[2], validation=best[0])
# One score for the marks of all three networks: not one with more than 5% tied marks, and of the rest the best on average.
MOST_TIED = .05; table = {}
for which in (1, 2, 3):
    for rate in ('0.001', '0.003'):
        file = os.path.join(folder, f'net-{which}-{rate}.pt')
        if not os.path.exists(file):
            continue
        net = Finder().to(device); net.load_state_dict(torch.load(file, weights_only=True))
        chances = [(answer(net, c[0], device), *c[1:]) for c in validation]
        for score in SCORES:
            m = scored(chances, lambda p, lung: network_parts(p, lung, score)); t = tied(m)
            table[which, rate, score] = seven(m, counts), t, limit_for(m, counts)
            print(f'network         set {which}  learning rate {rate}  score {score:4s}  validation {seven(m, counts):.3f}  largest tie {t:4.0%} of {sum(map(len, m))} marks' + ('  WARNING: too many tied scores' if t > MOST_TIED else ''))
rate = next((r for r in ('0.001', '0.003') if all((w, r, 'max') in table for w in (1, 2, 3))), None)
if rate is None:
    sys.exit('Train the networks of sets 2 and 3 with the learning rate that did better on set 1.')
worst = {s: max(table[w, rate, s][1] for w in (1, 2, 3)) for s in SCORES}; mean = {s: np.mean([table[w, rate, s][0] for w in (1, 2, 3)]) for s in SCORES}
for s in SCORES:
    print(f'score {s:4s}  mean of three networks {mean[s]:.3f}  largest tie in any network {worst[s]:4.0%}')
allowed = [s for s in SCORES if worst[s] <= MOST_TIED]
best = max(allowed, key=mean.get) if allowed else min(SCORES, key=worst.get)
print('score taken:', best)
for which in (1, 2, 3):
    value, t, limit = table[which, rate, best]
    choice[f'network {which}'] = dict(rate=rate, score=best, limit=limit, validation=value)
rng = np.random.default_rng(0)
m = scored(validation, lambda hu, lung: [(v, rng.random()) for v, _ in rule(hu, lung, A, choice['rule 1']['setting'])])
choice['random order'] = dict(setting=choice['rule 1']['setting'], limit=limit_for(m, counts), validation=seven(m, counts))
for k, v in choice.items():
    print(k, v)
with open(os.path.join(folder, 'choices.json'), 'w') as f:
    json.dump(choice, f, indent=1)
