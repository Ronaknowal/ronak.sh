"""Checks for sine_tasks.py. Run: python test_sine_tasks.py (a few seconds)."""
import numpy as np
import torch
import sine_tasks as st

D = torch.float64

# 1. The gradient through the gradient, against the hand calculation with one dial.
a, c = np.array([1.6, 0.4]), np.array([2.0, 8.0])
A, C = (torch.tensor(v, dtype=D).view(1, 2, 1, 1) for v in (a, c))
def dial_loss(p, x, y):
    return (0.5 * A * (p[0] - C) ** 2).sum((-1, -2))
for alpha in (0.5, 0.7):
    for J in (1, 3):
        for second in (True, False):
            t = torch.full((1, 1, 1, 1), 4.0, dtype=D, requires_grad=True)
            phi = st.adapt([t], torch.zeros(1, 2, 1, 1), None, alpha, J, second, dial_loss)
            got = torch.autograd.grad(dial_loss(phi, None, None).mean(), t)[0].item()
            shrink = (1 - alpha * a) ** J
            hand = (a * shrink * (4 - c) * (shrink if second else 1)).mean()
            assert abs(got - hand) < 1e-12, (alpha, J, second, got, hand)

# 2. The same for a small network, against finite differences.
rng = np.random.default_rng(1)
Ab = st.sample_tasks(rng, (1, 4))
x, y = (st.tensor(v, D) for v in st.sample_points(rng, *Ab, 10))
P = st.init_params([3], hidden=6, dtype=D)
def outer(P, J):
    return st.task_loss(st.adapt(P, x[:, :, :5], y[:, :, :5], 0.01, J), x[:, :, 5:], y[:, :, 5:]).mean()
for J in (1, 3):
    for i, g in enumerate(torch.autograd.grad(outer(P, J), P)):
        for j in range(g.numel()):
            ends = []
            for h in (1e-6, -1e-6):
                Q = [p.detach().clone() for p in P]
                Q[i].view(-1)[j] += h
                ends.append(outer([q.requires_grad_() for q in Q], J).item())
            assert abs((ends[0] - ends[1]) / 2e-6 - g.reshape(-1)[j].item()) < 1e-6

# 3. Runs and tasks do not mix: one run, one task alone gives the same numbers.
P = st.init_params([0, 1], dtype=D)
T = st.fixed_tasks("validation", 5, 8)
both = st.evaluate(P, T, 0.01, [0, 1, 5], D)
one = st.evaluate([p[1:2] for p in P], {k: v[3:4] if k != "counted" else v for k, v in T.items()}, 0.01, [0, 1, 5], D)
assert np.allclose(both[1][:, 3], one[0][:, 0])

# 4. Fixed tasks are fixed, K = 5 is the first half of K = 10, the lists differ.
T10 = st.fixed_tasks("validation", 10, 8)
assert (T10["xs"][:, :5] == T["xs"]).all() and (T10["A"] == T["A"]).all()
assert not np.isin(st.fixed_tasks("test", 5)["A"], st.fixed_tasks("validation", 5)["A"]).any()

# 5. The average curve and the family fit.
many = st.sample_tasks(rng, (400_000,))
for x0 in (-3.0, 0.0, 2.0):
    assert abs(st.curve(*many, x0).mean() - st.average_curve(x0)) < 0.02
assert st.family_fit(st.fixed_tasks("test", 5)).max() < 1e-20

# 6. Step sizes per tensor. The tail of the network alone, and equal numbers.
T = st.fixed_tasks("validation", 5, 8)
xs, ys = (st.tensor(np.stack([T[k]] * 2), D) for k in ("xs", "ys"))
start = st.spread(P, 8)
def far(u, v):
    return max((a - b).abs().max().item() for a, b in zip(u, v))
assert far(st.fine_tune(start, xs, ys, [0.01] * 6, 3), st.fine_tune(start, xs, ys, 0.01, 3)) == 0
assert far(st.adapt(P, xs, ys, [0.01] * 6, 3), st.fine_tune(start, xs, ys, 0.01, 3)) < 1e-12
tail = [None] * 4 + [0.01] * 2
for phi in (st.fine_tune(start, xs, ys, tail, 3), st.adapt(P, xs, ys, tail, 3)):
    assert far(phi[:4], start[:4]) == 0 and far(phi[4:5], start[4:5]) > 0 and far(phi[5:], start[5:]) > 0
# A learned step size: its outer slope for one step is minus (inner slope . query slope).
rate = [torch.full_like(p, 0.01).requires_grad_() for p in P]
phi = st.adapt(P, xs, ys, rate, 1)
g = torch.autograd.grad(st.task_loss(phi, xs, ys).sum(), rate)
inner = torch.autograd.grad(st.task_loss(start, xs, ys).sum(), start)
outer_slope = torch.autograd.grad(st.task_loss(phi, xs, ys).sum(), phi)
assert far(g, [-(a * b).sum(1, keepdim=True) for a, b in zip(inner, outer_slope)]) < 1e-10
assert np.allclose(st.evaluate(P, T, rate, [2], D), st.evaluate(P, T, 0.01, [2], D))
try:
    st.adapt(P, xs, ys, [0.01] * 5)
    raise SystemExit("a list of the wrong length was accepted")
except ValueError:
    pass

# 7. A loss that pulls back to the start (proximal). Dial, alpha 0.5, pull 1, two steps, by hand:
#    Harbour 4 -> 2.4 -> 2.4 - 0.5 (0.64 - 1.6) = 2.88; Hill 4 -> 4.8 -> 4.8 - 0.5 (-1.28 + 0.8) = 5.04.
t = torch.full((1, 1, 1, 1), 4.0, dtype=D, requires_grad=True)
def pulled_dial(p, x, y):
    return dial_loss(p, x, y) + (0.5 * (p[0] - t) ** 2).sum((-1, -2))
for phi in (st.fine_tune(st.spread([t], 2), None, None, 0.5, 2, pulled_dial),
            st.adapt([t], torch.zeros(1, 2, 1, 1), None, 0.5, 2, loss=pulled_dial)):
    assert np.allclose(phi[0].detach().flatten(), [2.88, 5.04])
def pulled(p, x, y):
    return st.task_loss(p, x, y) + sum(((a - b) ** 2).sum((-1, -2)) for a, b in zip(p, P))
def query_error(phi):
    return ((st.forward(phi, st.tensor(T["xq"], D)) - st.tensor(T["yq"], D)) ** 2).mean((-1, -2)).detach().numpy()
want = query_error(st.fine_tune(start, xs, ys, 0.01, 4, pulled))
assert np.allclose(st.evaluate(P, T, 0.01, [1, 4], D, loss=pulled)[:, 1], want)
assert np.allclose(st.evaluate(P, T, 0.01, [1, 4], D, loss=pulled, chunk=3)[:, 1], want)
assert not np.allclose(st.evaluate(P, T, 0.01, [4], D)[:, 0], want)

# 8. Another network: one extra number per task, added to the output. Only it moves.
shift = torch.zeros(2, 1, 1, 1, dtype=D, requires_grad=True)
def shifted(p, x):
    return st.forward(p[:6], x) + p[6]
def shifted_loss(p, x, y):
    return ((shifted(p, x) - y) ** 2).mean((-1, -2))
got = st.evaluate([*P, shift], T, [None] * 6 + [0.5], [1], D, loss=shifted_loss, predict=shifted)[:, 0]
f = st.forward(P, st.tensor(T["xq"], D)).detach().numpy()   # step 0.5 on a square = the mean gap
gap = (ys - st.forward(P, xs)).mean((-1, -2)).detach().numpy()
assert np.allclose(got, ((f + gap[..., None, None] - T["yq"]) ** 2).mean((-1, -2)))

# 9. Finished curves, one side, refusals, overflow.
T = st.fixed_tasks("validation", 5)
L = st.fixed_tasks("validation", 5, side="left")
zero = st.curve_errors(np.zeros((600, 101)), T)
assert np.allclose(zero, (T["yq"][..., 0] ** 2).mean(1)) and zero.max() < st.RUNAWAY
assert np.allclose(st.curve_errors(T["yq"][..., 0], T), 0)
assert (L["xs"] == -np.abs(T["xs"])).all() and L["counted"].sum() == 50 and T["counted"].all()
half = np.where(st.GRID > 0, 1.0, 9.0) + T["yq"][..., 0]
assert np.allclose(st.curve_errors(half, L), 1)
for call in (lambda: st.fixed_tasks("test", 21), lambda: st.fixed_tasks("test", 0),
             lambda: st.fixed_tasks("test", 5, side="right"), lambda: st.curve_errors(np.zeros((600, 100)), T),
             lambda: st.evaluate(P, T, 0.01, [5, 1], D)):
    try:
        call()
    except ValueError:
        continue
    raise SystemExit("a wrong call was accepted")
small = {k: v[:4] if k != "counted" else v for k, v in T.items()}
wild = st.evaluate(st.init_params([0]), small, 1e6, [0, 20])
assert np.isfinite(wild[0, 0]).all() and np.isposinf(wild[0, 1]).all()
mean, capped = st.score(wild)
assert mean[0, 1] == st.RUNAWAY and capped[0, 1] == 4 and capped[0, 0] == 0

# 10. The rivals.
assert st.family_fit(T).max() < 1e-20
assert st.smooth_fit(T, 2.0).mean() < st.smooth_fit(T, 2.0, centre=None).mean()
rng = np.random.default_rng(5)
curves = st.learn_curves(*st.sample_points(rng, *st.sample_tasks(rng, (1000,)), 20), 2)
assert curves.shape == (2, 41) and np.allclose(curves @ curves.T, np.eye(2))
assert st.score(st.curves_fit(T, curves))[0] < 0.1
assert st.score(st.curves_fit(L, curves))[0] < 0.1
print("all checks passed")
