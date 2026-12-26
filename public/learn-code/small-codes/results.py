"""From trained runs to the tables of the page.

  python results.py settings   validation tasks: every trial, and the choice for each way of adapting
  python results.py final      test tasks, opened once: errors after 0, 1, 10 and 100 steps
  python results.py outside    three worlds outside the family; every setting chosen inside it
  python results.py read       what can be read from the code, with an untrained network as control
  python results.py show       prints all tables from the saved results (needs no trained runs)
"""
import glob
import json
import os
import re
import sys
import time

import numpy as np
import torch
import small_codes as sc
import sine_tasks as st

TIMES = (0.1, 0.2, 0.5, 1, 2, 5, 10)                       # test step = training step times one of these
MAML_STEPS = (0.001, 0.002, 0.005, 0.01, 0.02, 0.05)
STEPS = (0, 1, 10, 100)
LONGER = ("code2@15000", "free", "last2", "guess2")         # also 100 steps, with the test step chosen for 10
T95 = 2.262                                                # t for ten runs
MAML_RUNS = os.environ.get("MAML_RUNS", "maml_runs")       # the final runs of the MAML lesson (train_sine.py there)


def capped(e):
    return np.minimum(e, st.RUNAWAY)


def interval(v):
    half = {10: T95, 5: 2.776}.get(len(v), 1.96)              # t for the runs; many tasks: 1.96
    v = np.asarray(v, float)
    half *= v.std(ddof=1) / len(v) ** 0.5
    return [float(v.mean() - half), float(v.mean() + half)]


def tasks_of(kind, n, K, key):
    """Fresh tasks of one world. "family" is the family all learners were trained on."""
    r = np.random.default_rng(key)
    A, b = (v[:, None, None] for v in st.sample_tasks(r, (n,)))
    x, slope = r.uniform(*st.X_RANGE, (n, K, 1)), r.uniform(-1, 1, (n, 1, 1))
    f = {"family": lambda t: A * np.sin(t - b), "lifted": lambda t: A * np.sin(t - b) + 2,
         "fast": lambda t: A * np.sin(2 * t - b), "line": lambda t: slope * t}[kind]
    grid = np.broadcast_to(st.GRID[None, :, None], (n, 101, 1)).copy()
    return {"A": A[:, 0, 0], "b": b[:, 0, 0], "xs": x, "ys": f(x), "xq": grid, "yq": f(grid), "counted": np.ones(101, bool)}


def dump(name, value):
    json.dump(value, open(name, "w"), indent=1)


# ------------------------------------------------------------------ settings

def settings():
    """Rule fixed beforehand: outer step .003 first, best inner step there; then outer steps .001 and .01 with that
    inner step. Best = lowest sum of the errors with 5 and 10 points after ten steps, three runs, best test multiplier."""
    trials = json.load(open("settings.json"))["trials"] if os.path.exists("settings.json") else []   # scored once, kept
    known = {(t["arm"], t["outer"], t["inner"], t["steps"]) for t in trials}
    for file in sorted(glob.glob("runs/*_s100-102.npz")):
        arm, outer, alpha, steps = re.match(r"runs.(\w+)_o([\d.]+)_a([\d.]+)_n(\d+)_s", file).groups()
        if (arm, float(outer), float(alpha), int(steps)) in known:
            continue
        m, row = sc.load(file), {"arm": arm, "outer": float(outer), "inner": float(alpha), "steps": int(steps)}
        for K in (5, 10):
            T = st.fixed_tasks("validation", K)
            e = {q: st.score(sc.evaluate(m, T, float(alpha) * q, (1, 10)))[0] for q in TIMES}
            for i, s in enumerate((1, 10)):
                q = min(TIMES, key=lambda t: e[t][:, i].mean())
                row[f"{K},{s}"] = {"error": float(e[q][:, i].mean()), "times": q, "runs": e[q][:, i].tolist(), "at training step": float(e[1][:, i].mean())}
        trials.append(row)
        print(row["arm"], row["outer"], row["inner"], row["steps"], *(f"{k}: {row[k]['error']:.3f} x{row[k]['times']}" for k in ("5,1", "5,10", "10,1", "10,10")), flush=True)
    best = {}
    for t in trials:
        if t["steps"] == 5000:
            s = t["5,10"]["error"] + t["10,10"]["error"]
            if t["arm"] not in best or s < best[t["arm"]]["sum"]:
                best[t["arm"]] = {"sum": s, "outer": t["outer"], "inner": t["inner"]}
    dump("settings.json", {"trials": trials, "best": best})
    print(json.dumps(best, indent=1))


# ------------------------------------------------------------------ final

def final_runs():
    """name -> (model of ten runs, training step size)"""
    out = {}
    for first in sorted(glob.glob("runs/*_s0-4.npz") + glob.glob("runs/*_s0-9.npz")):
        arm, alpha, steps = re.match(r"runs.(\w+)_o[\d.]+_a([\d.]+)_n(\d+)_s", first).groups()
        files = [first] + ([first.replace("_s0-4", "_s5-9")] if "_s0-4" in first else [])
        out[arm + ("" if steps == "5000" else "@" + steps)] = (sc.load(*files), float(alpha))
    return out


def first_runs(m, n):
    return {"arm": m["arm"], "theta": [p[:n] for p in m["theta"]], "C": m["C"][:n], "reader": [p[:n] for p in m["reader"]]}


def maml_starts():
    f = [np.load(f"{MAML_RUNS}/sine_maml_0.003_{p}.npz") for p in ("0-4", "5-9")]
    return [torch.as_tensor(np.concatenate([g[k] for g in f])) for k in f[0].files]


def least_squares(m, tasks):
    """The code of the last layer set by least squares instead of steps."""
    runs = m["C"].shape[0]
    xs, ys, xq = (st.tensor(tasks[k])[None].expand(runs, -1, -1, -1) for k in ("xs", "ys", "xq"))
    d = m["C"].shape[2]
    with torch.no_grad():
        def parts(x):
            base = sc.predict(m, torch.zeros(runs, x.shape[1], 1, d), x)
            return base, torch.cat([sc.predict(m, torch.eye(d)[j].expand(runs, x.shape[1], 1, d), x) - base for j in range(d)], -1)
        base, curves = parts(xs)
        z = torch.linalg.pinv(curves.double()) @ (ys - base).double()
        base, curves = parts(xq)
        return st.curve_errors((base + curves @ z.float())[..., 0].numpy(), tasks)


def final():
    out, task, models = {"table": {}, "difference": {}}, {}, final_runs()
    maml = maml_starts()
    published = json.load(open(f"{MAML_RUNS}/results.json"))["table"]

    def keep(key, e, step=None):
        mean, over = st.score(e)
        task[key] = capped(e)
        out["table"][key] = {"runs": mean.tolist(), "capped": int(over.sum()), "test step": step}
    for K in (5, 10):
        V, T = st.fixed_tasks("validation", K), st.fixed_tasks("test", K)
        for name, (m, alpha) in models.items():
            few = first_runs(m, 3)
            e = {q: st.score(sc.evaluate(few, V, alpha * q, (1, 10)))[0].mean(0) for q in TIMES}
            for i, s in enumerate((1, 10)):
                q = min(TIMES, key=lambda t: e[t][i])
                more = (100,) if s == 10 and name in LONGER else ()
                steps = (0, 1) if s == 1 else (10,) + more
                scores = sc.evaluate(m, T, alpha * q, steps)
                for j, t in enumerate(steps):
                    keep(f"{name},{K},{t}", scores[:, j], alpha * q)
            print(name, K, [round(float(np.mean(out["table"][f"{name},{K},{s}"]["runs"])), 3) for s in (0, 1, 10)], flush=True)
        keep(f"last2 solved,{K}", least_squares(models["last2"][0], T))
        for s in STEPS[1:]:
            p = published[f"maml,{K},{s}"]
            if s < 100:                                    # scored again, task by task; must agree with the MAML lesson
                keep(f"maml@15000,{K},{s}", st.evaluate(maml, T, p["alpha"], (s,))[:, 0], p["alpha"])
                # one task of run 9 runs away at 5 points and 10 steps; there the last bit of the processor's rounding shows
                gap = np.abs(np.subtract(out["table"][f"maml@15000,{K},{s}"]["runs"], p["mean"]))
                assert (gap > 1e-4).sum() <= 1 and gap.max() < 2e-3, gap
            else:
                out["table"][f"maml@15000,{K},{s}"] = {"runs": p["mean"], "capped": int(sum(p["capped"])), "test step": p["alpha"]}
        for s in (1, 10):
            for a, b in (("code2@15000", "maml@15000"), ("code2", "code1"), ("code2", "fixed2"), ("code2", "code40"), ("code40", "fixed40"), ("code2", "code10"),
                         ("code40", "free"), ("fixed40", "free"), ("last2", "code2"), ("guess2", "last2")):
                if f"{a},{K},{s}" in task and f"{b},{K},{s}" in task:
                    x = task[f"{a},{K},{s}"] - task[f"{b},{K},{s}"]
                    out["difference"][f"{a} - {b},{K},{s}"] = {"mean": float(x.mean()), "over runs": interval(x.mean(1)), "over tasks": interval(x.mean(0))}
    dump("results.json", out)


# ------------------------------------------------------------------ outside the family

def likely_width_fit(tasks, widths=(0.5, 0.75, 1, 1.5, 2, 3, 4)):
    """Smooth curve centred on the average curve; for each task the width under which its own points are most probable."""
    drawn = []
    for xs, ys in zip(tasks["xs"][..., 0], tasks["ys"][..., 0]):
        r, best = ys - st.average_curve(xs), None
        for w in widths:
            def k(u, v):
                return np.exp(-0.5 * ((u[:, None] - v[None]) / w) ** 2)
            G = k(xs, xs) + 1e-6 * np.eye(len(xs))
            pull = np.linalg.solve(G, r)
            size = max(float(r @ pull) / len(xs), 1e-12)   # best height of the curve for this width
            fit = -0.5 * (len(xs) * np.log(size) + np.linalg.slogdet(G)[1])
            if best is None or fit > best[0]:
                best = fit, st.average_curve(st.GRID) + k(st.GRID, xs) @ pull
        drawn.append(best[1])
    return st.curve_errors(drawn, tasks)


def outside():
    models = final_runs()
    m, alpha = models["code2@15000"]
    m, maml, S, out = first_runs(m, 5), [p[:5] for p in maml_starts()], (10, 100), {}
    arms = {"code": (lambda T, a, s: sc.evaluate(m, T, a, s), [alpha * q for q in TIMES]),
            "code network, all weights": (lambda T, a, s: st.evaluate(m["theta"], T, a, s), MAML_STEPS),
            "maml": (lambda T, a, s: st.evaluate(maml, T, a, s), MAML_STEPS)}
    curves = [st.learn_curves(*st.sample_points(r, *st.sample_tasks(r, (1000,)), 20), 2) for r in (np.random.default_rng([66, s]) for s in range(5))]
    for K in (10, 100):
        inside, pick = tasks_of("family", 100, K, [910_001, 11, K]), {}
        for arm, (score, grid) in arms.items():
            e = {a: st.score(score(inside, a, S))[0].mean(0) for a in grid}
            pick[arm] = [min(grid, key=lambda a: e[a][i]) for i in range(2)]
        for w, kind in enumerate(("family", "lifted", "fast", "line")):
            T, row = tasks_of(kind, 200, K, [910_003, 21 + w, K]), {}
            for arm, (score, _) in arms.items():
                for i, s in enumerate(S):
                    mean, over = st.score(score(T, pick[arm][i], (s,))[:, 0])
                    row[f"{arm},{s}"] = {"runs": mean.tolist(), "capped": int(over.sum()), "test step": pick[arm][i]}
            row["learned curves"] = {"runs": [float(st.score(st.curves_fit(T, c))[0]) for c in curves]}
            row["smooth curve"] = {"runs": [float(st.score(likely_width_fit(T))[0])]}
            row["average curve"] = {"runs": [float(st.score(st.curve_errors(np.tile(st.average_curve(st.GRID), (200, 1)), T))[0])]}
            out[f"{kind},{K}"] = row
            print(kind, K, {k: round(float(np.mean(v["runs"])), 4) for k, v in row.items()}, flush=True)
    dump("outside.json", out)


# ------------------------------------------------------------------ reading the code

def explained(X, Y, X2, Y2):
    """Straight-line rule fitted on validation tasks, share of the variation it explains on test tasks."""
    one = np.ones((len(X), 1))
    w = np.linalg.lstsq(np.hstack([X, one]), Y, rcond=None)[0]
    return (1 - ((np.hstack([X2, one]) @ w - Y2) ** 2).sum(0) / ((Y2 - Y2.mean(0)) ** 2).sum(0)).tolist()


def read():
    m, alpha = final_runs()["code2"]
    blank, out = sc.frozen(sc.build("code2", range(10))), {}
    sides = [st.fixed_tasks(s, 10) for s in ("validation", "test")]
    mix = [np.stack([T["A"] * np.cos(T["b"]), T["A"] * np.sin(T["b"])], 1) for T in sides]
    raw = [np.stack([T["A"], T["b"]], 1) for T in sides]
    for name, net in (("trained", m), ("untrained", blank)):
        for s in (1, 10):
            z = [sc.inner_steps(net, *(st.tensor(T[k])[None].expand(10, -1, -1, -1) for k in ("xs", "ys")), alpha, s).detach()[:, :, 0].numpy() for T in sides]
            for what, (P, Q) in {"mix from code": (z, mix), "height and shift from code": (z, raw), "code from mix": (mix, z), "code from height and shift": (raw, z)}.items():
                out[f"{name},{s},{what}"] = [explained(*(v[0][r] if v[0].ndim == 3 else v[0] for v in (P, Q)), *(v[1][r] if v[1].ndim == 3 else v[1] for v in (P, Q))) for r in range(10)]
            if name == "trained" and s == 10:              # does the first dial mean the same in two training runs?
                dump("dials.json", np.corrcoef(z[1][:, :, 0])[np.triu_indices(10, 1)].tolist())
    dump("reading.json", out)


# ------------------------------------------------------------------ show

def show():
    r, s = json.load(open("results.json")), json.load(open("settings.json"))
    print("TRIALS: validation tasks, three runs, error after ten steps (test step = training step times the number after x)")
    print(f"{'arm':<9}{'outer':>7}{'inner':>7}{'steps':>8}{'5 points':>14}{'10 points':>14}")
    for t in s["trials"]:
        print(f"{t['arm']:<9}{t['outer']:>7g}{t['inner']:>7g}{t['steps']:>8}" + "".join(f"{t[k]['error']:>9.3f} x{t[k]['times']:<3g}" for k in ("5,10", "10,10")))
    print("\nTEST TASKS: mean over ten runs [95% interval over runs]; c = errors counted as 25, of 6,000")
    names = list(dict.fromkeys(k.split(",")[0] for k in r["table"]))
    for K in (5, 10):
        print(f"\n{K} points{'':<8}" + "".join(f"{q:>14}" for q in ("0 steps", "1 step", "10 steps", "100 steps")) + "   10 steps, interval")
        for n in names:
            if n.endswith("solved"):
                print(f"{n:<16}{np.mean(r['table'][f'{n},{K}']['runs']):>14.4f}   (no steps)")
                continue
            row = [r["table"].get(f"{n},{K},{q}") for q in STEPS]
            lo, hi = interval(row[2]["runs"])
            print(f"{n:<16}" + "".join(f"{np.mean(v['runs']):>10.4f} c{v['capped']:<2}" if v else f"{'-':>14}" for v in row) + f"   [{lo:.4f}, {hi:.4f}]")
    print("\nDIFFERENCES: mean [over runs] [over tasks]")
    for k, d in r["difference"].items():
        print(f"{k:<34}{d['mean']:>9.4f}  " + "  ".join("[{:.4f}, {:.4f}]".format(*d[q]) for q in ("over runs", "over tasks")))
    print("\nOUTSIDE: 200 fresh tasks each, five runs, every setting chosen inside the family")
    for k, row in json.load(open("outside.json")).items():
        print(k, "|", "; ".join(f"{n} {np.mean(v['runs']):.4f}" for n, v in row.items()))
    print("\nREADING the code of two, ten points: share of the variation explained by a straight-line rule, median (lowest to highest) of ten runs")
    for k, v in json.load(open("reading.json")).items():
        v = np.array(v)
        print(f"{k:<44}" + "   ".join(f"{np.median(c):.2f} ({c.min():.2f} to {c.max():.2f})" for c in v.T))
    c = json.load(open("dials.json"))
    print(f"\nFIRST DIAL of two training runs, correlation over the test tasks, {len(c)} pairs: {min(c):.2f} to {max(c):.2f}")


if __name__ == "__main__":
    {"settings": settings, "final": final, "outside": outside, "read": read, "show": show}[sys.argv[1]]()
    if sys.argv[1] != "show":
        print(f"{sys.argv[1]}  {time.process_time():.0f} s of processor time")
