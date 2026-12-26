"""One seed in one hall: every arm plays the same 200 plays with the same search, scored on the real claw.

usage: python study.py SEED SIGMA [--placement between] [--plays 200] [--out runs] [--light] [--big]
  --light : only the objective's best two-number description and the hand-made numbers (lab grid)
  --big   : also the true simulator with 256 tries and 5 rounds
Writes OUT/run_SEED_HALL_PLACEMENT.json with every play's miss for every arm.
"""
import sys, json, time
import claw, describe, plan, gate
import numpy as np


def study(seed, sigma, placement="between", plays=200, light=False, big=False, dials=None):
    t0 = time.process_time(); T = claw.TIMER; E = plays
    info, k = gate.one(seed, sigma, placement, full=not light)
    wh, Y, Yv, U, Uv, F, Fv, mo, Q2 = k["wh"], k["Y"], k["Yv"], k["U"], k["Uv"], k["F"], k["Fv"], k["mo"], k["Q"]
    targets = k["targets"]; drift = claw.DRIFT[placement]

    # ---- the plays: the same for every arm ----
    er = np.random.default_rng(seed + 5000)
    before, s0, g = claw.starts(E, er)
    lamp = er.uniform(0.2, 0.8, E) + np.concatenate([np.zeros((1, E)), np.cumsum(drift * er.standard_normal((T + 1, E)), 0)])  # steps -1 .. T
    gusts = sigma * er.standard_normal((T, E))
    noise = er.standard_normal((T, plan.N_ROUND, E, plan.N_TRY, T)).astype(np.float32)
    goal = claw.cells(g, g, er.uniform(0.2, 0.8, E), er)            # photograph of trolley and claw at rest above the toy
    ref = claw.cells(g, g, lamp[T + 1])                             # the same with the lamp as it is at the drop
    goal_drop = ref + claw.GRAIN * er.standard_normal(ref.shape)
    random_pushes = er.uniform(-1, 1, (T, E))

    def run(policy, trace=False):
        gr = np.random.default_rng(seed + 9001); s = s0.copy()
        fb = claw.cells(before[:, 0], before[:, 0] + before[:, 2], lamp[0], gr)
        fn = claw.cells(s[:, 0], s[:, 0] + s[:, 2], lamp[1], gr)
        first = last = None; tr = [np.stack([s[:3, 0], s[:3, 0] + s[:3, 2]], 1)]
        for t in range(T):
            u, p = policy(t, fb, fn, s)
            if p is not None:
                first = p if first is None else first; last = p
            s = s @ claw.A.T + np.clip(u, -1, 1)[:, None] * claw.B + gusts[t][:, None] * claw.GUST
            fb, fn = fn, claw.cells(s[:, 0], s[:, 0] + s[:, 2], lamp[t + 2], gr)
            tr.append(np.stack([s[:3, 0], s[:3, 0] + s[:3, 2]], 1))
        miss = s[:, 0] + s[:, 2] - g
        r = dict(miss=np.round(miss, 5).tolist(), rms=float(np.sqrt((miss ** 2).mean())), grabs=float((np.abs(miss) < 0.75).mean()),
                 trolley_rms=float(np.sqrt(((s[:, 0] - g) ** 2).mean())))
        if trace:
            r["trace"] = np.round(np.stack(tr), 4).tolist()
        return r, first, last, fn

    arms = {}
    true_model = (claw.A, np.zeros((4, 4)), claw.B, np.zeros(4))
    on_claw = lambda z: (z @ claw.CLAW - g[:, None]) ** 2
    H, gh = claw.hand(F), claw.hand(goal); mh = describe.fit_forecaster(H, U)
    arms["hand-made, distance to goal"] = run(plan.planner(lambda f, s: claw.hand(f), mh, lambda z: ((z - gh[:, None]) ** 2).sum(-1), noise), trace=True)[0]

    yg, yr, yd = wh(goal), wh(ref), wh(goal_drop)

    def learned(name, Q, model=None, cells_units=False, goal_y=None, trace=False):
        Z, Zv = Y @ Q, Yv @ Q
        md = describe.fit_forecaster(Z, U) if model is None else model
        zg = (yg if goal_y is None else goal_y) @ Q; zr = yr @ Q
        if cells_units:
            Bk = Q.T @ wh.back
            energy = lambda z: (((z - zg[:, None]) @ Bk) ** 2).sum(-1)
            dist = lambda z: (((z - zg) @ Bk) ** 2).sum(-1)
        else:
            energy = lambda z: ((z - zg[:, None]) ** 2).sum(-1)
            dist = lambda z: ((z - zg) ** 2).sum(-1)
        r, first, last, end = run(plan.planner(lambda f, s: wh(f) @ Q, md, energy, noise), trace=trace)
        part = dist(zr); seen = dist(wh(end) @ Q)             # the lamp's part of the distance; what the description sees afterwards
        kept, rd = describe.names(Q, Y, Yv, targets)
        r.update(keeps=kept, reads=rd, one_step=float(describe.ahead(md, Zv, Uv, 1).mean()), ten_steps=float(describe.ahead(md, Zv, Uv, 10).mean()),
                 promised_first=np.round(first - part, 5).tolist(), promised_last=np.round(last - part, 5).tolist(),
                 seen_after=np.round(seen - part, 5).tolist(), lamp_part=float(part.mean()))
        arms[name] = r
        return md

    learned("objective's best, size 2", Q2, trace=True)
    if light:
        info["arms"] = arms; info["cpu"] = time.process_time() - t0
        return info

    arms["true simulator"] = run(plan.planner(lambda f, s: s, true_model, on_claw, noise))[0]
    if big:
        class Lazy:                           # the larger search's random numbers, made one step at a time (memory)
            shape = (T, 5, E, 256, T)
            def __getitem__(self, t):
                return np.random.default_rng([seed + 77, t]).standard_normal((5, E, 256, T)).astype(np.float32)
        nb = Lazy()
        arms["true simulator, 256 tries x 5 rounds"] = run(plan.planner(lambda f, s: s, true_model, on_claw, nb, n_keep=32))[0]
    arms["hand-made, cost on the claw"] = run(plan.planner(lambda f, s: claw.hand(f), mh, lambda z: (z[..., 1] - gh[:, None, 1]) ** 2, noise))[0]

    fl = lambda a: a.reshape(-1, a.shape[-1]); centre = fl(F).mean(0)
    for name, scale in [("raw readings, as they are", np.ones(12))] + ([("raw readings, each cell scaled to spread 1", fl(F).std(0))] if sigma > 0 else []):
        Rz, Rv = (F - centre) / scale, (Fv - centre) / scale; err = {}
        for ridge in (0.0, 1e-12, 1e-10, 1e-8, 1e-6, 1e-4):
            err[ridge] = float(describe.ahead(describe.fit_forecaster(Rz, U, ridge), Rv, Uv, 10)[4:].mean())
        rb = min(err, key=err.get); mr = describe.fit_forecaster(Rz, U, rb); gz = (goal - centre) / scale
        arms[name] = run(plan.planner(lambda f, s: (f - centre) / scale, mr, lambda z: ((z - gz[:, None]) ** 2).sum(-1), noise))[0]
        arms[name].update(ridge=rb, ten_step_error={str(a): b for a, b in err.items()})

    Q1, loss1, n1, _ = mo.exhaustive(1, step=2.0, keep=6)
    info["size1"] = dict(loss=loss1); learned("objective's best, size 1", Q1)
    mo0 = describe.Moments(Y, U, with_push=False); Q0, loss0, n0, _ = mo0.exhaustive(2, step=2.0, keep=6)
    info["without_push"] = dict(loss=loss0, loss_with_push_same=float(mo.loss(Q0)))
    learned("size 2, encoder chosen without the push", Q0)
    learned("all whitened directions", np.eye(3))
    learned("all whitened directions, distance in the cells' units", np.eye(3), cells_units=True)

    # the local search's other ending: the best start that ends at another description
    other = [(l_, n_) for l_, n_ in k["starts"] if describe.angle(n_, k["n"]) > 2.0]
    if other:
        l_, n_ = min(other, key=lambda a: a[0]); info["other_ending"] = dict(loss=l_)
        learned("local search's other ending", mo._Q(n_, 2))

    # the lamp's row cut free (only if the description holds the lamp), and two more controls
    il = np.r_[claw.LAMP_AMP * claw.LAMP_W, np.zeros(8)] @ wh.M; a = Q2.T @ il
    if info["reads"]["lamp"] > 0.5:
        a /= np.linalg.norm(a); Qr = Q2 @ np.array([[a[0], -a[1]], [a[1], a[0]]])     # first number: the lamp
        full = describe.fit_forecaster(Y @ Qr, U)
        info["lamp_row"] = dict(on_other_now=float(full[0][0, 1]), on_other_before=float(full[1][0, 1]), on_push=float(full[2][0]), on_itself=float(full[0][0, 0] + full[1][0, 0]))
        learned("size 2, lamp row cut free", Qr, model=describe.fit_cut(Y @ Qr, U, 0))
        if sigma > 0:
            learned("size 2, distance in the cells' units", Q2, cells_units=True)
            learned("size 2, goal photographed with the lamp as at the drop", Q2, goal_y=yd)

    def reflex_policy(G):
        def policy(t, fb, fn, s):
            h1, h0 = claw.hand(fn), claw.hand(fb); d1, d0 = h1[:, 1] - h1[:, 0], h0[:, 1] - h0[:, 0]
            return G[0] * (gh[:, 1] - h1[:, 0]) - G[1] * (h1[:, 0] - h0[:, 0]) + G[2] * d1 + G[3] * (d1 - d0), None
        return policy
    arms["reflex: push towards the goal"] = run(reflex_policy([0.2, 0, 0, 0]))[0]
    if dials is not None:                     # the four dials fixed by tune_reflex.py
        arms["reflex, four dials, polished"] = run(reflex_policy(dials["draught" if sigma > 0 else "calm"]["median"]))[0]
    arms["joystick untouched"] = run(lambda t, a_, b_, s: (np.zeros(E), None))[0]
    arms["random pushes"] = run(lambda t, a_, b_, s: (random_pushes[t], None))[0]
    info["arms"] = arms; info["floor"] = claw.floor(sigma); info["cpu"] = time.process_time() - t0
    return info


if __name__ == "__main__":
    a = sys.argv; seed, sigma = int(a[1]), float(a[2])
    opt = lambda n, d: a[a.index(n) + 1] if n in a else d
    placement, plays, out = opt("--placement", "between"), int(opt("--plays", 200)), opt("--out", "runs")
    try:
        dials = json.load(open(f"{out}/reflex.json"))
    except FileNotFoundError:
        dials = None
    r = study(seed, sigma, placement, plays, "--light" in a, "--big" in a, dials)
    hall = "draught" if sigma == 0.08 else ("calm" if sigma == 0 else f"gust{sigma}")
    name = f"{out}/{'light' if '--light' in a else 'run'}_{seed}_{hall}_{placement}.json"
    json.dump(r, open(name + ".tmp", "w")); import os; os.replace(name + ".tmp", name)
    print(f"seed {seed} {hall}, lamp {placement}: best size 2 keeps {r['keeps']} (claw readout {r['reads']['claw']:.3f}), loss {r['loss']:.5f}")
    for n, v in r["arms"].items():
        print(f"  {n:<58s} rms miss {v['rms']:.3f}  grabs {v['grabs']:.2f}  trolley {v['trolley_rms']:.3f}")
    try:
        import psutil; mem = psutil.Process().memory_info(); peak = getattr(mem, "peak_wset", mem.rss) / 2 ** 20
        print(f"processor seconds {r['cpu']:.1f}; peak memory {peak:.0f} MB")
    except ImportError:
        print(f"processor seconds {r['cpu']:.1f}")
