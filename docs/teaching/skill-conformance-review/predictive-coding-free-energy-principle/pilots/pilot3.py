"""Pilot 3 (row 32, dev seed 1): the ferry world's one-cause problem, PC vs backprop on one small net,
active inference transient vs matched P control. numpy only."""
import numpy as np

# ---- ferry: distance d (hundreds of metres), loudness L = 16/d^2 (1 at 400 m), prior N(dp, Sp), reading noise SL
g = lambda d: 16.0 / d ** 2
dg = lambda d: -32.0 / d ** 3
def post(L, dp, Sp, SL):
    d = np.linspace(0.3, 12, 120001); dd = d[1] - d[0]
    lj = -0.5 * (d - dp) ** 2 / Sp - 0.5 * (L - g(d)) ** 2 / SL
    w = np.exp(lj - lj.max()); p = w / (w.sum() * dd)
    m = (d * p).sum() * dd; mo = d[np.argmax(p)]; sd = np.sqrt(((d - m) ** 2 * p).sum() * dd)
    return m, mo, sd
def settle(L, dp, Sp, SL, dt=0.01, T=40.0):
    phi = dp; n = int(T / dt); tr = np.empty(n)
    for k in range(n):
        phi += dt * ((L - g(phi)) / SL * dg(phi) - (phi - dp) / Sp)
        phi = max(phi, 0.3); tr[k] = phi
    return phi, tr
print("== ferry one-cause: dp=4 (400 m), Sp=1, true d=3 -> L=16/9=1.78")
for SL in [0.05, 0.2, 1.0]:
    L = g(3.0)
    m, mo, sd = post(L, 4.0, 1.0, SL); ph, tr = settle(L, 4.0, 1.0, SL)
    t90 = np.argmax(np.abs(tr - ph) < 0.1 * abs(4.0 - ph) + 1e-12) * 0.01
    print(f" SL={SL}: mean {m:.3f} mode {mo:.3f} sd {sd:.3f} PC {ph:.3f} (90% settled by t={t90:.2f}); invert {np.sqrt(16/L):.3f}")
rng = np.random.default_rng(1)
for SL in [0.05, 0.2, 1.0]:
    E = {"PC mode": [], "post mean": [], "prior": [], "invert": [], "lin avg": []}
    for i in range(300):
        d = max(rng.normal(4, 1), 0.5); L = g(d) + rng.normal(0, np.sqrt(SL))
        m, mo, sd = post(L, 4, 1, SL); ph, _ = settle(L, 4, 1, SL, dt=0.005, T=30)
        inv = np.sqrt(16 / L) if L > 16 / 144 else 12.0
        # linearise g at the prior mean: precision-weighted average of prior and inverted reading
        s = dg(4.0); Sinv = SL / s ** 2
        lin = (4 / 1 + inv / Sinv) / (1 / 1 + 1 / Sinv)
        for k, val in zip(E, [ph, m, 4.0, inv, lin]): E[k].append((val - d) ** 2)
    print(f" SL={SL} RMSE (hundreds of m):", {k: round(float(np.sqrt(np.mean(v))), 3) for k, v in E.items()})

# ---- predictive coding vs backprop (Whittington & Bogacz style), 2-layer tanh net
print("== PC weight change vs backprop gradient, one small net (4-8-2), output clamped")
rng = np.random.default_rng(2)
W1 = rng.normal(0, 0.5, (8, 4)); W2 = rng.normal(0, 0.5, (2, 8))
x = rng.normal(0, 1, 4)
h0 = np.tanh(W1 @ x); y0 = W2 @ h0
for scale in [1.0, 0.1, 0.01]:
    target = y0 + scale * np.array([1.0, -0.5])
    # backprop gradients of 0.5|target - y|^2
    dy = target - y0; gW2 = np.outer(dy, h0); dh = (W2.T @ dy) * (1 - h0 ** 2); gW1 = np.outer(dh, x)
    # PC: value nodes for hidden (phi_h) and output clamped; errors e_h = phi_h - tanh(W1 x), e_y = target - W2 phi_h
    ph = h0.copy()
    for k in range(4000):
        e_y = target - W2 @ ph; e_h = ph - np.tanh(W1 @ x)
        ph += 0.05 * (W2.T @ e_y - e_h)
    e_y = target - W2 @ ph; e_h = ph - np.tanh(W1 @ x)
    pW2 = np.outer(e_y, ph); pW1 = np.outer(e_h * (1 - np.tanh(W1 @ x) ** 2), x)
    cos = lambda a, b: float((a * b).sum() / np.linalg.norm(a) / np.linalg.norm(b))
    print(f" target offset x{scale}: cos(W1) {cos(pW1, gW1):.4f} cos(W2) {cos(pW2, gW2):.4f}  |pW1|/|gW1| {np.linalg.norm(pW1)/np.linalg.norm(gW1):.3f}")

# ---- active inference transient vs matched P control
print("== active inference vs P control with the same steady gain")
def ai(Sp, Su, k, dt=0.01, T=3000):
    x = phi = 0.0; xs = []
    for t in range(T):
        eu = (x - phi) / Su; ep = phi / Sp
        phi += dt * (eu - ep); x += dt * (-k * eu + (1.0 if t * dt > 1 else 0.0)); xs.append(x)
    return np.array(xs)
def pc(K, dt=0.01, T=3000):
    x = 0.0; xs = []
    for t in range(T):
        x += dt * (-K * x + (1.0 if t * dt > 1 else 0.0)); xs.append(x)
    return np.array(xs)
for Sp in [0.1, 1.0, 10.0]:
    a = ai(Sp, 1.0, 2.0); p = pc(2.0 / (Sp + 1.0))
    print(f" Sp={Sp}: steady AI {a[-1]:.3f} P {p[-1]:.3f} (theory {(Sp+1)/2:.3f}); max |AI - P| along the run {np.max(np.abs(a-p)):.3f}")
