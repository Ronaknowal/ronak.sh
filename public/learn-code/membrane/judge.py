"""Judges the six lines written down before finals.py was run, from its saved results.
Run after the four parts of finals.py:  python judge.py  (prints, writes nothing)."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return json.load(f)


taus = {t: load(f'finals-tau{t}.json')['tau'][f'{t}.0'] for t in (10, 20, 40)}
extra = load('finals-extra.json')
EL, THETA = -65.0, -50.0
lines = []

# L1: at onset 0 the boundary within 4 mV of the mark; at -37.5 ms closer to rest than to the mark
worst0 = max(abs(b - THETA) for r in taus.values() for b in r['boundary']['0.0']['linear'])
closer = all(abs(b - EL) < abs(b - THETA) for r in taus.values() for b in r['boundary']['-37.5']['linear'])
far = [b for r in taus.values() for b in r['boundary']['-37.5']['linear']]
lines.append(('L1', worst0 <= 4 and closer,
              f"boundary at onset 0 at most {worst0:.2f} mV from the mark (line: 4); at -37.5 ms from "
              f"{min(far):.2f} to {max(far):.2f} mV, nearer rest than the mark in every cell: {closer}"))

# L2: the smoothed pull at least 0.95 at each tau_m (both versions printed; the line is on the planned one)
told = {t: r['scores']['smoothed pull (told the input)'] for t, r in taus.items()}
rec = {t: r['scores']['smoothed pull (from a recording)'] for t, r in taus.items()}
lines.append(('L2', min(told.values()) >= 0.95,
              "smoothed pull told the input " + ", ".join(f"{v:.3f}" for v in told.values()) +
              "; from a recording " + ", ".join(f"{v:.3f}" for v in rec.values()) + " (tau_m 10, 20, 40 ms; line: 0.95)"))

# L3: the mark rule above the rest test at 10 ms and above the label rule everywhere
s = {t: r['scores'] for t, r in taus.items()}
ok3 = s[10]['mark rule'] > s[10]['rest test'] and all(s[t]['mark rule'] > s[t]['label rule'] for t in s)
catch = [t for t in (10, 20, 40) if s[t]['rest test'] >= s[t]['mark rule']]
lines.append(('L3', ok3, "mark / rest / label: " + "; ".join(
    f"{t} ms {s[t]['mark rule']:.3f} / {s[t]['rest test']:.3f} / {s[t]['label rule']:.3f}" for t in s) +
    f"; the rest test reaches or passes the mark rule at tau_m {catch[0] if catch else 'none'} ms"))

# L4: GHK chloride moves the boundary by at most 1 mV (every grid onset at strength 1.4, and both onsets at all strengths)
shifts = []
for r in taus.values():
    shifts += [abs(g - l) for g, l in zip(r['boundary_by_onset']['ghk'], r['boundary_by_onset']['linear'])]
    for on in ('0.0', '-37.5'):
        shifts += [abs(g - l) for g, l in zip(r['boundary'][on]['ghk'], r['boundary'][on]['linear'])]
lines.append(('L4', max(shifts) <= 1, f"largest boundary shift with GHK chloride current {max(shifts):.3f} mV (line: 1)"))

# L5: held shunt equal to the leak divides a steady input's effect by 2.00 +/- 0.01
sh = extra['shunt']
lines.append(('L5', abs(sh['steady_current_ratio'] - 2) <= 0.01 and abs(sh['small_conductance_ratio'] - 2) <= 0.01,
              f"steady current divided by {sh['steady_current_ratio']:.3f}, small steady conductance by "
              f"{sh['small_conductance_ratio']:.4f}; a brief input's peak by {sh['brief_ratio']:.3f} (no line)"))

# L6 (cut to tau_m 10 ms): half the step leaves the printed digits
h = extra['half_step']
same_scores = all(f"{h['scores'][k]:.3f}" == f"{v:.3f}" for k, v in s[10].items())
b10 = taus[10]['boundary']['0.0']['linear'] + taus[10]['boundary']['-37.5']['linear']
same_b = h['boundary_0_and_m37'] is not None and all(f"{a:.2f}" == f"{b:.2f}" for a, b in zip(h['boundary_0_and_m37'], b10))
lines.append(('L6', same_scores and same_b,
              f"tau_m 10 ms at half step: scores equal to 3 digits {same_scores}, boundaries equal to 2 digits {same_b}; "
              f"largest change of a natural-log effect {h['max_abs_effect_change']:.1e}"))

for name, ok, text in lines:
    print(f"{name} {'passed' if ok else 'FAILED'}: {text}")
