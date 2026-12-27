"""Pilot 2 (row 32, dev seed 1): residual coding, hierarchy exactness, free-energy numbers,
weight learning, action vs P control, oddball/alternation with adaptation vs prediction. numpy only."""
import numpy as np
rng = np.random.default_rng(1)

# ---------- E1 residual coding (closed-loop DPCM through a B-bit channel of fixed range) ----------
def ar1(n, rho, rng):
    x = np.empty(n); x[0] = rng.normal()
    e = rng.normal(0, np.sqrt(1 - rho ** 2), n)
    for t in range(1, n): x[t] = rho * x[t - 1] + e[t]
    return x

def quant(s, B, R):
    L = 2 ** B; step = 2 * R / L
    q = np.clip(np.floor((s + R) / step), 0, L - 1)
    return -R + (q + 0.5) * step

def code(r, B, w, R):
    """closed loop: prediction w * previous reconstruction; range R fixed for the channel"""
    rec = np.empty_like(r); prev = 0.0
    for t in range(len(r)):
        pred = w * prev
        rec[t] = pred + quant(r[t] - pred, B, R)
        prev = rec[t]
    return rec

print("== E1 residual coding: AR(1) rho=.95 unit var, wind noise sd sn on the reading, B bits, range chosen per arm")
for sn in [0.0, 0.5, 1.0, 2.0]:
    x = ar1(20000, 0.95, rng); r = x + rng.normal(0, sn, x.size)
    wopt = 0.95 / (1 + sn ** 2)
    row = []
    for B in [3, 5]:
        out = {}
        for name, w in [("raw", 0.0), ("res w*", wopt), ("res w.95", 0.95)]:
            best = None
            for R in np.linspace(0.3, 5, 24) * np.std(r - w * np.r_[0, r[:-1]]):
                rec = code(r, B, w, R); e = np.sqrt(np.mean((rec - r) ** 2))
                if best is None or e < best[0]: best = (e, R)
            out[name] = round(best[0], 4)
        row.append((B, out))
    print(f" sn={sn} w*={wopt:.3f} sd(r)={np.std(r):.2f}", row)

# ---------- E3 hierarchy: two listeners, one position, a plan above; linear Gaussian ----------
print("== E3 hierarchy exactness (linear Gaussian, 3 levels)")
vp, S3, S2, Su = 10.0, 4.0, 1.0, np.array([2.0, 0.5])
u = np.array([12.5, 11.0])
# v3 ~ N(vp,S3); v2 ~ N(v3,S2); u_i ~ N(v2,Su_i)
# exact posterior by Gaussian conditioning on joint
mu = np.array([vp, vp, vp, vp]); C = np.zeros((4, 4))
C[:] = S3; C[1:, 1:] += S2; C[2, 2] += Su[0]; C[3, 3] += Su[1]
Cxx, Cxu, Cuu = C[:2, :2], C[:2, 2:], C[2:, 2:]
post_mean = mu[:2] + Cxu @ np.linalg.solve(Cuu, u - mu[2:])
post_cov = Cxx - Cxu @ np.linalg.solve(Cuu, Cxu.T)
phi3, phi2 = vp, vp; dt = 0.05; Fs = []
for k in range(2000):
    e3 = (phi3 - vp) / S3; e2 = (phi2 - phi3) / S2; eu = (u - phi2) / Su
    phi3 += dt * (e2 - e3); phi2 += dt * (eu.sum() - e2)
    Fs.append(0.5 * ((phi3 - vp) ** 2 / S3 + (phi2 - phi3) ** 2 / S2 + ((u - phi2) ** 2 / Su).sum()))
print(" exact mean", post_mean.round(5), "PC", np.round([phi3, phi2], 5), " F monotone:", bool(np.all(np.diff(Fs) <= 1e-12)))
H = np.array([[1 / S3 + 1 / S2, -1 / S2], [-1 / S2, 1 / S2 + (1 / Su).sum()]])
lam = np.linalg.eigvalsh(H); print(" curvature eigenvalues", lam.round(3), "stable dt <", round(2 / lam.max(), 3), " settle time const ~", round(1 / lam.min(), 2))

# ---------- free energy on the ferry one-cause problem (chi_p=4, var 1, y=16/9, reading var 0.2, y_pred=16/chi^2) ----------
print("== free energy (nats), ferry one-cause problem")
v = np.linspace(0.3, 12, 400001); dv = v[1] - v[0]
lj = -0.5 * (v - 4) ** 2 - 0.5 * (16 / 9 - 16 / v ** 2) ** 2 / 0.2 - 0.5 * np.log(2 * np.pi) - 0.5 * np.log(2 * np.pi * 0.2)
lpu = np.log(np.exp(lj - lj.max()).sum() * dv) + lj.max()
def F_gauss(m, s):
    q = np.exp(-0.5 * (v - m) ** 2 / s ** 2) / np.sqrt(2 * np.pi * s ** 2)
    return float(np.sum(q * (np.log(q + 1e-300) - lj)) * dv)
best = min(((F_gauss(m, s), m, s) for m in np.linspace(2.8, 3.8, 51) for s in np.linspace(0.2, 0.9, 36)))
mode = v[np.argmax(lj)]
h = 1e-4; curv = -(np.interp(mode + h, v, lj) - 2 * np.interp(mode, v, lj) + np.interp(mode - h, v, lj)) / h ** 2
print(f" -ln p(y) = {-lpu:.4f}; best Gaussian q: F={best[0]:.4f} m={best[1]:.3f} s={best[2]:.3f}; Laplace q (mode {mode:.3f}, sd {1/np.sqrt(curv):.3f}): F={F_gauss(mode, 1/np.sqrt(curv)):.4f}")
for s in [0.05, 0.01]: print(f"  narrow q s={s}: F={F_gauss(mode, s):.4f}  (grows as the spread shrinks: a point q has F = +inf)")

# ---------- E4b weight learning: u = theta*v + n, v~N(0,1) known prior, Su=1; PC point vs EM vs counted ----------
print("== E4b learn theta (true 2), prior v~N(0,1), Su=1; PC rule d theta = eta*eu*phi")
for theta0 in [0.5, 2.0, 4.0]:
    rng2 = np.random.default_rng(3)
    vv = rng2.normal(0, 1, 20000); uu = 2.0 * vv + rng2.normal(0, 1, vv.size)
    th = theta0
    for t in range(vv.size):
        phi = th * uu[t] / (th ** 2 + 1)      # settled mode for linear Gaussian
        eu = uu[t] - th * phi
        th += 0.002 * eu * phi
    # EM fixed point / ML: var(u) = th^2 + 1
    print(f"  start {theta0}: PC -> {th:.3f}; ML (counted) -> {np.sqrt(max(np.var(uu)-1,0)):.3f}")

# ---------- E5 action vs P control ----------
print("== E5 active inference (belief + action) vs P controller, disturbance step")
def run_ai(Sp, Su, k_a, T=400, dt=0.05, dist=1.0):
    x, phi = 0.0, 0.0; xs = []
    for t in range(T):
        y = x                                  # noiseless reading for the equivalence check
        ep = (phi - 0.0) / Sp; eu = (y - phi) / Su
        phi += dt * (eu - ep)
        a = -k_a * eu                          # action reduces the sensory error
        x += dt * (a + dist * (t * dt > 1.0))
        xs.append(x)
    return np.array(xs)
def run_p(K, T=400, dt=0.05, dist=1.0):
    x = 0.0; xs = []
    for t in range(T):
        x += dt * (-K * x + dist * (t * dt > 1.0)); xs.append(x)
    return np.array(xs)
for Sp in [0.1, 1.0, 10.0]:
    xa = run_ai(Sp, 1.0, 2.0)
    print(f"  Sp={Sp}: AI final offset {xa[-1]:.4f}; P control K=2 final {run_p(2.0)[-1]:.4f}; K=2*Sp/(Sp+1)? {run_p(2.0/(1+Sp))[-1]:.4f}")

# ---------- E6 sequences: adaptation vs prediction ----------
print("== E6 sequences")
def adapt_resp(seq, ntone, U=0.4, tau=3.0, c=0.3):
    a = np.ones(ntone); out = []
    rec = 1 - np.exp(-1 / tau)
    for s in seq:
        out.append(a[s])
        use = np.full(ntone, c * U); use[s] = U
        a = a * (1 - use); a = a + (1 - a) * rec
    return np.array(out)
def pred_resp(seq, ntone, kind, lam=0.95):
    if kind == "freq": cnt = np.ones(ntone)
    else: cnt = np.ones((ntone, ntone))
    out = []; prev = None
    for s in seq:
        p = cnt / cnt.sum() if kind == "freq" else (cnt[prev] / cnt[prev].sum() if prev is not None else np.full(ntone, 1 / ntone))
        o = np.zeros(ntone); o[s] = 1
        out.append(np.sqrt(((o - p) ** 2).sum()))
        if kind == "freq": cnt = lam * cnt; cnt[s] += 1
        elif prev is not None: cnt[prev] = lam * cnt[prev]; cnt[prev, s] += 1
        prev = s
    return np.array(out)
def oddball(n, p, rng):
    return (rng.random(n) < p).astype(int)
n = 20000
seqs = {}
odd = oddball(n, 0.1, rng)
ms = rng.integers(0, 10, n)  # many standards: tone 1 plays the role of B
alt = np.empty(n, int); alt[0] = 0
for t in range(1, n): alt[t] = alt[t - 1] if rng.random() < 0.1 else 1 - alt[t - 1]
models = {"adaptation": lambda s, k: adapt_resp(s, k), "freq PE": lambda s, k: pred_resp(s, k, "freq"), "transition PE": lambda s, k: pred_resp(s, k, "trans")}
for name, f in models.items():
    ro = f(odd, 10); rm = f(ms, 10); ra = f(alt, 10)
    dev = ro[odd == 1].mean(); std = ro[odd == 0].mean(); ctr = rm[ms == 1].mean()
    rep = np.r_[False, alt[1:] == alt[:-1]]
    print(f"  {name:13s} oddball DEV-STD {dev-std:+.3f}; DEV-CTR(many standards) {dev-ctr:+.3f}; alternation repeat-change {ra[rep].mean()-ra[~rep].mean():+.3f}")
