"""Eight generated actions, and what each kind of model can see.
Usage: actions.py giveaways | actions.py score"""
import json
import sys
from pathlib import Path

import numpy as np
from sklearn.ensemble import ExtraTreesClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

from figures import OTHER_SIDE, body, proportions

ACTIONS = ["arms out", "hands on hips", "wave", "hold a hand up", "squat down", "stand up",
           "circle, up on the outside", "circle, down on the outside"]
PAIRS = ["one frame", "wave/hold", "squat/stand", "circles"]
FRAMES, LEVELS, HERE = 15, [0, .05, .10, .20, .30], Path(__file__).parent


def performer(rng):
    return proportions(rng), rng.uniform(.45, .75)  # own proportions, own tempo


def clip(action, who, rng):
    """15 frames of 13 joints, without noise. Built so that the pairs need different evidence."""
    prop, tempo = who
    t, side, facing = np.arange(FRAMES), rng.integers(2), rng.choice([-1, 1])
    arms, legs, sink = np.zeros((FRAMES, 2, 2)), np.zeros((FRAMES, 2, 2)), np.zeros(FRAMES)
    rest = rng.uniform(.05, .3)
    for i in (0, 1):
        arms[:, i], legs[:, i] = [rest, rest - .05], rng.uniform(.05, .2)
    speed, phase = tempo * rng.uniform(.8, 1.2), rng.uniform(0, 2 * np.pi)
    if action == 0:
        for i in (0, 1):
            arms[:, i] = rng.uniform(1.4, 1.7)
    elif action == 1:
        for i in (0, 1):
            a = rng.uniform(.8, 1.0)
            arms[:, i] = [a, -a - .1]
    elif action in (2, 3):  # the held hand stands where a waving hand might be at any moment
        swing = phase + (speed * (t - 7) if action == 2 else 0)
        arms[:, side, 0] = rng.uniform(1.7, 2.0)
        arms[:, side, 1] = np.pi - .2 + rng.uniform(.4, .6) * np.sin(swing)
    elif action in (4, 5):  # standing up is squatting down played backwards
        down = 1 / (1 + np.exp(-(t - 7 - rng.uniform(-2, 2)) * speed * 1.2))
        down = down if action == 4 else down[::-1]
        for i in (0, 1):
            legs[:, i, 0], legs[:, i, 1] = .12 + 1.25 * down, .12 - .12 * down
        sink = .7 * down
    else:  # the circle starts anywhere
        arms[:, side] = (phase + (1 if action == 6 else -1) * speed * (t - 7))[:, None]
    p = np.stack([body(arms[k], legs[k], prop, facing) for k in t])
    p[..., 1] += sink[:, None]
    p -= (p[:, 7] + p[:, 8]).mean(0) / 2  # place and size are drawn last, without looking at the action
    return p * rng.uniform(18, 30) + rng.uniform(40, 60, 2)


def make_clips(seed, people, repeats=4, people_seed=None):
    rng, cast = np.random.default_rng(seed), np.random.default_rng(people_seed or seed + 5000)
    crew, rows = [performer(cast) for _ in range(people)], []
    for person in range(people):
        for action in range(8):
            rows += [(clip(action, crew[person], rng), action, person) for _ in range(repeats)]
    order = rng.permutation(len(rows))
    return tuple(np.array(v) for v in zip(*(rows[i] for i in order)))


def hip_and_torso(x):
    hip = (x[:, :, 7] + x[:, :, 8]) / 2
    return hip, np.linalg.norm((x[:, :, 1] + x[:, :, 2]) / 2 - hip, axis=-1)


def shake(x, level, seed):
    """noise on every joint in every frame; `level` is a share of the clip's torso length"""
    size = np.broadcast_to(level, len(x)) * hip_and_torso(x)[1].mean(1)
    return x + np.random.default_rng(seed).normal(size=x.shape) * size[:, None, None, None]


def prepare(x):
    """one shift and one scale for the whole clip"""
    hip, torso = hip_and_torso(x)
    return (x - hip.mean(1)[:, None, None]) / torso.mean(1)[:, None, None, None]


def mirror(x):
    return (x * [-1, 1])[:, :, OTHER_SIDE]


def one_frame(x, k=7):
    return x[:, k].reshape(len(x), -1)


def any_order(x):
    return np.concatenate([v.reshape(len(x), -1) for v in (x.mean(1), x.std(1), np.sort(x, 1))], 1)


def hand_made(x):
    """any-order numbers, end minus start, and the area each joint's path sweeps (sign: up on the outside or not)"""
    d = x - x.mean(1, keepdims=True)
    area = (d[:, :-1, :, 0] * d[:, 1:, :, 1] - d[:, :-1, :, 1] * d[:, 1:, :, 0]).sum(1)
    left_is_right_of = np.sign(x[:, :, 1, 0].mean(1) - x[:, :, 2, 0].mean(1))[:, None]
    outside = np.array([1 if j % 2 else -1 for j in range(13)])
    ends = (x[:, -3:].mean(1) - x[:, :3].mean(1)).reshape(len(x), -1)
    return np.concatenate([any_order(x), ends, area * left_is_right_of * outside], 1)


INPUTS = {"one frame": one_frame, "any order": any_order, "hand-made, in order": hand_made}


def candidates():
    return {"SVM C=1": make_pipeline(StandardScaler(), SVC(C=1)), "SVM C=10": make_pipeline(StandardScaler(), SVC(C=10)),
            "300 trees": ExtraTreesClassifier(300, random_state=0, n_jobs=4)}


def network(width, seed):
    import torch.nn as nn, torch
    torch.manual_seed(seed)
    layer = lambda i: [nn.Conv1d(i, 64, width, padding=width // 2), nn.BatchNorm1d(64), nn.ReLU()]
    return nn.ModuleDict({"time": nn.Sequential(*layer(26), *layer(64), *layer(64)), "out": nn.Linear(64, 8)})


def run(net, x):
    return net["out"](net["time"](x).mean(-1))  # filters along time, then the mean over the 15 frames


def as_input(x):
    import torch
    return torch.as_tensor(x.reshape(len(x), FRAMES, 26).transpose(0, 2, 1).copy()).float()


def train(width, seed, x, y):
    import torch
    net, order = network(width, seed), np.random.default_rng(seed)
    optimiser, x, y = torch.optim.Adam(net.parameters(), 1e-3), as_input(x), torch.as_tensor(y)
    for _ in range(60):
        for rows in np.array_split(order.permutation(len(x)), len(x) // 64):
            value = torch.nn.functional.cross_entropy(run(net, x[rows]), y[rows])
            optimiser.zero_grad(); value.backward(); optimiser.step()
    return net.eval()


def choose(net, x):
    import torch
    with torch.no_grad():
        return run(net, as_input(x)).argmax(1).numpy()


def by_pair(ok, y):
    return [ok.mean()] + [ok[y // 2 == k].mean() for k in range(4)]


def show(name, ok, y):
    print(f"{name:34s}" + "".join(f"{v:12.3f}" for v in by_pair(ok, y)), flush=True)


HEAD = f"{'':34s}" + "".join(f"{v:>12s}" for v in ["all"] + PAIRS)
CEILING = "built into the clips (clean positions): on average, one middle frame at most .625, any order at most .750"


def training_data():
    x, y, who = make_clips(201, 60)
    x = shake(x, np.random.default_rng(301).uniform(0, .30, len(x)), 302)
    vx, vy, _ = make_clips(202, 20)
    vx = shake(vx, np.random.default_rng(303).uniform(0, .30, len(vx)), 304)
    x = prepare(x)
    return np.concatenate([x, mirror(x)]), np.r_[y, y], prepare(vx), vy


def giveaways():
    x, y, who = make_clips(1201, 60)  # own seeds: the test clips are not touched here
    t, ty, _ = make_clips(1203, 40)
    print(f"{len(x)} training and {len(t)} other clips, clean. {CEILING}\n{HEAD}")
    trees = lambda: ExtraTreesClassifier(300, random_state=0, n_jobs=4)
    test = lambda name, f: show(name, trees().fit(f(x), y).predict(f(t)) == ty, ty)
    level = lambda v: np.random.default_rng(len(v)).uniform(0, .3, len(v))
    moved = lambda v: np.linalg.norm(np.diff(prepare(v), axis=1), axis=-1).sum(1)
    box = lambda v: prepare(v).max((1, 2)) - prepare(v).min((1, 2))
    test("hip place and torso, clip mean", lambda v: np.c_[hip_and_torso(v)[0].mean(1), hip_and_torso(v)[1].mean(1)])
    test("hip place and torso, frame 0", lambda v: np.c_[hip_and_torso(v)[0][:, 0], hip_and_torso(v)[1][:, 0]])
    test("place in the file", lambda v: (np.arange(len(v)) / len(v))[:, None])
    test("noise level", lambda v: level(v)[:, None])
    test("movement of all joints together", lambda v: moved(v).sum(1, keepdims=True))
    test("width and height of the clip's box", box)
    for k in (0, 7, 14):
        test(f"frame {k} alone", lambda v: one_frame(prepare(v), k))
    test("any order", lambda v: any_order(prepare(v)))
    seen, sy, _ = make_clips(1204, 60, people_seed=1201 + 5000)
    for name, v, vy in (("frame 7, performers seen before", seen, sy), ("frame 7, new performers", t, ty)):
        show(name, trees().fit(one_frame(prepare(x)), y).predict(one_frame(prepare(v))) == vy, vy)
    from scipy.stats import ks_2samp
    rng, crew = np.random.default_rng(7), performer(np.random.default_rng(8))
    many = {a: np.array([clip(a, crew, rng) for _ in range(3000)]) for a in (2, 3)}
    lift = {a: np.where(many[a][:, :, 5, 1] < many[a][:, :, 6, 1], *(  # height of the raised wrist above its elbow, in torso lengths
        (many[a][:, :, 3 + s, 1] - many[a][:, :, 5 + s, 1]) / hip_and_torso(many[a])[1] for s in (0, 1))) for a in (2, 3)}
    print("raised hand, 3000 waving and 3000 holding clips: largest gap between the two spreads, by frame",
          [round(float(ks_2samp(lift[2][:, k], lift[3][:, k]).statistic), 3) for k in (0, 3, 7, 11, 14)])


def fit_all():
    x, y, vx, vy = training_data()
    models = {}
    for name, f in INPUTS.items():
        scores = {k: (m.fit(f(x), y).predict(f(vx)) == vy).mean() for k, m in candidates().items()}
        best = max(scores, key=scores.get)
        print(f"{name}: validation", {k: round(float(v), 3) for k, v in scores.items()}, "->", best, flush=True)
        model = candidates()[best].fit(f(x), y)
        models[name] = lambda v, m=model, f=f: m.predict(f(v))
    for name, width in (("network, in order", 5), ("its order-blind twin", 1)):
        for seed in range(3):
            net = train(width, seed, x, y)
            models[f"{name}, seed {seed}"] = lambda v, n=net: choose(n, v)
            print(f"{name}, seed {seed}: validation {(choose(net, vx) == vy).mean():.3f},",
                  sum(p.numel() for p in net.parameters()), "weights", flush=True)
    return models


def interval(a, b, who, rng):
    """95% interval of the difference in share correct, resampling performers"""
    per = np.array([(a[who == w].astype(float) - b[who == w]).mean() for w in np.unique(who)])
    low, high = np.percentile(per[rng.integers(0, len(per), (4000, len(per)))].mean(1), [2.5, 97.5])
    return f"{per.mean():+.3f} [{low:+.3f}, {high:+.3f}]"


def score():
    models = fit_all()
    clean, y, who = make_clips(203, 40)
    saved = {"action": y.tolist(), "performer": who.tolist(), "answers": {}}
    rng = np.random.default_rng(9)
    for k, level in enumerate(LEVELS):
        x = prepare(shake(clean, level, 400 + k))
        got = {name: m(x) for name, m in models.items()}
        saved["answers"][str(level)] = {n: g.tolist() for n, g in got.items()}
        print(f"\nnoise {level:.0%} of torso length, {len(y)} test clips, 40 new performers\n{HEAD}")
        for name, g in got.items():
            show(name, g == y, y)
        for other in ("its order-blind twin, seed {}", "hand-made, in order"):
            for pair in range(4):
                m = y // 2 == pair
                print(f"  in-order network minus {other.format('n')[:22]:22s} {PAIRS[pair]:12s}",
                      *(interval((got[f'network, in order, seed {s}'] == y)[m], (got[other.format(s)] == y)[m], who[m], rng) for s in range(3)))
    print("\n" + CEILING)
    x = prepare(shake(clean, .10, 402))  # for the page: the first two test clips of each action, 10% noise
    rows = np.concatenate([np.flatnonzero(y == a)[:2] for a in range(8)])
    page = {"action": y[rows].tolist(), "joints": x[rows].round(2).tolist(),
            "answers": {n: [saved["answers"]["0.1"][n][i] for i in rows] for n in models}}
    (HERE / "action-clips.json").write_text(json.dumps(page, separators=(",", ":")))
    (HERE / "action_answers.json").write_text(json.dumps(saved, separators=(",", ":")))


if __name__ == "__main__":
    todo = {"giveaways": giveaways, "score": score}
    if len(sys.argv) != 2 or sys.argv[1] not in todo:
        sys.exit(__doc__)
    import torch
    torch.set_num_threads(4)
    todo[sys.argv[1]]()
