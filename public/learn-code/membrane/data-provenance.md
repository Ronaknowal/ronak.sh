# Where the numbers come from

Marks as on the page: **[source]** read in a document (read on 27 December 2026), **[choice]**
picked by us, **[ours]** our arithmetic or simulation. Nothing was recorded from a cell.

## Constants
- Boltzmann constant, elementary charge, Avogadro constant: exact SI values; Faraday constant
  96 485.332 12… C/mol and molar gas constant 8.314 462 618… J/(mol K), NIST CODATA 2022 pages
  [source].

## Biological values
- Sodium ≈ 10 mM inside, ≈ 145 mM outside; potassium ≈ 140 mM inside, ≈ 5 mM outside;
  E_Na about +67 mV, E_K ≈ −83 mV "at room temperature"; rest about −65 mV: Gerstner, Kistler,
  Naud and Paninski, *Neuronal Dynamics*, online chapter 2.1 [source]. Membrane time constant
  "in the range of 10ms": chapter 1.3 [source].
- Chloride 120 mM outside and 7 mM inside: [choice]; no document with mammalian chloride
  concentrations could be read by us.
- 0.9 µF/cm²: Gentet, Stuart and Clements 2000, as used by the module's opening lesson [source].
- Squid concentrations (K 400 in / 10 out, Na 50 / 460, Cl 40 / 540 mM) and ratios 1 : 0.03 :
  0.1 and 1 : 15 : 0.1: Ermentrout's course notes "passive2"; the concentrations are our reading
  of the terms of the notes' worked sum, which has no table [source, our reading].
- Ratios 1 : 0.04 : 0.45 (rest) and 1 : 20 : 0.45 (peak): Hodgkin and Katz 1949 as quoted by
  Alvarez and Latorre 2017 [source, as quoted]; Hodgkin and Katz not read.
- Ratios 1 : 0.05 : 0 for the mammalian set: [choice] (it gives −65.2 mV at 37 °C).
- Intracellular chloride 37 mM at E18 and 12 mM at P16: Hui and colleagues 2022 [source;
  species not stated in the part read]. The two reversal potentials are [ours] with our chosen
  120 mM outside.

## Simulation (finals.py) — all [choice] except the capacitance and rest
- Leak at −65 mV; τ_m 10 ms (main), 20 and 40 ms; mark −50 mV; excitatory input: alpha
  function, τ_e 2 ms, E_e 0 mV, onset at 60 ms; opening: alpha function, 10 ms; run length 150 ms;
  exponential Euler step 0.025 ms (0.0125 ms in the step check).
- Final grid: E_c from −83.75 to −36.25 mV in 2.5 mV steps; strengths 0.7, 1.4, 2.8, 5.6 × g_L;
  onsets −37.5 to +2.5 ms in 5 ms steps. The design pilots used a different grid
  (−85 to −35 mV, strengths 0.5 to 4, onsets −40 to +5 ms).
- Needed input: 30 halvings on [0, 80 g_L] for the grid; 24 halvings inside the boundary search,
  which halves E_c 14 times on [−95, −30] mV.
- GHK control: chloride current by the GHK current equation at 37 °C, 120 mM outside, inside
  concentration set by E_c, scaled to the same chord conductance at −65 mV.
- Shunt check: a held conductance equal to the leak (leak doubled) against a steady current, a
  small steady conductance (0.01 g_L) and the brief input of the baseline size.
- Processor time: 207, 211, 219 and 185 s for the four parts, as printed by the program (see `finals-*.stdout.txt`);
  a first run of the last part was stopped by us after about 3 minutes, when the budget of 10
  minutes had been passed, and saved nothing. The step check was cut to τ_m 10 ms (grid scores
  and the boundaries at the four strengths), with more time granted after the budget of 10 minutes was passed.

## Practice answers
Worked by a separate program that is not shipped here, so that no answer is printed beside the lesson's programs.
