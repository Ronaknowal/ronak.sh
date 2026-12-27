"""F3: what raises synchrony measures when the timing of spikes does not change.

Spike-field part. Each trial (1 s) has a field = amp x rhythm + noise; the rhythm is narrow-band at
40 Hz (AR(2), pole radius 0.97, scaled to rms 1); the noise is white with rms 1 or 4. Spikes are
Poisson with rate R x exp(nu cos(phase)) / I0(nu), the phase being the rhythm's true phase: nu, the
locking concentration, fixes the timing. The phase used by every measure is read from the field
(32-48 Hz band), as in a recording. Conditions share their random numbers, so they differ only in:
  base (R 10 Hz, amp 1, nu 0.5); rate +20 % (R 12); power +69 % (amp 1.3); both; timing (nu 0.6).
Measures: PLV; PPC over pairs of spikes from different trials; spike-field coherence (multitaper,
38-42 Hz); matched PPC (trials matched on band power in 10 bins, spikes subsampled to one count).
Small-count arm: PLV and PPC of base and rate +20 % with spikes subsampled to 30 and 100.
Field-field part. Receiver = g x sender (delayed 8 ms) + its own rhythm (rms 0.8) + white noise
(rms 1); sender = rhythm x amp + white noise (rms 1). Base g 0.4, amp 1; sender power +69 % (amp 1.3);
link 0.5 (control). Coherence |C| at 40 Hz and transfer |S_xy|/S_xx, 60 s.
20 runs (seeds 27400 + run). Writes runs/f3_confounds_runs20.json.  python -B f3_confounds.py [--check]
"""
import json
import pathlib
import sys
import time

import numpy as np
from scipy import signal

sys.stdout.reconfigure(encoding="utf-8")
HERE = pathlib.Path(__file__).resolve().parent
FS, F0, NTR, NT, PAD = 1000.0, 40.0, 300, 1000, 300
B_BP, A_BP = signal.butter(3, [(F0 - 8) / (FS / 2), (F0 + 8) / (FS / 2)], btype='band')
TAPERS = signal.windows.dpss(NT, 3, Kmax=5)
FREQS = np.fft.rfftfreq(NT, 1 / FS)
KB = (FREQS >= F0 - 2) & (FREQS <= F0 + 2)
CONDS = {'base': (10.0, 1.0, 0.5), 'rate +20%': (12.0, 1.0, 0.5), 'power +69%': (10.0, 1.3, 0.5),
         'both': (12.0, 1.3, 0.5), 'timing': (10.0, 1.0, 0.6)}
t0 = time.process_time()


def rhythm(rng, n, radius=0.97):
    w = 2 * np.pi * F0 / FS
    s = signal.lfilter([1.0], [1.0, -2 * radius * np.cos(w), radius * radius], rng.standard_normal(n + 500))[500:]
    return s / s.std()


def ppc_across(ph, trial):
    """Mean cosine of phase differences over pairs of spikes from different trials."""
    z = np.exp(1j * ph)
    tot = z.sum()
    per = np.bincount(trial, weights=z.real) + 1j * np.bincount(trial, weights=z.imag)
    nt = np.bincount(trial)
    num = abs(tot) ** 2 - np.sum(abs(per) ** 2)
    den = len(ph) ** 2 - np.sum(nt ** 2)
    return float(num / den)


def spike_field(seed, noise):
    rf, rs = np.random.default_rng(seed), np.random.default_rng(seed + 1000)
    acc = {c: dict(ph=[], tr=[], sxy=0, sxx=0, syy=0, pow=[]) for c in CONDS}
    for t in range(NTR):
        g = rhythm(rf, NT + 2 * PAD)
        true_ph = np.angle(signal.hilbert(g))[PAD:PAD + NT]
        nz = rf.standard_normal(NT + 2 * PAD)
        u = rs.random(NT)
        for c, (rate, amp, nu) in CONDS.items():
            lfp = amp * g + noise * nz
            band = signal.filtfilt(B_BP, A_BP, lfp)
            an = signal.hilbert(band)[PAD:PAD + NT]
            ph = np.angle(an)
            lam = rate / FS * np.exp(nu * np.cos(true_ph)) / np.i0(nu)
            spk = u < lam
            A = acc[c]
            A['ph'].append(ph[spk]); A['tr'].append(np.full(spk.sum(), t)); A['pow'].append(float(np.mean(abs(an) ** 2)))
            X = np.fft.rfft(TAPERS * (spk - spk.mean()), axis=1)
            Y = np.fft.rfft(TAPERS * lfp[PAD:PAD + NT], axis=1)
            A['sxy'] = A['sxy'] + (X * np.conj(Y)).sum(0)
            A['sxx'] = A['sxx'] + (abs(X) ** 2).sum(0)
            A['syy'] = A['syy'] + (abs(Y) ** 2).sum(0)
    res = {}
    for c, A in acc.items():
        ph, tr = np.concatenate(A['ph']), np.concatenate(A['tr']).astype(int)
        coh = abs(A['sxy']) ** 2 / (A['sxx'] * A['syy'])
        res[c] = dict(N=int(len(ph)), plv=float(abs(np.exp(1j * ph).mean())), ppc=ppc_across(ph, tr),
                      sfc=float(coh[KB].mean()))
        A['ph'], A['tr'] = ph, tr
    # matched comparison: each condition against base
    rm = np.random.default_rng(seed + 2000)
    for c in CONDS:
        if c == 'base':
            continue
        pb, pc = np.array(acc['base']['pow']), np.array(acc[c]['pow'])
        edges = np.quantile(np.concatenate([pb, pc]), np.linspace(0, 1, 11))
        bb, bc = np.clip(np.searchsorted(edges, pb, 'right') - 1, 0, 9), np.clip(np.searchsorted(edges, pc, 'right') - 1, 0, 9)
        keep_b, keep_c = [], []
        for k in range(10):
            ib, ic = np.where(bb == k)[0], np.where(bc == k)[0]
            m = min(len(ib), len(ic))
            keep_b += list(rm.choice(ib, m, replace=False)); keep_c += list(rm.choice(ic, m, replace=False))
        sel_b, sel_c = np.isin(acc['base']['tr'], keep_b), np.isin(acc[c]['tr'], keep_c)
        n = min(sel_b.sum(), sel_c.sum())
        out = []
        for name, sel in (('base', sel_b), (c, sel_c)):
            idx = rm.choice(np.where(sel)[0], n, replace=False)
            out.append(ppc_across(acc[name]['ph'][idx], acc[name]['tr'][idx]))
        res[c]['matched'] = dict(trials=len(keep_b), spikes=int(n), ppc_base=out[0], ppc=out[1])
    # small-count arm: 50 subsamples per count
    small = {}
    for c in ('base', 'rate +20%'):
        for n in (30, 100):
            v_plv, v_ppc = [], []
            for _ in range(50):
                idx = rm.choice(len(acc[c]['ph']), n, replace=False)
                v_plv.append(abs(np.exp(1j * acc[c]['ph'][idx]).mean())); v_ppc.append(ppc_across(acc[c]['ph'][idx], acc[c]['tr'][idx]))
            small[f"{c}|{n}"] = dict(plv=float(np.mean(v_plv)), ppc=float(np.mean(v_ppc)))
    res['small'] = small
    return res


def field_field(seed, amp, g, n=60000, delay=8):
    rng = np.random.default_rng(seed + 3000)
    full = amp * rhythm(rng, n + delay) + rng.standard_normal(n + delay)
    send = full[delay:]
    recv = g * full[:n] + 0.8 * rhythm(rng, n) + rng.standard_normal(n)
    f, Cxy = signal.coherence(send, recv, fs=FS, nperseg=500)
    _, Pxy = signal.csd(send, recv, fs=FS, nperseg=500)
    _, Pxx = signal.welch(send, fs=FS, nperseg=500)
    k = np.argmin(abs(f - F0))
    return dict(coherence=float(Cxy[k]), transfer=float(abs(Pxy[k]) / Pxx[k]))


CHECK = '--check' in sys.argv
runs = []
for r in ([1] if CHECK else range(1, 21)):
    seed = 1 if CHECK else 27400 + r
    rec = dict(run=r, spike_field={str(nz): spike_field(seed, nz) for nz in (1.0, 4.0)},
               field_field={'base': field_field(seed, 1.0, 0.4), 'power +69%': field_field(seed, 1.3, 0.4),
                            'link 0.5': field_field(seed, 1.0, 0.5)})
    runs.append(rec)
    sf = rec['spike_field']['4.0']
    print(f"run {r}: noise 4: PPC base {sf['base']['ppc']:.4f}, rate {sf['rate +20%']['ppc']:.4f}, power {sf['power +69%']['ppc']:.4f}; "
          f"SFC base {sf['base']['sfc']:.4f} rate {sf['rate +20%']['sfc']:.4f}; processor s {time.process_time() - t0:.0f}")
    sys.stdout.flush()
from scipy.special import i0, i1
truth = {nu: float((i1(nu) / i0(nu)) ** 2) for nu in (0.5, 0.6)}
out = dict(part='F3', conditions={c: dict(rate=v[0], amp=v[1], nu=v[2]) for c, v in CONDS.items()},
           true_ppc={str(k): v for k, v in truth.items()}, runs=runs, cpu_seconds=time.process_time() - t0)
if CHECK:
    print(json.dumps(runs[0]['spike_field']['4.0']['small']), json.dumps({c: runs[0]['spike_field']['4.0'][c].get('matched') for c in CONDS}))
    sys.exit(0)
(HERE / "runs").mkdir(exist_ok=True)
(HERE / "runs" / "f3_confounds_runs20.json").write_text(json.dumps(out), encoding="utf-8")
print(f"true PPC for nu 0.5 and 0.6: {truth[0.5]:.4f} {truth[0.6]:.4f}")
print(f"wrote runs/f3_confounds_runs20.json; processor s {out['cpu_seconds']:.0f}")
