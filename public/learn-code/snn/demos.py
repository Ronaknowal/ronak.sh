"""Small demonstrations for the drawings and labs. Writes demos.json; prints what the page quotes.

1. One cell, three inputs that each fire once: fires or not against the spread of their arrival
   times, for three synaptic time constants (counts are equal in every case).
2. The shape of one postsynaptic potential against its formula.
3. The exact case: one cell under a steady I_syn, simulated with the network's own update, against
   the rate formula (simlib.exact_rate, copied unchanged from the Simulation Workflows lesson).
4. Conversion: a non-leaky integrate-and-fire unit against ReLU, reset by subtraction or to rest,
   in exact rational arithmetic (fractions), and the same in floating point.
5. The firing probability of each 1 ms bin of channels 0-3 (class A's group) in both classes,
   reflected and clipped worlds.
"""
import json, os, sys
from fractions import Fraction
import numpy as np
import snnlib as L, simlib

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
out = {}

# ---- 1 and 2: one cell, continuous time sampled at 0.1 ms, the network's update rule
TAU_M = 10.0
DT = 0.1


def psp_peak(tau_s, tau_m=TAU_M):
    """Peak of one input of weight 1 (mV/ms jump of I_syn), from rest, no reset."""
    tp = tau_m * tau_s * np.log(tau_m / tau_s) / (tau_m - tau_s)
    return tp, tau_m * tau_s / (tau_m - tau_s) * (np.exp(-tp / tau_m) - np.exp(-tp / tau_s))


def cell(times, w, tau_s, T=80.0, tau_m=TAU_M, dt=DT):
    a, b = np.exp(-dt / tau_s), np.exp(-dt / tau_m)
    c = tau_m * (1 - b)
    steps = int(round(T / dt))
    kick = np.zeros(steps)
    for t in times:
        kick[int(round(t / dt))] += w
    I = V = 0.0
    spikes, trace = [], []
    for k in range(steps):
        if V > L.THETA:
            spikes.append(round(k * dt, 1)); V = 0.0
        trace.append(V)
        I, V = a * I + kick[k], b * V + c * I
    return spikes, trace


# Weight per tau_syn: two coincident inputs peak at 0.9 of the threshold (so three can fire).
coinc = {}
for tau_s in (2.0, 5.0, 20.0):
    tp, pk = psp_peak(tau_s)
    w = 0.45 * L.THETA / pk
    rows = []
    for spread in (0, 1, 2, 4, 6, 8, 10, 12, 16, 20):
        sp, _ = cell([10.0, 10.0 + spread / 2, 10.0 + spread], w, tau_s)
        rows.append([spread, len(sp)])
    widest = max(s for s, n in rows if n > 0) if any(n for _, n in rows) else None
    coinc[str(tau_s)] = dict(weight=w, peak_time=tp, rows=rows, widest_firing_spread=widest)
    print(f"tau_syn {tau_s} ms: weight {w:.3f} mV/ms per spike; output spikes against spread (ms):", rows)
out["coincidence"] = coinc

# PSP shape: simulated against the formula, tau_syn 5 ms, weight 1
tp, pk = psp_peak(5.0)
_, tr = cell([0.0], 1.0, 5.0, T=60.0)
t = np.arange(len(tr)) * DT
formula = TAU_M * 5.0 / (TAU_M - 5.0) * (np.exp(-t / TAU_M) - np.exp(-t / 5.0))
out["psp"] = dict(t=t[::5].round(2).tolist(), v=np.array(tr)[::5].round(5).tolist(), peak_time=tp, peak=pk,
                  max_gap=float(np.abs(np.array(tr) - formula).max()))
print(f"PSP, tau_syn 5 ms, tau_m 10 ms, weight 1 mV/ms: peak {pk:.4f} mV at {tp:.3f} ms (formula); "
      f"simulation at 0.1 ms differs from the formula by at most {out['psp']['max_gap']:.2e} mV")

# ---- 3: the exact case
rows = []
for tau_m in (5.0, 10.0):
    for I0 in (5.0, 6.0, 8.0, 12.0):
        b = np.exp(-1.0 / tau_m); c = tau_m * (1 - b)
        V, n, first, last = 0.0, 0, None, None
        for k in range(20000):
            if V > L.THETA:
                n += 1; first = k if first is None else first; last = k; V = 0.0
            V = b * V + c * I0
        sim = 1000.0 * (n - 1) / (last - first)
        f = float(simlib.exact_rate(I0, tau=tau_m, EL=0.0, theta=L.THETA, vr=0.0, tref=0.0, gL=1.0 / tau_m))
        bound = f / (1 + f / 1000.0)
        rows.append(dict(tau_m=tau_m, I_syn=I0, formula=f, simulated=sim, tick_rule_low=bound))
        print(f"tau_m {tau_m} ms, I_syn {I0} mV/ms: formula {f:.3f} Hz, simulated at dt 1 ms {sim:.3f} Hz, "
              f"tick rule allows {bound:.3f} to {f:.3f} Hz")
out["exact_case"] = rows

# ---- 4: conversion
conv = []
for a in (Fraction(3, 10), Fraction(73, 100)):
    for N in (10, 100, 1000):
        for mode in ("subtract", "rest"):
            V, s = Fraction(0), 0
            Vf, sf = 0.0, 0
            for _ in range(N):
                V += a; Vf += float(a)
                if V >= 1:
                    s += 1; V = V - 1 if mode == "subtract" else Fraction(0)
                if Vf >= 1.0:
                    sf += 1; Vf = Vf - 1.0 if mode == "subtract" else 0.0
            conv.append(dict(a=float(a), N=N, reset=mode, rate_exact=s / N, rate_float=sf / N))
            print(f"input {float(a)} per step, {N} steps, reset {'by subtraction' if mode == 'subtract' else 'to rest'}: "
                  f"rate {s / N:.4f} exactly, {sf / N:.4f} in floating point (ReLU {float(a)})")
out["conversion"] = conv

# ---- 5: per-bin firing probability
bins = {}
for edge in ("reflect", "clip"):
    times, y, _ = L.make_world(4242, 20000, edge=edge)
    x = L.raster(times)
    g = x[:, :, :4].sum(2) / 4.0          # mean count per channel of 0-3 in each 1 ms step
    bins[edge] = {"A": g[y == 0].mean(0).round(5).tolist(), "B": g[y == 1].mean(0).round(5).tolist()}
    mid = slice(40, 60)
    print(f"{edge}: spikes per channel per 1 ms bin, channels 0-3, middle bins 40-60 ms vs edge bins 0-5 ms:",
          f"class A {np.mean(bins[edge]['A'][mid]):.4f} vs {np.mean(bins[edge]['A'][:5]):.4f};",
          f"class B {np.mean(bins[edge]['B'][mid]):.4f} vs {np.mean(bins[edge]['B'][:5]):.4f}")
out["bins"] = bins
json.dump(out, open(os.path.join(HERE, "demos.json"), "w"))
