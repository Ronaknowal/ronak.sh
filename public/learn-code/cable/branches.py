"""Rall's equivalent cylinder as a rival (computed after the main runs; not one of the lines fixed
beforehand).  Two trees: ours (two 0.7 um tips on a 2 um trunk, which breaks the 3/2 rule) and one
whose tips obey it (2^(1/3) = 1.26 um each).  Each is collapsed into one cylinder of the diameter
the rule gives and the tips' electrotonic length; a 1 pC input is put at one tip end, or split in halves between both tip ends.
Also the uniform-cylinder rival: the whole path from soma to tip as one 2 um cylinder of the same
electrotonic length, which is what the 3/2 rule would allow.  Writes branches.json."""
import json
import numpy as np
from cablesim import build, run_current, comp_at
from cells import R_CYT, C_M, G_L

TAU, DT = 0.6, 0.025
out = {}
for name, dtip in (('ours (0.7 um tips)', 0.7), ('obeys the rule (1.26 um tips)', 2 ** (1 / 3))):
    tree = build([dict(parent=-1, diam=2.0, L=600.0, nseg=60), dict(parent=0, diam=dtip, L=400.0, nseg=40),
                  dict(parent=0, diam=dtip, L=400.0, nseg=40), dict(parent=-1, diam=1.0, L=200.0, nseg=20)], G_L['T27'], R_CYT, C_M)
    deq = (2 * dtip ** 1.5) ** (2 / 3)
    Leq = 400.0 * np.sqrt(deq / dtip)          # the same electrotonic length as one tip
    cyl = build([dict(parent=-1, diam=2.0, L=600.0, nseg=60), dict(parent=0, diam=deq, L=Leq, nseg=40),
                 dict(parent=-1, diam=1.0, L=200.0, nseg=20)], G_L['T27'], R_CYT, C_M)
    a, b, e = comp_at(tree, 1, 399.9), comp_at(tree, 2, 399.9), comp_at(cyl, 1, Leq - 0.1)
    amp = 1.0 / (TAU * np.e)
    one = run_current(tree, a, amp, TAU, 1.0, 60.0, DT, record=[0])[1][:, 0].max()
    half = (run_current(tree, a, amp / 2, TAU, 1.0, 60.0, DT, record=[0])[1][:, 0]
            + run_current(tree, b, amp / 2, TAU, 1.0, 60.0, DT, record=[0])[1][:, 0]).max()
    eqv = run_current(cyl, e, amp, TAU, 1.0, 60.0, DT, record=[0])[1][:, 0].max()
    # the uniform-cylinder rival: one 2 um cylinder of the same total electrotonic length, input at its end
    Lu = 600.0 + 400.0 * np.sqrt(2.0 / dtip)
    uni = build([dict(parent=-1, diam=2.0, L=Lu, nseg=100), dict(parent=-1, diam=1.0, L=200.0, nseg=20)], G_L['T27'], R_CYT, C_M)
    u = run_current(uni, comp_at(uni, 0, Lu - 0.1), amp, TAU, 1.0, 60.0, DT, record=[0])[1][:, 0].max()
    out[name] = dict(uniform_L_um=Lu, uniform=u, d_eq_um=deq, L_eq_um=Leq, sum_daughters=2 * dtip ** 1.5, parent=2.0 ** 1.5, tree_one_tip=one,
                     tree_split=half, cylinder=eqv)
    print(f"{name}: 3/2 sums {2 * dtip ** 1.5:.3f} vs {2.0 ** 1.5:.3f}; d_eq {deq:.3f} um, length {Leq:.1f} um")
    print(f"   somatic peak per pC: one tip {one:.4f}, split between tips {half:.4f}, equivalent cylinder {eqv:.4f} mV")
    print(f"   cylinder / one tip {eqv / one:.4f}; cylinder / split {eqv / half:.4f}")
    print(f"   one uniform 2 um cylinder of {Lu:.1f} um: {u:.4f} mV, {u / one:.4f} of the tree's")
json.dump(out, open('branches.json', 'w'), indent=1)
