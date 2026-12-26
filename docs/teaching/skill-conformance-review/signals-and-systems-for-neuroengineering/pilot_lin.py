"""Pilot 2: how far one measured response carries in a passive membrane driven by
excitatory synaptic CONDUCTANCES. Numbers are placeholders for the pilot [choice]."""
import numpy as np, time

DT = 0.05e-3            # s
TAU_M = 20e-3           # s, membrane time constant at rest
E_L, E_S = -70.0, 0.0   # mV
TAU_S = 5e-3            # s, synaptic conductance decay (single exponential)
PSP_PEAK = 0.5          # mV, peak of one PSP at rest [choice] -> sets the unitary conductance
T_SIM = 4.0             # s
BURN = 0.2              # s discarded


def simulate(spk, g_unit):
    """Exact-exponential steps of C dV/dt = -gL(V-EL) - gs(V-ES), in units of gL (so C/gL = TAU_M).
    gs (in units of gL) jumps by g_unit per spike and decays with TAU_S."""
    n = spk.size
    V = np.empty(n); v = E_L; g = 0.0
    dec = np.exp(-DT / TAU_S)
    for i in range(n):
        g = g * dec + g_unit * spk[i]
        tot = 1.0 + g
        vinf = (E_L + g * E_S) / tot
        v = vinf + (v - vinf) * np.exp(-DT * tot / TAU_M)
        V[i] = v
    return V


def kernel(g_unit, g_bg=0.0, v0=None, L=0.3):
    """Response to ONE spike on top of a constant background conductance g_bg (units of gL)."""
    n = int(L / DT)
    vinf_bg = (E_L + g_bg * E_S) / (1 + g_bg)
    V = np.empty(n); v = vinf_bg; g = g_unit
    dec = np.exp(-DT / TAU_S)
    for i in range(n):
        tot = 1.0 + g_bg + g
        vinf = (E_L + (g_bg + g) * E_S) / tot
        v = vinf + (v - vinf) * np.exp(-DT * tot / TAU_M)
        V[i] = v - vinf_bg
        g *= dec
    return V, vinf_bg


# unitary conductance giving PSP_PEAK at rest (bisection)
lo, hi = 1e-4, 1.0
for _ in range(60):
    mid = (lo + hi) / 2
    if kernel(mid)[0].max() < PSP_PEAK: lo = mid
    else: hi = mid
G_UNIT = (lo + hi) / 2
h_rest, _ = kernel(G_UNIT)
print(f"unitary conductance {G_UNIT:.5f} gL; PSP peak {h_rest.max():.3f} mV at {np.argmax(h_rest)*DT*1e3:.1f} ms; area {h_rest.sum()*DT*1e3:.2f} mV ms")

rng = np.random.default_rng(1)
n = int(T_SIM / DT); b = int(BURN / DT)
t0 = time.process_time()
for rate in (100, 300, 1000, 3000, 10000):
    spk = rng.poisson(rate * DT, n).astype(float)
    V = simulate(spk, G_UNIT)[b:]
    lin = E_L + np.convolve(spk, h_rest)[:n][b:]
    gbar = G_UNIT * rate * TAU_S            # mean conductance, units of gL
    h_op, vop = kernel(G_UNIT, gbar)
    op = vop + np.convolve(spk - rate * DT, h_op)[:n][b:]
    # hand rule: pointwise driving-force correction of the linear prediction
    D = E_S - E_L
    dl = lin - E_L
    hand = E_L + dl / (1 + dl / D)
    sd = V.std()
    def score(p):
        return (p.mean() - E_L) / (V.mean() - E_L) - 1, np.sqrt(((p - V) ** 2).mean()) / sd, p.std() / sd
    print(f"rate {rate:6d} Hz: true mean dep {V.mean()-E_L:6.2f} mV sd {sd:.3f} | gbar {gbar:.3f} gL | "
          + " | ".join(f"{nm}: mean {100*s[0]:+6.1f}% rmse/sd {s[1]:.3f} sd ratio {s[2]:.3f}" for nm, s in
                       (('rest', score(lin)), ('hand', score(hand)), ('op', score(op)))))
print(f"cpu {time.process_time()-t0:.1f} s")
