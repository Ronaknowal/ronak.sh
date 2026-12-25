"""node lab_states.mjs > states.json; python -B check_labs.py states.json : the lab models against the programs."""
import json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/marl"))
import dark_change, factorise, games
d = json.load(open(sys.argv[1], encoding="utf8"))
worst = 0
for p, g, q in d["rope"]:
    mine = games.mira_mdp(p, sweeps=600, gamma=g)[2]
    worst = max(worst, max(np.abs(mine[s] - np.array(q[s])).max() for s in mine))
print("rope", len(d["rope"]), "states, largest difference", f"{worst:.1e}"); assert worst < 1e-6
ends = {}
for s, f, e, path in d["habit"]:
    i, j = path[-1]
    a, b = games.DARK_CHANGE @ dark_change.explored(j, e), dark_change.explored(i, e) @ games.DARK_CHANGE
    assert a[i] >= a.max() - 1e-9 and b[j] >= b.max() - 1e-9
    ends.setdefault((tuple(s), f), []).append((e, games.DARK_CHANGE[i, j], len(path)))
print("habit", len(d["habit"]), "states, all resting pairs steady")
for k, v in ends.items():
    print("  ", k, [(e, int(w)) for n, (e, w, _) in enumerate(v) if n == 0 or v[n - 1][1] != w])
for c, u, pay, low in d["usher"]:
    mix = lambda y: np.array([c, 1 - c]) @ games.SIDE_DOOR @ np.array([y, 1 - y])
    assert abs(mix(u) - pay) < 1e-12 and abs(min(mix(0), mix(1)) - low) < 1e-12
print("usher", len(d["usher"]), "states")
several = 0
for m in d["mix"]:
    t, w = np.array(m["table"], float), np.outer(m["w"], m["w"])
    s, f = factorise.sum_fits(t, w), factorise.monotone_fits(t, w)
    assert np.abs(s[0] - np.array(m["sum"])).max() < 1e-6 and abs((w * (f[0] - t) ** 2).sum() - m["mixMiss"]) < 1e-6, m
    same = [list(map(list, factorise.picks(x))) for x in (s, f)] == [m["sumPicks"], m["mixPicks"]] and len(f) == m["fits"]
    if not same: print("PICKS DIFFER", m["table"], m["w"], factorise.picks(s), m["sumPicks"], factorise.picks(f), m["mixPicks"], len(f), m["fits"])
    several += len(f) > 1
print("mix", len(d["mix"]), "tables,", several, "with several best mixes; slowest in the page's code", round(max(m["ms"] for m in d["mix"])), "ms")
