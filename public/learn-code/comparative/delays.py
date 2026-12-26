"""Arithmetic on two published scaling results (no simulation).

1. More & Donelan (2018), Proc. R. Soc. B 285:20180613, Table 1: each delay of the fastest
   stretch reflex in terrestrial mammals is a * M**b milliseconds, M = body mass in kg.
   Sensing, synaptic and neuromuscular-junction delays are taken by the authors as constants.
2. Herculano-Houzel (2009), Front. Hum. Neurosci. 3:31: ten times the neurons give a rodent
   brain 35 times heavier and a primate brain 11 times heavier; a rodent brain with 86 billion
   neurons "would be predicted to weigh" 35 kg; the human brain is about 1.5 kg.

The body masses 0.025 kg (a mouse), 7 kg (a macaque) and 70 kg are chosen, not measured.
Humans are not in More & Donelan's data: the 70 kg line is "a 70 kg mammal by their rules".
"""
import json
import math
import sys

TABLE = {  # name: (coefficient a in ms, exponent b)
    "sensing": (0.6, 0.0),
    "nerve conduction": (5.3, 0.30),
    "synaptic": (0.7, 0.0),
    "neuromuscular junction": (0.9, 0.0),
    "electromechanical": (4.3, 0.21),
    "force generation": (17.6, 0.20),
}
TOTAL_FIT = (31.0, 0.21)
# The parts a stimulator replaces when it senses the stumble itself and drives the motor nerve:
REPLACED = ["sensing", "nerve conduction", "synaptic"]
MASSES = {"shrew-sized, 5 g": 0.005, "mouse-sized, 25 g": 0.025, "macaque-sized, 7 kg": 7.0,
          "70 kg": 70.0, "elephant-sized, 5000 kg": 5000.0}


def parts(M):
    return {k: a * M ** b for k, (a, b) in TABLE.items()}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {"masses": {}}
    print("One reflex by parts (ms), More & Donelan Table 1 summed")
    for name, M in MASSES.items():
        p = parts(M)
        total = sum(p.values())
        replaced = sum(p[k] for k in REPLACED)
        out["masses"][name] = {"M": M, "parts": p, "total": total, "fit": TOTAL_FIT[0] * M ** TOTAL_FIT[1],
                               "replaced": replaced, "inherited": total - replaced,
                               "nerve_share": p["nerve conduction"] / total}
        print(f"  {name:24s} total {total:6.2f}  their one-line fit {TOTAL_FIT[0] * M ** TOTAL_FIT[1]:6.2f}"
              f"  parts a stimulator replaces {replaced:5.2f}  nerve share {100 * p['nerve conduction'] / total:4.1f} %")
    m, b = out["masses"]["mouse-sized, 25 g"], out["masses"]["70 kg"]
    out["carry"] = {"total_factor": b["total"] / m["total"], "replaced_factor": b["replaced"] / m["replaced"]}
    print(f"\nCarry the mouse number to 70 kg: the whole reflex is off by a factor of {b['total'] / m['total']:.2f};")
    print(f"the parts a stimulator replaces are off by a factor of {b['replaced'] / m['replaced']:.2f}.")
    # The hand rule for the nerve part: speed nearly constant, length grows as M**(1/3) if shape is kept.
    nerve_m = m["parts"]["nerve conduction"]
    ratio = 70.0 / 0.025
    hand = nerve_m * ratio ** (1 / 3)
    out["nerve_hand"] = {"mouse": nerve_m, "hand_rule_70": hand, "fitted_70": b["parts"]["nerve conduction"]}
    print(f"\nNerve part, mouse {nerve_m:.2f} ms; carried by length (exponent 1/3) {hand:.2f} ms;"
          f" by their fitted exponent 0.30 {b['parts']['nerve conduction']:.2f} ms")
    # Lineage: two rules for neurons against brain mass.
    rodent, primate = math.log10(35), math.log10(11)
    neurons_rodent_at_human_mass = 86e9 * (1.5 / 35) ** (1 / rodent)
    out["neurons"] = {"rodent_exponent": rodent, "primate_exponent": primate,
                      "rodent_rule_neurons_at_1_5_kg": neurons_rodent_at_human_mass}
    print(f"\nBrain mass grows as neurons to the power {rodent:.3f} in rodents and {primate:.3f} in primates.")
    print(f"Run back from 35 kg along the rodent rule, a 1.5 kg brain would hold"
          f" {neurons_rodent_at_human_mass / 1e9:.1f} billion neurons (the human brain holds 86 billion).")
    with open("delays.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)


if __name__ == "__main__":
    main()
