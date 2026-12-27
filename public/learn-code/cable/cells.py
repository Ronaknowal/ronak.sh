"""The three cells of the lesson.  Membrane and cytoplasm from Gerstner et al., Neuronal Dynamics,
section 3.2 (30 kOhm cm^2, 100 ohm cm, a dendrite of radius 1 um); C_m 0.9 uF/cm^2 (Gentet et al.
2000).  The second membrane (tau_m 10 ms) and the tree's shape are choices of ours."""
import numpy as np
from cablesim import build

R_CYT = 100.0      # ohm cm
C_M = 0.9          # uF/cm^2
G_L = {'S27': 1 / 30.0, 'S10': 0.09, 'T27': 1 / 30.0}   # mS/cm^2


def sections(name, dx=10.0):
    """Sections with compartments of at most dx um."""
    if name in ('S27', 'S10'):
        shape = [(-1, 2.0, 1200.0)]
    else:
        shape = [(-1, 2.0, 600.0), (0, 0.7, 400.0), (0, 0.7, 400.0), (-1, 1.0, 200.0)]
    return [dict(parent=p, diam=d, L=L, nseg=int(np.ceil(L / dx - 1e-9))) for p, d, L in shape]


SECTION_NAMES = {'S27': ['dendrite'], 'S10': ['dendrite'], 'T27': ['trunk', 'tip a', 'tip b', 'basal']}


def cell(name, dx=10.0, nsegs=None):
    secs = sections(name, dx)
    if nsegs is not None:
        for s, n in zip(secs, nsegs):
            s['nseg'] = n
    return build(secs, G_L[name], R_CYT, C_M)


def lambda_m(diam, g_L):
    """Length constant in um: sqrt(D / (4 R_cyt g_L))."""
    return np.sqrt(diam * 1e-4 / (4 * R_CYT * g_L * 1e-3)) * 1e4


def lambda_f(diam, f=100.0):
    """NEURON's AC length constant (um) at f Hz: 1e5*sqrt(diam/(4*PI*f*Ra*cm))."""
    return 1e5 * np.sqrt(diam / (4 * np.pi * f * R_CYT * C_M))
