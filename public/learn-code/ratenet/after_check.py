"""Two checks made after the final runs (no spiking network; seconds on one thread).
1. The paradox: the rate model's linear response of R_I to drive on I (per mV) against the change of its
   fixed point after finite pushes of 0.1, 0.25, 0.5 and 1 mV, at the two settings where the model with the
   network's own noise got the sign wrong.
2. The rhythm: the model's linearisation at E-osc's first unstable setting (dV_EE 0.45 mV, tau_syn,I 14 ms)
   with the network's 1.5 ms delay put on every coupling, and with 0 and 3 ms. The rate of growth and the
   frequency come from det(lambda D - S exp(-lambda d) + 1) = 0, D = diag(tau_E, tau_I), followed from the
   delay-free eigenvalue by Newton's method in small steps of d.
Writes after-check.json. Run: OMP_NUM_THREADS=1 python after_check.py"""
import json
import numpy as np
import netlib as nl, lifcurve as lc, ratemodel as rm
from finals_osc import fixed_point

out = dict(push=[], delay=[])
for dV_EE, dV_IE, mu in [(0.45, 0.6, 19.0), (0.35, 0.9, 22.0)]:
    p = nl.default_params(); p.update(dV_EE=dV_EE, dV_IE=dV_IE, mu_ext_E=mu)
    m = lc.model_params(p); c = lc.make_curve(p, True)
    R0 = lc.low_fixed_point(m, c)
    rec = dict(dV_EE=dV_EE, dV_IE=dV_IE, mu_ext_E=mu, gamma_E=float(rm.loop_gain(R0, m, c)),
               linear_dRI_per_mV=float(rm.drive_response(R0, m, c)[1]), finite={})
    for d in (0.1, 0.25, 0.5, 1.0):
        R1 = lc.low_fixed_point(dict(m, mu_ext_I=m['mu_ext_I'] + d), c, start=tuple(R0))
        rec['finite'][str(d)] = float((R1 - R0)[1] / d)
    out['push'].append(rec)
    print('push', dV_EE, dV_IE, mu, 'Gamma_E', round(rec['gamma_E'], 3), 'linear', round(rec['linear_dRI_per_mV'], 3),
          'per mV after a push of', {k: round(v, 3) for k, v in rec['finite'].items()})

p = nl.default_params(); p.update(dV_EE=0.45, dV_IE=0.5, mu_ext_E=20.0, tau_syn_I=14.0)
m = lc.model_params(p); c = lc.make_curve(p, True)
R = fixed_point(m, c); S = rm.slopes(R, m, c); D = np.diag([m['tau_E'], m['tau_I']]); I2 = np.eye(2)
ev = np.linalg.eigvals(rm.jacobian(R, m, c)); lam = ev[np.argmax(ev.imag)]  # per ms


def det(l, d):
    return np.linalg.det(l * D - S * np.exp(-l * d) + I2)


for target in (0.0, 1.5, 3.0):
    l = ev[np.argmax(ev.imag)]
    for d in np.linspace(0.0, target, 31)[1:] if target > 0 else []:
        for _ in range(50):
            h = 1e-7 * (1 + abs(l)); g = (det(l + h, d) - det(l - h, d)) / (2 * h)
            step = det(l, d) / g; l = l - step
            if abs(step) < 1e-13: break
    out['delay'].append(dict(delay_ms=target, growth_per_s=float(1000 * l.real), hz=float(1000 * l.imag / (2 * np.pi)),
                             residual=float(abs(det(l, target)))))
    print('delay', target, 'ms: growth', round(1000 * l.real, 1), 'per s, frequency', round(1000 * l.imag / (2 * np.pi), 1), 'Hz')
json.dump(out, open('after-check.json', 'w'), indent=1)
