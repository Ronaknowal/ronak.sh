"""python check_model.py <raw folder> <out.json> : Python's side of check_labs.mjs."""
import json
import sys
from itertools import product
from pathlib import Path
import numpy as np
import torch
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "public/learn-code/recurrent-meta"))
from cats import counts_after, fish, look_ahead, ucb
from compare import load
from train_sitter import seen
net = load(Path(sys.argv[1]) / "sitter-fish-500.pt")
net.weights, net.runs = [w[:1] for w in net.weights], 1
stories, rows = [], [([], net.empty(1), torch.zeros(1, 1, 4))]
with torch.no_grad():
    for t in range(11):
        nxt = []
        for story, h, x in rows:
            out, h = net.step(x, h)
            p = torch.softmax(out[0, 0, :2].double(), 0)[1].item()
            stories.append([story, p])
            bowl = int(p > .5)
            for e in (1, 0):
                nxt.append((story + [[bowl, e]], h, seen(torch.tensor([[bowl]]), torch.tensor([[float(e)]]))))
        rows = nxt
    r = np.random.default_rng(3)
    for _ in range(3000):                                   # any story a reader can click, up to 20 meals
        story, h, x = [], net.empty(1), torch.zeros(1, 1, 4)
        for _ in range(r.integers(0, 20)):
            _, h = net.step(x, h)
            b, e = int(r.integers(2)), int(r.integers(2))
            story.append([b, e]); x = seen(torch.tensor([[b]]), torch.tensor([[float(e)]]))
        stories.append([story, torch.softmax(net.step(x, h)[0][0, 0, :2].double(), 0)[1].item()])
after, plans, wide, rule = np.zeros((22,) * 3), [], [], ucb(.15)
for t in range(19, -1, -1):
    c = counts_after(t); q = look_ahead(fish(*c), after, *c[:3]); after = np.zeros_like(after); after[tuple(c[:3])] = q.max(0)
    for i in range(c.shape[1]):
        plans.append([c[:, i].tolist(), 20 - t, q[0, i], q[1, i]])
    wide += [[c[:, i].tolist(), v] for i, v in enumerate(rule(*c, t).tolist())]
json.dump(dict(stories=stories, plan=plans, ucb=wide), open(sys.argv[2], "w"))
print(len(stories), "stories", len(plans), "states")
