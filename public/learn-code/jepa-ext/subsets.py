"""Lab 1's data: plan with every choice of numbers a person could write down, from trolley, claw and lamp.

The numbers are read straight from the cells (no learned encoder): trolley place and claw place
as in the hand-made pair, and the lamp's brightness from its four cells. Each kept number is
divided by its spread in recorded play, so that each counts alike in the distance to the goal
(as the guard makes the learned description's numbers count alike). The forecaster is fitted by
least squares on the same 400 recorded plays as everything else; the search is the same.
100 plays on seed 9101, in both halls. Writes runs/subsets.json.
usage: python subsets.py
"""
import json, time, itertools
import claw, describe, plan
import numpy as np

NAMES = ("trolley", "claw", "lamp")


def numbers(f):
    lamp = f[..., :4] @ claw.LAMP_W / (claw.LAMP_AMP * claw.LAMP_W @ claw.LAMP_W)
    return np.concatenate([claw.hand(f), lamp[..., None]], -1)


def hall(seed, sigma, E=100):
    T = claw.TIMER; rng = np.random.default_rng(seed); drift = claw.DRIFT["between"]
    F, U, S, L = claw.play(400, 30, sigma, rng, drift); Fv, Uv, Sv, Lv = claw.play(200, 30, sigma, rng, drift)
    N, Nv = numbers(F), numbers(Fv); spread = N.reshape(-1, 3).std(0)
    er = np.random.default_rng(seed + 6000)
    before, s0, g = claw.starts(E, er)
    lamp = er.uniform(0.2, 0.8, E) + np.concatenate([np.zeros((1, E)), np.cumsum(drift * er.standard_normal((T + 1, E)), 0)])
    gusts = sigma * er.standard_normal((T, E))
    noise = er.standard_normal((T, plan.N_ROUND, E, plan.N_TRY, T)).astype(np.float32)
    goal = numbers(claw.cells(g, g, er.uniform(0.2, 0.8, E), er))
    rows = {}
    for r in range(1, 4):
        for keep in itertools.combinations(range(3), r):
            k = list(keep); Z, Zv = N[..., k] / spread[k], Nv[..., k] / spread[k]; zg = goal[:, k] / spread[k]
            md = describe.fit_forecaster(Z, U)
            pol = plan.planner(lambda f, s, k=k: numbers(f)[..., k] / spread[k], md, lambda z: ((z - zg[:, None]) ** 2).sum(-1), noise)
            gr = np.random.default_rng(seed + 9002); s = s0.copy()
            fb = claw.cells(before[:, 0], before[:, 0] + before[:, 2], lamp[0], gr)
            fn = claw.cells(s[:, 0], s[:, 0] + s[:, 2], lamp[1], gr); last = None; path = [[s[0, 0], s[0, 0] + s[0, 2]]]
            for t in range(T):
                u, p = pol(t, fb, fn, s); last = p
                s = s @ claw.A.T + np.clip(u, -1, 1)[:, None] * claw.B + gusts[t][:, None] * claw.GUST
                fb, fn = fn, claw.cells(s[:, 0], s[:, 0] + s[:, 2], lamp[t + 2], gr)
                path.append([s[0, 0], s[0, 0] + s[0, 2]])
            miss = s[:, 0] + s[:, 2] - g; seen = ((numbers(fn)[:, k] / spread[k] - zg) ** 2).sum(-1)
            claw_read = describe.readout(Z, S[..., 2], Zv, Sv[..., 2])
            name = "+".join(NAMES[i] for i in k)
            rows[name] = dict(rms=float(np.sqrt((miss ** 2).mean())), grabs=float((np.abs(miss) < 0.75).mean()),
                              one_step=float(describe.ahead(md, Zv, Uv, 1).mean()), ten_steps=float(describe.ahead(md, Zv, Uv, 10).mean()),
                              claw_readout=float(claw_read), promised=float(last.mean()), seen=float(seen.mean()),
                              play0=dict(goal=float(g[0]), path=np.round(path, 4).tolist(), miss=float(miss[0])))
            print(f"  {name:<20s} rms miss {rows[name]['rms']:.3f}  grabs {rows[name]['grabs']:.2f}  unexplained 1 step {rows[name]['one_step']:.5f}"
                  f"  10 steps {rows[name]['ten_steps']:.5f}  claw readout {claw_read:.3f}  promised {rows[name]['promised']:.4f}  seen {rows[name]['seen']:.4f}")
    return rows


if __name__ == "__main__":
    t0 = time.process_time(); out = {}
    for name, sigma in (("draught", 0.08), ("calm", 0.0)):
        print(f"seed 9101, {name}, 100 plays")
        out[name] = hall(9101, sigma)
    json.dump(out, open("runs/subsets.json", "w"))
    print(f"processor seconds {time.process_time() - t0:.1f}")
