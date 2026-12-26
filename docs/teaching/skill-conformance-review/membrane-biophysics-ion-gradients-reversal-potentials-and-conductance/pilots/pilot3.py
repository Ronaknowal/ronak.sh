"""Pilot 3: arithmetic for sections on Nernst, ion counts, GHK and the
permeability-versus-conductance mistake."""
import numpy as np
F = 96485.33212; R = 8.314462618; e = 1.602176634e-19; NA = 6.02214076e23

def RT_F(Tc): return R * (Tc + 273.15) / F * 1e3  # mV

for Tc in [6.3, 20.0, 25.0, 37.0]:
    print(f"T={Tc:5.1f} C: RT/F = {RT_F(Tc):.3f} mV, per decade {RT_F(Tc)*np.log(10):.2f} mV")

def nernst(out, inn, z, Tc): return RT_F(Tc) / z * np.log(out / inn)
mam = dict(K=(5, 140, 1), Na=(145, 10, 1), Cl=(120, 7, -1))   # out, in [source Gerstner for K,Na; Cl choice]
for Tc in [20.0, 37.0]:
    print(f"mammalian at {Tc}: " + ", ".join(f"E_{k}={nernst(o, i, z, Tc):+.1f}" for k, (o, i, z) in mam.items()))

# ion count for a 20 um sphere, 0.9 uF/cm2, -90 mV ... and -65 mV
d = 20e-4  # cm
area = np.pi * d**2
Cw = 0.9e-6 * area
vol = np.pi / 6 * (20e-6)**3 * 1e3   # litres  (m3 -> L)
for V in [65e-3, 83e-3]:
    Q = Cw * V
    ions = Q / e
    Kions = 140e-3 * vol * NA
    print(f"sphere C={Cw*1e12:.3f} pF, V={V*1e3:.0f} mV: Q={Q*1e12:.4f} pC = {ions:.3e} ions; K inside {Kions:.3e}; share {ions/Kions:.2e}; conc change {Q/F/vol*1e6:.3f} uM")

def ghk_v(P, c, Tc):
    num = P['K'] * c['K'][0] + P['Na'] * c['Na'][0] + P['Cl'] * c['Cl'][1]
    den = P['K'] * c['K'][1] + P['Na'] * c['Na'][1] + P['Cl'] * c['Cl'][0]
    return RT_F(Tc) * np.log(num / den)
squid = dict(K=(10, 400, 1), Na=(460, 50, 1), Cl=(540, 40, -1))  # Ermentrout notes
for Tc in [6.3, 20.0]:
    for nm, P in [('1:0.03:0.1', dict(K=1, Na=.03, Cl=.1)), ('1:0.04:0.45 (H&K rest)', dict(K=1, Na=.04, Cl=.45)), ('1:15:0.1', dict(K=1, Na=15, Cl=.1)), ('1:20:0.45 (H&K peak)', dict(K=1, Na=20, Cl=.45))]:
        v = ghk_v(P, squid, Tc)
        Es = {k: nernst(o, i, z, Tc) for k, (o, i, z) in squid.items()}
        # mistaken: use permeability ratios as conductance weights
        vpc = sum(P[k] * Es[k] for k in P) / sum(P.values())
        print(f"squid T={Tc}: {nm:24s} GHK {v:+.1f} mV; permeabilities as conductances {vpc:+.1f} mV; E: " + " ".join(f"{k}{Es[k]:+.1f}" for k in Es))
for nm, P in [('mam 1:0.04:0.45', dict(K=1, Na=.04, Cl=.45)), ('mam 1:0.05:0', dict(K=1, Na=.05, Cl=0.0))]:
    v = ghk_v(P, mam, 37.0)
    Es = {k: nernst(o, i, z, 37.0) for k, (o, i, z) in mam.items()}
    vpc = sum(P[k] * Es[k] for k in P) / sum(P.values())
    print(f"{nm}: GHK {v:+.1f}, perm-as-cond {vpc:+.1f}")

# GHK current vs linear: K ion, mammalian, chord conductance at several V, P chosen so that chord g at -65 is 1
def ghk_i(V, P, out, inn, z, Tc):
    u = z * V / RT_F(Tc)
    return P * z * u * (inn - out * np.exp(-u)) / (1 - np.exp(-u))
Vs = np.array([-100, -80, -65, -40, -20, 0, 20.0])
for k in ['K', 'Na', 'Cl']:
    o, i, z = mam[k]; Ek = nernst(o, i, z, 37)
    ig = ghk_i(Vs, 1.0, o, i, z, 37)
    chord = ig / (Vs - Ek)
    print(f"{k}: chord conductance relative to value at -65 mV: " + " ".join(f"{v:+.0f}:{c/chord[2]:.2f}" for v, c in zip(Vs, chord)))
