"""Tests for ratemodel.py. Run: python test_ratemodel.py (prints PASS lines, exits 1 on failure)."""
import sys
import numpy as np
import ratemodel as rm

fails = 0
def check(name, ok, detail=''):
    global fails
    print(('PASS ' if ok else 'FAIL ') + name + (' ' + detail if detail else ''))
    fails += (not ok)

# Neuromatch W2D5 tutorial defaults (dimensionless): three fixed points
nm = dict(w_EE=9.0, w_EI=4.0, w_IE=13.0, w_II=11.0, mu_ext_E=0.0, mu_ext_I=0.0, tau_E=1.0, tau_I=2.0)
sig = rm.sigmoid_curve(1.2, 2.8, 1.0, 4.0)
fps = rm.fixed_points(nm, sig, 1.0, 1.0)
check('sigmoid defaults give three fixed points', len(fps) == 3, str([np.round(f, 4) for f in fps]))
cls = [rm.classify(rm.jacobian(f, nm, sig)) for f in fps]
check('outer two stable, middle a saddle', cls[1] == 'run away' and cls[0] in ('settle', 'ring') and cls[2] in ('settle', 'ring'), str(cls))

# analytic Jacobian for the sigmoid
def dF(x, a, th):
    e = np.exp(-a * (x - th)); return a * e / (1 + e) ** 2
f = fps[2]; mE, mI = rm.inputs(f[0], f[1], nm)
S = np.array([[dF(mE, 1.2, 2.8) * 9.0, -dF(mE, 1.2, 2.8) * 4.0], [dF(mI, 1.0, 4.0) * 13.0, -dF(mI, 1.0, 4.0) * 11.0]])
Ja = np.diag([1 / 1.0, 1 / 2.0]) @ (S - np.eye(2))
check('numerical Jacobian equals analytic', np.allclose(rm.jacobian(f, nm, sig), Ja, atol=1e-6))

# drive response against the finite difference of fixed points
d = 1e-3
f1 = min(rm.fixed_points(dict(nm, mu_ext_I=d), sig, 1.0, 1.0), key=lambda q: np.hypot(*(q - f)))
fd = (f1 - f) / d
check('drive response equals finite difference', np.allclose(rm.drive_response(f, nm, sig), fd, rtol=1e-3, atol=1e-5),
      str(np.round(rm.drive_response(f, nm, sig), 5)) + ' vs ' + str(np.round(fd, 5)))

# the paradox flips at exactly Gamma_E = 1: sign of dR_I equals sign of 1 - Gamma_E (linear curve)
lin = lambda pop, mu, a, b: max(mu, 0.0) * (0.5 if pop == 'E' else 1.0)
ok = True
for wEE in np.linspace(0.5, 3.5, 13):
    p = dict(w_EE=wEE, w_EI=3.0, w_IE=2.0, w_II=1.0, mu_ext_E=4.0, mu_ext_I=1.0, tau_E=1.0, tau_I=0.5)
    fp = rm.fixed_points(p, lin, 50.0, 50.0)
    for x in fp:
        if x.min() <= 0: continue
        G = rm.loop_gain(x, p, lin); dR = rm.drive_response(x, p, lin)
        if abs(G - 1) > 1e-6 and np.sign(dR[1]) != np.sign(1 - G): ok = False
check('paradox sign = sign(1 - Gamma_E)', ok)

# simulate converges to the stable fixed point
t, R = rm.simulate([0.9, 0.9], nm, sig, 60.0, 0.01)
check('simulation settles on the high fixed point', np.allclose(R[-1], fps[2], atol=1e-4), str(np.round(R[-1], 5)))

# nullclines pass through the fixed points
E, I = rm.nullclines(nm, sig, [fps[2][0]], 1.0)
check('both nullclines pass through a fixed point', any(abs(y - fps[2][1]) < 1e-6 for y in E[0]) and any(abs(y - fps[2][1]) < 1e-6 for y in I[0]))
sys.exit(1 if fails else 0)
