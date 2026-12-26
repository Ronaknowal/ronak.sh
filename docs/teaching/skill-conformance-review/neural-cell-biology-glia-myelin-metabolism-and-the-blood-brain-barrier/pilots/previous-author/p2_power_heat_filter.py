"""P2: the power budget, the thermal limit, the barrier as a filter, and what
a scar does to a recording. All closed form; every input is a quoted number
whose source is listed in research.md.

Inputs, with provenance tags:
  [lit]  a published measurement or a published model parameter
  [std]  a limit set by a standard or an industry guideline
  [ours] arithmetic done here
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")

# ---------------------------------------------------------------- constants
K_TISSUE = 0.528        # W/(m K)   [lit] Hong 2021 Electronics 10:118, Table 1
RHO_T = 1041.0          # kg/m^3    [lit] same
C_T = 3640.0            # J/(kg K)  [lit] same
RHO_B = 1060.0          # kg/m^3    [lit] same
C_B = 3840.0            # J/(kg K)  [lit] same
OMEGA_LO, OMEGA_HI = 0.003, 0.0154   # 1/s [lit] same (Conroy 2005)
Q_MET_HONG = 10383.0    # W/m^3     [lit] same
Q_MET_FRONT = 13698.0   # W/m^3     [lit] Frontiers comput. neurosci. 14:5 table
BRAIN_W_LO, BRAIN_W_HI = 15.0, 20.0  # W   [lit] Wong 2013 Front Neuroeng 6:7
BRAIN_MASS = 1.4        # kg        [ours] the usual adult figure, stated as such
BODY_W_PER_KG = 1.3     # W/kg      [lit] Wong 2013 (Aiello & Wheeler 1995)
BRAIN_W_PER_KG_LIT = 11.0            # W/kg [lit] Wong 2013

GLUCOSE_COMBUSTION = 2803e3 / 180.156   # J/g  [lit] chemistry constant
HONEY_SUGAR_LO, HONEY_SUGAR_HI = 0.6812, 0.8147   # fraction of mass [lit]
HIVE_G_PER_DAY = 39.0   # g/day     [lit] Norrstrom 2021 PLoS ONE 16:e0258398
HIVE_G_SD = 13.0        # g/day     [lit] same

sep = "-" * 72


def sec(t):
    print("\n" + sep + "\n" + t + "\n" + sep)


# ================================================================= 1. power
sec("1. The power budget, in watts and watts per kilogram")
lo = BRAIN_W_LO / BRAIN_MASS
hi = BRAIN_W_HI / BRAIN_MASS
print(f"[lit]  brain power                 {BRAIN_W_LO:.0f} to {BRAIN_W_HI:.0f} W")
print(f"[ours] divided by {BRAIN_MASS} kg          {lo:.1f} to {hi:.1f} W/kg")
print(f"[lit]  quoted directly             {BRAIN_W_PER_KG_LIT:.0f} W/kg")
print(f"[lit]  whole body                  {BODY_W_PER_KG:.1f} W/kg")
print(f"[ours] brain / body                {BRAIN_W_PER_KG_LIT/BODY_W_PER_KG:.1f} times")
print()
print("the same quantity as it enters the heat equation:")
for tag, q in [("Hong 2021", Q_MET_HONG), ("Front 2020", Q_MET_FRONT)]:
    print(f"[lit]  {tag:12s} Q_met = {q:7.0f} W/m^3 "
          f"-> [ours] {q/RHO_T:5.2f} W/kg")
print()
print("per cubic millimetre of cortex (1 mm^3 = 1.041 mg):")
for tag, q in [("Hong 2021", Q_MET_HONG), ("Front 2020", Q_MET_FRONT)]:
    print(f"[ours] {tag:12s} {q*1e-9*1e3:6.3f} mW per mm^3")

# ================================================================= 2. hive
sec("2. The hive, for comparison (the lesson's world)")
e_lo = HONEY_SUGAR_LO * GLUCOSE_COMBUSTION
e_hi = HONEY_SUGAR_HI * GLUCOSE_COMBUSTION
print(f"[lit]  glucose, heat of combustion  {GLUCOSE_COMBUSTION:.2f} J/g")
print(f"[lit]  honey, total sugars          {HONEY_SUGAR_LO*100:.1f} to "
      f"{HONEY_SUGAR_HI*100:.1f} % of mass")
print(f"[ours] honey, energy                {e_lo/1000:.1f} to {e_hi/1000:.1f} kJ/g")
for g, label in [(HIVE_G_PER_DAY - HIVE_G_SD, "mean - 1 sd"),
                 (HIVE_G_PER_DAY, "mean"),
                 (HIVE_G_PER_DAY + HIVE_G_SD, "mean + 1 sd")]:
    p_lo = g * e_lo / 86400.0
    p_hi = g * e_hi / 86400.0
    print(f"[ours] {g:4.0f} g/day ({label:11s}) -> {p_lo:5.2f} to {p_hi:5.2f} W")
for mass in [0.5, 1.0, 1.5, 2.0]:
    p = HIVE_G_PER_DAY * (e_lo + e_hi) / 2 / 86400.0
    print(f"[ours] at {mass:4.1f} kg of bees            {p/mass:5.2f} W/kg")

# ================================================================= 3. heat
sec("3. Heat: how much power a shape may spend before 1 K")


def perf_len(omega):
    """Pennes perfusion length, m: sqrt(k / (rho_b c_b omega))."""
    return np.sqrt(K_TISSUE / (RHO_B * C_B * omega))


def dT_sphere(P, a, omega=None):
    """Steady rise at the surface of a sphere of radius a dissipating P.
    With perfusion: dT = P / (4 pi k a) * 1/(1 + a/Lp). Without: a/Lp -> 0."""
    base = P / (4.0 * np.pi * K_TISSUE * a)
    if omega is None:
        return base
    return base / (1.0 + a / perf_len(omega))


def k0(x):
    """Modified Bessel K0 by series / asymptote; small-x log form is enough
    here (x < 0.1 throughout) but the asymptote is included as a guard."""
    if x < 2.0:
        return -np.log(x / 2.0) - 0.5772156649 + (x * x / 4.0) * (
            1.0 - np.log(x / 2.0) - 0.5772156649)
    return np.sqrt(np.pi / (2 * x)) * np.exp(-x)


def dT_cyl(P, a, L, omega):
    """Steady rise at the surface of a long cylinder, radius a, length L,
    dissipating P: line source q' = P/L in a perfused medium."""
    return (P / L) / (2.0 * np.pi * K_TISSUE) * k0(a / perf_len(omega))


print(f"[ours] perfusion length Lp at omega = {OMEGA_HI} 1/s : "
      f"{perf_len(OMEGA_HI)*1e3:.2f} mm")
print(f"[ours] perfusion length Lp at omega = {OMEGA_LO} 1/s : "
      f"{perf_len(OMEGA_LO)*1e3:.2f} mm")

print("\n3a. the published shank: 50 um x 100 um x 8 mm, budget 4.5 mW for 1 K")
print("    [lit] Raducanu 2017 Sensors 17:2388 (COMSOL), limit 1 K [std]")
a_eq = np.sqrt(50e-6 * 100e-6 / np.pi)
print(f"    [ours] equivalent radius of the cross-section: {a_eq*1e6:.1f} um")
for omega, nm in [(OMEGA_HI, "fast perfusion"), (OMEGA_LO, "slow perfusion")]:
    dT = dT_cyl(4.5e-3, a_eq, 8e-3, omega)
    print(f"    [ours] {nm:15s} dT = {dT:.2f} K   (their simulation: 1 K)")
print("    [ours] with NO perfusion a line source has no steady state at all:")
print("           dT grows as ln(R_outer/a); the passive-conductor picture")
print("           cannot even give a number here.")

print("\n3b. the published base: 11.9 mm x 13.5 mm x 50 um, budget 45 mW for 1 K")
R_disc = np.sqrt(11.9e-3 * 13.5e-3 / np.pi)
a_disc = 2.0 * R_disc / np.pi
print(f"    [ours] disc of equal area, radius {R_disc*1e3:.2f} mm")
print(f"    [ours] its capacitance radius 2R/pi = {a_disc*1e3:.2f} mm")
for omega, nm in [(OMEGA_HI, "fast perfusion"), (OMEGA_LO, "slow perfusion")]:
    dT = dT_sphere(45e-3, a_disc, omega)
    print(f"    [ours] {nm:15s} dT = {dT:.2f} K   (their simulation: 1 K)")
print(f"    [ours] no perfusion            dT = {dT_sphere(45e-3, a_disc):.2f} K"
      "   -> the passive picture is high by")
print(f"           {dT_sphere(45e-3, a_disc)/dT_sphere(45e-3, a_disc, OMEGA_HI):.1f} "
      "times at fast perfusion")

print("\n3c. a sphere, for the reader to carry away: P for a 1 K rise")
print("    radius/mm   P for 1 K (mW), fast perf.   slow perf.   no perfusion")
for a_mm in [0.25, 0.5, 1.0, 2.5, 5.0, 10.0]:
    a = a_mm * 1e-3
    pf = 1.0 / dT_sphere(1.0, a, OMEGA_HI)
    ps = 1.0 / dT_sphere(1.0, a, OMEGA_LO)
    pn = 1.0 / dT_sphere(1.0, a)
    print(f"    {a_mm:8.2f} {pf*1e3:16.2f} {ps*1e3:14.2f} {pn*1e3:14.2f}")

print("\n3d. the per-gram guideline needs the mass it is per")
print("    [std] 1.6 mW/g, industry guideline quoted by Miziev 2024 "
      "Front Neurosci 17:1320441 (after Wolf 2008)")
shank_vol = 50e-6 * 100e-6 * 8e-3
print(f"    [ours] the shank's own volume   {shank_vol*1e9:.3f} mm^3, "
      f"mass {shank_vol*RHO_T*1e3:.4f} g")
print(f"    [ours] 4.5 mW per that mass     {4.5e-3/(shank_vol*RHO_T*1e3):.0f} mW/g"
      "  -> 67 times over the guideline")
need_g = 4.5e-3 / 1.6e-3
print(f"    [ours] 4.5 mW at 1.6 mW/g needs {need_g:.2f} g of tissue, i.e. a "
      f"sphere of radius {((need_g/RHO_T*1e-3)*3/(4*np.pi))**(1/3)*1e3:.2f} mm")
print("    [ours] so the two guidelines agree only once the heated volume is named")

print("\n3e. the implant against the tissue's own heat, in the same volume")
print("    sphere radius/mm   tissue's own power (mW)   P for 1 K (mW)   ratio")
for a_mm in [0.25, 0.5, 1.0, 2.5, 5.0]:
    a = a_mm * 1e-3
    vol = 4.0 / 3.0 * np.pi * a ** 3
    own = Q_MET_HONG * vol
    p1k = 1.0 / dT_sphere(1.0, a, OMEGA_HI)
    print(f"    {a_mm:14.2f} {own*1e3:22.4f} {p1k*1e3:15.2f} {p1k/own:9.1f}")

# ================================================================= 4. filter
sec("4. The barrier as a filter: permeability times area")
S_LO, S_HI = 100.0, 200.0     # cm^2 per g  [lit] Wong 2013 (Crone 1963)
S_cm2 = np.array([S_LO, S_HI]) * BRAIN_MASS * 1e3
print(f"[lit]  microvessel area {S_LO:.0f} to {S_HI:.0f} cm^2/g")
print(f"[ours] for {BRAIN_MASS} kg: {S_cm2[0]/1e4:.1f} to {S_cm2[1]/1e4:.1f} m^2"
      f"  ([lit] quoted as 15 to 25 m^2)")
F_ML_MIN = 50.0 * BRAIN_MASS * 1e3 / 100.0   # mL/min, from 50 mL/100g/min
print(f"[ours] blood flow at 50 mL/(100 g min) = {F_ML_MIN:.0f} mL/min")
print("\n   molecule        P (cm/s)   PS (mL/min)   extraction 1-exp(-PS/F)")
mols = [("sucrose/mannitol", 1e-8), ("small polar", 1e-7),
        ("glucose (GLUT1)", 1e-5), ("caffeine", 4.2e-5), ("ethanol", 1.1e-4)]
for nm, P in mols:
    for S in [S_cm2.mean()]:
        PS = P * S * 60.0      # cm^3/min = mL/min
        E = 1.0 - np.exp(-PS / F_ML_MIN)
        print(f"   {nm:16s} {P:8.1e} {PS:12.2f} {E:22.4f}")
print("\n[ours] ratio of ethanol to sucrose, per pass:"
      f" {(1-np.exp(-1.1e-4*S_cm2.mean()*60/F_ML_MIN))/(1-np.exp(-1e-8*S_cm2.mean()*60/F_ML_MIN)):.0f} times")
print("[ours] a 1 mg dose at sucrose permeability delivers "
      f"{1e3*(1-np.exp(-1e-8*S_cm2.mean()*60/F_ML_MIN)):.3f} ug to brain per pass")

# ================================================================= 5. scar
sec("5. What the tissue response does to a recording")
print("[lit] Freire 2011 PLoS ONE 6:e27554, 32 tungsten microwires 35 um,")
print("      rat cortex: 72+-21 units/session at 1 month, 39+-11 at 3, 11+-3.2 at 6")
u = {1: 72.0, 3: 39.0, 6: 11.0}
print("\nif units are counted in a sphere of radius r at uniform density,")
print("N proportional to r^3, and a point source gives amplitude V ~ 1/r:")
for mo in [3, 6]:
    rr = (u[mo] / u[1]) ** (1.0 / 3.0)
    print(f"   month {mo}: N/N1 = {u[mo]/u[1]:.3f} -> r/r1 = {rr:.3f}"
          f" -> amplitude at the old radius must fall to {rr:.3f},"
          f" i.e. by {20*np.log10(1/rr):.1f} dB")
print("\n[lit] Campbell & Wu 2018 Micromachines 9:430 (review): neurons within")
print("      50 um of the shank have died by two weeks; astrocytes occupy")
print("      50 to 150 um; GFAP up within 100 um at four weeks")
print("\n[ours] if the nearest surviving neuron moves out from r0 to r1:")
for r0, r1 in [(10, 50), (20, 50), (20, 100), (50, 100)]:
    print(f"   {r0:3d} um -> {r1:3d} um : amplitude x {r0/r1:.2f}"
          f"  ({20*np.log10(r1/r0):.1f} dB down)")
print("\n[ours] so losing 85 % of units needs only a 1.9-fold amplitude change;")
print("       the homogeneous-resistor picture gives that sensitivity, and")
print("       says nothing about which of r, sigma or the noise moved.")
