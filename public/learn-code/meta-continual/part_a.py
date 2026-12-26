"""Part A: six ways of seeing times ten ways of learning, at home. The way of seeing stays fixed during the season.

    python part_a.py tune 4190      every setting of every list, on honeys kept for choosing  -> runs/a_tune_4190.json
    python part_a.py final 4101     the settings in settings.json, on the exam honeys          -> runs/a_final_4101.json

A cell is a way of seeing, a case (equal deliveries, unequal deliveries, two looks under one name) and a learner.
"""
import json
from learners import *

HERE = os.path.dirname(os.path.abspath(__file__))
CASES = ["equal", "unequal", "two"]
SEEINGS = ["raw", "even", "none", "pre", "mean", "oml"]
B = 60                                                   # seasons in each case and world
STEP = [.00003, .0001, .0003, .001, .003, .01, .03, .1, .3, 1, 3]
RIDGE = [.001, .003, .01, .03, .1, .3, 1, 3]
PAST = [0, 3, 10, 30, 100, 1000, 10000]                  # weight of the past spread table, counted in jars
FORMS = ["asis", "unit"]
LISTS = {
    "steps": [[a] for a in STEP], "unit_steps": [[a] for a in STEP],                    # one jar, one step
    "steps_w": [[5 * a] for a in STEP], "unit_steps_w": [[5 * a] for a in STEP],        # step divided by the jars in the delivery
    "replay": [[f, a] for f in FORMS for a in STEP[3:]],                                # 10 old jars, dealt evenly, 15 rounds
    "together": [[f, a] for f in FORMS for a in (.03, .1, .3, 1)],                      # every jar kept, many passes
    "averages": [[f] for f in FORMS], "two": [[f] for f in FORMS], "jar": [[f] for f in FORMS],
    "spread": [[f, g, n] for f in FORMS for g in RIDGE for n in PAST],
}


def ways(w, nets):
    """the ways of seeing of one world: name -> function of jars"""
    e = (w.past - w.past.mean(1, keepdims=True)).reshape(-1, D).astype(np.float64); S = e.T @ e / len(e)
    val, U = np.linalg.eigh(S + .1 * np.trace(S) / D * np.eye(D)); R = ((U / np.sqrt(val)) @ U.T).astype(np.float32)
    out = {"raw": lambda x: x, "even": lambda x: x @ R}        # even: evened out by the spread of past jars
    for k in sorted({k[:-2] for k in nets}): out[k] = seeing([nets[f"{k}_{i}"] for i in range(4)])
    return out


def forms(f, past):
    """as is: scaled so that past jars have a mean squared length of 16.
    unit: the average past jar is subtracted and every jar is brought to the same length, 4."""
    P = f(past.reshape(-1, D)); s = 4 / np.sqrt((P ** 2).sum(-1).mean()); m = P.mean(0)
    unit = lambda x: 4 * (f(x) - m) / np.sqrt(((f(x) - m) ** 2).sum(-1, keepdims=True) + 1e-9)
    return {"asis": lambda x: f(x) * s, "unit": unit}


def evaluate(learner, settings, d, seed):
    """share right in December for each setting and season (len(settings), B)"""
    mask, yq = d["mask"], d["yq"]; n = len(yq); out = np.zeros((len(settings), n))
    if learner in ("steps", "steps_w", "unit_steps", "unit_steps_w", "replay", "together"):
        by = {}
        for i, s in enumerate(settings): by.setdefault(s[0] if len(s) == 2 else ("unit" if learner.startswith("unit") else "asis"), []).append(i)
        for form, idx in by.items():                     # all step sizes of a list run side by side
            F, Fq = d[form]; A = len(idx); t = lambda a: np.tile(a, (A,) + (1,) * (a.ndim - 1))
            al = np.repeat([settings[i][-1] for i in idx], n).astype(np.float32)[:, None, None]
            if learner == "replay": sc = replay(t(F), t(mask), t(Fq), t(yq), al, np.random.default_rng(seed))
            elif learner == "together": sc = together(t(F), t(mask), t(Fq), t(yq), al, np.random.default_rng(seed))
            else: sc = steps(t(F), t(mask), t(Fq), t(yq), al, weighted=learner.endswith("_w"))
            out[idx] = right(sc, t(yq)).reshape(A, n)
        return out
    for i, s in enumerate(settings):
        F, Fq = d[s[0]]; c, E = averages(F, mask)
        if learner == "averages": sc = nearest(c, Fq)
        elif learner == "two": sc = nearest_of_two(two_averages(F, mask), Fq)
        elif learner == "jar": sc = nearest_jar(F, mask, Fq)
        else: sc = with_spread(c, E, mask, Fq, s[1], d["past"][s[0]], s[2])
        out[i] = right(sc, yq)
    return out


def cell(w, f, honeys, case, seed):
    """the seasons of one case as one way of seeing shows them"""
    x, mask, xq, yq = seasons(honeys, B, case, np.random.default_rng(seed)); fm = forms(f, w.past)
    d = {k: (g(x).astype(np.float32), g(xq).astype(np.float32)) for k, g in fm.items()}
    d.update(mask=mask, yq=yq, past={k: past_table(g(w.past)) for k, g in fm.items()}); return d


if __name__ == "__main__":
    mode, seed = sys.argv[1], int(sys.argv[2]); w = World(seed); t0 = time.process_time()
    nets = dict(np.load(os.path.join(HERE, "runs", f"nets_{seed}_1200.npz")))
    if mode == "tune":
        long = os.path.join(HERE, "runs", f"nets_{seed}_3600.npz")
        if os.path.exists(long): nets.update({k.replace("_", "3_"): v for k, v in np.load(long).items() if k[:-2] in ("pre", "oml")})
    else:
        nets = {k: v for k, v in nets.items() if k[:-2] in SEEINGS}; chosen = json.load(open(os.path.join(HERE, "settings.json")))["a"]
    out = {}
    for name, f in ways(w, nets).items():
        for ci, case in enumerate(CASES):
            d = cell(w, f, w.val if mode == "tune" else w.test, case, 100 * seed + ci); o = out.setdefault(name, {}).setdefault(case, {})
            for learner, settings in LISTS.items():
                if mode == "final" and learner == "replay" and name not in ("pre", "oml"): continue     # cost: see data-provenance.md
                if mode == "tune": o[learner] = [[s, round(float(v), 5)] for s, v in zip(settings, evaluate(learner, settings, d, seed).mean(1))]
                else:
                    s = chosen[name][case][learner]; o[learner] = {"setting": s, "seasons": np.round(evaluate(learner, [s], d, seed)[0], 4).tolist()}
            if mode == "final" and case == "equal" and name in ("pre", "oml"):       # score tables for the lesson's section 4
                o["tables"] = {}
                for learner in ("steps", "unit_steps", "averages"):
                    s = chosen[name][case][learner]; F, Fq = d["unit" if learner == "unit_steps" else "asis" if learner == "steps" else s[0]]
                    T = sum_table("averages", F, d["mask"], Fq, d["yq"]) if learner == "averages" else steps(F, d["mask"], Fq, d["yq"], s[-1], table=True)
                    o["tables"][learner] = {"mean": np.round(T.mean(0), 5).tolist(), "december, right after, change": [np.round(v, 4).tolist() for v in december(T)]}
    out["seconds"] = round(time.process_time() - t0, 1)
    json.dump(out, open(os.path.join(HERE, "runs", f"a_{mode}_{seed}.json"), "w"), separators=(",", ":"))
    print(mode, seed, out["seconds"], "s")
