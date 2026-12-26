"""The fibre model: a row of nodes joined by wrapped stretches.

What it is for on the page: ONE check and ONE figure.
  * the check: fibres of the same proportions take the same time per hop,
    whatever their size (part S);
  * the figure: speed at a spacing of 329 um divided by speed at longer
    spacings, for a mouse-sized fibre, with the node bare and with the node
    loaded by 10 and 40 times its capacitance and no extra channels (part M).
    The answer changes direction with that one number, which nobody measured
    for us. That is where this description stops.

No speed in m/s from this model is printed on the page.

The node is a switch that takes a time: a sodium conductance that opens with
one time constant, SWITCH = 2.125 us [choice; far shorter than any real gate].
Everything else below is a [choice] too, taken over from the pilots.

Numerics: backward Euler for the passive part (one matrix inverse per fibre),
exact exponential update of the two gates, crossing times interpolated.

    python fibre.py time          one loaded speed, timed
    python fibre.py S             same proportions, six sizes
    python fibre.py M             the mouse-sized fibre, all forms of the node
    python fibre.py R             M's printed ratios again, 8 compartments and half the step
    python fibre.py B             10 um fibre: which spacing on a grid is fastest (a check, not printed on the page)
Each part adds its speeds to fibre_speeds.json beside this file.

Not settled: whether the event dies at a gap of 14 mm. That run was stopped after 208 s
of processor time without an answer, and nothing on the page rests on it.
"""
import json
import os
import sys
import time

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.join(HERE, "fibre_speeds.json")

RHO = 0.70                  # ohm m, axoplasm (70 ohm cm: Scurfield & Latimer 2018) [source, assumed there]
R_AXON = 4.7                # ohm m^2, axon membrane under the sheath          [choice]
C_AXON = 1e-2               # F/m^2                                             [choice]
R_WRAP = 800e-4             # ohm m^2 per turn of the sheath                    [choice]
C_WRAP = 0.6e-2             # F/m^2 per turn                                    [choice]
TURN = 15.4e-9              # m of sheath thickness per turn                    [choice]
R_NODE = 50e-4              # ohm m^2, leak at the node                         [choice]
E_NA = 0.115                # V above rest                                      [choice]
G_NA = 1e4                  # S/m^2 at the node                                 [choice]
NODE_LEN = 1e-6             # m (1 um: Scurfield & Latimer 2018)                [source, assumed there]
V_OPEN, K_OPEN = 0.030, 0.006
V_SHUT, K_SHUT = 0.025, 0.007
TAU_SHUT = 0.5e-3
SWITCH = 2.125e-6           # s                                                 [choice]
V_MARK = 0.020              # V: the level whose crossing times give the speed
N_INT = 12
FIRST, LAST = 4, 9          # speed is read between these two nodes


def build(axon, ratio, spacing, load, seg):
    """Capacitances, leaks and axial conductances of one fibre."""
    outer = axon / ratio
    turns = max(1.0, (outer - axon) / 2.0 / TURN)
    c_wrapped = 1.0 / (1.0 / C_AXON + turns / C_WRAP)
    r_wrapped = R_AXON + R_WRAP * turns
    piece = (spacing - NODE_LEN) / seg
    length, cap, leak, is_node = [], [], [], []
    for k in range(N_INT + 1):
        area = np.pi * axon * NODE_LEN
        length.append(NODE_LEN)
        cap.append(C_AXON * area * load)        # load: capacitance only, no channels
        leak.append(area / R_NODE)
        is_node.append(True)
        if k < N_INT:
            area = np.pi * axon * piece
            for _ in range(seg):
                length.append(piece)
                cap.append(c_wrapped * area)
                leak.append(area / r_wrapped)
                is_node.append(False)
    length = np.array(length)
    cap = np.array(cap)
    leak = np.array(leak)
    nodes = np.where(is_node)[0]
    axial = (np.pi * axon ** 2 / 4.0) / (RHO * (length[:-1] + length[1:]) / 2.0)
    return cap, leak, axial, nodes


def speed(axon, ratio, spacing, load=1.0, switch=SWITCH, seg=4, dt=2e-8):
    """Conduction speed in m/s, or nan when the event does not travel."""
    cap, leak, axial, nodes = build(axon, ratio, spacing, load, seg)
    n = cap.size
    G = np.diag(leak)
    idx = np.arange(n - 1)
    G[idx, idx] += axial
    G[idx + 1, idx + 1] += axial
    G[idx, idx + 1] -= axial
    G[idx + 1, idx] -= axial
    A = np.diag(cap / dt) + G
    free = np.linalg.inv(A)
    held = A.copy()
    held[nodes[0], :] = 0.0
    held[nodes[0], nodes[0]] = 1.0
    held = np.linalg.inv(held)
    g_max = G_NA * np.pi * axon * NODE_LEN
    V = np.zeros(n)
    m = np.zeros(nodes.size)
    h = np.ones(nodes.size)
    crossed = np.full(nodes.size, np.nan)
    keep_m, keep_h = np.exp(-dt / switch), np.exp(-dt / TAU_SHUT)
    cap_dt = cap / dt
    stim_end = 0.1e-3
    t = 0.0
    while True:
        vn = V[nodes]
        rhs = cap_dt * V
        rhs[nodes] += g_max * m ** 3 * h * (E_NA - vn)
        if t < stim_end:
            rhs[nodes[0]] = E_NA
            V_new = held @ rhs
        else:
            V_new = free @ rhs
        vnn = V_new[nodes]
        new = np.isnan(crossed) & (vnn >= V_MARK)
        if new.any():
            i = np.where(new)[0]
            crossed[i] = t + dt * (V_MARK - vn[i]) / np.maximum(vnn[i] - vn[i], 1e-12)
            if not np.isnan(crossed[:LAST + 1]).any():
                break
        m_inf = 1.0 / (1.0 + np.exp(-np.clip((vnn - V_OPEN) / K_OPEN, -50, 50)))
        h_inf = 1.0 / (1.0 + np.exp(np.clip((vnn - V_SHUT) / K_SHUT, -50, 50)))
        m = m_inf + (m - m_inf) * keep_m
        h = h_inf + (h - h_inf) * keep_h
        V = V_new
        t += dt
        # the event has died: after the stimulus, every node that has not yet
        # crossed sits below 1 mV and the nodes that did cross have closed again
        if t > stim_end + 0.2e-3:
            waiting = np.isnan(crossed)
            still = vnn[waiting].max() if waiting.any() else 0.0
            open_now = (m[~waiting] ** 3 * h[~waiting]).max() if (~waiting).any() else 0.0
            if still < 1e-3 and open_now < 1e-3:
                break
        if t > 0.2:
            break
    a, b = crossed[FIRST], crossed[LAST]
    if np.isnan(a) or np.isnan(b) or b <= a:
        return float("nan")
    return float((LAST - FIRST) * spacing / (b - a))


def load_store():
    if os.path.isfile(STORE):
        with open(STORE, encoding="utf-8") as f:
            return json.load(f)
    return {"speeds": {}, "cpu_seconds": {}}


def save_store(store):
    with open(STORE, "w", encoding="utf-8", newline="\n") as f:
        json.dump(store, f, indent=1, sort_keys=True)


def key(axon_um, ratio, spacing_um, load, switch_times, seg, dt_ns):
    return f"axon{axon_um:g}_ratio{ratio:g}_L{spacing_um:g}_load{load:g}_switch{switch_times:g}_seg{seg}_dt{dt_ns:g}"


def run(store, axon_um, ratio, spacing_um, load=1, switch_times=1, seg=4, dt_ns=20):
    k = key(axon_um, ratio, spacing_um, load, switch_times, seg, dt_ns)
    if k not in store["speeds"]:
        v = speed(axon_um * 1e-6, ratio, spacing_um * 1e-6, load=float(load),
                  switch=SWITCH * switch_times, seg=seg, dt=dt_ns * 1e-9)
        store["speeds"][k] = None if np.isnan(v) else v
    return store["speeds"][k]


MOUSE = (2.6, 0.62)
SPACINGS = [329, 479, 600, 700, 1000]
LOADS = [1, 10, 40]

if __name__ == "__main__":
    part = sys.argv[1] if len(sys.argv) > 1 else "time"
    t0 = time.process_time()
    store = load_store()
    if part == "time":
        v = speed(2.6e-6, 0.62, 479e-6, load=40.0)
        print(f"mouse-sized fibre, load x40, 479 um: {v:.3f} m/s in "
              f"{time.process_time() - t0:.1f} s of processor time")
        sys.exit(0)
    if part == "S":
        for d in [0.5, 1, 2, 5, 10, 20]:
            v = run(store, d, 0.69, 100 * d)
            print(f"axon {d:5.1f} um, spacing {100*d:6.0f} um: time per hop {100*d/v:.3f} us")
    if part == "M":
        for sw in [1, 8]:
            for ld in LOADS:
                vs = [run(store, *MOUSE, L, load=ld, switch_times=sw) for L in SPACINGS]
                save_store(store)
                print(f"switch x{sw} load x{ld:<2d}: speed(329)/speed(L), L = 479 600 700 1000: "
                      + " ".join(f"{vs[0]/x:.3f}" for x in vs[1:]), flush=True)
    if part == "R":
        for ld in LOADS:
            for seg, dt in [(8, 20), (4, 10)]:
                vs = [run(store, *MOUSE, L, load=ld, seg=seg, dt_ns=dt) for L in SPACINGS]
                save_store(store)
                print(f"load x{ld:<2d} seg {seg} dt {dt} ns: " + " ".join(f"{vs[0]/x:.4f}" for x in vs[1:]),
                      flush=True)
    if part == "B":
        for ld, grid in [(1, [150, 250, 400, 600, 800, 1150]), (10, [400, 600, 800, 1150, 1600, 2500])]:
            vs = [run(store, 10, 0.69, L, load=ld) for L in grid]
            save_store(store)
            best = grid[int(np.argmax(vs))]
            print(f"10 um fibre, load x{ld}: best spacing on the grid {grid} is {best} um", flush=True)
    store["cpu_seconds"][part] = store["cpu_seconds"].get(part, 0.0) + time.process_time() - t0
    save_store(store)
    print(f"[processor time {time.process_time() - t0:.1f} s]")
