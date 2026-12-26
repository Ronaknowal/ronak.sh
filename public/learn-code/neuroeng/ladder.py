"""The decade chart: from one ion to one spike, and from a pore to an arm.

Every value is marked:
  [source]  a number read from a paper, with its conditions
  [choice]  a number this page picks, stated as a choice
  [ours]    arithmetic this file does on the two above
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

e = 1.602176634e-19        # C   [source] NIST CODATA, exact by definition of the SI
g_channel = 20e-12         # S   [source] Kunze et al. 1985, J Gen Physiol 86:691: 20 pS at 20 C,
                           #     measured in a HEART CELL, not in a neuron.  Used for size only.
t_open = 1.0e-3            # s   [source] same heart cell, mean open time about 1.0 ms, -60..-40 mV
Cm = 0.9e-6                # F/cm^2 [source] Gentet, Stuart & Clements 2000, Biophys J 79:314
v_inside = 77.58e-3        # V   [source] Kuang et al. 2022, Table 2: 77.58 +/- 2.27 mV, threshold to
                           #     peak, 17 regular-spiking layer 5 pyramidal cells, mouse, 22-24 C
v_rest, v_thresh = -60.35e-3, -39.76e-3   # V [source] same table, same 17 cells
v_outside = 116e-6         # V   [source] Okun, Lak, Carandini & Harris 2016, PLOS ONE 11:e0151180:
                           #     116 +/- 26 uV peak to peak, 64 units, two mice, outside the cells
v_nerve = 49.0             # m/s [source] Cetiner Seker & Bayrak 2026: one laboratory's normal floor
premotor = 185e-3          # s   [source] Kennefick et al. 2014, PLOS ONE 9:e113563: simple reaction,
                           #     fixed 1,500 ms foreperiod, 18 adults

drive = 50e-3              # V   [choice] driving force across one open channel
d_soma = 20e-6             # m   [choice] a cell body taken as a bare sphere
dV = 80e-3                 # V   [choice] the swing of a spike: the 77.58 mV above, to one digit
arm = 0.8                  # m   [choice] shoulder to hand
pore = 1e-9                # m   [choice] a channel pore, order of magnitude only

i_channel = g_channel * drive                      # A     [ours]
q_open = i_channel * t_open                        # C     [ours]
area_cm2 = np.pi * (d_soma * 100) ** 2             # cm^2  [ours] sphere, d in cm
C_soma = Cm * area_cm2                             # F     [ours]
q_spike = C_soma * dV                              # C     [ours]

print("CHARGE")
print(f"  one ion                       {e:10.3e} C                      [source]")
print(f"  one opening, heart-cell channel {q_open:8.3e} C = {q_open / e:6.0f} ions      [ours] 20 pS x 50 mV x 1.0 ms")
print(f"  one spike, 20 um sphere       {q_spike:10.3e} C = {q_spike / e:9.3e} ions   [ours] 0.9 uF/cm2 x area x 80 mV")
print(f"  the spike's charge is A FLOOR: at least {q_spike * 1e12:.3f} pC for this sphere and this swing")
print(f"  decades, one ion to one spike {np.log10(q_spike / e):10.2f}                        [ours]")
print()
print("OPENINGS THAT WOULD CARRY THAT CHARGE: not a floor, it moves with the drive assumed")
for mv in (20, 50, 65, 110):
    q = g_channel * mv * 1e-3 * t_open
    mark = "   <- this page's choice" if mv == 50 else ""
    print(f"  drive {mv:3d} mV   one opening {q * 1e15:4.2f} fC   openings {q_spike / q:6.0f}{mark}")
print()
print("VOLTAGE")
print(f"  across one open channel       {drive * 1e3:10.1f} mV                     [choice]")
print(f"  the spike's swing             {dV * 1e3:10.1f} mV                     [choice]")
print(f"  decades between those two     {np.log10(dV / drive):10.2f}   two choices of this page: measures nothing")
print(f"  a spike outside the cell      {v_outside * 1e6:10.1f} uV                     [source]")
print(f"  a spike inside the cell       {v_inside * 1e3:10.2f} mV, about 80 mV        [source]")
print(f"  decades, outside to inside    {np.log10(dV / v_outside):10.2f}   with 80 mV               [ours]")
print(f"                                {np.log10(v_inside / v_outside):10.2f}   with 77.58 mV            [ours]")
print(f"  rest to peak, same cells      {(v_thresh + v_inside - v_rest) * 1e3:10.2f} mV                     [ours]")
print()
print("TIME")
print(f"  one channel stays open        {t_open * 1e3:10.2f} ms  (heart cell)        [source]")
print(f"  shoulder to hand at 49 m/s    {arm / v_nerve * 1e3:10.2f} ms                     [ours]")
print(f"  signal to muscle active       {premotor * 1e3:10.1f} ms  (simple reaction)   [source]")
print(f"  decades, opening to reaction  {np.log10(premotor / t_open):10.2f}                        [ours]")
print()
print("DISTANCE")
print(f"  a channel pore                {pore:10.1e} m                      [choice]")
print(f"  the cell body                 {d_soma:10.1e} m                      [choice]")
print(f"  shoulder to hand              {arm:10.1e} m                      [choice]")
print(f"  decades, pore to arm          {np.log10(arm / pore):10.2f}   two choices of this page")
print()
print("CHECKS")
print(f"  one channel current           {i_channel * 1e12:10.2f} pA                     [ours]")
print(f"  area of the sphere            {area_cm2:10.3e} cm2                    [ours]")
print(f"  capacitance of the sphere     {C_soma * 1e12:10.2f} pF                     [ours]")
print(f"  charge per cm2 per spike      {Cm * dV * 1e9:10.2f} nC/cm2                 [ours]")
