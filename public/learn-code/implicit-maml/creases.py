"""Does a pulled walk come to rest at a smooth place? And is the formula right there?
30 validation tasks with 10 examples, several starts of each kind, 4,000 steps whose size is halved every 500.

python creases.py          prints the saved answers
python creases.py run KIND computes and saves them (KIND: relu-untrained, tanh-untrained, relu-trained)"""
import json, sys, time
import numpy as np
import torch
import sine_net as net
import sine_tasks as st

N, SIZE, LIMIT, HAIR = 30, 0.005, 1e-3, 1e-3
PULLS = (3., 10.)
STARTS = {"relu-untrained": 5, "tanh-untrained": 2, "relu-trained": 5}
MOVED = ("relu-untrained", "tanh-untrained")      # here the formula is compared with starts that were really moved


def starts(kind):
    """Fresh weights 200 to 204, or the starts that MAML trained in its own lesson with seeds 100 to 104."""
    if kind.endswith("untrained"):
        return net.join([p.detach()[:, 0] for p in st.init_params(range(200, 205), dtype=torch.float64)])
    return torch.tensor(np.load("trained_starts.npy"), dtype=torch.float64)


def settle(start, x, y, pull, kind):
    phi, size = start, SIZE
    for _ in range(8):
        for _ in range(500):
            phi = phi - size * (net.slope(phi, x, y, kind)[0] + pull * (phi - start))
        size /= 2
    return phi


def run(kind):
    """All pulls, starts, tasks and moved starts are walked as one stack."""
    torch.set_num_threads(1)
    begin, how, rng = time.process_time(), kind.split("-")[0], np.random.default_rng(5)
    tasks, many = st.fixed_tasks("validation", 20), starts(kind)[:STARTS[kind]]
    cases = [(pull, s) for pull in PULLS for s in range(len(many))]
    # one direction of weights for each case; the start is moved a hair forward and back along it
    ways = torch.tensor(np.stack([rng.normal(size=net.WEIGHTS) for _ in cases]))
    ways = (ways / ways.norm(dim=1, keepdim=True)).repeat_interleave(N, 0)
    start = many[[s for _, s in cases]].repeat_interleave(N, 0)
    pull = torch.tensor([p for p, _ in cases], dtype=torch.float64).repeat_interleave(N)[:, None]
    x, y, xq, yq = (torch.tensor(tasks[k][:N, part]).repeat(len(cases), 1, 1) for part in (slice(10), slice(10, 20)) for k in ("xs", "ys"))
    hairs = (0, HAIR, -HAIR) if kind in MOVED else (0,)
    stack = lambda t: t.repeat(len(hairs), *[1] * (t.dim() - 1))
    ends = settle(torch.cat([start + h * ways for h in hairs]), stack(x), stack(y), stack(pull), how).split(len(start))
    phi = ends[0]
    g, keep = net.slope(phi, x, y, how)
    left = (g + pull * (phi - start)).norm(dim=1)
    near = torch.minimum(keep["h1"].abs().amin((1, 2)), keep["h2"].abs().amin((1, 2)))
    v = net.slope(phi, xq, yq, how)[0]
    formula, down = net.end_slope(phi, x, y, pull, v, 80, how)
    answers = dict(left=left, near=near, down=down)
    if kind in MOVED:
        answers.update(true=((ends[1] - ends[2]) * v).sum(1) / (2 * HAIR), formula=(formula * ways).sum(1))
    rows = [dict(pull=p, start=s, **{k: a[i * N:(i + 1) * N].tolist() for k, a in answers.items()}) for i, (p, s) in enumerate(cases)]
    json.dump(dict(rows=rows, seconds=round(time.process_time() - begin, 1)), open(f"creases-{kind}.json", "w"))


def report():
    print("counts out of 30 tasks, one number for each start")
    for kind in STARTS:
        rows = json.load(open(f"creases-{kind}.json"))["rows"]
        for pull in PULLS:
            mine = [{k: np.array(v) for k, v in r.items()} for r in rows if r["pull"] == pull]
            assert all(np.isfinite(r["left"]).all() for r in mine)
            high = [r["left"] > LIMIT for r in mine]
            near = np.concatenate([r["near"][h] for r, h in zip(mine, high)])
            print(f"\n{kind}, pull {pull:g}")
            print("  slope still above 0.001:     ", *[int(h.sum()) for h in high])
            if kind in MOVED:
                print("  formula off by over 10%:     ", *[int((np.abs(r["formula"] - r["true"]) > .1 * np.abs(r["true"])).sum()) for r in mine])
                print("  mean over the tasks, true:   ", *["%.3f" % r["true"].mean() for r in mine])
                print("  mean over the tasks, formula:", *["%.3f" % r["formula"].mean() for r in mine])
            print("  downward bend in the solver: ", *[int(r["down"].sum()) for r in mine])
            if len(near):
                print("  nearest crease in tasks with slope left (median): %.0e" % np.median(near))


if __name__ == "__main__":
    run(sys.argv[2]) if len(sys.argv) > 2 else report()
