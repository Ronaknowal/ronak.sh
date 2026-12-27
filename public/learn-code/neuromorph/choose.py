"""Choose and freeze every setting from the settings worlds (mean of the two worlds' validation scores),
print every score along every list, and flag a choice that sits at the end of its list.
Ties: the first in the list order of plan.py, except the clip fraction, where a tie goes to the larger
fraction (less clipping). Writes runs/chosen.json."""
import json, os, sys
import numpy as np
import plan as P

sys.stdout.reconfigure(encoding="utf-8")
load = lambda f: json.load(open(os.path.join(P.RUNS, f)))
W = P.SETTINGS_WORLDS
chosen, edges = {"clip": {}, "tune": {}, "onchip": {}}, []

clip = load("settings-clip.json")["scores"]
print("clip fraction (chip, B_V = 6): mean validation accuracy of the two settings worlds")
for bits in P.WIDTHS:
    m = {fr: np.mean([clip[f"{w}|{bits}|{fr}"] for w in W]) for fr in P.CLIP_FRACTIONS + P.CLIP_WIDE}
    print(f"  {bits} bits: " + "  ".join(f"{fr}: {v:.4f}" for fr, v in m.items()))
base = {bits: max(P.CLIP_FRACTIONS, key=lambda fr: (np.mean([clip[f"{w}|{bits}|{fr}"] for w in W]), fr)) for bits in P.WIDTHS}
wide = any(v == P.CLIP_FRACTIONS[-1] for v in base.values())
for bits in P.WIDTHS:
    pool = P.CLIP_FRACTIONS + (P.CLIP_WIDE if wide else [])
    chosen["clip"][str(bits)] = max(pool, key=lambda fr: (np.mean([clip[f"{w}|{bits}|{fr}"] for w in W]), fr))
print("  widened list used:", wide, "| chosen:", chosen["clip"])
if wide and any(v == P.CLIP_WIDE[-1] for v in chosen["clip"].values()):
    edges.append("clip fraction at the end of the widened list")

print("rounding-aware fine-tuning: mean validation accuracy (rate x steps)")
for bits in P.TUNE_WIDTHS:
    s = load(f"settings-tune-{bits}.json")["scores"]
    if os.path.exists(os.path.join(P.RUNS, f"settings-tune-{bits}-wide.json")):
        s.update(load(f"settings-tune-{bits}-wide.json")["scores"])        # the chosen rate continued to 2400 steps
    steps = sorted({int(k.split("|")[2]) for k in s if "untuned" not in k})
    print(f"  {bits} bits, untuned start: {np.mean([s[f'{w}|untuned|0'] for w in W]):.4f}")
    best = None
    for lr in P.TUNE_LR:
        row = []
        for k in steps:
            if f"{W[0]}|{lr}|{k}" not in s:
                row.append(float("nan")); continue
            v = np.mean([s[f"{w}|{lr}|{k}"] for w in W]); row.append(v)
            if best is None or v > best[0]:
                best = (v, lr, k)
        print(f"  {bits} bits, rate {lr}: " + "  ".join(f"{k} steps " + ("not run" if np.isnan(v) else f"{v:.4f}") for k, v in zip(steps, row)))
    chosen["tune"][str(bits)] = dict(lr=best[1], steps=best[2], score=float(best[0]))
    if best[2] == max(steps):
        edges.append(f"fine-tuning at {bits} bits: best at the last checkpoint ({best[2]} steps)")
    if best[1] in (P.TUNE_LR[0], P.TUNE_LR[-1]):
        edges.append(f"fine-tuning at {bits} bits: rate at the end of its list ({best[1]})")
print("  chosen:", chosen["tune"])

oc = [load(f"settings-onchip-{w}.json") for w in W]
off = {c: np.mean([o["offchip"][str(c)] for o in oc]) for c in P.OFFCHIP_C}
chosen["onchip"]["offchip_C"] = max(P.OFFCHIP_C, key=lambda c: (off[c], -P.OFFCHIP_C.index(c)))
print("off-chip logistic C:", "  ".join(f"{c}: {v:.4f}" for c, v in off.items()), "| chosen", chosen["onchip"]["offchip_C"])
if chosen["onchip"]["offchip_C"] in (P.OFFCHIP_C[0], P.OFFCHIP_C[-1]):
    edges.append(f"off-chip C at the end of its list ({chosen['onchip']['offchip_C']})")


def pick(mode, bits):
    best = None
    for wmax in P.WMAXES:
        row = []
        for eta in P.ETAS:
            v = np.mean([o["scores"][f"{mode}|{bits}|{wmax}|{eta}"] for o in oc]); row.append(v)
            if best is None or v > best[0]:
                best = (v, eta, wmax)
        print(f"  {mode}, {bits} bits, largest weight {wmax}: " + "  ".join(f"{e}: {v:.3f}" for e, v in zip(P.ETAS, row)))
    if best[1] in (P.ETAS[0], P.ETAS[-1]):
        edges.append(f"on-chip {mode} at {bits} bits: rate at the end of its list ({best[1]})")
    if best[2] in (P.WMAXES[0], P.WMAXES[-1]):
        edges.append(f"on-chip {mode} at {bits} bits: largest weight at the end of its list ({best[2]})")
    return dict(eta=best[1], wmax=best[2], score=float(best[0]))


print("learning the readout on the chip: mean validation accuracy")
chosen["onchip"]["float"] = pick("float", 0)
for mode in ("nearest", "stochastic"):
    chosen["onchip"][mode] = {str(b): pick(mode, b) for b in P.CHIP_WIDTHS}
print("chosen:", json.dumps(chosen["onchip"]))
chosen["edges"] = edges
print("choices at a list end:", edges if edges else "none")
json.dump(chosen, open(os.path.join(P.RUNS, "chosen.json"), "w"), indent=1)
