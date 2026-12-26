"""Place by place on exactly the 200 nights on which whole.py feeds guesses back, with the same exact chances. Runs 0 to 2."""
import json
import numpy as np
import torch
from van import G, exact, whole_nights
from networks import everywhere
from score import chance, new_nights

W, out = torch.load('saved/attentive-fault-runs5-steps8000-width64.pt'), {}
for k in (2, 3, 10):
    Y, idx, y = (a[:200] for a in new_nights('fault', k))
    truth = np.concatenate([chance(whole_nights(np.random.default_rng([93, k, i]), exact(idx[i:i + 50], y[i:i + 50], 'fault'), 2000)) for i in range(0, 200, 50)])
    m, s = everywhere('attentive', W, idx, y)
    rng = np.random.default_rng([92, k])
    out[str(k)] = [round(float(np.abs(chance(m[r][:, None] + s[r][:, None] * rng.normal(size=(200, 400, G))) - truth).mean()), 5) for r in range(3)]
    print(k, 'readings, place by place, distance for each run', out[str(k)], 'mean', round(float(np.mean(out[str(k)])), 3))
json.dump(out, open('runs/same-nights.json', 'w'))
