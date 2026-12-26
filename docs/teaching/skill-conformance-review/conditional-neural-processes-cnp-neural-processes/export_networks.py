"""python -B export_networks.py SAVED_FOLDER : rounds the first run of four networks to 16 bits for the page."""
import base64, json, os, sys
import numpy as np, torch
out = {}
for kind in ("cnp", "attentive"):
    for world in ("steady", "fault"):
        W = torch.load(os.path.join(sys.argv[1], f"{kind}-{world}-runs5-steps8000-width64.pt"))
        sizes, scale, data = [], [], []
        for part, layers in W.items():
            for w, b in layers:
                w, b = w[0].detach().numpy(), b[0].detach().numpy()
                sizes.append([part, *w.shape]); row = []
                for a in (w, b):
                    c = float(np.abs(a).max()) / 32000 or 1.0
                    row.append(float(f"{c:.8g}")); data.append(np.round(a.ravel() / row[-1]).astype("<i2"))
                scale.append(row)
        out[f"{kind}-{world}"] = dict(sizes=sizes, scale=scale, data=base64.b64encode(np.concatenate(data).tobytes()).decode())
root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
p = os.path.join(root, "src/learn/data/neural-processes-networks.js")
open(p, "w", newline="\n").write("// Written by docs/teaching/skill-conformance-review/conditional-neural-processes-cnp-neural-processes/export_networks.py\nexport const networks = " + json.dumps(out) + ";\n")
print(os.path.getsize(p))
