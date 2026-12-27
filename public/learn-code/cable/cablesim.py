"""A small passive multicompartment simulator (NumPy and SciPy only).

Units: lengths in um, membrane leak g_L in mS/cm^2, cytoplasm resistivity R_cyt in ohm cm
(NEURON calls it Ra), C_m in uF/cm^2; voltages in mV above rest, currents in nA,
conductances in uS, capacitances in nF, time in ms.  Membrane current is outward positive:

    C dV/dt = -G V + I(t)          (G holds every leak and axial conductance)

A cell is a soma (a sphere) and a list of unbranched sections.  Each section is cut into
N_c compartments of equal length; a compartment is a numerical slice, not a part of the cell.
An input placed at a distance lands at the centre of the compartment that contains it.
"""
import numpy as np
from scipy.sparse import lil_matrix, csc_matrix, diags
from scipy.sparse.linalg import splu, spsolve


def build(sections, g_L, R_cyt, C_m, soma_diam=20.0):
    """sections: list of dicts with parent (-1 = soma, else a section index), diam, L, nseg."""
    n = 1 + sum(s['nseg'] for s in sections)
    area = np.zeros(n)                       # um^2
    area[0] = np.pi * soma_diam ** 2         # sphere
    half_r = [0.0]                           # MOhm from a compartment's centre to its end
    where = [(-1, 0.0)]                      # (section, distance of the centre from the soma)
    edges, start, base = [], [], []
    idx = 1
    for k, s in enumerate(sections):
        start.append(idx)
        dx = s['L'] / s['nseg']
        b = 0.0 if s['parent'] < 0 else base[s['parent']] + sections[s['parent']]['L']
        base.append(b)
        r_half = R_cyt * (dx / 2 * 1e-4) / (np.pi * (s['diam'] * 1e-4) ** 2 / 4) / 1e6
        for j in range(s['nseg']):
            area[idx + j] = np.pi * s['diam'] * dx
            half_r.append(r_half)
            where.append((k, b + (j + 0.5) * dx))
            if j > 0:
                edges.append((idx + j - 1, idx + j, 2 * r_half))
        if s['parent'] < 0:
            edges.append((0, idx, r_half))
        else:
            p = s['parent']
            last = start[p] + sections[p]['nseg'] - 1
            edges.append((last, idx, half_r[last] + r_half))
        idx += s['nseg']
    C = C_m * area * 1e-8 * 1e3              # nF
    gl = g_L * 1e-3 * area * 1e-8 * 1e6      # uS
    G = lil_matrix((n, n))
    for a, b, r in edges:
        g = 1.0 / r
        G[a, a] += g; G[b, b] += g; G[a, b] -= g; G[b, a] -= g
    G = csc_matrix(G) + diags(gl)
    return dict(G=csc_matrix(G), C=C, n=n, where=where, start=start, sections=sections)


def comp_at(cell, sec, x):
    """Compartment holding distance x (um, from the section's own start) of section sec."""
    s = cell['sections'][sec]
    j = min(int(x / (s['L'] / s['nseg'])), s['nseg'] - 1)
    return cell['start'][sec] + j


def alpha(t, amp, tau, onset):
    s = np.asarray(t, float) - onset
    return np.where(s > 0, amp * s / tau * np.exp(1 - s / tau), 0.0)


def run_current(cell, comp, amp, tau, onset, tmax, dt, record=None, theta=0.5):
    """Alpha-shaped current (peak amp nA) into one compartment.  theta 0.5 = Crank-Nicolson,
    1 = backward Euler.  Returns times and the voltages of the recorded compartments
    (all compartments if record is None)."""
    G, C, n = cell['G'], cell['C'], cell['n']
    nt = int(round(tmax / dt))
    lu = splu(csc_matrix(diags(C / dt) + theta * G))
    rec = np.arange(n) if record is None else np.asarray(record)
    V = np.zeros(n)
    out = np.zeros((nt + 1, len(rec)))
    I = alpha(np.arange(nt + 1) * dt, amp, tau, onset)
    for it in range(nt):
        rhs = C / dt * V - (1 - theta) * (G @ V)
        rhs[comp] += (1 - theta) * I[it] + theta * I[it + 1]
        V = lu.solve(rhs)
        out[it + 1] = V[rec]
    return np.arange(nt + 1) * dt, out


def run_conductance(cell, comp, gpk, tau, onset, E_rev, tmax, dt, record):
    """Alpha-shaped conductance (peak gpk uS, reversal E_rev mV above rest) at one compartment,
    Crank-Nicolson with the conductance's own term implicit (a rank-one update of the
    factorised matrix, Sherman-Morrison)."""
    G, C, n = cell['G'], cell['C'], cell['n']
    nt = int(round(tmax / dt))
    lu = splu(csc_matrix(diags(C / dt) + 0.5 * G))
    e = np.zeros(n); e[comp] = 1.0
    z = lu.solve(e)
    g = alpha(np.arange(nt + 1) * dt, gpk, tau, onset)
    V = np.zeros(n)
    out = np.zeros((nt + 1, len(record)))
    q = 0.0                                   # charge delivered (pC = nA ms), trapezoid
    for it in range(nt):
        rhs = C / dt * V - 0.5 * (G @ V)
        rhs[comp] += 0.5 * g[it] * (E_rev - V[comp]) + 0.5 * g[it + 1] * E_rev
        y = lu.solve(rhs)
        a = 0.5 * g[it + 1]
        Vn = y - z * (a * y[comp]) / (1 + a * z[comp])
        q += 0.5 * dt * (g[it] * (E_rev - V[comp]) + g[it + 1] * (E_rev - Vn[comp]))
        V = Vn
        out[it + 1] = V[record]
    return np.arange(nt + 1) * dt, out, q


def transfer(cell, comp_in, comp_out, f_hz=0.0):
    """Transfer impedance (MOhm, complex) from an input compartment to an output one at f_hz."""
    w = 2 * np.pi * f_hz * 1e-3
    M = cell['G'] + 1j * w * diags(cell['C']) if f_hz else cell['G']
    b = np.zeros(cell['n'], complex if f_hz else float); b[comp_in] = 1.0
    return spsolve(csc_matrix(M), b)[comp_out]


def trapezoid(y, dt):
    return dt * (y.sum(axis=0) - 0.5 * (y[0] + y[-1]))
