"""Pilot 1: does opening a chloride-like conductance make a passive membrane harder
or easier to push to a drawn threshold mark?  Single compartment, conductances only.

Effect per scenario: log of (excitatory peak conductance needed to reach the mark with
the extra conductance) / (needed without it).  > 0 : harder (silences); < 0 : easier.
Rules scored against the sign of that effect.
"""
import numpy as np, time, sys

t0 = time.process_time()
cm = 0.9          # uF/cm2  [source: Gentet 2000, via N1]
tau_m = 20.0      # ms      [choice]
gL = cm / tau_m   # mS/cm2
EL = -65.0        # mV      [choice, textbook order]
theta = -50.0     # mV      [choice] a mark, not a mechanism
Ee = 0.0          # mV      [choice]
tau_e, tau_c = 2.0, 10.0  # ms alpha time constants [choice]
dt, T = 0.025, 150.0
t = np.arange(0, T, dt)
t_e = 50.0        # excitatory onset (ms)

def alpha(t, onset, tau):
    s = (t - onset) / tau
    return np.where(s > 0, s * np.exp(1 - s), 0.0)

ge_shape = alpha(t, t_e, tau_e)

def peak_v(ge_peak, gc_peak, Ec, offset):
    """All args broadcast to arrays (n,).  Returns max V over time."""
    n = ge_peak.shape[0]
    V = np.full(n, EL)
    vmax = V.copy()
    for k in range(len(t)):
        ge = ge_peak * ge_shape[k]
        s = (t[k] - (t_e + offset)) / tau_c
        gc = gc_peak * np.where(s > 0, s * np.exp(1 - s), 0.0)
        G = gL + ge + gc
        Vinf = (gL * EL + ge * Ee + gc * Ec) / G
        V = Vinf + (V - Vinf) * np.exp(-G * dt / cm)
        vmax = np.maximum(vmax, V)
    return vmax

def needed(gc_peak, Ec, offset, iters=30):
    n = gc_peak.shape[0]
    lo = np.zeros(n); hi = np.full(n, 50 * gL)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        ok = peak_v(mid, gc_peak, Ec, offset) >= theta
        hi = np.where(ok, mid, hi); lo = np.where(ok, lo, mid)
    return hi

Ecs = np.array([-85, -75, -70, -66, -65, -64, -60, -55, -52, -48, -45, -40, -35.0])
strengths = np.array([0.5, 1, 2, 4.0])          # peak gc in units of gL
offsets = np.array([-40, -30, -20, -10, -5, 0, 5, 10.0])  # Cl onset relative to exc onset
E, S, O = np.meshgrid(Ecs, strengths, offsets, indexing='ij')
E, S, O = E.ravel(), S.ravel(), O.ravel()
base = needed(np.zeros(1), np.array([EL]), np.array([0.0]))[0]
need = needed(S * gL, E, O)
eff = np.log(need / base)
print(f"baseline g_e peak needed = {base/gL:.3f} gL")

tol = 0.02
truth = np.where(eff > tol, 1, np.where(eff < -tol, -1, 0))   # 1 silences, -1 excites, 0 ~none
label = np.ones_like(truth)
rest = np.where(E < EL - 0.5, 1, np.where(E > EL + 0.5, -1, 0))
thr = np.where(E < theta, 1, -1)
for name, pred in [('label (always silences)', label), ('rest test (sign of dV at rest)', rest), ('threshold rule (E vs mark)', thr)]:
    print(f"{name:34s} correct {np.mean(pred == truth):.3f}")
print("\nE_Cl  | effect by offset (rows strength 1 gL)   truth sign")
for e in Ecs:
    m = (E == e) & (S == 1)
    print(f"{e:6.0f} " + " ".join(f"{x:+.3f}" for x in eff[m]) + "   " + "".join({1:'S',-1:'E',0:'.'}[v] for v in truth[m]))
print("offsets", offsets)
for s in strengths:
    m = (S == s)
    print(f"strength {s}: label {np.mean(label[m]==truth[m]):.3f} rest {np.mean(rest[m]==truth[m]):.3f} thr {np.mean(thr[m]==truth[m]):.3f}")
print(f"cpu {time.process_time()-t0:.1f}s")
