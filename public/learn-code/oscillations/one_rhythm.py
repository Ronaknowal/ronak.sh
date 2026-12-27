"""One sustained and one damped E/I network, 20 s each, and the linear resonator fitted to each.
Run from this folder:  python -B one_rhythm.py   (NumPy and SciPy; about half a minute)"""
import sys

import numpy as np

import engine as eng
import ratemodel as rm

sys.stdout.reconfigure(encoding="utf-8")
drives = [0.8, 1.05]                       # mu_ext_E: one past the Hopf point, one before it
for d in drives:
    p = eng.params(d)
    R = rm.fixed_points(p, eng.CURVE, 1.0, 1.0)[0]
    J = rm.jacobian(R, p, eng.CURVE)
    lam = np.linalg.eigvals(J)
    lam = lam[np.argmax(lam.real)]
    print(f"drive {d}: fixed point R_E {R[0]:.3f}, R_I {R[1]:.3f}; ratemodel says '{rm.classify(J)}'; "
          f"eigenvalue real part {lam.real * 1000:+.1f} per s, frequency {abs(lam.imag) / (2 * np.pi) * 1000:.1f} Hz")

x = eng.run_sites(drives, [0.1, 0.1], [27601, 27601], 20000.0)   # noise SD 0.1, same noise stream
print()
for j, d in enumerate(drives):
    m = eng.measures(x[:, j].astype(float))
    rival, info = eng.ar2_rival(x[:, j].astype(float), 27602)
    mr = eng.measures(rival)
    print(f"drive {d}: peak {m['f_peak']:.0f} Hz, envelope CV {m['env_cv']:.3f}, share above 6 x median {m['share6']:.3f}, "
          f"cycles kept {m['cycles_kept']:.1f}")
    print(f"   linear resonator fitted to it: pole radius {info['pole_radius']:.4f}, peak {mr['f_peak']:.0f} Hz, "
          f"envelope CV {mr['env_cv']:.3f}, share above 6 x median {mr['share6']:.3f}")
