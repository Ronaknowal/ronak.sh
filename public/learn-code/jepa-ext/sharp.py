"""Control: the same machine seen as a sharp picture instead of twelve cells (an earlier form of the world).

Three bands of 24 pixels (a chain of lamps, the trolley, the claw), each thing a bright blob of
width 1, camera grain 0.01; the machine's equations, timer and search are the lesson's. Draughty
hall, 100 plays a seed. Arms: true simulator; a person's two numbers (centre of brightness of the
trolley band and of the claw band); the straight-line learner of describe.py at sizes 2 to 4, a
local search from 4 random starts each (an exhaustive search is impossible with this many
directions), the start with the lowest loss used for planning; a straight line on the pixels.
usage: python sharp.py SEED [SEED ...]       writes runs/sharp.json
"""
import sys, json, os, time
import claw, describe, plan
import numpy as np

WIDTH, BLOB, GRAIN, LAMP_STEP = 24, 1.0, 0.01, 2 * np.pi / 7


def render(x, q, ph, rng=None):
    i = np.arange(WIDTH)
    lamps = 0.5 + 0.5 * np.sin(ph[..., None] + (i // (WIDTH // 4)) * (np.pi / 2))
    f = np.concatenate([lamps, np.exp(-(i - x[..., None]) ** 2 / (2 * BLOB ** 2)), np.exp(-(i - q[..., None]) ** 2 / (2 * BLOB ** 2))], -1)
    return f if rng is None else f + GRAIN * rng.standard_normal(f.shape)


def play(n, steps, sigma, rng):
    s = np.zeros((n, 4)); s[:, 0] = rng.uniform(claw.LO, claw.HI, n)
    s[:, 2] = 0.3 * rng.standard_normal(n); s[:, 3] = 0.1 * rng.standard_normal(n)
    ph = rng.uniform(0, 2 * np.pi, n); u = rng.uniform(-1, 1, n); hold = rng.integers(1, 6, n); S, U, P = [s], [], [ph]
    for _ in range(steps):
        new = hold <= 0
        u = np.where(new, rng.uniform(-1, 1, n), u); hold = np.where(new, rng.integers(1, 6, n), hold) - 1
        u = np.where(s[:, 0] > claw.HI + 0.5, -np.abs(u), u); u = np.where(s[:, 0] < claw.LO - 0.5, np.abs(u), u)
        s = s @ claw.A.T + u[:, None] * claw.B + (sigma * rng.standard_normal(n))[:, None] * claw.GUST; ph = ph + LAMP_STEP
        S.append(s); U.append(u); P.append(ph)
    S, U, P = np.stack(S, 1), np.stack(U, 1), np.stack(P, 1)
    return render(S[..., 0], S[..., 0] + S[..., 2], P, rng), U, S


def centroid(band):
    j = band.argmax(-1); i = np.arange(WIDTH)
    w = np.where(np.abs(i - j[..., None]) <= 3, np.clip(band, 0, None), 0.0)
    return (w * i).sum(-1) / w.sum(-1)


def hand(f):
    return np.stack([centroid(f[..., WIDTH:2 * WIDTH]), centroid(f[..., 2 * WIDTH:])], -1)


def one(seed, sigma=0.08, E=100):
    T = claw.TIMER; rng = np.random.default_rng(seed + 300)
    F, U, S = play(400, 30, sigma, rng); Fv, Uv, Sv = play(200, 30, sigma, rng)
    er = np.random.default_rng(seed + 7000); before, s0, g = claw.starts(E, er)
    ph = er.uniform(0, 2 * np.pi, E); gusts = sigma * er.standard_normal((T, E))
    noise = er.standard_normal((T, plan.N_ROUND, E, plan.N_TRY, T)).astype(np.float32)
    goal = render(g, g, er.uniform(0, 2 * np.pi, E), er)

    def run(policy):
        gr = np.random.default_rng(seed + 9003); s = s0.copy()
        fb = render(before[:, 0], before[:, 0] + before[:, 2], ph - LAMP_STEP, gr); fn = render(s[:, 0], s[:, 0] + s[:, 2], ph, gr)
        for t in range(T):
            u, _ = policy(t, fb, fn, s)
            s = s @ claw.A.T + np.clip(u, -1, 1)[:, None] * claw.B + gusts[t][:, None] * claw.GUST
            fb, fn = fn, render(s[:, 0], s[:, 0] + s[:, 2], ph + (t + 1) * LAMP_STEP, gr)
        miss = s[:, 0] + s[:, 2] - g
        return dict(rms=float(np.sqrt((miss ** 2).mean())), grabs=float((np.abs(miss) < 0.75).mean()))

    out = dict(seed=seed, arms={})
    out["arms"]["true simulator"] = run(plan.planner(lambda f, s: s, (claw.A, np.zeros((4, 4)), claw.B, np.zeros(4)),
                                                     lambda z: (z @ claw.CLAW - g[:, None]) ** 2, noise))
    H, gh = hand(F), hand(goal); mh = describe.fit_forecaster(H, U)
    out["arms"]["a person's two numbers"] = run(plan.planner(lambda f, s: hand(f), mh, lambda z: ((z - gh[:, None]) ** 2).sum(-1), noise))
    wh = describe.Whitener(F, GRAIN); Y, Yv = wh(F), wh(Fv); out["directions"] = int(Y.shape[-1])
    mo = describe.Moments(Y, U); yg = wh(goal)
    for k in (2, 3, 4):
        ends = [mo.descend(k, np.random.default_rng(seed * 100 + k * 10 + i), steps=250) for i in range(4)]
        loss, Q = min(ends, key=lambda e: e[0]); md = describe.fit_forecaster(Y @ Q, U); zg = yg @ Q
        r = run(plan.planner(lambda f, s, Q=Q: wh(f) @ Q, md, lambda z, zg=zg: ((z - zg[:, None]) ** 2).sum(-1), noise))
        r.update(loss=loss, losses=[e[0] for e in ends], claw_offset_readout=describe.readout(Y @ Q, S[..., 2], Yv @ Q, Sv[..., 2]),
                 trolley_readout=describe.readout(Y @ Q, S[..., 0], Yv @ Q, Sv[..., 0]), ten_steps=float(describe.ahead(md, Yv @ Q, Uv, 10).mean()))
        out["arms"][f"learned, size {k}"] = r
    centre = F.reshape(-1, F.shape[-1]).mean(0); mp = describe.fit_forecaster(F - centre, U, 1e-8); gp = goal - centre
    out["arms"]["straight line on the pixels"] = run(plan.planner(lambda f, s: f - centre, mp, lambda z: ((z - gp[:, None]) ** 2).sum(-1), noise))
    out["arms"]["joystick untouched"] = run(lambda t, a, b, s: (np.zeros(E), None))
    return out


if __name__ == "__main__":
    t0 = time.process_time(); path = "runs/sharp.json"
    data = json.load(open(path)) if os.path.exists(path) else {}
    for seed in (int(s) for s in sys.argv[1:]):
        r = one(seed); data[str(seed)] = r
        json.dump(data, open(path + ".tmp", "w")); os.replace(path + ".tmp", path)
        print(f"seed {seed}, draught, sharp picture ({r['directions']} whitened directions), 100 plays")
        for n, v in r["arms"].items():
            extra = f"  loss {v['loss']:.5f}  claw offset readout {v['claw_offset_readout']:.3f}  10 steps ahead {v['ten_steps']:.3f}" if "loss" in v else ""
            print(f"  {n:<30s} rms miss {v['rms']:.3f}  grabs {v['grabs']:.2f}{extra}")
        print(f"  processor seconds so far {time.process_time() - t0:.1f}")
