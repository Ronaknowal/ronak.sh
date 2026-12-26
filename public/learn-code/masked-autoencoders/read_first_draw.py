"""The frozen side of read-or-tune: every start read with exactly the 80 labels that tuning gets.

    python read_first_draw.py <out.json> scratch=none raw=<name of saved features without .npz> ..."""
import json, sys
from pathlib import Path

import numpy as np
import torch

from rivals import untrained
from study import pictures
from tune_labels import read_same_draw

torch.set_num_threads(1)
out, *starts = sys.argv[1:]
seeds = list(range(1000, 1010)); got = {}
for name, path in (q.split("=", 1) for q in starts):
    f = None
    if path != "none":
        saved = np.load(path + ".npz"); f = {q: saved[q] for q in ("labelled", "test")}
    got[name] = [read_same_draw({q: untrained(s, pictures(s, q)) if f is None else f[q][j] for q in ("labelled", "test")}, s)
                 for j, s in enumerate(seeds)]
    print(name, np.round(got[name], 3).tolist(), round(float(np.mean(got[name])), 3), flush=True)
Path(out).write_text(json.dumps(got))
