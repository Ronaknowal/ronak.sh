"""Pilot 2 (experiment B): the free swing and the dragged swing have the same
condition averages. What tells them apart? Usage: python pilot2.py seed"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import psutil
from lds import *

seed = int(sys.argv[1]); sig_w = float(sys.argv[2]) if len(sys.argv) > 2 else 0.01
NTR = int(sys.argv[3]) if len(sys.argv) > 3 else 200
N, T, PUSH = 40, 120, 10
pushes = np.array([[0, 0.4], [0, 0.8], [0, -0.4], [0, -0.8]])
A_free = swing_A()
A_drag = 0.85 * np.eye(2)
t0 = time.process_time()


def mean_paths():
    zb = np.zeros((4, T, 2))
    for c in range(4):
        z = np.zeros(2)
        for t in range(T):
            if t > 0: z = A_free @ z
            if t == PUSH: z = z + pushes[c]
            zb[c, t] = z
    return zb


zbar = mean_paths()
u_drag = np.zeros_like(zbar)
u_drag[:, 1:] = zbar[:, 1:] - zbar[:, :-1] @ A_drag.T


def rot_share(Zb):
    """jPCA in two dimensions: share of the variance of dz explained by a
    skew-symmetric M (dz = M z) relative to the best general M."""
    z = Zb[:, :-1].reshape(-1, 2); dz = (Zb[:, 1:] - Zb[:, :-1]).reshape(-1, 2)
    Mg = np.linalg.lstsq(z, dz, rcond=None)[0]
    # skew: dz = w * [-z2, z1]
    q = np.stack([-z[:, 1], z[:, 0]], 1)
    w = (q * dz).sum() / (q * q).sum()
    tot = (dz ** 2).sum()
    return 1 - ((dz - w * q) ** 2).sum() / tot, 1 - ((dz - z @ Mg) ** 2).sum() / tot


out = {}
for world in ['free', 'drag']:
    rng = np.random.default_rng(seed * 10 + (world == 'drag'))
    C, b = make_obs(np.random.default_rng(seed), N)    # same pinwheels in both worlds
    if world == 'free':
        tr_ = simulate(rng, A_free, C, b, NTR, T, PUSH, pushes, sig_w, jitter=0)
        Atrue = A_free
    else:
        tr_ = simulate(rng, A_drag, C, b, NTR, T, PUSH, pushes, sig_w, inputs=u_drag, jitter=0)
        Atrue = A_drag
    Y = tr(tr_['K']).astype(float); cond = tr_['cond']
    avg = np.stack([Y[cond == c].mean(0) for c in range(4)])
    avg_s = gauss_smooth(avg, 2)
    mu = avg_s.reshape(-1, N).mean(0)
    _, _, Vt = np.linalg.svd(avg_s.reshape(-1, N) - mu, full_matrices=False)
    V = Vt[:2].T
    Zb = (avg_s - mu) @ V                       # condition-averaged trajectories
    rs, rg = rot_share(Zb[:, PUSH:])
    # true-latent condition averages for comparison
    zt_avg = np.stack([tr_['z'][cond == c].mean(0) for c in range(4)])
    rs_true, _ = rot_share(zt_avg[:, PUSH:])
    # autonomous LDS on whole single trials (no inputs, no averages removed)
    lds = LDS(2).init_from(Y).em(Y, iters=60)
    eig_lds = np.linalg.eigvals(lds.A)
    # residuals in the averaged plane, unsmoothed single trials
    Z = (Y - mu) @ V
    Zc = np.stack([Z[cond == c].mean(0) for c in range(4)])
    R = (Z - Zc[cond])[:, PUSH + 1:]
    r0, r1, r2 = R[:, :-2].reshape(-1, 2), R[:, 1:-1].reshape(-1, 2), R[:, 2:].reshape(-1, 2)
    A_ls = np.linalg.lstsq(r1, r2, rcond=None)[0].T
    A_iv = (r2.T @ r0) @ np.linalg.inv(r1.T @ r0)
    # residual LDS (residuals of all channels, EM)
    Rfull = Y - avg[cond]
    lr = LDS(2).init_from(Rfull[:, PUSH + 1:]).em(Rfull[:, PUSH + 1:], iters=60)
    # true-latent residual regression (limit)
    Rz = (tr_['z'] - zt_avg[cond])[:, PUSH + 1:]
    A_z = np.linalg.lstsq(Rz[:, :-1].reshape(-1, 2), Rz[:, 1:].reshape(-1, 2), rcond=None)[0].T

    def desc(M):
        e = np.linalg.eigvals(M)
        return f"|ev| {np.round(np.abs(e), 3).tolist()} ang/bin {np.round(np.abs(np.angle(e)), 3).tolist()}"
    out[world] = dict(rot_share_plane=round(rs, 3), general_fit=round(rg, 3), rot_share_true=round(rs_true, 3),
                      true=desc(Atrue), lds_whole=desc(lds.A), resid_ls=desc(A_ls), resid_iv=desc(A_iv),
                      resid_lds=desc(lr.A), resid_truez=desc(A_z))
for w, d in out.items():
    print('==', w)
    for k, v in d.items(): print('  ', k, v)
print('cpu_s', round(time.process_time() - t0, 1), 'peak_mb', round(psutil.Process().memory_info().peak_wset / 2**20))
