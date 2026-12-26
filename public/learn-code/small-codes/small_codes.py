"""Adapt a few numbers instead of all weights, on the sine tasks.

A task owns a code z of d numbers. Everything else is shared by all tasks.

  code<d>   z @ C is added to the 40 biases of the first layer; the wiring C is learned (CAVIA)
  fixed<d>  the same, but C keeps its random start
  free      the 40 biases themselves are adapted, from a learned start (C is the unit table)
  last<d>   z @ C is added to the 40 weights and the bias of the last layer; C is learned
  guess<d>  like last<d>, but a small network reads the examples and writes the first z

Shapes as in sine_tasks.py: many runs share one tensor and never mix.
Use: python small_codes.py ARM OUTER_STEP INNER_STEP OUTER_STEPS FIRST_SEED SEEDS
"""
import math
import os
import re
import sys
import time

for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
import torch
import sine_tasks as st

torch.set_num_threads(1)
KIND = re.compile(r"(code|fixed|free|last|guess)(\d*)$")


def parse(arm):
    kind, d = KIND.match(arm).groups()
    return kind, 40 if kind == "free" else int(d)


def build(arm, seeds):
    """Shared weights, wiring C (runs, 1, d, out) and the reader of the examples."""
    kind, d = parse(arm)
    theta = st.init_params(seeds)

    def draw(key, shape, size):
        return st.tensor(np.stack([np.random.default_rng([key, s]).uniform(-1, 1, shape) / size for s in seeds]))
    if kind == "free":
        C = torch.eye(40).expand(len(seeds), 1, 40, 40).clone()
    elif kind in ("code", "fixed"):
        C = draw(78, (1, d, 40), math.sqrt(1 + d))
    else:
        C = draw(81, (1, d, 41), math.sqrt(40 * d))
    C.requires_grad_(kind not in ("free", "fixed"))
    reader = []
    if kind == "guess":
        rngs = [np.random.default_rng([80, s]) for s in seeds]
        reader = [st.tensor(np.stack([g.uniform(-1, 1, (1, i, o)) / math.sqrt(i) for g in rngs])).requires_grad_()
                  for i, o in ((3, 32), (32, 32), (64, 32), (32, d))]
    return {"arm": arm, "theta": theta, "C": C, "reader": reader}


def first_code(m, x, y):
    """Zero, or what the reader makes of the examples (every ordered pair of points, then the mean)."""
    (runs, tasks, n), (kind, d) = x.shape[:3], parse(m["arm"])
    if kind != "guess":
        return torch.zeros(runs, tasks, 1, d)
    A, B, E, F = m["reader"]
    h = torch.relu(torch.cat([x, y, torch.ones_like(x)], -1) @ A) @ B
    one = h[:, :, None].expand(runs, tasks, n, n, 32).reshape(runs, tasks, n * n, 32)
    other = h[:, :, :, None].expand(runs, tasks, n, n, 32).reshape(runs, tasks, n * n, 32)
    return (torch.relu(torch.cat([other, one], -1) @ E) @ F).mean(2, keepdim=True)


def predict(m, z, x):
    """All tasks go through the same weights in one batch; only z differs."""
    runs, tasks, n, _ = x.shape
    W1, b1, W2, b2, W3, b3 = [p[:, 0] for p in m["theta"]]
    flat = x.reshape(runs, tasks * n, 1)
    if parse(m["arm"])[0] in ("last", "guess"):
        h = torch.relu(torch.baddbmm(b2, torch.relu(flat * W1 + b1), W2))
        curves = torch.bmm(torch.cat([h, torch.ones_like(h[..., :1])], -1), m["C"][:, 0].mT)   # d learned curves
        return (torch.bmm(h, W3) + b3).view(runs, tasks, n, 1) + (curves.view(runs, tasks, n, -1) * z).sum(-1, keepdim=True)
    shift = (z @ m["C"]).expand(runs, tasks, n, 40).reshape(runs, tasks * n, 40)
    h = torch.relu(flat * W1 + b1 + shift)
    return torch.baddbmm(b3, torch.relu(torch.baddbmm(b2, h, W2)), W3).view(runs, tasks, n, 1)


def full_weights(m, z):
    """The same network written out: every task gets its own complete set of weights."""
    phi = st.spread(m["theta"], z.shape[1])
    v = z @ m["C"]
    if parse(m["arm"])[0] in ("last", "guess"):
        phi[4], phi[5] = phi[4] + v[..., :40].mT, phi[5] + v[..., 40:]
    else:
        phi[1] = phi[1] + v
    return phi


def inner_steps(m, x, y, alpha, steps, z=None, training=False):
    """Plain gradient steps on the code alone."""
    if z is None:
        z = first_code(m, x, y)
    for _ in range(steps):
        z = z if z.requires_grad else z.requires_grad_()
        loss = ((predict(m, z, x) - y) ** 2).mean((-1, -2)).sum()
        slope, = torch.autograd.grad(loss, z, create_graph=training)
        z = z - alpha * slope
        z = z if training else z.detach()
    return z


def train(arm, seeds, outer, alpha, steps):
    m = build(arm, seeds)
    leaves = [p for p in m["theta"] + [m["C"]] + m["reader"] if p.requires_grad]
    adam, rngs = torch.optim.Adam(leaves, lr=outer), [np.random.default_rng([55, s]) for s in seeds]
    for _ in range(steps):
        batch = []
        for r in rngs:                                  # 25 past tasks, 10 + 10 points
            A, b = st.sample_tasks(r, (25,))
            batch.append(st.sample_points(r, A, b, 20))
        x, y = (st.tensor(np.stack(v)) for v in zip(*batch))
        z = inner_steps(m, x[:, :, :10], y[:, :, :10], alpha, 1, training=True)
        loss = ((predict(m, z, x[:, :, 10:]) - y[:, :, 10:]) ** 2).mean((-1, -2))
        adam.zero_grad()
        loss.mean(1).sum().backward()
        adam.step()
    return frozen(m)


def frozen(m):
    return {"arm": m["arm"], "theta": [p.detach() for p in m["theta"]], "C": m["C"].detach(),
            "reader": [p.detach() for p in m["reader"]]}


def evaluate(m, tasks, alpha, steps_list):
    """Error of each run and task after each number of steps: (runs, steps, tasks)."""
    runs = m["C"].shape[0]
    xs, ys, xq = (st.tensor(tasks[k])[None].expand(runs, -1, -1, -1) for k in ("xs", "ys", "xq"))
    z, done, rows = None, 0, []
    for s in steps_list:
        z, done = inner_steps(m, xs, ys, alpha, s - done, z).detach(), s
        with torch.no_grad():
            rows.append(st.curve_errors(predict(m, z, xq)[..., 0].numpy(), tasks))
    return np.stack(rows, 1)


def path(arm, outer, alpha, steps, first, n):
    return f"runs/{arm}_o{outer:g}_a{alpha:g}_n{steps}_s{first}-{first + n - 1}.npz"


def save(m, file):
    parts = {f"theta{i}": p.numpy() for i, p in enumerate(m["theta"])}
    parts |= {f"reader{i}": p.numpy() for i, p in enumerate(m["reader"])}
    np.savez(file + ".tmp.npz", arm=m["arm"], C=m["C"].numpy(), **parts)
    os.replace(file + ".tmp.npz", file)


def load(*files):
    """One or several files of the same arm, runs put together."""
    f = [np.load(name) for name in files]

    def get(key):
        return torch.as_tensor(np.concatenate([p[key] for p in f]))
    return {"arm": str(f[0]["arm"]), "theta": [get(f"theta{i}") for i in range(6)], "C": get("C"),
            "reader": [get(k) for k in sorted(f[0].files) if k.startswith("reader")]}


if __name__ == "__main__":
    arm, outer, alpha, steps, first, n = sys.argv[1], *map(float, sys.argv[2:4]), *map(int, sys.argv[4:7])
    file = path(arm, outer, alpha, steps, first, n)
    if os.path.exists(file):
        sys.exit("already there: " + file)
    start = time.process_time()
    save(train(arm, range(first, first + n), outer, alpha, steps), file)
    print(f"{file}  {time.process_time() - start:.0f} s of processor time", flush=True)
