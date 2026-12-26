"""Hand-written slopes of codes.practise_code_loss against finite differences, double precision."""
import sys
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import reader, codes

rng = np.random.default_rng(4)
K, Q, D, C, m = 7, 9, 5, reader.C, 3
Zs, Zq = rng.normal(size=(K, D)), rng.normal(size=(Q, D))
Ys, Yq = reader.one_hot(rng.integers(0, C, K)), reader.one_hot(rng.integers(0, C, Q))
L = rng.normal(size=(m + 1, D, C)) / 3
start = rng.normal(size=m) / 3
holder = np.array([0.3])
STEP = 1e-6
worst = 0.0


def loss():
    return codes.practise_code_loss(Zs, Ys, Zq, Yq, L, start, float(np.exp(holder[0])))[0]


def check(name, got, x):
    global worst
    want = np.zeros_like(x)
    it = np.nditer(x, flags=["multi_index"])
    while not it.finished:
        keep = x[it.multi_index]
        x[it.multi_index] = keep + STEP; up = loss()
        x[it.multi_index] = keep - STEP; down = loss()
        x[it.multi_index] = keep
        want[it.multi_index] = (up - down) / (2 * STEP)
        it.iternext()
    rel = np.abs(got - want).max() / max(np.abs(want).max(), 1e-12)
    worst = max(worst, rel)
    print(f"  {name:22s} largest difference {np.abs(got - want).max():.3e}   relative {rel:.2e}")


_, at_Zs, at_Zq, at_L, for_start, for_log_pull = codes.practise_code_loss(Zs, Ys, Zq, Yq, L, start, float(np.exp(holder[0])))
print("practise code (ridge solve of m numbers on the support bags, judged on the query bags)")
check("at support Z", at_Zs, Zs)
check("at query Z", at_Zq, Zq)
check("at the ways R ", at_L, L)
check("at the starting code  ", for_start, start)
check("at log pull", np.array([for_log_pull]), holder)
# ---- code each and layer each: every note read with the piece of its own shop
import plans
n, shops_n = 11, 3
Zb = rng.normal(size=(n, D)); yb = reader.one_hot(rng.integers(0, C, n)); wb = rng.integers(0, shops_n, n)
cd = rng.normal(size=(shops_n, m)) / 3
loss = lambda: codes.code_each_loss(Zb, yb, wb, L, cd)[0]
_, aZ, aR, aC = codes.code_each_loss(Zb, yb, wb, L, cd)
print("code each")
check("at Z", aZ, Zb); check("at the ways R", aR, L); check("at the codes", aC, cd)
bar = rng.normal(size=(D, C)) / 3; own = rng.normal(size=(shops_n, D, C)) / 3
loss = lambda: plans.layer_each_loss(Zb, yb, wb, bar, own)[0]
_, aZ, aB, aO = plans.layer_each_loss(Zb, yb, wb, bar, own)
print("layer each")
check("at Z", aZ, Zb); check("at the shared layer", aB, bar); check("at the corrections", aO, own)

print(f"\nworst relative difference {worst:.2e}")
assert worst < 1e-6, "a hand-written slope is wrong"
print("all slopes agree with finite differences")
