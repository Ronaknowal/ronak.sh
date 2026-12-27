"""Every energy number on the page: arithmetic on published constants (no randomness).

1. ODIN's measured power model (Frenkel et al. 2019, eq. 2, 0.55 V, 24 degrees C):
   P = P_leak + P_idle * f_clk + E_SOP * r_SOP.
2. The keyword-spotting measurement of Blouw et al. 2019 (Table 1) under three boundaries.
3. One trial of the SNN lesson's network under the three bills, on an ODIN-like core and under a
   per-operation table (45 nm figures from Horowitz as quoted by Lemaire et al. 2022 and Sze et al. 2017).
The hidden spike counts come from the final runs (runs/finals-chip.json). Writes runs/energy.json.
"""
import json, os, sys
import numpy as np
import plan as P

sys.stdout.reconfigure(encoding="utf-8")
out = {}

# 1. ODIN, constants of Fig. 8b
P_LEAK, P_IDLE, E_SOP = 27.3e-6, 1.78e-6, 8.43e-12          # W, W per MHz, J
F_MAX = 75.0                                                  # MHz at 0.55 V; one operation takes two cycles


def odin(f_mhz, r):
    p = P_LEAK + P_IDLE * f_mhz + E_SOP * r
    return dict(f_mhz=f_mhz, rate=r, power_uW=p * 1e6, global_pJ=p / r * 1e12, leak_share=P_LEAK / p, idle_share=P_IDLE * f_mhz / p, sop_share=E_SOP * r / p)


out["odin"] = [odin(f, r) for f, r in ((75, 37.5e6), (1.3, 650e3), (10, 5e6), (75, 5e6), (10, 650e3), (75, 650e3))]
print("ODIN's power model at six operating points")
for o in out["odin"]:
    print(f"  clock {o['f_mhz']} MHz, {o['rate']:.3g} operations/s: {o['power_uW']:.2f} uW, global energy per operation {o['global_pJ']:.2f} pJ"
          f" (leakage {o['leak_share']:.0%}, clock {o['idle_share']:.0%}, operations {o['sop_share']:.0%})")

# 2. Keyword spotting, Blouw et al. 2019 Table 1: idle W, running W, inferences/s, J per inference (dynamic)
KWS = {"GPU": (14.97, 37.83, 770.39, 0.0298), "CPU": (17.01, 28.48, 1813.63, 0.0063), "Jetson": (2.64, 4.98, 419, 0.0056),
       "Movidius": (0.210, 0.647, 300, 0.0015), "Loihi": (0.029, 0.110, 296, 0.00027)}
RATE = 100.0                                                  # inferences per second in real time (10 ms frames)
kws = {}
print(f"keyword spotter, energy per inference (mJ) under three boundaries; real time = {RATE:.0f} per second")
for k, (idle, run, ips, jinf) in KWS.items():
    dyn = (run - idle) / ips
    kws[k] = dict(dynamic_mJ=dyn * 1e3, table_mJ=jinf * 1e3, running_mJ=run / ips * 1e3, realtime_mJ=(idle / RATE + dyn) * 1e3)
    print(f"  {k}: dynamic {kws[k]['dynamic_mJ']:.3f} (Table 1: {jinf * 1e3:.2f}), total while running {kws[k]['running_mJ']:.3f}, total at {RATE:.0f}/s {kws[k]['realtime_mJ']:.3f}")
ratios = {}
for k in ("CPU", "GPU", "Jetson", "Movidius"):
    ratios[k] = {b: kws[k][b] / kws["Loihi"][b] for b in ("dynamic_mJ", "running_mJ", "realtime_mJ")}
    print(f"  {k} / Loihi: dynamic {ratios[k]['dynamic_mJ']:.1f}, total while running {ratios[k]['running_mJ']:.1f}, total at {RATE:.0f}/s {ratios[k]['realtime_mJ']:.1f}")
out["kws"], out["kws_ratios"] = kws, ratios

# 3. One 100 ms trial of the SNN lesson's network (16 inputs x 2 spikes -> 32 hidden cells -> 2 readout cells)
chip = json.load(open(os.path.join(P.RUNS, "finals-chip.json")))["rows"]
spk_float = float(np.mean([r["float_spikes"] for r in chip]))
spk_3 = float(np.mean([r["widths"]["3"]["chip B_V 6 spikes"] for r in chip]))
IN_SPIKES, HID, OUT, STEPS, T_TRIAL = 32, 32, 2, 100, 0.1
trial = {}
for name, spk in (("float", spk_float), ("3 bits", spk_3)):
    sops = IN_SPIKES * HID + spk * HID * OUT
    dyn = sops * E_SOP
    leak_rt, idle_rt = P_LEAK * T_TRIAL, P_IDLE * 1.3 * T_TRIAL
    t_acc = sops / (F_MAX * 1e6 / 2)
    acc_total = dyn + (P_LEAK + P_IDLE * F_MAX) * t_acc
    trial[name] = dict(hidden_spikes_per_cell=spk, sops=sops, dynamic_nJ=dyn * 1e9, leak_realtime_uJ=leak_rt * 1e6, clock_realtime_uJ=idle_rt * 1e6,
                       sop_share_realtime=dyn / (dyn + leak_rt + idle_rt), accelerated_us=t_acc * 1e6, accelerated_total_nJ=acc_total * 1e9)
    print(f"ODIN-like core, network as {name}: {spk:.4f} hidden spikes per cell, {sops:.1f} synaptic operations per trial, {dyn * 1e9:.2f} nJ of them;"
          f" real time (100 ms, clock 1.3 MHz): leakage {leak_rt * 1e6:.3f} uJ, clock {idle_rt * 1e6:.3f} uJ, operations {trial[name]['sop_share_realtime']:.2%} of the total;"
          f" accelerated (75 MHz, busiest rate): {t_acc * 1e6:.1f} us, total {acc_total * 1e9:.2f} nJ")
out["trial_odin"] = trial

# The per-operation table (pJ): 32-bit integer add and multiply, SRAM access of an 8 kB memory
E = dict(add32=0.1, mul32=3.1, rd=10.0)
E["add8"], E["mul8"] = E["add32"] / 3.3, E["mul32"] / 15.5
updates = STEPS * (HID + OUT)
dense_macs = STEPS * (16 * HID + HID * OUT)
sops = trial["float"]["sops"]
bills = {}
for prec in ("32", "8"):
    add, mul, rd = E["add" + prec], E["mul" + prec], E["rd"]
    bills[prec] = dict(dense_nJ=dense_macs * (add + mul + rd) / 1e3, event_nJ=sops * (add + 3 * rd) / 1e3,
                       skip_checks_nJ=STEPS * 16 * add / 1e3, updates_nJ=updates * (mul + 2 * rd) / 1e3)
    b = bills[prec]
    print(f"{prec}-bit table, one trial: dense clocked {b['dense_nJ']:.1f} nJ; event-driven synaptic work {b['event_nJ']:.2f} nJ;"
          f" zero-skipping adds {b['skip_checks_nJ']:.2f} nJ of checks; per-step neuron updates {b['updates_nJ']:.2f} nJ (both ways)")
cross = (E["add32"] + E["mul32"] + E["rd"]) / (E["add32"] + 3 * E["rd"])
print(f"crossover activity (32-bit table, memory counted once per weight and per state read or write): {cross:.4f}")
print(f"activity of the network's input layer: {IN_SPIKES / (16 * STEPS):.3f} spikes per input per step")
out.update(table=E, bills=bills, crossover=cross, updates=updates, dense_macs=dense_macs, input_activity=IN_SPIKES / (16 * STEPS))
json.dump(out, open(os.path.join(P.RUNS, "energy.json"), "w"), indent=1)
