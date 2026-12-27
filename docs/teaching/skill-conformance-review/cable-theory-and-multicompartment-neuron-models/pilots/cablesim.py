"""Small passive multicompartment simulator (numpy/scipy), pilot for the cable lesson.
Units: lengths in um, Rm ohm cm^2, Ri ohm cm, Cm uF/cm^2, V in mV (relative to rest),
I in nA, g in uS, C in nF, t in ms.  C dV/dt = -gL V - sum gax (V - Vnb) + I.
A cell is a list of sections; section 0 may be a soma (sphere). Each section k has
parent index, diameter, length, nseg. Compartments centred; junction coupling by
half-compartment resistances in series (standard)."""
import numpy as np
from scipy.sparse import lil_matrix, csc_matrix, identity
from scipy.sparse.linalg import splu

def build(sections, Rm, Ri, Cm, soma_diam=20.0):
    # sections: list of dict(parent=-1 or index, diam, L, nseg); parent -1 attaches to soma
    n = 1 + sum(s['nseg'] for s in sections)
    area = np.zeros(n); A = soma_diam ** 2 * np.pi  # um^2 sphere
    area[0] = A
    half_r = [0.0]  # axial resistance from compartment centre to its proximal end, MOhm
    xs = [(-1, 0.0)]  # (section, distance from soma of centre)
    edges = []
    start = []; idx = 1; dist0 = []
    for k, s in enumerate(sections):
        start.append(idx)
        dx = s['L'] / s['nseg']
        base = 0.0 if s['parent'] < 0 else dist0[s['parent']] + sections[s['parent']]['L']
        dist0.append(base)
        r_half = Ri * (dx / 2 * 1e-4) / (np.pi * (s['diam'] * 1e-4) ** 2 / 4) / 1e6  # MOhm
        for j in range(s['nseg']):
            area[idx + j] = np.pi * s['diam'] * dx
            half_r.append(r_half)
            xs.append((k, base + (j + 0.5) * dx))
            if j > 0:
                edges.append((idx + j - 1, idx + j, 2 * r_half))
        # connect first compartment to parent's distal compartment (or soma)
        if s['parent'] < 0:
            edges.append((0, idx, r_half))
        else:
            p = s['parent']; pl = start[p] + sections[p]['nseg'] - 1
            edges.append((pl, idx, half_r[pl] + r_half))
        idx += s['nseg']
    C = Cm * area * 1e-8 * 1e3  # nF
    gL = area * 1e-8 / Rm * 1e6  # uS
    G = lil_matrix((n, n))
    for a, b, r in edges:
        g = 1.0 / r  # uS (1/MOhm)
        G[a, a] += g; G[b, b] += g; G[a, b] -= g; G[b, a] -= g
    for i in range(n):
        G[i, i] += gL[i]
    return dict(G=csc_matrix(G), C=C, gL=gL, n=n, xs=xs, start=start, sections=sections)

def comp_at(cell, sec, x):
    s = cell['sections'][sec]; dx = s['L'] / s['nseg']
    j = min(int(x / dx), s['nseg'] - 1)
    return cell['start'][sec] + j

def run(cell, inputs, tmax, dt, record, theta=0.5, Ee=None):
    """inputs: list of (comp, kind, amp, tau, onset); kind 'I' (nA peak) or 'g' (uS peak, rev Ee mV rel rest).
    theta=0.5 Crank-Nicolson, 1 backward Euler. Conductance inputs treated linearly-implicit."""
    G, C, n = cell['G'], cell['C'], cell['n']
    nt = int(round(tmax / dt))
    V = np.zeros(n); out = np.zeros((nt + 1, len(record)))
    Cd = C / dt
    lin = all(k == 'I' for _, k, _, _, _ in inputs)
    if lin:
        M = splu(csc_matrix(identity(n).multiply(Cd[:, None]) + theta * G))
        Mex = None
    def alpha(t, amp, tau, on):
        s = t - on
        return np.where(s > 0, amp * s / tau * np.exp(1 - s / tau), 0.0)
    for it in range(nt):
        t0, t1 = it * dt, (it + 1) * dt
        rhs = Cd * V - (1 - theta) * (G @ V)
        if lin:
            for c, k, a, tau, on in inputs:
                rhs[c] += (1 - theta) * alpha(t0, a, tau, on) + theta * alpha(t1, a, tau, on)
            V = M.solve(rhs)
        else:
            diag = np.zeros(n)
            for c, k, a, tau, on in inputs:
                if k == 'I':
                    rhs[c] += (1 - theta) * alpha(t0, a, tau, on) + theta * alpha(t1, a, tau, on)
                else:
                    g0, g1 = alpha(t0, a, tau, on), alpha(t1, a, tau, on)
                    rhs[c] += (1 - theta) * g0 * (Ee - V[c]) + theta * g1 * Ee
                    diag[c] += theta * g1
            Mx = csc_matrix(identity(n).multiply(Cd[:, None]) + theta * G + identity(n).multiply(diag[:, None]))
            V = splu(Mx).solve(rhs)
        out[it + 1] = V[record]
    return np.arange(nt + 1) * dt, out

def dc_transfer(cell, comp_in, comp_out):
    from scipy.sparse.linalg import spsolve
    b = np.zeros(cell['n']); b[comp_in] = 1.0
    v = spsolve(cell['G'], b)
    return v[comp_out], v[comp_in]

def ac_transfer(cell, comp_in, comp_out, f_hz):
    from scipy.sparse.linalg import spsolve
    w = 2 * np.pi * f_hz * 1e-3  # rad/ms
    M = cell['G'] + 1j * w * identity(cell['n']).multiply(cell['C'][:, None])
    b = np.zeros(cell['n'], complex); b[comp_in] = 1.0
    v = spsolve(csc_matrix(M), b)
    return v[comp_out], v[comp_in]
