"""python heads.py   which heads look one step back or at the match, and what is lost when groups are switched off
B at the saved step nearest its best mark and at the end, F and C at the end. Heads are found on some evenings and tested on others."""
import json, os, torch
from net import *; from town import Towns
HERE = os.path.dirname(os.path.abspath(__file__)); DEV = "cuda" if torch.cuda.is_available() else "cpu"
f1, f2 = (torch.load(os.path.join(HERE, "runs", n + ".pt")) for n in ("final1", "final2")); hist = json.load(open(os.path.join(HERE, "runs", "final1.json")))["hist"]
pick, rows, arms = [], [], []
for f in (f1, f2):
    for i, a in enumerate(f["arms"]):
        if a["arm"] == "B":
            best = max(hist, key=lambda h: h["choose"]["new"][i])["step"]; near = min((s for s in f["rows"] if s), key=lambda s: abs(s - best)); at = sorted({near, 3000})
        elif a["arm"] in "CF": at = [3000]
        else: continue
        for s in at: pick.append(dict(arm=a["arm"], seed=a["seed"], step=s, when="end" if s == 3000 else "best")); rows.append(f["rows"][s][i]); arms.append(a)
M = len(pick); w = cut(torch.stack(rows).to(DEV)); find, test = Towns(arms, DEV, 81), Towns(arms, DEV, 82); T = 2 * N + 1
back, match = torch.zeros(M, LAYERS, HEADS), torch.zeros(M, LAYERS, HEADS)
with torch.no_grad():
    for _ in range(4):                               # strangers: the asked one also stands somewhere in the list
        m = torch.randn(M, 128, N, D, device=DEV, generator=find.g); y = torch.randint(L, (M, 128, N + 1), device=DEV, generator=find.g); b = torch.randint(N, (M, 128, 1), device=DEV, generator=find.g)
        y[..., -1:] = y.gather(2, b); x = find.look(torch.cat([m, m.gather(2, b[..., None].expand(-1, -1, -1, D))], 2)); keep = []; forward(w, x, y, keep)
        for i, a in enumerate(keep):
            back[:, i] += a[:, :, :, range(1, T, 2), range(0, T - 1, 2)].mean((1, 3)).cpu() / 4     # at a drink: weight on the face just before
            match[:, i] += a[:, :, :, -1].gather(3, (2 * b + 1)[..., None].expand(-1, -1, HEADS, 1)).mean((1, 3)).cpu() / 4   # at the last face: weight on the right drink
    one = back[:, 0] > .5
    off = {"nothing": {}, "first layer, looks one step back": {0: one}, "first layer, the others": {0: ~one}, "second layer, all four": {1: torch.ones(M, HEADS, dtype=torch.bool)}}
    batches = [test.tests(256) for _ in range(4)]; score = {}
    for name, o in off.items():
        o = {k: v.to(DEV) for k, v in o.items()}; tot = {}
        for tests in batches:
            for k in ("new", "usual", "returning", "empty"):
                x, y, t = tests[k]; g = forward(w, x, y, off=o)[:, :, -1].argmax(-1); tot[k] = tot.get(k, 0) + (g == t[..., 0]).float().mean(1).cpu() / 4
        score[name] = {k: v.tolist() for k, v in tot.items()}
json.dump(dict(nets=pick, back=back.tolist(), match=match.tolist(), one=one.tolist(), score=score), open(os.path.join(HERE, "runs", "heads.json"), "w"))
for i, p in enumerate(pick): print(p["arm"], p["seed"], p["step"], "back", [round(v, 2) for v in back[i, 0].tolist()], "match", [round(v, 2) for v in match[i, 1].tolist()], {n[:22]: [round(score[n][k][i], 2) for k in ("new", "usual", "returning", "empty")] for n in off})
