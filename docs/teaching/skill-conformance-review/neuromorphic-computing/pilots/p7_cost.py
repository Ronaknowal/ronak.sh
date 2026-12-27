"""Pilot 7: exact arithmetic for the energy sections (no randomness)."""
import sys
sys.stdout.reconfigure(encoding="utf-8")

# ODIN power model, Frenkel et al. 2019 eq. (2), constants at 0.55 V (Fig. 8b, checked on the page image)
P_LEAK, P_IDLE, E_SOP = 27.3e-6, 1.78e-6, 8.43e-12     # W, W per MHz, J
def odin_power(f_mhz, r_sop):
    return P_LEAK + P_IDLE * f_mhz + E_SOP * r_sop
for f, r in ((75, 37.5e6), (1.3, 650e3), (10, 5e6), (75, 5e6), (10, 650e3), (75, 650e3)):
    P = odin_power(f, r)
    print(f"ODIN f {f} MHz r {r:.3g} SOP/s: P {P*1e6:.2f} uW, global E/SOP {P/r*1e12:.2f} pJ, leak share {P_LEAK/P:.2f}, idle share {P_IDLE*f/P:.2f}")

# Keyword spotter, Blouw et al. 2019 Table 1 (checked on the page image): idle W, running W, inf/s, J/inf
KWS = {"GPU": (14.97, 37.83, 770.39, 0.0298), "CPU": (17.01, 28.48, 1813.63, 0.0063), "Jetson": (2.64, 4.98, 419, 0.0056),
       "Movidius": (0.210, 0.647, 300, 0.0015), "Loihi": (0.029, 0.110, 296, 0.00027)}
print("\nKWS energy per inference under three boundaries (mJ):")
for k, (idle, run, ips, jinf) in KWS.items():
    dyn = (run - idle) / ips; tot = run / ips; rt = idle * 0.010 + dyn     # real time: 100 inferences per second
    print(f"  {k:9s} dynamic {dyn*1e3:.3f} (table {jinf*1e3:.3f})  total while running {tot*1e3:.3f}  total at 100/s {rt*1e3:.3f}")
lo = KWS["Loihi"]
for k in ("CPU", "Movidius", "GPU", "Jetson"):
    v = KWS[k]
    d = lambda t: (t[1] - t[0]) / t[2]
    print(f"  ratio {k}/Loihi: dynamic {d(v)/d(lo):.1f}  total running {(v[1]/v[2])/(lo[1]/lo[2]):.1f}  real time {(v[0]*0.01+d(v))/(lo[0]*0.01+d(lo)):.1f}")

# Row 30's network, one trial of 100 ms at dt 1 ms: 16 inputs x 2 spikes, 32 hidden, 2 readout cells
hid_spk_per_cell = 0.6208   # mean of row 30's ten final worlds (finals-nets_spike.stdout.txt)
in_spk = 32
syn_events = in_spk * 32 + hid_spk_per_cell * 32 * 2
neuron_updates = 100 * (32 + 2)
dense_macs = 100 * (16 * 32 + 32 * 2)
print(f"\nrow 30 network per trial: synaptic events {syn_events:.1f}, neuron updates {neuron_updates}, dense MACs {dense_macs}")
# ODIN-like chip: SOP energy includes weight read, neuron read/update; real time vs accelerated
t_trial = 0.1
dyn = syn_events * E_SOP
print(f"ODIN-like: dynamic {dyn*1e9:.2f} nJ; leakage over a real-time trial {P_LEAK*t_trial*1e6:.3f} uJ; idle at 1.3 MHz {P_IDLE*1.3*t_trial*1e6:.3f} uJ")
t_acc = syn_events / 37.5e6
print(f"  accelerated (75 MHz, max rate): time {t_acc*1e6:.1f} us, leak {P_LEAK*t_acc*1e9:.3f} nJ, idle {P_IDLE*75*t_acc*1e9:.3f} nJ, total {(dyn+P_LEAK*t_acc+P_IDLE*75*t_acc)*1e9:.2f} nJ")

# Conceptual per-operation table, 45 nm (Horowitz via Lemaire 2022 and Sze 2017): pJ
e = dict(add32=0.1, mul32=3.1, add8=0.1 / 3.3, mul8=3.1 / 15.5, sram8k=10.0)
for prec in ("32", "8"):
    add, mul, rd = e["add" + prec], e["mul" + prec], e["sram8k"]
    E_dense = dense_macs * (add + mul + rd)                         # every weight read and used every step
    E_skip = 100 * 16 * add + in_spk * 32 * (add + mul + rd) + 100 * 32 * 2 * (add + mul + rd)  # check zeros; twin-like readout dense
    E_event_syn = syn_events * (add + rd + 2 * rd)                  # weight read, state read and write
    E_leak = neuron_updates * (mul + 2 * rd)
    print(f"{prec}-bit: dense clocked {E_dense/1e3:.1f} nJ | event synaptic {E_event_syn/1e3:.2f} nJ + per-step neuron updates {E_leak/1e3:.2f} nJ")
