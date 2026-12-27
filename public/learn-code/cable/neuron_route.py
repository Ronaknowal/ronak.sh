"""The cell S27 in NEURON.  NOT RUN BY US: NEURON is not installed on the machine this lesson was
made on, so no output is shown for this file.  Written against the NEURON 9.0.x documentation
(the Section, nseg, Ra, cm and pas names, and the d_lambda formula of its guide "Using the
d_lambda rule").  Ra is the cytoplasm's resistivity in ohm cm (the lesson's R_cyt), not a
resistance per length; g_pas is in S/cm^2.  Expect small differences from cablesim.py: NEURON's
soma is a cylinder (20 x 20 um, the same membrane area as our sphere) and the dendrite joins its
end, not its centre."""
import numpy as np
from neuron import h
h.load_file('stdrun.hoc')

soma = h.Section(name='soma')
soma.L = soma.diam = 20.0                 # um
dend = h.Section(name='dend')
dend.connect(soma(1))
dend.L, dend.diam = 1200.0, 2.0
for sec in (soma, dend):
    sec.Ra = 100.0                        # ohm cm
    sec.cm = 0.9                          # uF/cm^2
    sec.insert('pas')
    for seg in sec:
        seg.pas.g = 1 / 30000.0           # S/cm^2 (30 kOhm cm^2)
        seg.pas.e = -65.0                 # mV


def lambda_f(sec, f=100.0):
    return 1e5 * np.sqrt(sec.diam / (4 * np.pi * f * sec.Ra * sec.cm))


def d_lambda(sec, d=0.1):
    sec.nseg = int((sec.L / (d * lambda_f(sec)) + 0.9) / 2) * 2 + 1


d_lambda(dend)                            # 29 compartments here
stim = h.IClamp(dend(1000.0 / 1200.0))    # at 1000 um along the dendrite
stim.delay, stim.dur = 0, 1e9
tau = 0.6
tt = h.Vector(np.arange(0, 60.0, 0.025))
amp = h.Vector(np.where(tt.as_numpy() > 1.0, (1.0 / (tau * np.e)) * (tt.as_numpy() - 1.0) / tau
                        * np.exp(1 - (tt.as_numpy() - 1.0) / tau), 0.0))
amp.play(stim._ref_amp, tt, True)
v = h.Vector().record(soma(0.5)._ref_v)
h.dt = 0.025
h.secondorder = 2                         # Crank-Nicolson, as in cablesim.py
h.finitialize(-65.0)
h.continuerun(60.0)
print('somatic peak above rest', v.max() + 65.0, 'mV')

# The tripling check: run again with three times the compartments and compare.
dend.nseg *= 3
h.finitialize(-65.0)
h.continuerun(60.0)
print('somatic peak above rest, nseg x 3', v.max() + 65.0, 'mV')
