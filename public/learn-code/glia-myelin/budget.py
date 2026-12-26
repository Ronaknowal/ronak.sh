"""The arithmetic of the lesson: time per hop, heat, the barrier, the brook.

No randomness. Every temperature printed here is OUR ARITHMETIC on other
groups' model inputs. Nobody measured a temperature rise in tissue per
milliwatt in anything we read.

Markers: [source: measured] a paper measured it; [source, assumed there] an
input another group's model assumed; [choice] picked here; [ours] computed here.

    python budget.py             (prints the tables; writes budget_results.json)
"""
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
out = {}

# ---------------------------------------------------------------- time per hop
# Wu et al. 2012, mouse quadriceps nerve [source: measured]
WU = [("mutant (ΔPDZ-Prx), 3 weeks", 328.7, 8.5),
      ("periaxin-null, 3 weeks", 302.7, 12.6),
      ("mutant (ΔPDZ-Prx), 16 weeks", 479.0, 41.6)]
print("time per hop = spacing / speed")
out["hop"] = []
for who, spacing_um, speed in WU:
    hop_us = spacing_um / speed          # um / (m/s) = us
    out["hop"].append({"who": who, "spacing_um": spacing_um, "speed_m_s": speed, "hop_us": hop_us})
    print(f"  {who:30s} {spacing_um:6.1f} um / {speed:5.1f} m/s = {hop_us:5.1f} us")
# a multiplier taken at one diameter: wrapped/unwrapped speed goes as sqrt(D)
out["multiplier_within_10_percent"] = [1 / 1.1 ** 2, 1.1 ** 2]
print(f"a fixed multiplier is within 10 % from {1/1.1**2:.3f} to {1.1**2:.2f} times the diameter it was taken at")

# ---------------------------------------------------------------- power
W_LOW, W_HIGH, GRAMS = 15.0, 20.0, 1500.0     # Wong et al. 2013 (a review's statements)
OWN = 0.0116                                  # W/g, Marblestone et al. 2013 [source, assumed there]
out["power_w_per_kg"] = [W_LOW / GRAMS * 1e3, W_HIGH / GRAMS * 1e3]
print(f"\n{W_LOW:.0f} to {W_HIGH:.0f} W in {GRAMS:.0f} g = {W_LOW/GRAMS*1e3:.1f} to {W_HIGH/GRAMS*1e3:.1f} W/kg")

# ---------------------------------------------------------------- heat
KAPPA = 0.528                 # W/(m K)   Hong et al. 2021, Table 1 [source, assumed there]
RHO_TISSUE = 1041.0           # kg/m^3    same
RHO_BLOOD, C_BLOOD = 1060.0, 3840.0   # kg/m^3, J/(kg K)  same
FLOWS = {"slow": 0.003, "middle": 0.0097, "fast": 0.0154}   # 1/s; ends from Hong, middle = Marblestone's flow
out["flows_per_s"] = FLOWS


def sink(flow):               # W per gram per kelvin
    return RHO_BLOOD * C_BLOOD * flow / RHO_TISSUE / 1e3


def blood_length(flow):       # m
    return math.sqrt(KAPPA / (RHO_BLOOD * C_BLOOD * flow))


def rise(power, radius, flow):            # conduction and blood together
    return power / (4 * math.pi * KAPPA * radius * (1 + radius / blood_length(flow)))


def rise_conduction_only(power, radius):
    return power / (4 * math.pi * KAPPA * radius)


def rise_blood_only(power, radius, flow):
    grams = RHO_TISSUE * 1e3 * 4 / 3 * math.pi * radius ** 3
    return power / (sink(flow) * grams)


marblestone_flow = 9.3e-9 * RHO_TISSUE * 1e3
out["marblestone_flow_per_s"] = marblestone_flow
out["marblestone_sink_own_numbers"] = 1.05e6 * 3.9 * 9.3e-9
print(f"\nMarblestone's flow as a rate: {marblestone_flow:.5f} per s; "
      f"their three numbers give {out['marblestone_sink_own_numbers']*1e3:.2f} mW/(g K)")
out["heat"] = {}
for name, flow in FLOWS.items():
    row = {"sink_mw_g_k": sink(flow) * 1e3, "blood_length_mm": blood_length(flow) * 1e3,
           "own_rise_k": OWN / sink(flow),
           "conduction_only_within_10_percent_below_mm": 0.1 * blood_length(flow) * 1e3,
           "base_4p55mm_too_hot_factor": 1 + 4.55e-3 / blood_length(flow)}
    out["heat"][name] = row
    print(f"  {name:6s} flow {flow:.4f}/s: sink {row['sink_mw_g_k']:.2f} mW/(g K), blood length "
          f"{row['blood_length_mm']:.3f} mm, tissue's own power holds it {row['own_rise_k']:.3f} K above "
          f"arterial blood;\n         conduction only is within 10 % (in temperature) for a radius under "
          f"{row['conduction_only_within_10_percent_below_mm']:.3f} mm; base as a 4.55 mm sphere: "
          f"x{row['base_4p55mm_too_hot_factor']:.2f}")

RADII_MM = [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 25, 50]
out["size_scale"] = []
print("\nthe size scale: temperature rise in K for 1 mW given off by a sphere of this RADIUS")
print("  radius/mm   conduction only   both (slow, middle, fast)        blood only (slow, middle, fast)")
for a_mm in RADII_MM:
    a = a_mm * 1e-3
    row = {"radius_mm": a_mm, "conduction_only": rise_conduction_only(1e-3, a),
           "both": {n: rise(1e-3, a, f) for n, f in FLOWS.items()},
           "blood_only": {n: rise_blood_only(1e-3, a, f) for n, f in FLOWS.items()}}
    out["size_scale"].append(row)
    print(f"  {a_mm:8.2f} {row['conduction_only']:16.5f}   "
          + " ".join(f"{row['both'][n]:9.5f}" for n in FLOWS) + "     "
          + " ".join(f"{row['blood_only'][n]:11.5g}" for n in FLOWS))

# other groups' simulations, beside our scale [source: model]
hong_k_per_mw = 1.732
a_hong = 1e-3 / (4 * math.pi * KAPPA * hong_k_per_mw)
out["hong"] = {"k_per_mw": hong_k_per_mw, "equivalent_radius_um": a_hong * 1e6,
               "our_blood_effect_percent": [100 * a_hong / (a_hong + blood_length(f)) for f in (0.003, 0.0154)],
               "their_change_percent": 100 * (1.734 - 1.719) / 1.734}
print(f"\nHong et al.: {hong_k_per_mw} K per mW at a fibre tip = our sphere of radius {a_hong*1e6:.0f} um; "
      f"blood changes ours by {out['hong']['our_blood_effect_percent'][0]:.1f} to "
      f"{out['hong']['our_blood_effect_percent'][1]:.1f} %, theirs by {out['hong']['their_change_percent']:.1f} %")

# ---------------------------------------------------------------- the barrier
F_FLOW = 800.0 / 1500.0       # mL per gram per minute (Wong et al.: 800 mL/min, 1500 g)
AREAS = (100.0, 200.0)        # cm^2 per gram (Wong et al.)
MOLECULES = [("sucrose, mannitol (low end)", 1e-8), ("sucrose, mannitol (high end)", 1e-7),
             ("morphine", 1.1e-6), ("D-glucose", 1e-5), ("small fat-soluble (high end)", 1e-4)]


def one_pass(perm_cm_s, area_cm2_g, flow_ml_g_min=F_FLOW):
    return 1 - math.exp(-perm_cm_s * area_cm2_g * 60 / flow_ml_g_min)


out["barrier"] = {"flow_ml_g_min": F_FLOW, "rows": []}
print(f"\none-pass share, flow {F_FLOW:.3f} mL per gram per minute, wall 100 and 200 cm^2/g")
for name, perm in MOLECULES:
    e = [one_pass(perm, s) for s in AREAS]
    out["barrier"]["rows"].append({"name": name, "permeability_cm_s": perm, "share": e})
    print(f"  {name:30s} {perm:8.1e} cm/s   {100*e[0]:8.4f} %  {100*e[1]:8.4f} %")
vessel_mm_per_mm3 = 600e6 / 1.2e6             # 600 km in 1200 cm^3 (Wong et al.)
broad_face = 0.1 * 8.0                        # mm^2: a 100 um x 8 mm face (Raducanu et al.'s shank)
surface = 2 * (0.1 * 8) + 2 * (0.05 * 8) + 2 * (0.05 * 0.1)
out["vessels"] = {"mm_per_mm3": vessel_mm_per_mm3, "per_mm2_of_plane": vessel_mm_per_mm3 / 2,
                  "broad_face": vessel_mm_per_mm3 / 2 * broad_face,
                  "whole_surface": vessel_mm_per_mm3 * surface / 4, "surface_mm2": surface,
                  "parallel_40um_per_mm2": 1 / 0.04 ** 2}
print(f"vessels: {vessel_mm_per_mm3:.0f} mm per mm^3; across the broad face {out['vessels']['broad_face']:.0f}; "
      f"through the whole surface ({surface:.2f} mm^2) {out['vessels']['whole_surface']:.0f}")

# ---------------------------------------------------------------- the brook [choice]
HOP_S = 0.8
brook = {"speeds_m_s": {str(s): s / HOP_S for s in (0.4, 0.6, 0.8, 1.0)}}
water = 0.05 * 4186.0         # W/K carried by 0.05 L/s
surface_w_k = 10.0 * 6.0      # W/K through 6 m^2 of surface
brook.update({"water_w_per_k": water, "surface_w_per_k": surface_w_k,
              "rise_k": {str(p): {"brook": p / (water + surface_w_k), "still pool": p / surface_w_k}
                         for p in (60, 300)},
              "settle_h": {"brook": 3000 * 4186 / (water + surface_w_k) / 3600,
                           "still pool": 3000 * 4186 / surface_w_k / 3600}})
out["brook"] = brook
print(f"\nthe brook: {water:.1f} W/K by the running water, {surface_w_k:.0f} W/K by the surface; "
      f"60 W: {brook['rise_k']['60']['brook']:.3f} K running, {brook['rise_k']['60']['still pool']:.1f} K still")

with open(os.path.join(HERE, "budget_results.json"), "w", encoding="utf-8", newline="\n") as f:
    json.dump(out, f, indent=1)
