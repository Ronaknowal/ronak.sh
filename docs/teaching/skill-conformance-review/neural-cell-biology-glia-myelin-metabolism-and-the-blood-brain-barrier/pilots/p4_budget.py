"""P4: the arithmetic of the three limits that are not speed, the pond, the
multiplier rival, and a first look at the 'three ways to lose units' world.

Markers: [source] a number read in a paper (see research.md ledger),
[choice] a number this design picks, [ours] arithmetic or simulation here.
Design evidence only: no number here goes on a page.
"""
import sys
import time as _time

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
T0 = _time.process_time()


def sec(t):
    print("\n" + "-" * 74 + "\n" + t + "\n" + "-" * 74)


# ------------------------------------------------------------------ sources
K_T = 0.528              # W/(m K)  [source] Hong 2021 Table 1, page image
RHO_T = 1041.0           # kg/m^3   [source] same
RHO_B, C_B = 1060.0, 3840.0          # [source] same (blood)
OM_LO, OM_HI = 0.003, 0.0154         # 1/s [source] same
Q_HONG = 10383.0         # W/m^3    [source] same
P_MET_M = 0.0116         # W/g      [source] Marblestone 2013 sec. 3.2
RHO_B_M, C_B_M = 1.05e6, 3.9         # g/m^3, J/(g K) [source] Marblestone
F_B_M = 9.3e-9           # m^3/(g s) [source] Marblestone
W_BRAIN = (15.0, 20.0)   # W        [source] Wong 2013
M_BRAIN = 1500.0         # g        [source] Wong 2013
W_PER_KG = 11.0          # W/kg     [source] Wong 2013

# ------------------------------------------------------------------ 1 power
sec("1. Power: the tissue's own bill")
print(f"[ours] {W_BRAIN[0]:.0f} to {W_BRAIN[1]:.0f} W over {M_BRAIN:.0f} g = "
      f"{W_BRAIN[0]/M_BRAIN*1e3:.1f} to {W_BRAIN[1]/M_BRAIN*1e3:.1f} W/kg "
      f"(quoted directly: {W_PER_KG:.0f} W/kg; Marblestone {P_MET_M*1e3:.1f} W/kg;"
      f" Hong's table {Q_HONG/RHO_T:.2f} W/kg)")
print(f"[ours] per mm^3 (1.041 mg): {Q_HONG*1e-9*1e6:.1f} uW (Hong) ; "
      f"{P_MET_M*1.041e-3*1e6:.1f} uW (Marblestone)")

# ------------------------------------------------------------------ 2 heat
sec("2. Heat: what carries it away, and what a limit allows")
sink = RHO_B_M * C_B_M * F_B_M                  # W/(g K)
print(f"[ours] blood carries away {sink*1e3:.1f} mW per gram per kelvin "
      f"(Marblestone's three numbers)")
print(f"[ours] check on their sentence: 2 K x 0.5 g x that = "
      f"{2*0.5*sink*1e3:.1f} mW (they print ~40 mW)")
print(f"[ours] the tissue's own {P_MET_M*1e3:.1f} mW/g therefore sits "
      f"{P_MET_M/sink:.2f} K above arterial blood")
for lim in [0.5, 1.0, 2.0]:
    print(f"[ours] spread evenly, a {lim:.1f} K limit allows {lim*sink*1e3:5.1f} mW/g"
          f" = {lim*sink/P_MET_M:.1f} x the tissue's own power;"
          f" whole 1500 g: {lim*sink*M_BRAIN:.0f} W")
print(f"[ours] the 1.6 mW/g guideline, spread evenly, is {1.6e-3/sink:.3f} K"
      f" and {1.6e-3/P_MET_M*100:.0f} % of the tissue's own power")
om_m = F_B_M * RHO_T * 1e3                       # 1/s equivalent perfusion
print(f"[ours] Marblestone's flow as a perfusion rate: {om_m:.4f} 1/s "
      f"(Hong's table: {OM_LO} to {OM_HI})")


def Lp(om):
    return np.sqrt(K_T / (RHO_B * C_B * om))


def dT_sphere(P, a, om=None):
    base = P / (4 * np.pi * K_T * a)
    return base if om is None else base / (1 + a / Lp(om))


def k0(x):
    if x < 2.0:
        return -np.log(x / 2) - 0.5772156649 + (x * x / 4) * (1 - np.log(x / 2) - 0.5772156649)
    return np.sqrt(np.pi / (2 * x)) * np.exp(-x)


print(f"[ours] perfusion length sqrt(k/(rho_b c_b omega)): "
      f"{Lp(OM_HI)*1e3:.2f} mm (fast) to {Lp(OM_LO)*1e3:.2f} mm (slow)")

print("\n  a sphere of radius a giving off P: P for 1 K, and the passive rival's error")
print("  a/mm    fast perf.  slow perf.  no blood    rival low by (fast, slow)")
for a_mm in [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10]:
    a = a_mm * 1e-3
    pf, ps, pn = (1 / dT_sphere(1, a, OM_HI), 1 / dT_sphere(1, a, OM_LO), 1 / dT_sphere(1, a))
    print(f"  {a_mm:5.2f} {pf*1e3:10.2f} {ps*1e3:10.2f} {pn*1e3:10.2f} mW"
          f"     {100*(1-pn/pf):5.1f} %  {100*(1-pn/ps):5.1f} %")
a10 = 0.10 * Lp(OM_HI)
print(f"[ours] the rival is within 10 % while a < {a10*1e3:.2f} mm (fast) "
      f"or {0.10*Lp(OM_LO)*1e3:.2f} mm (slow): error = a/(a+Lp)")

print("\n  published simulations against this arithmetic")
a_h = 1e-3 / (4 * np.pi * K_T * 1.732)
print(f"  Hong 2021: 1.732 K per mW at a fibre tip -> behaves like a sphere of "
      f"radius {a_h*1e6:.0f} um; our perfusion effect at that size "
      f"{100*a_h/(a_h+Lp(OM_HI)):.1f} % to {100*a_h/(a_h+Lp(OM_LO)):.1f} % "
      f"(they report 1.734 to 1.719, i.e. {100*(1.734-1.719)/1.734:.1f} %)")
a_eq = np.sqrt(50e-6 * 100e-6 / np.pi)
for om, nm in [(OM_HI, "fast"), (OM_LO, "slow")]:
    dT = (4.5e-3 / 8e-3) / (2 * np.pi * K_T) * k0(a_eq / Lp(om))
    print(f"  Raducanu 2017 shank, 4.5 mW over 8 mm, line source, {nm}: "
          f"{dT:.2f} K (their FEM: 1 K)")
R_disc = np.sqrt(11.9e-3 * 13.5e-3 / np.pi)
a_d = 2 * R_disc / np.pi
for om, nm in [(OM_HI, "fast"), (OM_LO, "slow"), (None, "no blood")]:
    print(f"  Raducanu 2017 base, 45 mW, disc as sphere of {a_d*1e3:.2f} mm, {nm}: "
          f"{dT_sphere(45e-3, a_d, om):.2f} K (their FEM: 1 K)")
print(f"  Raducanu measured use: shank 2.3 of 4.5 mW = {2.3/4.5*100:.0f} %, "
      f"base 28.7 of 45 mW = {28.7/45*100:.0f} %")
for om, nm in [(OM_HI, "fast"), (OM_LO, "slow")]:
    print(f"  40 mW/cm^2 from a wide flat face, one side, {nm}: "
          f"{400*Lp(om)/K_T:.1f} K ; both sides: {200*Lp(om)/K_T:.1f} K")

# ------------------------------------------------------------------ 3 filter
sec("3. The barrier as a filter")
S = (100.0, 200.0)       # cm^2/g  [source] Wong
F = 800.0 / 1500.0       # mL/(g min) [ours] from Wong's 800 mL/min and 1500 g
print(f"[ours] flow {F:.3f} mL per gram per minute; wall area {S[0]:.0f} to {S[1]:.0f} cm^2/g "
      f"= {S[0]*1500/1e4:.0f} to {S[1]*1500/1e4:.0f} m^2 in all")
print("   molecule (P in cm/s, [source] Wong)      share taken up in one pass (S=100, 200)")
for nm, P in [("sucrose, mannitol   1e-8", 1e-8), ("sucrose, mannitol   1e-7", 1e-7),
              ("morphine          1.1e-6", 1.1e-6), ("D-glucose           1e-5", 1e-5),
              ("small lipophilic    1e-4", 1e-4)]:
    e = [1 - np.exp(-P * s * 60 / F) for s in S]
    print(f"   {nm:26s} {100*e[0]:9.3f} %  {100*e[1]:9.3f} %")
LV = 600e3 / 1200e-6 / 1e9 * 1e3        # mm of capillary per mm^3
print(f"[ours] 600 km in 1200 cm^3 = {LV:.0f} mm of microvessel per mm^3")
print(f"[ours] vessels crossing a plane: {LV/2:.0f} per mm^2 (isotropic lines)")
for nm, w, L in [("Raducanu shank, 100 um x 8 mm", 0.1, 8.0),
                 ("Freire wire, 35 um x 2 mm [choice of depth]", 0.035, 2.0)]:
    print(f"   {nm}: face {w*L:.2f} mm^2 -> about {LV/2*w*L:.0f} vessels in its path")

# ------------------------------------------------------------------ 4 speed
sec("4. Speed as arithmetic (published numbers only)")
for slope in [5.7, 4.6]:
    print(f"[ours] spacing 115 D [source: Scurfield's model fibre] and speed {slope} D "
          f"[source: Arbuthnott, cat] -> {115/slope:.1f} us per internode, at every D")
print(f"[ours] Wu 2012 mouse, 3 weeks, mutant: 329 um at 8.5 m/s -> {329/8.5:.1f} us per internode")
print(f"[ours] Wu 2012 mouse, 16 weeks, mutant: 479 um at 41.6 m/s -> {479/41.6:.1f} us per internode")
print("\n  the multiplier rival: myelinated 5.7 D (large) or 4.6 D - 3 (small) m/s;")
print("  unmyelinated 0.6 sqrt(d) m/s [choice: top of both published ranges]")
print("   D/um   myelinated   unmyelinated   multiplier   rival fixed at D=4 um says")
m4 = (4.6 * 4 - 3) / (0.6 * 2)
for D in [0.5, 0.76, 1, 2, 4, 8, 12, 16, 20]:
    vm = 5.7 * D if D >= 10 else 4.6 * D - 3
    vu = 0.6 * np.sqrt(D)
    print(f"  {D:5.2f} {vm:11.2f} {vu:13.2f} {vm/vu:11.1f} {m4*vu:14.1f} m/s "
          f"({100*(m4*vu/vm-1):+.0f} %)" if vm > 0 else
          f"  {D:5.2f} {'(rule gives < 0)':>11s} {vu:13.2f}")
print(f"[ours] rival within 10 % only for D between "
      f"{4/1.1**2:.1f} and {4*1.1**2:.1f} um if the true law were D against sqrt(D)")

# ------------------------------------------------------------------ 5 pond
sec("5. The pond (every number a [choice]; exact arithmetic)")
hop = 0.8
for s in [0.4, 0.6, 0.8, 1.0]:
    print(f"   stones {s:.1f} m apart, {hop} s a hop: {s/hop:.2f} m/s")
vol, flow, hA = 3000.0, 0.05, 10.0 * 6.0
sink_stream = flow * 4186.0
print(f"   stream {flow} L/s carries {sink_stream:.0f} W per kelvin; surface {hA:.0f} W/K")
for P in [60.0, 300.0]:
    print(f"   a {P:.0f} W pump: {P/(sink_stream+hA):.2f} K with the stream, "
          f"{P/hA:.1f} K without")
print(f"   time to settle (one time constant): {vol*4186/(sink_stream+hA)/3600:.1f} h "
      f"with the stream, {vol*4186/hA/3600:.0f} h without")

# ------------------------------------------------------------------ 6 units
sec("6. Three ways to lose 85 % of the units (simulation, [ours])")
DENS = 300000.0          # cells/mm^3 [source via N3: Pedreira 2012]
A50, ALPHA, THR = 60.0, 2.0, 120.0   # uV at 50 um [source via N3], exponent and threshold [choice, N3's]
R_OUT, R_IN = 0.150, 0.005           # mm [choice]
SIG = 0.3                            # log-normal spread between cells [choice]
N_EL = 32                            # electrodes per array [source: Freire's array]
KEEP = 11.0 / 72.0                   # [source] Freire: 72 -> 11 units per session
r_L = 0.050 * (A50 / THR) ** (1 / ALPHA)
print(f"listening radius {r_L*1e3:.1f} um; keep {KEEP:.3f} of the units")
r_k = r_L * (1 - KEEP) ** (1 / 3)
s_att = KEEP ** (ALPHA / 3)
print(f"closed form settings: dead zone {r_k*1e3:.1f} um | every spike x {s_att:.3f} "
      f"| threshold x {1/s_att:.2f}")


def array(rng, mech):
    cnt, amps, tops = 0, [], []
    for _ in range(N_EL):
        n = rng.poisson(DENS * 4 / 3 * np.pi * (R_OUT ** 3 - R_IN ** 3))
        r = (R_IN ** 3 + rng.random(n) * (R_OUT ** 3 - R_IN ** 3)) ** (1 / 3)
        A = A50 * (0.050 / r) ** ALPHA * np.exp(SIG * rng.standard_normal(n))
        thr = THR
        if mech == "dead zone":
            A = A[r > r_k]
        elif mech == "weaker spikes":
            A = A * s_att
        elif mech == "higher floor":
            thr = THR / s_att
        a = A[A >= thr]
        cnt += a.size
        amps.append(a)
        tops.append(a.max() if a.size else np.nan)
    amps = np.concatenate(amps)
    return cnt, (np.median(amps) if amps.size else np.nan), np.nanmean(tops), np.mean(np.isnan(tops))


print("\n20 arrays of 32 electrodes each, seeds 0-19 (pilot seeds)")
print(" mechanism        units kept     median spike uV    mean largest uV   silent electrodes")
base = {}
for mech in ["day one", "dead zone", "weaker spikes", "higher floor"]:
    rows = []
    for seed in range(20):
        rng = np.random.default_rng(seed)       # same cells for every mechanism
        rows.append(array(rng, mech))
    rows = np.array(rows, float)
    if mech == "day one":
        base = rows
    keep = rows[:, 0] / base[:, 0]
    print(f" {mech:15s} {keep.mean():6.3f} +- {keep.std(ddof=1):.3f}"
          f"   {np.nanmean(rows[:,1]):7.1f} +- {np.nanstd(rows[:,1], ddof=1):5.1f}"
          f"   {np.nanmean(rows[:,2]):8.1f} +- {np.nanstd(rows[:,2], ddof=1):6.1f}"
          f"   {rows[:,3].mean()*100:5.1f} %")
print(f"\n[cpu {_time.process_time()-T0:.1f} s]")
