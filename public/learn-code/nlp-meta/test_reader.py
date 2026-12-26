"""Every hand-written slope of reader.py against a finite difference, in double precision."""
import sys
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import reader

rng = np.random.default_rng(3)
K, Q, D, C = 7, 9, 5, reader.C
Zs, Zq = rng.normal(size=(K, D)), rng.normal(size=(Q, D))
Ys, Yq = reader.one_hot(rng.integers(0, C, K)), reader.one_hot(rng.integers(0, C, Q))
bar = rng.normal(size=(D, C)) / 3
log_pull = 0.4
STEP = 1e-6
worst = 0.0


def check(name, got, f, x):
    """f(x) must return the loss; x is changed in place."""
    global worst
    want = np.zeros_like(x)
    it = np.nditer(x, flags=["multi_index"])
    while not it.finished:
        keep = x[it.multi_index]
        x[it.multi_index] = keep + STEP; up = f()
        x[it.multi_index] = keep - STEP; down = f()
        x[it.multi_index] = keep
        want[it.multi_index] = (up - down) / (2 * STEP)
        it.iternext()
    rel = np.abs(got - want).max() / max(np.abs(want).max(), 1e-12)
    worst = max(worst, rel)
    print(f"  {name:18s} largest difference {np.abs(got - want).max():.3e}   relative {rel:.2e}")


# ---- practise: the solve inside
def loss():
    return reader.practise_loss(Zs, Ys, Zq, Yq, bar, np.exp(log_pull))[0]


_, at_Zs, at_Zq, for_bar, for_log_pull = reader.practise_loss(Zs, Ys, Zq, Yq, bar, np.exp(log_pull))
print("practise (ridge solved on the support bags, judged on the query bags)")
check("at support Z", at_Zs, loss, Zs)
check("at query Z", at_Zq, loss, Zq)
check("at the stored layer", for_bar, loss, bar)
pull_holder = np.array([log_pull])


def loss_pull():
    return reader.practise_loss(Zs, Ys, Zq, Yq, bar, np.exp(pull_holder[0]))[0]


check("at log pull", np.array([for_log_pull]), loss_pull, pull_holder)

# ---- plain squared error
layer = rng.normal(size=(D, C)) / 3
print("plain squared error")
_, at_Z, for_layer = reader.plain_loss(Zq, Yq, layer)
check("at Z", at_Z, lambda: reader.plain_loss(Zq, Yq, layer)[0], Zq)
check("at the layer", for_layer, lambda: reader.plain_loss(Zq, Yq, layer)[0], layer)

# ---- describe: the reader table
E = rng.normal(size=(11, D - 1)) / 3
f = rng.random((Q, 11))
f /= f.sum(1, keepdims=True)


def loss_E():
    return reader.plain_loss(reader.describe(E, f), Yq, layer)[0]


_, at_Z, _ = reader.plain_loss(reader.describe(E, f), Yq, layer)
print("the shared reader table")
check("at E", f.T @ at_Z[:, :-1], loss_E, E)

print(f"\nworst relative difference {worst:.2e}")
assert worst < 1e-6, "a hand-written slope is wrong"
print("all slopes agree with finite differences")
