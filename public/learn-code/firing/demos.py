"""The page's deterministic figures and numbers: one spike taken apart, the charge it costs,
threshold against pulse length, the second pulse, two protocols for the squid set's onset,
steady current-voltage curves, the 0/0 point of a rate function, and adaptation on an integrator.
Writes demos.json; prints a summary. About two processor minutes."""
import json
import time
import warnings

import numpy as np

from hhlib import Integrator, Interneuron, Membrane, Squid, knee, lif_rate, rest, slope_conductance, steady, steady_current

t_start = time.process_time()
out = {}


def pulse_run(model, amps, dur, T, dt=0.005, record=False):
    """Pulses of amplitude amps (array) and length dur from t = 1 ms."""
    cells = Membrane(model, amps.shape)
    count = np.zeros(amps.shape, int)
    rec = []
    for k in range(int(round(T / dt))):
        t = k * dt
        I = np.where(1.0 <= t < 1.0 + dur, amps, 0.0) if 1.0 <= t < 1.0 + dur else 0.0 * amps
        count += cells.step(I, dt)
        if record and k % 10 == 0:
            rec.append([t, cells.V[0], cells.m[0], cells.h[0], cells.n[0], cells.gNa[0], cells.gK[0]])
    return count, np.array(rec)


def threshold(model, dur, top=400.0, T=40.0):
    """Smallest pulse amplitude (uA/cm2) of length dur that gives a spike: 4 rounds of 41 amplitudes."""
    lo, hi = 0.0, top
    for _ in range(4):
        a = np.linspace(lo, hi, 41)
        c, _ = pulse_run(model, a, dur, T + dur)
        k = int(np.argmax(c > 0))
        if c[k] == 0:
            return None
        lo, hi = a[max(k - 1, 0)], a[k]
    return float(hi)


def spike_apart(model, label):
    th = threshold(model, 0.5)
    amp = np.array([1.2 * th])
    _, rec = pulse_run(model, amp, 0.5, 30.0, dt=0.002, record=True)
    t, V, m, h, n, gna, gk = rec.T
    ina, ik = gna * (V - model.ENa), gk * (V - model.EK)
    step = 0.02                                       # recorded every 10 steps of 0.002 ms
    v0 = rest(model)
    q_na = float(-np.sum(np.minimum(ina, 0.0)) * step)
    q_k = float(np.sum(np.maximum(ik, 0.0)) * step)
    peak = float(V.max())
    cmin = model.C * (peak - v0)
    k_on = ik > 0.1 * ik.max()
    overlap = float(np.sum(np.where(k_on, -np.minimum(ina, 0.0), 0.0)) * step / q_na)
    ip = int(np.argmax(V))
    iu = ip + int(np.argmin(V[ip:]))
    above = np.where(V > -20.0)[0]
    res = dict(label=label, pulse_0p5ms_threshold=th, pulse_used=float(amp[0]), rest=v0, peak=peak,
               t_peak=float(t[ip]), width_minus20=float((above[-1] - above[0]) * step),
               undershoot=float(V[iu]), t_undershoot=float(t[iu]), Q_Na=q_na, Q_K=q_k,
               capacitive_minimum=cmin, ratio=q_na / cmin, efficiency=cmin / q_na, overlap_share=overlap,
               gates_at=dict(rest=[float(m[0]), float(h[0]), float(n[0])],
                             peak=[float(m[ip]), float(h[ip]), float(n[ip])],
                             undershoot=[float(m[iu]), float(h[iu]), float(n[iu])]))
    keep = slice(0, None, 5)                          # every 0.1 ms for the drawings
    res["trace"] = dict(t=t[keep].round(3).tolist(), V=V[keep].round(3).tolist(), m=m[keep].round(4).tolist(),
                        h=h[keep].round(4).tolist(), n=n[keep].round(4).tolist(),
                        INa=ina[keep].round(3).tolist(), IK=ik[keep].round(3).tolist())
    return res


squid, warm, inter = Squid(6.3), Squid(18.0), Interneuron()
for key, model in (("squid", squid), ("squid18", warm), ("interneuron", inter)):
    out[key] = spike_apart(model, model.name)
    out[key]["slope_conductance"] = slope_conductance(model)
    kn = knee(model)
    out[key]["knee"] = None if kn is None else dict(current=kn[0], voltage=kn[1])
    s = out[key]
    print(f"{key}: rest {s['rest']:.2f} mV, peak {s['peak']:.2f} mV, width at -20 mV {s['width_minus20']:.3f} ms, "
          f"Q_Na {s['Q_Na']:.1f} nC/cm2, C(peak-rest) {s['capacitive_minimum']:.1f}, ratio {s['ratio']:.2f}, "
          f"efficiency {100 * s['efficiency']:.1f} %, Na entry while K on {s['overlap_share']:.2f}, knee {s['knee']}")

# threshold against pulse length (squid, 6.3 C)
durs = [0.1, 0.5, 1.0, 5.0, 20.0, 50.0]
out["threshold"] = []
for d in durs:
    th = threshold(squid, d, T=60.0)
    out["threshold"].append(dict(duration=d, current=th, charge=th * d))
print("threshold (current, charge):", [(r["duration"], round(r["current"], 3), round(r["charge"], 3)) for r in out["threshold"]])

# the second pulse: 0.5 ms pulses, the first at 1.2 x threshold; smallest second that also fires
out["second_pulse"] = {}
for key, model in (("squid", squid), ("squid18", warm)):
    th = out[key]["pulse_0p5ms_threshold"]
    rows = []
    for gap in (3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 15.0, 20.0, 25.0, 30.0):
        amps = np.linspace(0.0, 30.0 * th, 121)
        cells = Membrane(model, amps.shape)
        count = np.zeros(amps.shape, int)
        dt = 0.005
        for k in range(int(round((gap + 30.0) / dt))):
            t = k * dt
            if 1.0 <= t < 1.5:
                I = 1.2 * th + 0.0 * amps
            elif 1.0 + gap <= t < 1.5 + gap:
                I = amps
            else:
                I = 0.0 * amps
            count += cells.step(I, dt)
        k2 = int(np.argmax(count >= 2))
        rows.append(dict(gap=gap, relative=(float(amps[k2] / th) if count[k2] >= 2 else None)))
    out["second_pulse"][key] = dict(tested_up_to=30.0, rows=rows)
    print(f"second pulse {key}:", [(r["gap"], None if r["relative"] is None else round(r["relative"], 2)) for r in rows])

# two protocols for the squid set's onset: steps from rest, and a downward sweep from a firing state
up = np.arange(5.0, 8.001, 0.05)
cells = Membrane(squid, up.shape)
count = np.zeros(up.shape, int)
dt = 0.01
for k in range(int(3200 / dt)):
    s = cells.step(up, dt)
    if k * dt >= 200:
        count += s
first_step = float(up[np.argmax(count > 0)])
# from a firing state: every copy first fires at 10 uA/cm2 for 300 ms, then steps down to its own current
cells = Membrane(squid, up.shape)
for k in range(int(300 / dt)):
    cells.step(10.0 + 0.0 * up, dt)
count_down = np.zeros(up.shape, int)
for k in range(int(3000 / dt)):
    s = cells.step(up, dt)
    if k * dt >= 1000:
        count_down += s
last_firing = float(up[np.argmax(count_down > 0)]) if (count_down > 0).any() else None
out["onset_protocols"] = dict(step_from_rest_first_firing=first_step, grid=[5.0, 8.0, 0.05], step_window=[200, 3200],
                              from_firing_lowest_firing=last_firing, from_firing_window=[1000, 3000],
                              from_firing_rates=(count_down / 2.0).tolist(), step_rates=(count / 3.0).tolist())
print(f"squid onset: steps from rest fire from {first_step:.2f} uA/cm2; stepped down from firing at 10 it keeps firing from {last_firing:.2f}")

# steady current-voltage curves
for key, model in (("squid", squid), ("interneuron", inter)):
    V = np.arange(-80.0, -30.0, 0.25)
    out[key]["steady_IV"] = dict(V=V.tolist(), I=steady_current(model, V).round(5).tolist())

# the 0/0 point of the squid set's alpha_m at V = -40 mV
with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    Vp = np.array(-40.0)
    naive = 0.1 * (Vp + 40.0) / (1.0 - np.exp(-(Vp + 40.0) / 10.0))
from hhlib import xexp
out["zero_over_zero"] = dict(V=-40.0, naive=str(float(naive)), safe=float(0.1 * xexp(0.0, 10.0)),
                             safe_near=float(0.1 * xexp(1e-6, 10.0)))
print(f"alpha_m at -40 mV: naive {naive}, with the limit {out['zero_over_zero']['safe']}")

# adaptation on an integrator [choice]: C 1, g_L 0.05 mS/cm2, E_L -65, theta -50, V_reset -65 mV, t_ref 2 ms
P = dict(C=1.0, gL=0.05, EL=-65.0, theta=-50.0, Vreset=-65.0, tref=2.0)
out["integrator_example"] = P
d_adapt, tau_adapt = 0.1, 100.0
Is = np.arange(0.0, 4.001, 0.1)
for label, jump in (("plain", 0.0), ("adapting", d_adapt)):
    cells = Integrator(P["C"], P["gL"], P["EL"], P["theta"], P["Vreset"], P["tref"], Is.shape)
    Ia = np.zeros(Is.shape)
    count = np.zeros(Is.shape, int)
    times = []
    for k in range(int(3200 / 0.01)):
        s = cells.step(Is - Ia, 0.01)
        Ia = Ia * np.exp(-0.01 / tau_adapt) + jump * s
        if k * 0.01 >= 200:
            count += s
        if s[20] and k * 0.01 < 500:
            times.append(round(k * 0.01, 2))
    out[f"adapt_{label}"] = dict(I=Is.tolist(), rate=(count / 3.0).tolist(), spike_times_at_2=times)
out["adapt_settings"] = dict(jump=d_adapt, tau=tau_adapt)
out["integrator_exact"] = lif_rate(P["C"], P["gL"], P["EL"], P["theta"], P["Vreset"], P["tref"], Is).tolist()
print("adaptation at 2 uA/cm2: plain", out["adapt_plain"]["rate"][20], "Hz, adapting", out["adapt_adapting"]["rate"][20],
      "Hz; first intervals adapting:", np.diff(out["adapt_adapting"]["spike_times_at_2"][:6]).round(2).tolist())

out["cpu_s"] = time.process_time() - t_start
json.dump(out, open("demos.json", "w"))
print(f"processor time {out['cpu_s']:.1f} s")
