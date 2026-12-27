"""Works out the practice answers of the lesson Firing-Rate Models and Recurrent Network Dynamics with
the shipped programs (public/learn-code/ratenet/). Prints every number the solutions quote.
Run from this folder: python check_practice.py > check_practice.stdout.txt
(python check_practice.py 1 7 runs only those practice tasks.)"""
import os, sys, time
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', 'public', 'learn-code', 'ratenet'))
import netlib as nl, lifcurve as lc, ratemodel as rm, finals_step as fs
import types
fr = types.ModuleType('ring')  # finals_ring.py's model only: its experiment runs at import, so stop before it
src = open(os.path.join(HERE, '..', '..', '..', '..', 'public', 'learn-code', 'ratenet', 'finals_ring.py'), encoding='utf-8').read()
exec(src[:src.index('out = dict(')], fr.__dict__)
t0 = time.process_time()
want = lambda k: len(sys.argv) < 2 or k in sys.argv[1:]

if want('1'):
    print('== 1. fit a lag at noise 3.0 mV, 14 -> 18 mV and back (3 seeds)')
    fs.SEEDS = [2401, 2402, 2403]
    up = fs.mean_trace(3.0, 14.0, 18.0); dn = fs.mean_trace(3.0, 18.0, 14.0)
    u0, u1, u_inst, u_m, u_errs, _ = fs.forms(up); tau = float(fs.TAUS[int(np.argmin(u_errs))])
    d0, d1, d_inst, d_m, d_errs, _ = fs.forms(dn)
    print(f'steady up {u0:.2f} -> {u1:.2f} Hz; fitted tau {tau} ms (rms {min(u_errs):.3f}); no lag {u_inst:.3f}; tau_m {u_m:.3f}')
    print(f'down with the fitted tau: rms {d_errs[int(np.argmin(u_errs))]:.3f}; no lag {d_inst:.3f}; tau_m {d_m:.3f}')
    res = dn[500:600] - (d1 + (d0 - d1) * np.exp(-(np.arange(100) + 0.5) / tau))
    print(f'largest miss of the prediction in the first 100 ms: {res[np.argmax(abs(res))]:+.2f} Hz at {int(np.argmax(abs(res)))} ms after the step')

if want('2'):
    print('== 2. dV_IE 0.7, mu_ext_E 21: three dV_EE')
    for dv in (0.2, 0.4, 0.5):
        p = nl.default_params(); p.update(dV_EE=dv, dV_IE=0.7, mu_ext_E=21.0, T=2300.0)
        m = lc.model_params(p); c = lc.make_curve(p, True)
        R = lc.low_fixed_point(m, c); J = rm.jacobian(R, m, c)
        R1 = lc.low_fixed_point(dict(m, mu_ext_I=m['mu_ext_I'] + 1.0), c, start=tuple(R))
        a = nl.mean_rates(nl.simulate(p, 2401), p); b = nl.mean_rates(nl.simulate(dict(p, mu_ext_I=p['mu_ext_I'] + 1.0), 2401), p)
        print(f'dV_EE {dv}: model R ({R[0]:.2f}, {R[1]:.2f}) Hz, trace {np.trace(J) * 1000:.1f}/s, det {np.linalg.det(J) * 1e6:.0f}/s^2, Gamma_E {rm.loop_gain(R, m, c):.3f}, {rm.classify(J)}; model dR_I {R1[1] - R[1]:+.3f} Hz | network rates ({a[0]:.2f}, {a[1]:.2f}), dR_I {b[1] - a[1]:+.3f} Hz')

if want('3'):
    print('== 3. by hand')
    S = np.array([[1.3, -0.9], [0.8, -0.4]]); J = np.diag([1 / 2, 1 / 4]) @ (S - np.eye(2))
    print('J (per ms)', J.tolist(), 'trace', np.trace(J), 'det', np.linalg.det(J), 'tr^2-4det', np.trace(J) ** 2 - 4 * np.linalg.det(J), rm.classify(J), 'eig', np.linalg.eigvals(J))
    print('dR_I sign = sign(1 - Gamma_E) =', np.sign(1 - S[0, 0]))

if want('4'):
    print('== 4. hold for five seconds')
    tau, G = 20.0, 0.97
    teff = tau / (1 - G)
    print(f'tau_eff {teff:.2f} ms, half-life {teff * np.log(2):.1f} ms; for 90 % after 5000 ms: 1 - Gamma_E <= {tau * -np.log(0.9) / 5000:.3e}')

if want('5'):
    print('== 5. balance network x16 with mu_ext_I 30')
    f = 16; s = 4.0; p = nl.default_params()
    p.update(NE=4000, NI=1000, k_E=50 * f, k_I=int(12.5 * f), dV_EE=0.4 / s, dV_IE=1.0 / s, dV_EI=4.0 / s, dV_II=6.4 / s,
             mu_ext_E=32.0, mu_ext_I=30.0, sig_ext_E=2.0, sig_ext_I=2.0, T=1300.0, burn=300.0, tau_syn_E=1.0, tau_syn_I=1.0)
    tE, tI = 0.02, 0.01
    W = np.array([[tE * p['dV_EE'] * p['k_E'], -tE * p['dV_EI'] * p['k_I']], [tI * p['dV_IE'] * p['k_E'], -tI * p['dV_II'] * p['k_I']]])
    print('mu ratio', 32 / 30, 'w_EI/w_II', -W[0, 1] / -W[1, 1], 'w_EE/w_IE', W[0, 0] / W[1, 0])
    print('weights-only rates', (-np.linalg.solve(W, [32.0, 30.0])).round(3).tolist())
    print('network rates', [round(v, 3) for v in nl.mean_rates(nl.simulate(p, 2401), p)])

if want('7'):
    print('== 7. ring: 3 % unevenness, noise 0.05; halve unevenness, or noise off (20 seeds)')
    for u, n in ((0.03, 0.05), (0.015, 0.05), (0.03, 0.0)):
        d = [abs(fr.run(u, n, sd)['angles_every_half_s'][-1]) for sd in range(2401, 2421)]
        print(f'unevenness {u} noise {n}: median |drift| {np.median(d):.2f} deg, largest {max(d):.1f}')
print(f'processor s {time.process_time() - t0:.1f}')
