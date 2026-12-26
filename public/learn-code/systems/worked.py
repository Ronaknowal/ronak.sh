"""The arithmetic of the page: a convolution by hand, the membrane's frequency response,
the one-conductance over-prediction, the tiring synapse's shares. Writes worked.json. [ours]"""
import json
import numpy as np
import systems as S

out = {}
x = [2, 0, 1, 1]            # inputs at 0, 1, 2, 3 ms
h = [1.0, 0.5, 0.25]        # answer to one input, mV, at lags 0, 1, 2 ms
y = np.convolve(x, h)
out['convolution'] = {'x': x, 'h': h, 'y': y.tolist()}
print('1. by hand: x =', x, ' h =', h, ' y =', y.tolist(), '(mV at 0, 1, ... ms)')
for n in range(len(y)):
    terms = [f"{x[k]}x{h[n-k]}" for k in range(len(x)) if 0 <= n - k < len(h)]
    print(f"   y at {n} ms = " + ' + '.join(terms) + f" = {y[n]:g}")

tau = S.TAU_M
fc = 1 / (2 * np.pi * tau)
gain = lambda f: 1 / np.sqrt(1 + (2 * np.pi * f * tau) ** 2)
phase = lambda f: -np.degrees(np.arctan(2 * np.pi * f * tau))
out['membrane'] = {'fc_Hz': fc, 'gain': {str(f): gain(f) for f in (1, 10, 15.9155, 100, 1000)},
                   'phase_deg': {str(f): phase(f) for f in (1, 10, 100, 1000)}}
print(f"\n2. membrane, tau_m = {tau*1e3:.0f} ms: corner {fc:.2f} Hz; gain " +
      ', '.join(f"{f} Hz {gain(f):.4f}" for f in (1, 10, 100, 1000)) + '; phase ' +
      ', '.join(f"{f} Hz {phase(f):.1f} deg" for f in (1, 10, 100, 1000)))

dE = S.DELTA_E
over = lambda dv: dv / (dE - dv)
out['overshoot'] = {'dE': dE, 'ten_percent_at': dE / 11, 'quarter_at': dE / 5,
                    'at': {str(v): over(v) for v in (2, 5, 10, 12.24, 15)}}
print(f"\n3. one conductance, dE = {dE:.0f} mV: the rest response over-predicts by dV/(dE - dV): 10% at {dE/11:.2f} mV, 25% at {dE/5:.2f} mV; "
      + ', '.join(f"{v} mV {100*over(v):.1f}%" for v in (2, 5, 10, 15)))

print('\n4. the tiring synapse, tau_P = 0.5 s: second of two inputs 50 ms apart, and the 20 Hz over-shoot 1 + phi R tau_P')
out['tiring'] = {}
for phi in S.PHIS:
    out['tiring'][str(phi)] = {'pair_50ms': 1 - phi * np.exp(-0.05 / S.TAU_P), 'overshoot_20Hz': 1 + phi * 20 * S.TAU_P}
    print(f"   phi {phi}: second answer {1 - phi*np.exp(-0.05/S.TAU_P):.3f} of the first; over-shoot at 20 Hz {1 + phi*20*S.TAU_P:.1f}")
json.dump(out, open('worked.json', 'w'), indent=1)
