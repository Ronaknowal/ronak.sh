import sys
import numpy as np
from wc import pars, jacobian_eigs, simulate, downsample, measures

sys.stdout.reconfigure(encoding="utf-8")
for scale in [4.0]:
    print("scale", scale)
    for wEE in [5.0, 5.5, 6.0, 6.4, 7.0]:
        for IE in [0.4, 0.6, 0.8, 1.0, 1.2, 1.5]:
            p = pars(wEE=wEE, I_E=IE, scale=scale)
            r, ev = jacobian_eigs(p)
            lam = ev[np.argmax(ev.real)]
            f_lin = abs(lam.imag) / (2 * np.pi) * 1000.0
            # noiseless run to see sustained or not
            p0 = dict(p); p0["sig"] = 0.0
            t, E, I = simulate(p0, 1000.0, 0, burn_ms=1000.0)
            amp = E[-4000:].max() - E[-4000:].min()
            print(f"wEE {wEE} I_E {IE}: fixed rE {r[0]:.3f} re(lam) {lam.real*1000:.1f}/s f_lin {f_lin:.1f} Hz noiseless p2p {amp:.3f}")
