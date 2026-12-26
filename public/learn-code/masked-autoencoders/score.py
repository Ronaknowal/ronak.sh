"""Read saved features with the shared ruler (ssl_eval.py). One row for each network and step.

Few labels: 10 mats of every weave, 20 draws, the same rows for every encoder of a seed. Many: 500 of every
weave, with 1,000 further mats to choose the reader's penalty; --few leaves this slow part out."""
import json, sys
from pathlib import Path

import numpy as np

from ssl_eval import blank_columns, few_label_draws, few_label_probe, linear_probe
from study import PARTS, answers_about

FEW, DRAWS, MANY = 10, 20, 500


def read(f, seed, only_validation=False, many=True):
    """f: features of the labelled, validation and test mats of this seed."""
    kind, right = answers_about(seed, "labelled")
    rows = few_label_draws(kind, np.arange(len(kind)), FEW, DRAWS, seed)
    where = "validation" if only_validation else "test"
    truth, side = answers_about(seed, where)
    out = dict(seed=seed, weave=float((few_label_probe(f["labelled"], kind, f[where], rows) == truth).mean()),
               lamp=float((few_label_probe(f["labelled"], right, f[where], rows) == side).mean()),
               dropped=int(blank_columns(f["labelled"]).sum()))
    if many and not only_validation:
        use = np.concatenate([np.flatnonzero(kind == c)[:MANY] for c in range(8)])
        val = answers_about(seed, "validation")[0]
        out["weave_many"] = float((linear_probe(f["labelled"][use], kind[use], f["test"], f["validation"], val) == truth).mean())
    return out


if __name__ == "__main__":
    folder, only = Path(sys.argv[1]), "--validation" in sys.argv
    for path in sorted(folder.glob(sys.argv[2] + ".npz")):
        goal = path.with_suffix(".json")
        if goal.exists():
            continue
        import torch
        kept = torch.load(path.with_suffix(".pt"), weights_only=True)
        f = np.load(path); rows = []
        for lane, seed in enumerate(kept["settings"]["seeds"]):
            r = read({k: f[k][lane] for k in PARTS if k != "unlabelled"}, seed, only, "--few" not in sys.argv)
            r.update(rate=kept["settings"]["rates"][lane], momentum=kept["settings"]["momenta"][lane], words=kept["settings"]["words"][lane])
            if kept.get("spread"):                       # slow copy: do its answers still differ between pictures?
                r["spread"] = kept["spread"][lane]
            rows.append(r)
        goal.write_text(json.dumps(dict(settings=kept["settings"], step=kept["step"], rows=rows)))
        print(path.stem, [round(r["weave"], 3) for r in rows], flush=True)
