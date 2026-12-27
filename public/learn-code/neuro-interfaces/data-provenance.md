# Where each input comes from

Read on 27 December 2026. **[source]** a number printed in a document; **[choice]** a number we
picked; **[ours]** our arithmetic.

- Exact constants (Boltzmann, elementary charge, Avogadro) and the vacuum permittivity: CODATA, as
  printed by NIST.
- 150 mM of a 1:1 salt and a relative permittivity of 74 for the diffuse layer; 6 to 10 and a gap
  of 0.3 to 0.5 nm for the compact layer: **[choice]**, used only to show sizes.
- A 5 mm platinum disc in phosphate-buffered saline: about 60 Ω at high frequency and a fitted
  double-layer value of 25 µF (constant-phase exponent 0.89); in unbuffered 0.9 % saline 55 Ω and
  18 µF (exponent 0.94): **[source: measured]**, T. Niederhoffer, PhD thesis, University College
  London (2024). The resistivity 0.60 Ω·m is **[ours]**, from that disc and the disc formula
  R<sub>s</sub> = ρ<sub>el</sub>/(4a<sub>disc</sub>) (the liquid's resistivity over four times the
  disc's radius) that the thesis attributes to Newman (1966).
- The electrodes of `fit.py`: the 1.2 MΩ wire and the 67 kΩ site with leaks of 0.7 and 0.98 MΩ are
  the ones of the lesson *Physical Units and Circuit Foundations for Neural Engineering*, whose
  sources are listed there; the other leaks, the scatter (1 %), the diffusion settings and the
  bands are **[choice]**.
- Shannon's criterion and the seven settings of Table 1 (5 mm platinum disc, 100 µs pulses):
  T. Niederhoffer et al., *J. Neural Eng.* (2024), accepted paper as posted by the university, CC BY 4.0, table read on the
  page image.
- The pore model's capacitance per area, disc size and window distance (0.6 V) are **[choice]**;
  only ratios are printed, and they do not depend on these except for the 1 kHz readings.
