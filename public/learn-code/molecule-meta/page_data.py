"""Small facts and examples for the drawings and labs of the lesson, all from world 4601.

    python page_data.py <output .js file>

Prints the facts; writes them, with the examples, as a JavaScript module.
"""
import json, sys, time
import numpy as np
from flies import World, split, neighbourhoods, fingerprint, similarity, N_BITS, SLOT_CORE
from arms import Book, ridge_multi

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
SEED = 4601
w = World(SEED)
book = Book(w)
X, S = w.fp, book.SIM
CORE = "ABCDE"
out = {}


def describe(i):
    return dict(core=[CORE[c] for c in w.core[i]], beads=[int(b) + 1 if b >= 0 else 0 for b in w.beads[i]], body=int(w.body_of[i]))


def trace(i, fold=16):
    """Readable neighbourhoods of fly i and the place each one lands on (of 256, and of `fold` for the hand example)."""
    core, beads = w.core[i], w.beads[i]
    name = [f"piece {CORE[c]}" for c in core] + [f"bead {b + 1}" if b >= 0 else None for b in beads]
    nb = {0: [1, 3], 1: [0, 2, 4], 2: [1, 5, 6], 3: [0], 4: [1], 5: [2], 6: [2]}
    r0, r1, r2, b1, b2 = neighbourhoods(core, beads)
    rows = []
    for node in sorted(r0):
        around = " and ".join(name[j] for j in nb[node] if name[j])
        rows.append(dict(node=node, radius=0, text=name[node], place=int(r0[node] % N_BITS), small=int(r0[node] % fold)))
        rows.append(dict(node=node, radius=1, text=f"{name[node]} next to {around}", place=int(r1[node] % N_BITS), small=int(r1[node] % fold)))
        rows.append(dict(node=node, radius=2, text=f"{name[node]}, with what its neighbours are next to", place=int(r2[node] % N_BITS), small=int(r2[node] % fold)))
    for node in range(3):
        rows.append(dict(node=node, radius=1, bare=True, text=f"{name[node]} in the bare body", place=int(b1[node] % N_BITS), small=int(b1[node] % fold)))
        rows.append(dict(node=node, radius=2, bare=True, text=f"{name[node]} in the bare body, one step further", place=int(b2[node] % N_BITS), small=int(b2[node] % fold)))
    return rows


# ---- facts about the box
same = w.body_of[:, None] == w.body_of[None, :]
off = ~np.eye(w.n_fly, dtype=bool)
one_slot = same & ((w.beads[:, None, :] != w.beads[None, :, :]).sum(2) == 1)
pairs = cliffs = 0
for t in w.past:
    i = t["idx"]; o = np.triu(one_slot[np.ix_(i, i)], 1); gap = np.abs(t["truth"][:, None] - t["truth"][None, :])
    pairs += int(o.sum()); cliffs += int((o & (gap > 1.5)).sum())
out["facts"] = dict(
    flies=int(w.n_fly), places=N_BITS, places_set=float(X.sum(1).mean()),
    sim_same_body=float(S[same & off].mean()), sim_other_body=float(S[~same].mean()), sim_one_slot=float(S[one_slot].mean()),
    identical=int(((S > 1 - 1e-12) & off).sum() // 2),
    share_cliff_past=float(np.mean([t["cliff"].mean() for t in w.past])),
    share_works=[float(min(t["works"].mean() for t in w.exam)), float(np.mean([t["works"].mean() for t in w.exam])), float(max(t["works"].mean() for t in w.exam))],
    one_slot_pairs=pairs, one_slot_cliffs=cliffs,
    sd_outing=float(np.mean([t["p"].std() for t in w.past])))
print(json.dumps(out["facts"], indent=1))

# ---- the example fly of the fingerprint drawing: three beads, one empty slot; and a sibling one slot away
t = w.exam[0]
cand = [i for i in t["idx"] if (w.beads[i] >= 0).sum() == 3 and w.beads[i, 3] >= 0]
a = int(cand[0])
sib = [int(j) for j in np.flatnonzero(one_slot[a]) if (w.beads[j] >= 0).sum() == 3]
b = sib[0] if sib else int(np.flatnonzero(one_slot[a])[0])
far = int(np.flatnonzero(~same[a])[0])
pa, pb = set(np.flatnonzero(X[a])), set(np.flatnonzero(X[b]))
out["example"] = dict(a=describe(a), b=describe(b), far=describe(far), trace_a=trace(a), trace_b=trace(b),
                      places_a=sorted(int(x) for x in pa), places_b=sorted(int(x) for x in pb),
                      both=len(pa & pb), either=len(pa | pb), sim_ab=float(S[a, b]), sim_far=float(S[a, far]),
                      both_far=int((X[a] * X[far]).sum()), either_far=int(((X[a] + X[far]) > 0).sum()))
print("example fly", out["example"]["a"], "sibling", out["example"]["b"], "similarity %d/%d = %.3f" % (len(pa & pb), len(pa | pb), S[a, b]),
      "| far fly similarity %.3f" % S[a, far])

# ---- one outing laid out for the drawing of the two supports
s_with, q = split(t, 16, 0.5, SEED, 1, 0); s_without, _ = split(t, 16, 0.0, SEED, 1, 0)
order = list(dict.fromkeys(list(t["body"][q]) + list(t["body"])))          # the four exam bodies first
out["outing"] = dict(
    bodies=[dict(id=int(bd), core="".join(CORE[c] for c in w.bodies[bd]), fresh=bool(t["fresh"][list(t["bodies"]).index(bd)]),
                 exam=bool(bd in set(t["body"][q]))) for bd in order],
    flies=[dict(col=order.index(int(t["body"][j])), p=float(t["p"][j]), works=bool(t["works"][j]), cliff=bool(t["cliff"][j]),
                exam=bool(j in set(q)), with_s=bool(j in set(s_with)), without_s=bool(j in set(s_without))) for j in range(len(t["idx"]))],
    cut=float(t["cut"]))

# ---- cliff pairs for the lab: one fly hit by a cliff, its one-slot sibling not hit, neither among the 16 readings
SET = dict(near=(3, 2), line=1.0, dirs=(4, 10.0, 10.0), similar=10)


def answers(tk, s, qq):
    gs, gq, ys = tk["idx"][s], tk["idx"][qq], tk["p"][s]
    sim = S[np.ix_(gq, gs)]; o = np.argsort(-sim, 1)[:, :SET["near"][0]]
    ww = np.take_along_axis(sim, o, 1) ** SET["near"][1] + 1e-9
    r, c, lam = SET["dirs"]
    Z = np.hstack([c * book.Z[r], X])
    od = book.similar_order(gs, ys)[:SET["similar"]]
    # the look-up gives a shape, not a level: add the readings' own average
    look = book.G[gq][:, od].mean(1); look = look - book.G[gs][:, od].mean(1).mean() + ys.mean()
    return dict(nearest=((ww * ys[o]).sum(1) / ww.sum(1)).tolist(), line=ridge_multi(X[gs], X[gq], ys, [SET["line"]])[0].tolist(),
                directions=ridge_multi(Z[gs], Z[gq], ys, [lam])[0].tolist(), similar=look.tolist())


pairs_out = []
for wi, tk in enumerate(w.exam):
    s, qq = split(tk, 16, 0.5, SEED, 1, wi)
    idx = tk["idx"]; loc = {int(g): j for j, g in enumerate(idx)}
    done = False
    for j in range(len(idx)):
        if done or not tk["cliff"][j] or j in set(s):
            continue
        for g2 in np.flatnonzero(one_slot[idx[j]]):
            k = loc.get(int(g2))
            if k is None or tk["cliff"][k] or k in set(s) or abs(tk["truth"][j] - tk["truth"][k]) < 1.5:
                continue
            slot = int(np.flatnonzero(w.beads[idx[j]] != w.beads[idx[k]])[0])
            states = {}
            for name, extra in (("neither", []), ("ok", [k]), ("hit", [j])):
                states[name] = answers(tk, np.array(list(s) + extra, dtype=int), np.array([k, j]))
            pairs_out.append(dict(water=wi, ok=describe(int(idx[k])), hit=describe(int(idx[j])), slot=slot,
                                  p_ok=float(tk["p"][k]), p_hit=float(tk["p"][j]), sim=float(S[idx[j], idx[k]]),
                                  mean16=float(tk["p"][s].mean()), states=states))
            done = True
            break
    if len(pairs_out) == 6:
        break
out["pairs"] = pairs_out
out["pair_settings"] = dict(nearest="3 nearest, similarity squared", line="ridge 1", directions="4 directions, scale 10, ridge 10", similar="10 past waters")
for p in pairs_out:
    print("pair on water %d: sibling %.2f, hit by cliff %.2f, similarity %.2f; with neither measured: " % (p["water"], p["p_ok"], p["p_hit"], p["sim"])
          + ", ".join(f"{k} {v[1]:.2f}" for k, v in p["states"]["neither"].items()))

# ---- one outing with nothing to learn, written by two members (drawing of the units section)
rng = np.random.default_rng([46, SEED, 77])
tu = w.exam[1]
true = 0.2 + 0.3 * rng.normal(0, 1, len(tu["idx"]))
sec_bodies = [int(x) for x in tu["bodies"][:2]]
sec = np.isin(tu["body"], sec_bodies)
out["units_outing"] = dict(true=true.tolist(), book=(true - sec * np.log10(60)).tolist(), seconds=sec.astype(int).tolist(),
                           body=[list(tu["bodies"]).index(b) for b in tu["body"]], shift=float(np.log10(60)))
out["cpu_seconds"] = time.process_time() - t0
with open(sys.argv[1], "w", encoding="utf-8") as fh:
    fh.write("// Written by public/learn-code/molecule-meta/page_data.py (world 4601). Do not edit.\nexport default ")
    json.dump(out, fh)
    fh.write(";\n")
print(f"processor seconds {out['cpu_seconds']:.1f}")
