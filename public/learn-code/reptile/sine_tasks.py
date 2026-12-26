"""The sine tasks of Finn, Abbeel and Levine (2017), as one small tested file.

A task is a curve y = A sin(x - b), A even in [0.1, 5], b even in [0, pi],
x even in [-5, 5]. A learner sees K points of a new curve (the support set)
and is scored on the rest of it (the query set).

Shapes. Many independent training runs share one tensor: a weight has shape
(runs, 1, in, out) before adaptation and (runs, tasks, in, out) after it.
Inputs have shape (runs, tasks, points, 1). Runs never mix.

Step sizes. `alpha` is one number, or a list with one entry per tensor of the
network: a number, a tensor that broadcasts to the weight (a learned step size),
or None, which leaves that tensor where it is and never asks for its slope.
"""
import math
import numpy as np
import torch

A_RANGE, B_RANGE, X_RANGE = (0.1, 5.0), (0.0, math.pi), (-5.0, 5.0)
HIDDEN = 40
GRID = np.linspace(*X_RANGE, 101)
MAX_K = 20
# Fixed task lists. Settings are chosen on "validation", results reported on "test".
SPLIT_SEED = {"validation": 910_001, "test": 910_003}


def curve(A, b, x):
    return A * np.sin(x - b)


def sample_tasks(rng, shape):
    """Amplitudes and shifts, each of the given shape."""
    return rng.uniform(*A_RANGE, shape), rng.uniform(*B_RANGE, shape)


def sample_points(rng, A, b, K):
    """K fresh points of every task: x and y of shape A.shape + (K, 1)."""
    x = rng.uniform(*X_RANGE, A.shape + (K, 1))
    return x, curve(A[..., None, None], b[..., None, None], x)


def fixed_tasks(split, K, n=600, side=None):
    """The same n tasks and the same K support points on every call.

    The curves do not depend on K, and the K = 5 support is the first half of the
    K = 10 support. Another n gives other tasks: keep 600 for reported numbers.
    side="left" folds every support point onto x <= 0 and counts the error only
    where x > 0, the half that was never seen ("counted" marks those grid points).
    """
    if not 1 <= K <= MAX_K:
        raise ValueError(f"K must be between 1 and {MAX_K}, got {K}")
    if side not in (None, "left"):
        raise ValueError(f'side must be None or "left", got {side!r}')
    rng = np.random.default_rng(SPLIT_SEED[split])
    A, b = sample_tasks(rng, (n,))
    x = rng.uniform(*X_RANGE, (n, MAX_K, 1))[:, :K]
    if side == "left":
        x = -np.abs(x)
    y = curve(A[:, None, None], b[:, None, None], x)
    xq = np.broadcast_to(GRID[None, :, None], (n, len(GRID), 1)).copy()
    yq = curve(A[:, None, None], b[:, None, None], xq)
    counted = GRID > 0 if side == "left" else np.ones(len(GRID), bool)
    return {"A": A, "b": b, "xs": x, "ys": y, "xq": xq, "yq": yq, "counted": counted}


def tensor(a, dtype=torch.float32):
    return torch.as_tensor(np.array(a), dtype=dtype)


def init_params(seeds, hidden=HIDDEN, dtype=torch.float32):
    """One network per seed: 1 -> hidden -> hidden -> 1 with ReLU.
    Every number is even in +-1/sqrt(inputs of the layer), PyTorch's usual start."""
    sizes, per_run = [(1, hidden), (hidden, hidden), (hidden, 1)], []
    for s in seeds:
        g = np.random.default_rng([77, s])
        per_run.append([p for i, o in sizes for p in (
            g.uniform(-1, 1, (1, i, o)) / math.sqrt(i),
            g.uniform(-1, 1, (1, 1, o)) / math.sqrt(i))])
    return [tensor(np.stack(ps), dtype).requires_grad_() for ps in zip(*per_run)]


def forward(params, x):
    W1, b1, W2, b2, W3, b3 = params
    return torch.relu(torch.relu(x @ W1 + b1) @ W2 + b2) @ W3 + b3


def task_loss(params, x, y):
    """Mean squared error of each task: shape (runs, tasks)."""
    return ((forward(params, x) - y) ** 2).mean(dim=(-1, -2))


def step_sizes(alpha, params):
    """One entry per tensor, whatever form alpha was given in."""
    if not isinstance(alpha, (list, tuple)):
        return [alpha] * len(params)
    if len(alpha) != len(params):
        raise ValueError(f"{len(alpha)} step sizes for {len(params)} tensors")
    return list(alpha)


def step(phi, alphas, x, y, loss, create_graph):
    """One gradient step on every task's support set. None in alphas = do not move."""
    moving = [i for i, a in enumerate(alphas) if a is not None]
    slopes = torch.autograd.grad(loss(phi, x, y).sum(), [phi[i] for i in moving], create_graph=create_graph)
    phi = list(phi)
    for i, g in zip(moving, slopes):
        phi[i] = phi[i] - alphas[i] * g
    return phi


def spread(params, n_tasks):
    """Give every task its own copy of the shared start."""
    return [p.expand(p.shape[0], n_tasks, *p.shape[2:]) for p in params]


def adapt(params, x, y, alpha, steps=1, second_order=True, loss=task_loss):
    """Inner loop for TRAINING: `steps` gradient steps on every task's support set.
    The result still depends on params (and on learned step sizes), so an outer
    gradient can be taken. params must require gradients.
    second_order=False treats every inner slope as a constant (first-order MAML)."""
    phi, alphas = spread(params, x.shape[1]), step_sizes(alpha, params)
    for _ in range(steps):
        phi = step(phi, alphas, x, y, loss, create_graph=second_order)
    return phi


def fine_tune(phi, x, y, alpha, steps, loss=task_loss):
    """The same steps for TESTING: nothing is remembered for an outer gradient."""
    alphas = [a.detach() if torch.is_tensor(a) else a for a in step_sizes(alpha, phi)]
    phi = [p.detach() for p in phi]
    for _ in range(steps):
        phi = [p.requires_grad_(a is not None) for p, a in zip(phi, alphas)]
        phi = [p.detach() for p in step(phi, alphas, x, y, loss, create_graph=False)]
    return phi


def evaluate(params, tasks, alpha, steps_list, dtype=torch.float32, loss=task_loss, predict=forward, chunk=150):
    """Query error after each number of steps in steps_list (rising).
    Returns an array (runs, len(steps_list), tasks). A step that runs away gives inf.
    loss is what the inner steps lower; predict(phi, x) draws the curve that is scored.
    Both see all runs at once and `chunk` tasks at a time, so a loss may use params."""
    if list(steps_list) != sorted(steps_list):
        raise ValueError("steps_list must rise")
    parts = []
    for i in range(0, len(tasks["A"]), chunk):
        xs, ys, xq, yq = (tensor(tasks[k][i:i + chunk], dtype)[None].expand(params[0].shape[0], -1, -1, -1)
                          for k in ("xs", "ys", "xq", "yq"))
        phi, done, rows = spread(params, xs.shape[1]), 0, []
        for s in steps_list:
            phi, done = fine_tune(phi, xs, ys, alpha, s - done, loss), s
            with torch.no_grad():
                rows.append(squared_error(predict(phi, xq)[..., 0].numpy(), yq[..., 0].numpy(), tasks["counted"]))
        parts.append(np.stack(rows, 1))
    return np.concatenate(parts, -1)


def squared_error(curves, truth, counted):
    """Mean over the counted grid points; anything that is not a number becomes inf."""
    with np.errstate(over="ignore", invalid="ignore"):
        e = ((curves - truth) ** 2)[..., counted].mean(-1)
    return np.nan_to_num(e, nan=np.inf, posinf=np.inf)


def curve_errors(curves, tasks):
    """Error per task for a learner that hands over finished curves on GRID.
    curves: (..., tasks, 101). Returns (..., tasks)."""
    curves = np.asarray(curves)
    if curves.shape[-2:] != (len(tasks["A"]), len(GRID)):
        raise ValueError(f"expected (..., {len(tasks['A'])}, {len(GRID)}), got {curves.shape}")
    return squared_error(curves, tasks["yq"][..., 0], tasks["counted"])


RUNAWAY = 25.0  # A * A is never larger, so drawing nothing at all scores better


def score(errors):
    """Mean over tasks with each task capped at 25, and the number of capped tasks."""
    return np.minimum(errors, RUNAWAY).mean(-1), (~(errors < RUNAWAY)).sum(-1)


def average_curve(x):
    """Mean over all tasks of A sin(x - b): what the best single curve is."""
    return -(2 / math.pi) * (sum(A_RANGE) / 2) * np.cos(x)


def smooth_fit(tasks, width, centre=average_curve):
    """Rival 1: a smooth curve through the support points, pulled towards `centre`
    where there are none (Gaussian process mean, squared-exponential kernel).
    Learned across tasks: one width, and the centre. centre=None pulls towards 0."""
    centre = centre or np.zeros_like

    def k(u, v):
        return np.exp(-0.5 * ((u[:, None] - v[None]) / width) ** 2)
    drawn = []
    for xs, ys in zip(tasks["xs"][..., 0], tasks["ys"][..., 0]):
        pull = np.linalg.solve(k(xs, xs) + 1e-6 * np.eye(len(xs)), ys - centre(xs))
        drawn.append(centre(GRID) + k(GRID, xs) @ pull)
    return curve_errors(drawn, tasks)


NODES = np.linspace(*X_RANGE, 41)


def learn_curves(x, y, n_curves):
    """Rival 2, the part learned from past tasks: a few curves that every task shares.
    x, y: (tasks, points, 1). For each pair of places on x, average the product of the
    two y-values over all past tasks that have a point near both; the leading
    eigenvectors of that table are the shared curves. Nothing here knows about sines.
    Returns (n_curves, 41), read off at NODES."""
    n = len(NODES)
    near = np.rint((x[..., 0] - NODES[0]) / (NODES[1] - NODES[0])).astype(int)
    total, count = np.zeros((n, n)), np.zeros((n, n))
    K = near.shape[1]
    for p in range(K):
        for q in range(K):
            if p != q:  # a point paired with itself would add its own noise
                np.add.at(total, (near[:, p], near[:, q]), y[:, p, 0] * y[:, q, 0])
                np.add.at(count, (near[:, p], near[:, q]), 1)
    table = total / np.maximum(count, 1)  # a pair of places never seen together counts as 0
    values, vectors = np.linalg.eigh((table + table.T) / 2)
    return vectors[:, np.argsort(values)[::-1][:n_curves]].T


def curves_fit(tasks, curves):
    """Rival 2, the part done for a new task: weights of the shared curves by least squares."""
    def read(x):
        return np.stack([np.interp(x, NODES, c) for c in curves], -1)
    return curve_errors([read(GRID) @ np.linalg.lstsq(read(xs), ys, rcond=None)[0]
                         for xs, ys in zip(tasks["xs"][..., 0], tasks["ys"][..., 0])], tasks)


def family_fit(tasks):
    """Knows the family: least squares on sin x and cos x. Exact without noise."""
    def read(x):
        return np.stack([np.sin(x), np.cos(x)], -1)
    return curve_errors([read(GRID) @ np.linalg.lstsq(read(xs), ys, rcond=None)[0]
                         for xs, ys in zip(tasks["xs"][..., 0], tasks["ys"][..., 0])], tasks)
