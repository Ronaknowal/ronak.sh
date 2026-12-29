# Where the numbers come from

Marks as on the page: **[source]** read in a document (read on 27 December 2026), **[choice]**
picked by us, **[ours]** our simulation. Nothing was recorded from a cell.

## Models
- Squid axon set: neurodynex3 `hodgkin_huxley/HH.py` (Neuronal Dynamics exercises): E_Na 115,
  E_K −12, E_L 10.6 mV measured from rest; ḡ_Na 120, ḡ_K 36, g_L 0.3 mS/cm²; C_m 1 µF/cm²; the six
  rate functions [source]. Shifted by −65 mV by us. The same rate functions with rest at −65 mV:
  Bertram, course notes "The Hodgkin-Huxley Model" (Florida State University, 2023), eqs 6, 9, 11
  [source].
- Temperature: rates × Q10^((T − 6.3)/10) with Q10 = 3, "For the giant axon at 6° C, Q10 ≈ 3"
  (Bertram, p. 3) [source]; conductances held fixed (the notes give Q10 1.2 to 1.5 for them;
  not modelled).
- Interneuron: Wang & Buzsáki 1996 as transcribed in the Brian 2 documentation example
  `frompapers.Wang_Buszaki_1996`: ḡ_Na 35, ḡ_K 9, g_L 0.1 mS/cm²; E_Na 55, E_K −90, E_L −65 mV;
  C_m 1; m at its steady value; h and n rates × 5 [source, as transcribed]. The 1996 paper refused
  our request (403) and was not read.
- Dropped before the finals: Neuronal Dynamics table 2.1 ("fitted on pyramidal neurons of the
  cortex"). Our program (pilots, 27 Dec) fired from 0.5 µA/cm² (13 Hz) to 2.0 µA/cm² (37 Hz) and
  was silent with a raised voltage from 2.7 µA/cm² on, where the book says regular firing starts
  above Iθ ≈ 2.7 µA/cm². Not reconciled; no number from that set is printed on the page. Also
  dropped: the Brian 2 COBAHH benchmark membrane, which fires without input (no rest).

## Choices
- Spike = upward crossing of −20 mV. Counting 200 to 3200 ms after a step from rest.
- Step 0.01 ms (exponential Euler); half step 0.005 ms on every fourth current (budget cut, made
  before the runs).
- Shunts 0.7, 1.4, 2.8 × g_L at each model's rest; currents: squid 0.25 to 39.75 in 0.5 steps,
  interneuron 0.025 to 2.975 in 0.05 steps. The design pilots used 0.5, 1, 2 × g_L and the
  currents 0, 0.5, … and 0, 0.05, ….
- Noise: Ornstein–Uhlenbeck current, time constant 5 ms, scaled to 2 or 4 mV r.m.s. at rest by
  σ_V = (σ_I/g_0)√(τ_n/(τ_n + τ_0)); paths 1001 and 1002; one path shared by all shunts of a current.
- Integrator fit (the squid fit's V_reset, −144.88 mV, lies 0.12 mV from the lower bound, so its
  squid scores depend on this range): C_m 1, E_L at rest; g_L in [0.005, 10] mS/cm², θ in [rest + 0.2, rest + 40],
  V_reset in [rest − 80, rest], t_ref in [0.05, 30] ms; 45 starts. The pilot's lower bound for
  V_reset (rest − 40) was widened before the finals.
- Forms: 1201 shifts from 0 to the largest current, 601 divisors from 1 to 4.
- Example integrator of the page: C_m 1 µF/cm², g_L 0.05 mS/cm², E_L −65, θ −50, V_reset −65 mV,
  t_ref 2 ms; adaptation jump 0.1 µA/cm², time constant 100 ms.
- Demonstrations: one spike from a 0.5 ms pulse of 1.2 × its threshold (step 0.002 ms); threshold
  at 0.1, 0.5, 1, 5, 20, 50 ms pulses; second pulses at 121 sizes up to 30 × (cut from 301).

## Published comparisons
- Sengupta, Stemmler, Laughlin & Niven 2010, PLoS Comput Biol 6:e1000840: squid model at 6.3 °C
  "11.2 times" the capacitive load, "efficiency … 9%"; at 18 °C "331 nC cm−2", "3.85 times the capacitive load of 86 nC cm−2" (about 26 %;
  corrected 29 Dec 2026 from "about 24 %", which the paper does not print); capacitive
  minimum "the minimum influx that is required to charge the membrane capacitance to the peak of the
  AP" [source]. Their protocol, from the article's methods: "We compute this charge in response to
  a constant current injection", the Na+ load integrated over a single period of repetitive firing
  [source]. The amplitude behind these loads is not stated; the "20 µA/cm2 constant current
  injection" in their results belongs to the optimisation runs. Ours is one spike from rest after a
  0.5 ms pulse of 1.2 × threshold, so the differences are between different protocols; their
  protocol was not run.
- Holt & Koch 1997 and Prescott & De Koninck 2003: abstracts only [source].

## Processor time
Twelve final parts: see `judge.stdout.txt` (last line). Figures program: last line of
`demos.stdout.txt`. The budget was 25 minutes with a stop to ask at 20; the total passed 20 because
the figures program took twice its estimate.
