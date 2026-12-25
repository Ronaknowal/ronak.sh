"""node lab_states.mjs > states.json; python -B check_labs.py states.json : the lab models against the programs."""
import json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = os.path.join(ROOT, "public/learn-code/self-play"); sys.path.insert(0, P)
import fictitious_play, league, ratings
from posts import table
d = json.load(open(sys.argv[1], encoding="utf8"))
for world, whom, plans, win, used, last, average in d["play"]:
    if world != "double": assert (table([tuple(p) for p in plans]) == np.array(win)).all()
    u, l, a = fictitious_play.play(np.array(win, float), 0, 60, whom)
    assert u == used and np.allclose(l, last) and np.allclose(a, average), (world, whom)
print("evenings lab:", len(d["play"]), "runs of 60 evenings equal")
for pool, c, rating, score in d["rate"]:
    s = np.array(score)
    mine = ratings.fit(s, [1, 1, 1, c]) if c else ratings.fit(s[:3, :3])
    theirs = np.array(rating[:len(mine)])
    assert np.allclose(mine - mine[0], theirs - theirs[0], atol=.01), (pool, c, mine, theirs)
print("rating lab:", len(d["rate"]), "states equal")
for main, s, path in d["climb"]:
    mine = league.climb(s, np.eye(21)[main]); assert mine == path, (main, s, mine, path)
print("exploiter lab:", len(d["climb"]), "states equal")
bowl = json.load(open(os.path.join(P, "pbt.json")))["A"]; names = list(bowl)
pick = {"none": 0, "weights": 3, "both": 5, "change": 2}
for mode, k in pick.items():
    v = [x[1] for x in d["copy"] if x[0] == mode]; print(f"copy lab, 400 draws, {mode:8s} median {np.median(v):.5f}; program '{names[k]}' {np.median(bowl[names[k]]):.5f}")
print("copy lab, median of one new run:", {m: round(float(np.median([x[2] for x in d['copy'] if x[0] == m])), 4) for m in pick})
