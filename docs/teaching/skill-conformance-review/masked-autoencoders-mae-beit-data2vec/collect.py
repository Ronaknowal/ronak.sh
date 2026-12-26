"""python -B collect.py <folder with the final networks> : copies the scores into public runs/, and saves what needs the networks:
losses along the training and one example picture (first test mat of seed 1000, first draw of holes; not picked)."""
import json, os, sys
import numpy as np, torch
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/masked-autoencoders"))
sys.path.insert(0, CODE)
from pathlib import Path
from mae import random_mask
from mats import GRID, N, PATCH, SCALE, even_out, make_mats, patches
from score import read
from ssl_eval import few_label_draws
from study import PARTS, WIDE, Lanes, decode, encode
import report, tune_labels
torch.set_num_threads(1)
SEEDS = "-".join(map(str, range(1000, 1010))); short = lambda name: name.replace("s" + SEEDS, "s1000-to-1009")      # paths stay short enough for Windows
F, RUNS = Path(sys.argv[1]), Path(CODE) / "runs"; RUNS.mkdir(exist_ok=True)
for p in F.glob("*_t*.json"):
    if p.name.startswith("tuned_"): (RUNS / short(p.name)).write_text(p.read_text()); continue
    if "_s1000-" not in p.name: continue
    goal = "holes_" + p.name.replace("_holes", "") if p.stem.endswith("_holes") else "encoder_" + p.name
    (RUNS / short(goal)).write_text(p.read_text())
for p in [*F.glob("rivals_*.json"), *F.glob("same_draw.json")]: (RUNS / p.name).write_text(p.read_text())
pt = lambda target, step, share=0.5, kind="mats": next(F.glob(f"{target}_r{share}_c0.1_{kind}_*_s1000-*_t{step}.pt"))
loss = {t: np.round(torch.load(pt(t, report.END), weights_only=True)["losses"], 4).T.tolist() for t in ("raw", "evened")}
(RUNS / "losses.json").write_text(json.dumps(loss))
m = make_mats(PARTS["test"][1], 10 * 1000 + PARTS["test"][0]); x = patches(m["x"][:1] / SCALE)
keep, hidden, back = random_mask(torch.rand(1, N, generator=torch.Generator().manual_seed(1000)), 0.5)
whole = lambda p: np.asarray(p).reshape(GRID, GRID, PATCH, PATCH).swapaxes(1, 2).reshape(32, 32)
pic = dict(hidden=hidden[0].tolist(), x=m["x"][0].tolist(), lamp=m["lamp"][0].tolist(), weave=m["weave"][0].tolist(), evened=whole(even_out(x)[0]).tolist())
for t in ("raw", "evened"):
    kept = torch.load(pt(t, report.MAIN), weights_only=True); lanes = Lanes([1000], WIDE, "cpu"); w = lanes.weights(kept["flat"][:1])
    with torch.no_grad(): a = decode(w, lanes.place[1], encode(w, lanes.place[0], torch.tensor(x).float()[None], keep[None]), back[None])[0, 0, :, :16].numpy()
    full = (x if t == "raw" else even_out(x))[0].copy(); full[hidden[0]] = a[hidden[0]]
    pic[t + "_answer"] = (whole(full) * (SCALE if t == "raw" else 1)).tolist()
(RUNS / "example.json").write_text(json.dumps({k: np.round(v, 4).tolist() if k != "hidden" else v for k, v in pic.items()}))
print("copied", len(list(RUNS.glob("*.json"))))
