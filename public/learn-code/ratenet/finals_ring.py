"""E-ring: a ring of 32 rate units holds an angle after its cue goes.
    tau dR_i/dt = -R_i + g_i [sum_j W_ij R_j + h_i]_+ ,  W_ij = (w_0 + w_1 cos(th_i - th_j)) / N
g_i = 1 + unevenness * N(0, 1) (gains); input noise is white, scaled by sqrt(tau/dt).
Cue for 0.5 s, then 10 s of darkness. Also the line attractor's holding time against tau/(1 - Gamma_E).
Writes finals-ring.json."""
import json
import numpy as np

N, TAU, DT, W0, W1, H0, CUE = 32, 0.02, 0.001, -2.0, 6.0, 1.0, 1.0
TH = 2 * np.pi * np.arange(N) / N


def run(uneven, noise, seed, w0=W0, w1=W1, T=10.0):
    rng = np.random.default_rng(seed)
    W = (w0 + w1 * np.cos(TH[:, None] - TH[None, :])) / N
    g = 1 + uneven * rng.standard_normal(N)
    R = np.zeros(N); cue = np.pi
    for _ in range(int(0.5 / DT)):
        R += DT / TAU * (-R + g * np.maximum(W @ R + H0 + CUE * np.cos(TH - cue), 0))
    amp0 = R.max() - R.min(); angles = []; amp02 = None
    for k in range(int(T / DT)):
        h = H0 + noise * rng.standard_normal(N) / np.sqrt(DT / TAU)
        R += DT / TAU * (-R + g * np.maximum(W @ R + h, 0))
        if k + 1 == int(0.2 / DT): amp02 = R.max() - R.min()
        if (k + 1) % int(0.5 / DT) == 0:
            angles.append(float(np.degrees(np.angle(np.exp(1j * (np.angle(np.sum(R * np.exp(1j * TH))) - cue))))))
    return dict(angles_every_half_s=angles, amp_cue_end=float(amp0), amp_02s=float(amp02), amp_end=float(R.max() - R.min()))


out = dict(cells=[], rival=None, line=[])
for u in (0.0, 0.01, 0.02, 0.05):
    for nz in (0.0, 0.05, 0.1):
        rs = [run(u, nz, s) for s in range(2401, 2421)]
        fin = [abs(r['angles_every_half_s'][-1]) for r in rs]
        out['cells'].append(dict(unevenness=u, noise=nz, median_abs_drift_10s=float(np.median(fin)),
                                 abs_drift_10s=fin, seed2401_angles=rs[0]['angles_every_half_s'],
                                 amp_ratio_end=float(np.median([r['amp_end'] / r['amp_cue_end'] for r in rs]))))
        print(u, nz, round(float(np.median(fin)), 2), np.round(sorted(fin), 1).tolist()[-5:], flush=True)
r = run(0.0, 0.0, 2401, w0=0.0, w1=0.0)
out['rival'] = dict(amp_cue_end=r['amp_cue_end'], amp_02s=r['amp_02s'], share_02s=r['amp_02s'] / r['amp_cue_end'])
print('no recurrence', out['rival'], flush=True)

# line attractor: one linear unit, pulse then hold
for G in (0.9, 0.98, 1.02):
    tau, dt = 20.0, 0.01; R = 0.0; trace = []
    for k in range(int(50 / dt)):
        R += dt / tau * (-R + G * R + (10.0 if k * dt < 20 else 0.0))
    R0 = R; t_hold = 200.0
    for k in range(int(t_hold / dt)):
        R += dt / tau * (-R + G * R)
    measured = -t_hold / np.log(R / R0) if G != 1 else np.inf
    out['line'].append(dict(gamma_E=G, tau_eff_formula=tau / (1 - G), tau_eff_measured=float(measured)))
    print('line', out['line'][-1], flush=True)
json.dump(out, open('finals-ring.json', 'w'), indent=1)
