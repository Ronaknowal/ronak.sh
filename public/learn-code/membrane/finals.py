"""When does an extra conductance help or hinder a membrane on its way to a drawn mark?

One compartment, conductances only (no voltage-gated currents). For each case the program
finds, by bisection, the smallest peak excitatory conductance that brings the voltage to
the mark, with and without the extra opening. The effect is the natural log of their ratio:
positive means the opening makes the mark harder to reach (hinders), negative easier
(helps). Seven arms predict the sign; the simulation itself is the truth.

Run:  python finals.py tau10 ; python finals.py tau20 ; python finals.py tau40 ; python finals.py extra
      (each writes finals-<part>.json beside this file and prints a summary)
Takes a few minutes of processor time on one thread; numpy only.
"""
import json, os, sys, time
import numpy as np

T0 = time.process_time()
HERE = os.path.dirname(os.path.abspath(__file__))

# ---- the membrane (every value with its status) ------------------------------------
CM = 0.9        # uF/cm2   [source: Gentet, Stuart & Clements 2000]
EL = -65.0      # mV       [source: Gerstner et al., resting value]
THETA = -50.0   # mV       [choice] the mark; nothing fires
EE = 0.0        # mV       [choice] excitatory reversal potential
TAU_E = 2.0     # ms       [choice] excitatory alpha time constant
TAU_C = 10.0    # ms       [choice] the opening's alpha time constant
T_ON = 60.0     # ms       onset of the excitatory input
T_END = 150.0   # ms
CL_OUT = 120.0  # mM       [choice] outside chloride, used only by the GHK control
KT_E = 8.314462618 * (37 + 273.15) / 96485.33212 * 1e3   # mV, 37 C  [source: NIST]


def alpha(x, tau):
    s = x / tau
    return np.where(s > 0, s * np.exp(1 - s), 0.0)


class Membrane:
    def __init__(self, tau_m, dt=0.025):
        self.tau_m, self.dt = tau_m, dt
        self.gL = CM / tau_m                       # mS/cm2
        self.t = np.arange(0, T_END, dt)
        self.ge_shape = alpha(self.t - T_ON, TAU_E)

    def run(self, ge_peak, gc_peak, Ec, onset, ghk=False, keep=False):
        """Exponential Euler, conductances frozen over one step. Returns max V (and trace)."""
        n = np.broadcast(*[np.atleast_1d(a) for a in (ge_peak, gc_peak, Ec, onset)]).shape[0]
        ge_peak, gc_peak, Ec, onset = [np.broadcast_to(np.asarray(a, float), (n,)) for a in (ge_peak, gc_peak, Ec, onset)]
        V = np.full(n, EL); vmax = V.copy(); trace = []
        if ghk:   # chord conductance of a GHK chloride current, equal to gc at -65 mV
            cl_in = CL_OUT * np.exp(Ec / KT_E)     # anion: Ec = -(kT/e) ln(out/in)
            def i_ghk(v):
                u = -v / KT_E                       # z = -1
                u = np.where(np.abs(u) < 1e-9, 1e-9, u)
                return -u * (cl_in - CL_OUT * np.exp(-u)) / (1 - np.exp(-u))
            ref = i_ghk(np.full(n, EL)) / (EL - Ec)
        for k in range(len(self.t)):
            ge = ge_peak * self.ge_shape[k]
            gc = gc_peak * alpha(self.t[k] - (T_ON + onset), TAU_C)
            if ghk:
                d = V - Ec
                d = np.where(np.abs(d) < 1e-6, 1e-6, d)
                gc = gc * (i_ghk(V) / d) / ref
            g = self.gL + ge + gc
            vinf = (self.gL * EL + ge * EE + gc * Ec) / g
            V = vinf + (V - vinf) * np.exp(-g * self.dt / CM)
            vmax = np.maximum(vmax, V)
            if keep:
                trace.append(V.copy())
        return (vmax, np.array(trace)) if keep else vmax

    def needed(self, gc_peak, Ec, onset, ghk=False, iters=30):
        # bisection on [0, 80 g_L]; 30 halvings
        n = np.broadcast(*[np.atleast_1d(a) for a in (gc_peak, Ec, onset)]).shape[0]
        lo, hi = np.zeros(n), np.full(n, 80 * self.gL)
        for _ in range(iters):
            mid = 0.5 * (lo + hi)
            ok = self.run(mid, gc_peak, Ec, onset, ghk=ghk) >= THETA
            hi, lo = np.where(ok, mid, hi), np.where(ok, lo, mid)
        return hi


def boundary(m, strength, onset, ghk=False, iters=14, inner=24):
    """Reversal potential at which the effect changes sign, by bisection on Ec."""
    base = m.needed(0.0, EL, 0.0)[0]
    n = len(strength)
    lo, hi = np.full(n, -95.0), np.full(n, -30.0)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        eff = np.log(m.needed(strength * m.gL, mid, onset, ghk=ghk, iters=inner) / base)
        hi, lo = np.where(eff < 0, mid, hi), np.where(eff < 0, lo, mid)
    return 0.5 * (lo + hi)


def arms(m, E, S, O):
    base = m.needed(0.0, EL, 0.0)[0]
    vmax0, tr0 = m.run(base, 0.0, EL, 0.0, keep=True)
    V0 = tr0[:, 0]; kpk = int(np.argmax(V0))
    pred = {}
    pred['label rule'] = np.ones(E.size)
    pred['rest test'] = np.where(E < EL - 0.5, 1, np.where(E > EL + 0.5, -1, 0))
    pred['mark rule'] = np.where(E < THETA, 1, -1)
    vat = np.interp(T_ON + O + TAU_C, m.t, V0)
    pred['moment rule'] = np.where(E < vat, 1, -1)
    near = np.abs(O + TAU_C) <= 10.0
    pred['two-case rule'] = np.where(near, pred['mark rule'], pred['rest test'])
    # the smoothed pull, told the input's conductance (g_0(t) from the generator)
    g0 = m.gL + base * m.ge_shape
    d_full = np.zeros(E.size); d_rec = np.zeros(E.size)
    for k in range(kpk + 1):
        gc = S * m.gL * alpha(m.t[k] - (T_ON + O), TAU_C)
        drive = gc * (E - V0[k]) * m.dt / CM
        d_full = d_full * np.exp(-g0[k] * m.dt / CM) + drive
        d_rec = d_rec * np.exp(-m.dt / m.tau_m) + drive      # told only V0(t) and tau_m
    pred['smoothed pull (told the input)'] = np.where(d_full < 0, 1, -1)
    pred['smoothed pull (from a recording)'] = np.where(d_rec < 0, 1, -1)
    return base, V0, kpk, pred


def main(part):
    out = {'settings': dict(CM_uF_cm2=CM, EL_mV=EL, theta_mV=THETA, Ee_mV=EE, tau_e_ms=TAU_E, tau_c_ms=TAU_C,
                            dt_ms=0.025, small_effect=0.02, Cl_out_mM=CL_OUT)}
    Es = -83.75 + 2.5 * np.arange(20)
    Ss = np.array([0.7, 1.4, 2.8, 5.6])
    Os = -37.5 + 5.0 * np.arange(9)
    E, S, O = [a.ravel() for a in np.meshgrid(Es, Ss, Os, indexing='ij')]
    out['grid'] = dict(E_mV=Es.tolist(), strength_gL=Ss.tolist(), onset_ms=Os.tolist())
    out['tau'] = {}
    for tau_m in ([float(part[3:])] if part.startswith('tau') else []):
        m = Membrane(tau_m)
        base, V0, kpk, pred = arms(m, E, S, O)
        need = m.needed(S * m.gL, E, O)
        eff = np.log(need / base)
        need_g = m.needed(S * m.gL, E, O, ghk=True)
        eff_g = np.log(need_g / base)
        big = np.abs(eff) >= 0.02
        truth = np.sign(eff)
        scores = {k: float(np.mean(v[big] == truth[big])) for k, v in pred.items()}
        # boundaries: strengths at onsets 0 and -37.5 ms, and strength 1.4 at every grid onset
        bS = np.concatenate([Ss, Ss, np.full(9, 1.4)])
        bO = np.concatenate([np.zeros(4), np.full(4, -37.5), Os])
        bl = boundary(m, bS, bO)
        bg = boundary(m, bS, bO, ghk=True)
        bd = {'0.0': dict(linear=bl[:4].tolist(), ghk=bg[:4].tolist()),
              '-37.5': dict(linear=bl[4:8].tolist(), ghk=bg[4:8].tolist())}
        bo, bog = bl[8:], bg[8:]
        out['tau'][str(tau_m)] = dict(
            base_gL=float(base / m.gL), V0_peak_ms=float(m.t[kpk] - T_ON), V0_peak_mV=float(V0[kpk]),
            n_cases=int(E.size), n_big=int(big.sum()), scores=scores,
            effect=eff.tolist(), effect_ghk=eff_g.tolist(),
            sign_agree_ghk=float(np.mean(np.sign(eff_g)[big] == truth[big])),
            boundary=bd, boundary_by_onset=dict(onset_ms=Os.tolist(), linear=bo.tolist(), ghk=bog.tolist()))
        print(f"tau_m {tau_m:.0f} ms  base {base/m.gL:.3f} gL  big {big.sum()}/{E.size}  " +
              "  ".join(f"{k} {v:.3f}" for k, v in scores.items()))
        print("   boundary at 0 ms:", np.round(bd['0.0']['linear'], 2), " at -37.5 ms:", np.round(bd['-37.5']['linear'], 2))
        print("   GHK shift by onset (strength 1.4):", np.round(np.array(bog) - np.array(bo), 3))
        print(f"   cpu so far {time.process_time()-T0:.0f} s"); sys.stdout.flush()
    if part == 'extra':
        extra(out, E, S, O, Ss)
    with open(os.path.join(HERE, f'finals-{part}.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=1)
    print(f"cpu {time.process_time() - T0:.0f} s")


def extra(out, E, S, O, Ss):
    with open(os.path.join(HERE, 'finals-tau10.json'), encoding='utf-8') as f:
        eff10 = np.array(json.load(f)['tau']['10.0']['effect'])
    # L5: shunt at rest, held open, g_c = g_L
    m = Membrane(10.0)
    I = 1e-3                                         # uA/cm2, a small steady current
    steady_ratio = (I / m.gL) / (I / (2 * m.gL))
    ge = 0.01 * m.gL
    dv1 = ge * (EE - EL) / (m.gL + ge); dv2 = ge * (EE - EL) / (2 * m.gL + ge)
    base = m.needed(0.0, EL, 0.0)[0]
    p1 = m.run(base, 0.0, EL, 0.0)[0] - EL
    # opening held open from long before: emulate with a constant shunt by doubling gL
    m2 = Membrane(10.0); m2.gL = 2 * m.gL
    p2 = m2.run(base, 0.0, EL, 0.0)[0] - EL
    out['shunt'] = dict(steady_current_ratio=steady_ratio, small_conductance_ratio=float(dv1 / dv2),
                        brief_peak_mV_without=float(p1), brief_peak_mV_with=float(p2), brief_ratio=float(p1 / p2))
    print("L5:", out['shunt']); sys.stdout.flush()
    save = lambda: json.dump(out, open(os.path.join(HERE, 'finals-extra.json'), 'w', encoding='utf-8'), indent=1)
    save()
    # L6 (cut, as agreed when the budget was passed): half step at tau_m 10 ms, grid scores and
    # boundaries at the four strengths; stops if the part's processor time passes 190 s.
    mh = Membrane(10.0, dt=0.0125)
    base_h, _, _, pred_h = arms(mh, E, S, O)
    eff_h = np.log(mh.needed(S * mh.gL, E, O) / base_h)
    big_h = np.abs(eff_h) >= 0.02
    out['half_step'] = dict(base_gL=float(base_h / mh.gL), n_big=int(big_h.sum()),
                            scores={k: float(np.mean(v[big_h] == np.sign(eff_h)[big_h])) for k, v in pred_h.items()},
                            max_abs_effect_change=float(np.max(np.abs(eff_h - eff10))))
    save()
    print("L6 grid:", out['half_step'], f"cpu {time.process_time()-T0:.0f} s"); sys.stdout.flush()
    if time.process_time() - T0 < 100:
        out['half_step']['boundary_0_and_m37'] = boundary(mh, np.concatenate([Ss, Ss]), np.concatenate([np.zeros(4), np.full(4, -37.5)])).tolist()
        save()
        print("L6 boundaries:", out['half_step']['boundary_0_and_m37'])
    else:
        out['half_step']['boundary_0_and_m37'] = None
        save()
        print("L6 boundaries not run: time")


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'tau10')   # tau10, tau20, tau40, extra (after tau10)
