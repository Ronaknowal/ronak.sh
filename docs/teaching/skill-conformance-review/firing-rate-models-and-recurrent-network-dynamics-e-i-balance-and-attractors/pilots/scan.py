"""Rate-model scan only (no spiking): where is the low-rate fixed point an ISN, and paradoxical?"""
import numpy as np, netlib as nl, itertools

def F(p, rE, rI):
    hE, hI = nl.mean_inputs(p, rE, rI); sE, sI = nl.rec_sigma(p, rE, rI, True)
    return nl.siegert(hE, sE, p['tauE']), nl.siegert(hI, sI, p['tauI'])

def jac(p, rE, rI, e=0.01):
    a = np.array(F(p, rE + e, rI)) - np.array(F(p, rE - e, rI))
    b = np.array(F(p, rE, rI + e)) - np.array(F(p, rE, rI - e))
    return np.column_stack([a, b]) / (2 * e)  # dF/dr

if __name__ == '__main__':
    for JEE, JIE, JEI, JII, muE, muI in itertools.product([0.3, 0.5, 0.7], [0.5, 1.0], [3.0, 5.0], [3.0, 5.0], [20.0, 24.0], [16.0, 20.0]):
        p = nl.default_params(); p.update(JEE=JEE, JIE=JIE, JEI=JEI, JII=JII, muE=muE, muI=muI)
        r = nl.rate_fixed_point(p, r0=(2.0, 5.0), track_var=True)
        if r[0] > 40: continue
        G = jac(p, *r)
        T = np.diag([1 / p['tauE'], 1 / p['tauI']])
        ev = np.linalg.eigvals(T @ (G - np.eye(2)))
        r1 = nl.rate_fixed_point(dict(p, muI=muI + 1.0), r0=r, track_var=True, iters=1500)
        print(JEE, JIE, JEI, JII, muE, muI, '| r', round(r[0], 1), round(r[1], 1), '| GEE', round(G[0, 0], 2), '| eig', np.round(ev * 1000, 1), '| drI', round(r1[1] - r[1], 2), round(r1[0]-r[0],2))
