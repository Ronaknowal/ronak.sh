"""P2: phase locking between two recorded sites from a link (A drives B) or from a hidden common source.
Pulses into A at random times test the link. Pilot seeds 1-3."""
import sys
import numpy as np
from scipy import signal
from wcnet import sim_net

sys.stdout.reconfigure(encoding="utf-8")
T = 30000.0
dt = 0.1
seeds = [1, 2, 3]
fs = 1000.0
n = int(T / dt)
step = int(1 / dt)


def pulse_train(seed, n, dt, amp=3.0, width_ms=2.0):
    rng = np.random.default_rng(seed)
    times = []
    t = 300.0
    while t < n * dt - 300:
        times.append(t)
        t += rng.uniform(250, 450)
    p = np.zeros(n)
    for t0 in times:
        i0 = int(t0 / dt)
        p[i0:i0 + int(width_ms / dt)] = amp
    return np.array(times), p


def phases(x, band):
    b, a = signal.butter(3, [band[0] / (fs / 2), band[1] / (fs / 2)], btype="band")
    return np.angle(signal.hilbert(signal.filtfilt(b, a, x - x.mean())))


def analyse(xA, xB, ptimes, band, f0):
    pa, pb = phases(xA, band), phases(xB, band)
    trim = slice(500, -500)
    d = np.exp(1j * (pa[trim] - pb[trim]))
    plv = np.abs(d.mean())
    lag_ms = np.angle(d.mean()) / (2 * np.pi * f0) * 1000.0  # positive: A leads B
    # pulse-locked concentration of B's phase 20 ms after each pulse, against random sham times
    idx = (ptimes + 20.0).astype(int)
    conc = np.abs(np.exp(1j * pb[idx]).mean())
    rng = np.random.default_rng(99)
    sham = rng.integers(600, len(pb) - 600, size=len(idx))
    conc_s = np.abs(np.exp(1j * pb[sham]).mean())
    return plv, lag_ms, conc, conc_s, len(idx)


def peak(x):
    f, P = signal.welch(x - x.mean(), fs=fs, nperseg=1000)
    sel = (f > 10) & (f < 120)
    return f[sel][np.argmax(P[sel])]


IE = dict(A=0.90, B=0.95, C=0.92)
setups = {
    "A drives B (5 ms)": ([IE["A"], IE["B"]], [[0, 0], [0.6, 0]], [[0, 0], [5, 0]]),
    "hidden source, 2 and 7 ms": ([IE["A"], IE["B"], IE["C"]], [[0, 0, 0.6], [0, 0, 0.6], [0, 0, 0]], [[0, 0, 2], [0, 0, 7], [0, 0, 0]]),
    "hidden source, equal 4 ms": ([IE["A"], IE["B"], IE["C"]], [[0, 0, 0.6], [0, 0, 0.6], [0, 0, 0]], [[0, 0, 4], [0, 0, 4], [0, 0, 0]]),
    "no link": ([IE["A"], IE["B"]], [[0, 0], [0, 0]], [[0, 0], [0, 0]]),
}
for name, (ie, C, D) in setups.items():
    K = len(ie)
    for perturb in [False, True]:
        pul = None
        ptimes, ptr = pulse_train(7, n, dt)
        if perturb:
            pul = np.zeros((n, len(seeds), K), dtype=np.float32)
            pul[:, :, 0] = ptr[:, None]
        out = sim_net(ie, C, D, T, seeds, dt=dt, pulses=pul)
        for r in range(len(seeds)):
            xA = out[::step, r, 0].astype(float)
            xB = out[::step, r, 1].astype(float)
            f0 = peak(xB)
            band = (f0 - 8, f0 + 8)
            plv, lag, conc, conc_s, npul = analyse(xA, xB, ptimes, band, f0)
            print(f"{name:28s} pulses={'yes' if perturb else 'no '} seed {seeds[r]}: fB {f0:.0f} Hz fA {peak(xA):.0f} PLV {plv:.3f} lag {lag:+.1f} ms  B-phase concentration after pulse {conc:.3f} (sham {conc_s:.3f}, n={npul})")
    sys.stdout.flush()
