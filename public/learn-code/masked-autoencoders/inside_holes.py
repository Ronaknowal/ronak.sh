"""How much of the lamp and how much of the weave stand in a network's answers for the holes?

The answers are written as  a = (share of lamp) * lamp + (share of weave) * weave + rest,  least squares over all pixels
of all holes. 0: that part is missing. 1: it is there at full strength. For evened-out answers the two parts have lost
the patch's mean and are divided by the patch's spread, like the target.

    python inside_holes.py <folder> <names without .pt>"""
import json, sys
from pathlib import Path

import numpy as np
import torch

from mae import random_mask, take
from mats import N, SCALE, make_mats, patches
from study import PARTS, WIDE, Lanes, decode, encode


def shares(path, count=1000):
    kept = torch.load(path, weights_only=True); a = kept["settings"]
    lanes = Lanes(a["seeds"], WIDE, "cpu"); w_all = lanes.weights(kept["flat"])
    rows = []
    for j, seed in enumerate(a["seeds"]):
        offset, _ = PARTS["test"]
        m = make_mats(PARTS["test"][1], 10 * seed + offset)
        x, lamp, weave = [torch.tensor(patches(m[k][:count] / SCALE)).float() for k in ("x", "lamp", "weave")]
        wanted = x
        if a["target"] == "evened":
            spread = (x.var(-1, keepdim=True) + 1e-6).sqrt()
            wanted, lamp, weave = [(q - q.mean(-1, keepdim=True)) / spread for q in (x, lamp, weave)]
        keep, hidden, back = random_mask(torch.rand(count, N, generator=torch.Generator().manual_seed(9000 + seed)), a["r_mask"])
        w = {k: q[j:j + 1] for k, q in w_all.items()}
        with torch.no_grad():
            answer = torch.cat([decode(w, lanes.place[1], encode(w, lanes.place[0], x[None, i:i + 250], keep[None, i:i + 250]), back[None, i:i + 250])[0, ..., :16]
                                for i in range(0, count, 250)])
        answer, wanted, lamp, weave = [take(q, hidden).flatten().double() for q in (answer, wanted, lamp, weave)]
        parts = torch.stack([lamp, weave], 1)
        share = torch.linalg.lstsq(parts, answer[:, None]).solution[:, 0]
        rows.append(dict(seed=seed, lamp=float(share[0]), weave=float(share[1]), miss=float((answer - wanted).square().mean()),
                         grey=float(wanted.square().mean())))
    return dict(settings=a, step=kept["step"], rows=rows)


if __name__ == "__main__":
    torch.set_num_threads(1)
    for path in sorted(Path(sys.argv[1]).glob(sys.argv[2] + ".pt")):
        got = shares(path)
        path.with_name(path.stem + "_holes.json").write_text(json.dumps(got))
        print(path.stem.split("_")[0], got["step"], "lamp", np.round([r["lamp"] for r in got["rows"]], 2).tolist(),
              "weave", np.round([r["weave"] for r in got["rows"]], 2).tolist(), "miss", np.round([r["miss"] for r in got["rows"]], 3).tolist(), flush=True)
