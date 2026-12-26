"""AP over the OLD kinds before any fine-tuning: the detector as trained on the past sheets, naming its twelve old kinds.
python old_before.py SEED -> results/old_before_SEED.json  (clean past, one world)"""
import sys, json, time, numpy as np
import moths as M, detector as Dt, arms as A
from pipeline import World
seed = int(sys.argv[1]); t0 = time.process_time(); W = World(seed); W.set_past("clean")
Wl, bl = W.net[-1]; n = len(W.cols)
def name_old(G):
    P = Dt.softmax(A.hh(G) @ Wl + bl); out = np.zeros((len(G), M.NC)); out[:, W.cols] = P[:, :n] / (1 - P[:, n:] + 1e-9); return out
r = W.score(("untouched", "clean"), lambda: W.objectness(A.find_untouched(W.net, n)), name_old)
json.dump(dict(world=seed, past="clean", ap_old=r["ap_old"], ap_new=r["ap"], process_seconds=time.process_time() - t0), open("results/old_before_%d.json" % seed, "w"))
print("world", seed, "clean past, detector before fine-tuning: AP over the old kinds %.3f (over the new kinds %.3f) | process time %.1f" % (r["ap_old"], r["ap"], time.process_time() - t0))
