"""Pilot 4: a ring of rate units holds an angle after the cue is removed.
tau dr_i/dt = -r_i + [sum_j W_ij r_j + h_i]_+ ,  W_ij = (J0 + J1 cos(th_i - th_j)) / N.
Cue for 0.5 s, then darkness for 10 s. Measure the bump's angle drift with (a) uneven cells
(each cell's gain off by a random share), (b) noise in the input, (c) no recurrence (the rival)."""
import numpy as np

def run(N=32, J0=-2.0, J1=6.0, h0=1.0, het=0.0, noise=0.0, seed=0, T=10.0, tau=0.02, dt=0.001, cue=1.0):
    rng = np.random.default_rng(seed)
    th = 2 * np.pi * np.arange(N) / N
    W = (J0 + J1 * np.cos(th[:, None] - th[None, :])) / N
    gain = 1 + het * rng.standard_normal(N)
    r = np.zeros(N); cue_ang = np.pi
    def ang(r): return np.angle(np.sum(r * np.exp(1j * th)))
    for k in range(int(0.5 / dt)):
        h = h0 + cue * np.cos(th - cue_ang)
        r += dt / tau * (-r + gain * np.maximum(W @ r + h, 0))
    a0 = ang(r); amp0 = r.max(); out = []
    for k in range(int(T / dt)):
        h = h0 + noise * rng.standard_normal(N) / np.sqrt(dt / tau)
        r += dt / tau * (-r + gain * np.maximum(W @ r + h, 0))
        if (k + 1) % int(1.0 / dt) == 0: out.append(ang(r))
    d = np.degrees(np.angle(np.exp(1j * (np.array(out) - cue_ang))))
    return np.degrees(a0 - cue_ang), d, r.max() / max(amp0, 1e-9)

print('no recurrence (J1=0, J0=0):', [np.round(x, 2) for x in run(J0=0, J1=0)[1:]])
for het in (0.0, 0.02, 0.05):
    for noise in (0.0, 0.05):
        ds = [run(het=het, noise=noise, seed=s)[1] for s in range(5)]
        fin = np.array([d[-1] for d in ds]); amp = run(het=het, noise=noise, seed=0)[2]
        print(f'het {het} noise {noise}: angle after 1,5,10 s (seed0)', np.round(ds[0][[0, 4, 9]], 1), '| |final| over 5 seeds', np.round(np.abs(fin), 1), '| amp ratio', round(amp, 2))
