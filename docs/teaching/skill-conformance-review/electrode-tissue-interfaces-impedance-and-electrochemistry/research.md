# Electrode-Tissue Interfaces, Impedance and Electrochemistry: research and design (stage 1)

Row 36 of the Neural Engineering & Computational Neuroscience module (wave five). Topic id
`electrode-tissue-interfaces-impedance-and-electrochemistry`, checked in
`src/learn/data/generated/navigation.js`: title "Electrode-Tissue Interfaces, Impedance and
Electrochemistry", section "Neural Instrumentation, Interfaces and Device Engineering", order
465, level intermediate, depth core, status planned, `prerequisiteIds`
`["physical-units-and-circuit-foundations-for-neural-engineering",
"membrane-biophysics-ion-gradients-reversal-potentials-and-conductance"]`. The topic outline
(`src/learn/data/generated/outlines/<id>.json`) asks: follow charge across conductor and
electrolyte; double layer and charge transfer; an equivalent circuit; magnitude and phase
against frequency; geometry and material against recording limits; a lab comparing a measured
with an underlying synthetic voltage; a practice that fits a circuit to synthetic data and
"reports parameter ambiguity ... without claiming tissue safety". No topic note exists.
Written 27 December 2026. Stage 1 only: nothing built.

Pilot programs and their outputs (design evidence only, nothing from them is printed on the
page before the frozen stage-2 runs): `scratchpad/n36/p1_fit.py`, `p2_diffusion.py`,
`p3_pores.py` and their `.json`. Processor time used in stage 1: about 1.1 minutes in all
(p1 12.5 s, p2 three runs about 15 s each, p3 0.02 s), all through `small.sh`.

---

## 0. Borders, read first

| Neighbour | What it already teaches (opened) | What this row does |
|---|---|---|
| *Physical Units and Circuit Foundations* (N6, published, `neuro-circuits.jsx`) | the electrode as **R_s + (constant-phase element ∥ the leak R_ct)**; magnitude, phase, `Re{Z}`; `f^-n`; the share β against a 12 pF input; thermal noise from `Re{Z}`; the 1 kHz rule; the capacitor cap; "what the double layer *is* belongs to Electrode-Tissue Interfaces" | **takes N6's circuit as given, by link, and opens its boxes**: what the almost-capacitor is physically (the double layer), what the leak is (reactions, Butler–Volmer), what `R_s` is (spreading resistance), the part N6 left out (diffusion), and when the circuit stops being a circuit (large signals). Never re-derives the share or the noise |
| *Membrane Biophysics* (N9, published, `membrane.jsx`) | Nernst, driving force, conductance, membrane capacitance (about 1 µF/cm²), the RC time constant | Nernst is reused once for an electrode's equilibrium potential; the membrane's capacitance is the comparison for the double layer's (thicker insulator, smaller capacitance per area) |
| *Signals and Systems* (N7, published) | transfer functions, filters, linearity and when it fails | linearity is *tested* here on the interface (Butler–Volmer); filters are linked |
| *Neural Interface Materials, Mechanics and Foreign-Body Response* (row 37, being designed in parallel; only a `pilots/` folder exists) | encapsulation, the tissue response over weeks, mechanical mismatch | this row says once that tissue around an implant changes the spectrum over weeks and links row 37; no timeline, no glia |
| *Biopotential Amplifiers, Analog Front Ends and ADC Design* (row 38, parallel, nothing on disk yet) | gain, CMRR, input-referred noise, bias currents in circuits | this row uses one datasheet figure (bias current below 20 pA, N6's source) only to turn a DC resistance into a DC offset |
| *Electrical Neural Stimulation: Recruitment, Charge and Model Limits* (row 506, planned) | recruitment, strength–duration, which axons fire | this row owns **what the electrode can deliver without leaving the water window**, and quotes published damage criteria **only with their conditions**; whether a pulse excites anything is row 506's |
| *Neural Recording Noise, Referencing, Grounding* (row 466, planned) | volts of common voltage, references | not touched |

Owned here and by no other row: the double layer as a physical object (Helmholtz, diffuse
layer, Stern series), capacitive against faradaic transfer, Butler–Volmer and its small-signal
resistance, spreading resistance, diffusion (Warburg), the Randles circuit read as a spectrum
(Bode and Nyquist), area and roughness scaling, fitting a spectrum and what it cannot tell,
the large-signal regime (water window, access voltage, E_mc), porous coatings and the gap
between stored and deliverable charge, and the published charge criteria with their conditions.

---

## 1. The reader's question and its answer

### The question

Outline's question: *why is an electrode not just a perfect wire?* Sharpened:

**Question on the page.** In the wire, current is electrons. In tissue, current is ions. No
electron swims through salt water, and no sodium ion enters platinum. So how does any current
cross the surface where the two meet, what does that crossing cost, and what does the way it
crosses do (a) to a recording you make through it and (b) to a pulse you send through it?
And which of the numbers people quote about an electrode (its 1 kHz impedance, its storage
capacity, a "safe" charge density) actually answers those questions?

### The answer in plain words

1. **Two ways across, side by side.** Charge can pile up on both sides of the surface without
   crossing, metal charge facing a sheet of ions a fraction of a nanometre away: the **double
   layer**, a capacitor (**capacitive** transfer, reversible). Or a chemical reaction moves
   electrons across, turning one substance into another (**faradaic** transfer); some of those
   reactions can be run backwards, some cannot.
2. **Behind both sits the salt water itself**, a plain resistance set mostly by the size of the
   surface (for a disc, resistivity over four times the radius), and **in front of the
   reactions sits supply**: reactants must diffuse to the surface, which adds an impedance
   that grows as frequency falls (the Warburg part).
3. Together that is the **Randles circuit**, N6's circuit with its boxes opened. Each part
   rules one band of frequencies, so a spectrum (magnitude *and* phase from millihertz to
   100 kHz) can be read region by region. The 1 kHz number sees mostly the double layer and,
   for big or coated electrodes, mostly the salt water.
4. **For recording, the interface is linear** if the overpotential *across the interface*
   stays well under about 25 mV (Butler–Volmer: about 0.6 % off at 10 mV, 15 % at 50 mV, 69 %
   at 100 mV, for a symmetric one-electron reaction at 37 °C [ours, derived]). With a high input
   impedance the interface carries only the fraction Z_interface/(Z_e + Z_in) of the tissue
   signal (N6's share, linked), far less than the microvolt-to-millivolt signal itself, so N6's
   arithmetic holds. In stimulation the same quantity is volts, which is why section 10 changes
   regime. What matters in recording is *which* frequencies each part takes away, and the slow
   DC path (leak plus diffusion): a steady current through it sets an offset I_b·R_dc, which
   row 38 budgets.
5. **A fitted spectrum is only as good as its model and its band.** Pilot (§5.1–5.2): with the
   right model, 1 % scatter and a band from 100 Hz up, the leak was recovered even 10–20×
   below the lowest frequency measured; but when the true electrode also had a slow diffusion
   part, the usual four-part fit returned a DC resistance 0.48–0.99 of the truth (0.48–0.79
   when the diffusion part equalled the leak) **with intervals 0.01–0.14 decades wide that
   covered the truth in 0 of 3 draws in every cell where the interval was that narrow**, even
   with data down to 0.01 Hz. The plain reading, the magnitude at the
   lowest frequency measured, was a correct lower bound in every draw and, at 0.01 Hz,
   0.97–1.00 of the truth: **the simplest rival beat the fit**. A wider model (with
   diffusion) is the repair, and the page scores it.
6. **For stimulation the interface is not linear.** A pulse pushes the double layer toward the
   potentials where water itself reacts (the **water window**, "typically [−0.6 V to +0.8 V
   vs Ag|AgCl]" in one source's words). The useful number is the charge per phase a pulse can
   deliver before the most-polarised point reaches the window edge (the charge injection
   limit), and it must be measured with the access voltage subtracted.
7. **Stored charge is not deliverable charge in a porous coating.** In a pore model
   (§5.3), the slow-sweep storage rule (capacitance × window) overstated the deliverable
   charge by up to 16× at 50 µs pulses and agreed within 2 % only for pores faster than the
   pulse; N6's 1 kHz capacitance was off both ways (0.13× to 1.9×); the usual measured
   criterion (the potential 10 µs after the current stops) overstated it by up to 1.54×,
   because charge flows on into the pores during those 10 µs. Reading the capacitance from
   the spectrum at **f = 4/(π² t_w)** (ours, derived from the short-pulse limit before the
   run) was within 17 %. On a flat electrode, every rule agreed (control).
8. **Published "safe" figures are conditions, not properties.** The Shannon criterion,
   log D = k − log Q, was drawn from cat-cortex histology with platinum macroelectrodes of
   about 1 mm and larger, geometric area, and ignores frequency and duty cycle (two sources
   read); k = 1.75 is "commonly considered" for platinum, inside a band 1.5–1.8; microelectrodes
   do not follow it (a review's abstract). One thesis's platinum charge limit changed 4.5×
   when the window edges were moved from the textbook values to those seen on its own
   voltammogram. Charge limits measured in vitro were 1.1 to 24 times higher than in vivo in
   the studies one thesis lists. The page says nothing of its own about any device's safety.
9. **What the engineer does differently:** asks for the whole spectrum with phase and its
   lowest frequency; reads the DC resistance as a lower bound unless the low end is flat;
   fits with an interval *and* tries the larger model; keeps recording signals in the linear
   range and checks bias-current offsets against the DC path; for stimulation, measures the
   polarisation with the access voltage removed, reads capacitance at the pulse's own time
   scale, and quotes any charge limit with its material, area, pulse width, window and
   preparation.

### The rivals, said at the start and wherever the page concludes

- **The 1 kHz rule** (N6's, carried): one magnitude at 1 kHz. Here it is scored as (a) a DC
  resistance (pilot: 0.0012 to 0.10 of the true DC resistance) and (b) a capacitance `C_e`
  for stimulation (0.13× to 1.9× of the deliverable charge). *Enough* for nothing this page
  asks; printed every time.
- **The lowest-frequency reading** (counted rule): `|Z|` at the lowest frequency measured,
  read as a lower bound on the DC resistance. *Honest* in every pilot draw; tight only when
  the low end is flat. **It beat the usual fit when the model lacked a part.**
- **The storage rule** (counted rule): slow-sweep storage capacity, `C_tot × ΔV`, as the
  charge a pulse can deliver. *Exact* on a flat electrode; up to 16× high on a porous one at
  short pulses.
- **The measured rule** (the field's standard, a measurement, not a model): the potential
  10 µs after the current stops, access voltage removed, compared with the window. Up to
  1.54× high in the pore world, ≤ 1.07× at pulses of 1 ms and longer.
- **The no-model rival** (N1's, module-wide): put it in and look. For the DC path that is a
  long, slow measurement; for stimulation, pulsing until the window is reached *is* the
  measured rule. Scored as right after the fact, not as wrong.
- **The pulse-matched reading** `C(4/(π² t_w))`: ours, derived before the pilot from the
  short-pulse limit of the pore model, so its agreement with that model is partly by
  construction; the page says so and scores it on the flat control and at every pulse width.

---

## 2. The world: the ticket office window

**The ticket office with a glass screen and a pass-through tray.** A railway ticket office:
travellers in the hall, clerks behind a glass screen. Nobody crosses the glass.

- When the clerks lean on their side, travellers press up against the other side; when they
  lean back, the travellers drift away. Nothing changed hands: that is **the double layer**,
  and how many can press against the glass per push depends on the window's area (capacitance
  per area) and how close the two sides can get.
- Under the glass is a **tray**. Cash and tickets actually change hands there: something
  changes form (a **faradaic** step). A refund through the tray undoes it (a reversible
  reaction); a ticket torn up does not (an irreversible product). The tray is slow; a gentle
  lean hardly uses it, a hard lean pushes exponentially more through it (Butler–Volmer).
- Getting from the hall doors to the window costs effort whatever happens at the window (the
  **salt water's resistance**); a small window in a big hall is harder to reach per traveller
  (spreading resistance grows as the window shrinks).
- The tray can only serve as fast as travellers arrive from the back of the hall
  (**diffusion**); over a long rush the queue, not the clerk, sets the pace.
- Lean too hard and the glass is full: the rest must go through the tray, including the
  exchanges that cannot be undone (**the water window**).
- A row of small side windows down a narrow passage (a **porous coating**): lots of glass in
  total (big storage), but in a short rush only the windows near the passage mouth are
  reached (the deliverable charge is smaller at short pulses).

**Where the world stops:** the glass holds an electric field, not people; travellers do not
choose; the passage is a resistance, not a queue. Units on the world's own drawing are none;
every number on the page belongs to the electrode. Checked against every world in
`neuro-terms.md` (rows 1–30, including N6's jar: glass there is a wall that sets a share; here
it is a screen nobody crosses, and the page never lets glass "warm", "coat" or "share") and the
repository (`src/learn/data/topics/*.jsx`): no ticket office, glass screen or pass-through tray;
"hatch" appears only as hatching in figures. All numbers invented in the world; none is
printed as a property of the world.

---

## 3. The object and its parts, by hand (sizes the page gives first)

| Quantity | Value | Kind |
|---|---|---|
| Thermal voltage `k_B T_K / e` at 37 °C | 26.73 mV | [ours, from exact constants] |
| Debye length, 150 mM 1:1 salt, ε_r = 74, 37 °C | 0.778 nm | [ours; ε_r a choice] |
| Diffuse-layer capacitance ε/λ_D at the same | 84 µF/cm² | [ours] (an upper-end estimate at zero charge) |
| Helmholtz layer, ε_r 6–10, gap d_H 0.3–0.5 nm | 10.6–29.5 µF/cm² | [ours, from chosen inputs; the page says the inputs are assumptions] |
| Stern series combination with the diffuse 84 µF/cm² | about 9.4–21.9 µF/cm² | [ours] (the smaller one rules) |
| Membrane, for comparison | about 1 µF/cm² | [linked: N9/N1] |
| Fitted double-layer value, 5 mm Pt disc, PBS | 25 µF (CPE exponent 0.9); 18 µF in 0.9 % saline (exponent 0.94) | [source: measured], one thesis |
| High-frequency (access) resistance, same disc, PBS | ≈ 60 Ω | [source: measured] |
| Resistivity implied by ρ = 4a·R_A | 0.60 Ω·m | [ours, Newman's formula on that thesis's numbers] |
| Spreading resistance of a 25 µm-radius disc in that liquid | 6.0 kΩ | [ours] |
| Water window, Pt | "typically [−0.6 V to +0.8 V vs Ag|AgCl]" | [source: limit as stated by a paper]; a thesis used [−0.8 V; +1 V] seen on its own voltammogram |
| Ag|AgCl reference against hydrogen | +197 mV | [source], a thesis citing Bard |
| Bias current of N6's amplifier | < 20 pA within ±0.2 V | [source: datasheet, guaranteed], via N6 |

The fitted 25 µF over 0.196 cm² is 127 µF/cm², roughly ten times the smooth-surface estimate;
the page says why (real area larger than geometric; surface reactions on platinum act like
extra capacitance, "pseudo-capacitance", the thesis's word) and does not compare the two as if
they measured the same thing.

---

## 4. Derivations, with their conditions

Symbols in §13. Voltages are `V` with a subscript; N6's symbols are used as N6 defined them.

### 4.1 The double layer is a capacitor, and why it is so large
Two sheets of opposite charge a gap `d` apart in a medium of relative permittivity ε_r:
`C/area = ε₀ ε_r / d` (parallel plates; derived from Gauss's law in one line, linked to N6's
"stored charge" and N9's membrane). Gap ~0.3–0.5 nm, one layer of water molecules, against a
membrane's ~4 nm: hence 10.6–29.5 µF/cm² (ε_r 6–10, d_H 0.3–0.5 nm, the whole range printed) against 1 µF/cm². **Conditions:** smooth surface, no
specific adsorption, no reactions; ε_r of ordered water at a surface is an assumption (6–10).
The diffuse layer: ions spread over about a Debye length, `λ_D = sqrt(ε k_B T_K / (2 c e²))`
(linear Poisson–Boltzmann, small potentials), giving a second capacitor `ε/λ_D` **in series**
with the compact one (Stern). Series capacitors: the smaller dominates. Gouy–Chapman's own
failure is printed (its capacitance "unphysically rises exponentially with bias voltage",
Wikipedia's wording) as the reason for the compact layer.

### 4.2 Faradaic transfer: Butler–Volmer and the leak
`I_F = I_0 [exp(α_a z e V_ov/(k_B T_K)) − exp(−α_c z e V_ov/(k_B T_K))]`, `V_ov` the
overpotential (electrode potential minus its equilibrium value, the latter from Nernst, N9).
Linearised for `|V_ov| ≪ k_B T_K/(z e)` with `α_a + α_c = 1`:
`I_F ≈ I_0 z e V_ov/(k_B T_K)`, so **`R_ct = k_B T_K / (z e I_0)`**: N6's leak is the slope of
a reaction's current at equilibrium. **Linearity error** for a sinusoid of amplitude `V_ov`
(symmetric, z = 1): the current's peak is `sinh(x)/x` times the linear one, `x = e V_ov/(2 k_B
T_K)`: 0.146 % at 5 mV, 0.584 % at 10 mV, 3.69 % at 25 mV, 15.2 % at 50 mV, 69.4 % at 100 mV
[ours]. This is why impedance spectra use small amplitudes (the thesis quotes "5 mV to
100 mV" from a tutorial it cites; the page prints that range and our error beside it).
**Conditions:** one reaction, transfer-limited (surface concentrations equal bulk); the
equation is written with gas constant and Faraday's constant in the sources, and the page
says once that `k_B T_K / e` is the same number per electron (round 9 keeps *R* and *F*).

### 4.3 The salt water: spreading resistance
For a disc of radius `a` on an insulating plane, `R_s = ρ/(4a)` (Newman 1966, as the thesis
states it; a hemisphere gives `ρ/(2πa)`). Not derived on the page; the hemisphere case is
derived (radial current, `dR = ρ dr/(2πr²)`, integrate from `a` to infinity) as the
reachable analogue, and the disc is cited. Consequence: `R_s ∝ 1/a`, the double layer
`C ∝ a²`, so `1/(2πfC)` grows as `1/a²` and small electrodes are dominated by the double
layer at 1 kHz while large ones are dominated by the salt water. Checked on the thesis's own
two discs: it reports the 1 mm disc's high-frequency impedance ten times the 5 mm disc's
"whereas a 5-fold difference was expected", and gives the reason (a recess) itself. The page
prints that as a measured departure from the formula, with the authors' reason.

### 4.4 Diffusion: the Warburg part is N6's element with n = 1/2
Semi-infinite diffusion gives an impedance falling as `f^{-1/2}` with phase −45°: a
constant-phase element with exponent ½ (the thesis: "a CPE with α = 1/2"). Finite-length
(a diffusion layer of finite thickness): `Z_d = R_d tanh(√(jωτ_d))/√(jωτ_d)`, which is
`f^{-1/2}` above `1/(2πτ_d)` and a resistance `R_d` at DC. The page derives only the
shape (from the diffusion equation's frequency response, linked to N7's frequency
response), not the Warburg coefficient's chemistry.

### 4.5 The Randles circuit and its spectrum
`Z = R_s + [ Z_dl⁻¹ + (R_ct + Z_d)⁻¹ ]⁻¹`, with `Z_dl` N6's constant-phase element.
Regions, top down: `R_s` plateau (phase → 0); double-layer slope `−n` (phase −90n°);
the leak's corner `f_ct` where `|Z_dl| = R_ct`: for a CPE,
`f_ct = f₀ (Z_c/R_ct)^{1/n}` (from N6's `|Z_cpe| = Z_c (f₀/f)^n`); for an ideal capacitor
`1/(2π R_ct C_dl)`, the top of the Nyquist semicircle; then the −45° diffusion line; then
`R_s + R_ct + R_d` at DC. Nyquist and Bode views drawn of the same spectrum (D5).

### 4.6 DC resistance, and why it is bounded from below
At DC, `R_dc = R_s + R_ct + R_d` (finite diffusion) or infinite (semi-infinite). **Theorem
(stated with its conditions):** for a passive interface built of resistances, constant-phase
elements with 0 ≤ n ≤ 1 and finite diffusion, and no inductance, |Z(f)| ≤ Z(0) = R_dc at every
f; so |Z| at the lowest measured frequency is a lower bound on R_dc. The pilots' "lower bound
in every draw" is therefore a check of scatter and code, not a finding. One sentence on the
page: a steady current I_b through the DC path sets an offset V_off = I_b·R_dc; how large I_b is
and what offset an amplifier tolerates belong to *Biopotential Amplifiers, Analog Front Ends
and ADC Design* (row 38), linked. No offset examples here.

### 4.7 Large signals: polarisation, access voltage, E_mc
Under a current pulse `I` of width `t_w`, the measured voltage = `I R_s` (the access
voltage, instantaneous) + the double layer's change `Q/C` (capacitive part) + whatever the
faradaic branch takes. The interface potential is the measured voltage minus `I R_s`; the
standard measure is the potential just after the current stops (E_mc), when `I R_s` has
vanished. **Condition:** `R_s` is the only instantaneous term; with pores it is not (4.8).

### 4.8 Porous coating: the transmission line (Deeper part, marked and visible)
Pores of depth `L`, per-length electrolyte resistance and double-layer capacitance, total
`C_tot`, pore resistance `R_p`, `τ_p = R_p C_tot`. With the bottom sealed, the mouth's
double-layer voltage under a current step `I` is
`V_mouth(t) = (I/C_tot)[ t + τ_p/3 − (2τ_p/π²) Σ_k exp(−k²π² t/τ_p)/k² ]`
(eigenfunction series of the diffusion equation with a flux boundary; derived on the page
from the heat-equation analogy, with the `t → 0` check `Σ1/k² = π²/6`). Short pulses
(`t_w ≪ τ_p`): `V_mouth ≈ (I/C_tot) 2√(t_w τ_p/π)`, so the deliverable charge is
`ΔV C_tot √(π t_w/τ_p)/2`; long pulses: `ΔV C_tot · t_w/(t_w + τ_p/3)`. The line's impedance
`Z = R_p coth(√(jωτ_p))/√(jωτ_p)` gives an apparent capacitance
`C(f) = −1/(2πf Im Z) → C_tot √(2/(ωτ_p))` at high frequency; equating with the short-pulse
charge gives `ω = 8/(π t_w)`, i.e. **f = 4/(π² t_w) ≈ 0.405/t_w**: the frequency at which a
spectrum's capacitance equals the charge a pulse of width `t_w` can deliver. Derived before
the pilot; exact in the short-pulse limit of this model, and the page says that its
agreement with this model is therefore partly by construction. **Conditions:** uniform
cylindrical pores, no reactions inside the window, the window edge applies to the mouth.

### 4.9 Shannon's criterion as published
`log D = k − log Q`, `D` charge density per phase (µC/cm², geometric area), `Q` charge per
phase (µC); for a square pulse `I_c = √(S·10^k/t_w)` (the 2024 paper's equation 2, its own
symbols noted). Worked from that paper's Table 1 (checked on the page image): 33.2 mA ×
100 µs = 3.32 µC, D = 16.92 µC/cm², so S = 0.196 cm² (their 5 mm disc) and log D + log Q =
1.749 = their k of 1.75 [ours, recomputed]. **Conditions printed with it** (§1 point 8).

---

## 5. What the pilots show (design evidence; numbers here will be replaced by frozen runs)

### 5.1 Pilot 1: the right model, different bands (`p1_fit.py`, 3 draws per cell)
World: N6's electrode reading 1.2 MΩ at 1 kHz, `R_s` 50 kΩ, `n` 0.85/0.90/0.95, leak 12, 100,
1000 MΩ; and N6's 67 kΩ site (`R_s` 10 kΩ, `n` 0.9) with its two published leaks 0.7 and
0.98 MΩ. 1 % complex scatter [choice], 10 points per decade to 100 kHz, lowest frequency
100, 10, 1, 0.1, 0.01 Hz. Fit: four-part model, eight starts, log-magnitude and phase residuals.
- Leak within ×2 in every draw whenever the lowest frequency was at most 28× above the leak's
  corner; the interval then 0.00–0.14 decades wide.
- At 120–280× above the corner (1000 MΩ leak, band from 100 Hz) the fit honestly gave up: the
  interval 1.0–2.8 decades wide, AIC chose the leak in only 1 of 9 draws.
- The 1 kHz number as DC resistance: 0.0012 to 0.0996 of the truth.
- Coverage of the nominal 95 % interval: 0.67–1.00 per cell over 3 draws (too few to read).

### 5.2 Pilot 2: the true electrode also has diffusion (`p2_diffusion.py`)
Same worlds plus a finite diffusion part in series with the leak (`R_d` = `R_ct`, τ_d = 10 s;
and `R_d` = 0.3 `R_ct`, τ_d = 1 s), fitted with the same four-part model.
- `R_d = R_ct`, τ_d = 10 s: fitted DC resistance **0.48–0.66** of the truth at every band
  that recovered anything, **interval coverage 0 of 3 in every cell**, interval width
  0.01–0.14 decades; at 0.01 Hz still 0.62–0.79. The lowest-frequency reading: a lower bound
  in 100 % of draws; 0.97–0.98 of the truth at 0.01 Hz, 0.58–0.66 at 0.1 Hz.
- `R_d = 0.3 R_ct`, τ_d = 1 s: fitted 0.76–0.99 (0.995 only where the interval was 1.2
  decades wide); coverage 0 elsewhere; lowest reading 0.99–1.00 at 0.01 Hz.
- So: a narrow interval from a fit is a statement about scatter, not about the model.
  The planned repair arm (fit with the diffusion part) is not yet piloted (§7 line 3).

### 5.3 Pilot 3: porous coating, deliverable charge (`p3_pores.py`, analytic)
Disc radius 25 µm, `R_s` 6.0 kΩ, `C_tot/S_geo` 1 and 10 mF/cm², τ_p 0 (flat), 10 µs, 100 µs,
1 ms, 10 ms, pulse width 50 µs to 2 ms, window 0.6 V from rest [choice]. Ratios of each
arm's predicted charge to the true limit:

| Arm | Flat (τ_p = 0) | Porous, range over the grid |
|---|---|---|
| storage rule `C_tot ΔV` | 1.000 | 1.002 – 15.96 |
| N6's `C_e` from `|Z(1 kHz)|` | 0.80 (1 mF/cm²), 0.13 (10 mF/cm²) | 0.126 – 1.885 |
| `C(1 kHz)` from `Im Z` | 1.000 | 0.451 – 3.073 |
| `C(f)` at `1/(2π t_w)` | 1.000 | 1.002 – 1.742 |
| `C(f)` at `4/(π² t_w)` (ours, derived) | 1.000 | 0.998 – 1.174 |
| measured rule (10 µs after) | 1.000 | 1.002 – 1.543 |

True limit 37.6 µC/cm² (1 mF/cm², τ_p 10 ms, 50 µs) to 6000 µC/cm² (10 mF/cm², flat): the
spread is the model's, not a material table. The limit rises with pulse width in every porous
row, as the thesis reports for coatings (its reading of Green et al.: "CIL increased with
pulse width"). Halving the time step does not apply (closed form, 4000 series terms; checked
to converge in stage 2 by doubling the terms).

---

## 6. The story, section by section (each with its bridge and why it is needed)

1. **Opening: two kinds of current meet.** The question; the drawing D1 (wire, surface,
   tissue; electrons stop, ions start). The opening names the simple rivals and says which
   won in the pilots (the lowest-frequency reading beat the usual fit; the storage rule and the
   1 kHz number misjudged pulses). *Bridge:* if nothing crosses, something must happen at the
   surface itself.
2. **The world.** The ticket office (D2), mapped part by part, and where it stops. *Bridge:*
   the glass first.
3. **The double layer.** Helmholtz sheet, diffuse cloud, Stern in series (D3, to scale in nm,
   with the membrane's 4 nm beside it). Sizes by hand (§3). The fitted 25 µF on a real disc and
   why it exceeds the estimate. *Need:* explains N6's almost-capacitor and why it is µF/cm².
   *Bridge:* the glass fills; what goes through the tray?
4. **Reactions across the surface.** Equilibrium potential (Nernst, linked to N9), overpotential,
   Butler–Volmer (D4: current against overpotential, the linear part shaded, exponential arms).
   Small-signal → the leak `R_ct`. Reversible and irreversible reactions on platinum named from
   the thesis (hydrogen plating, oxide formation; water electrolysis at the window). *Need:* the
   leak's meaning and the linear range. *Bridge:* both paths sit behind the salt water.
5. **The salt water and the supply.** Spreading resistance (D6: current lines from a disc, the
   hemisphere integral), area scaling; diffusion and the −45° line. *Bridge:* put the four parts
   together.
6. **The Randles circuit as a spectrum.** D5 (circuit drawn on the surface it comes from, then
   Bode and Nyquist of one spectrum, regions labelled). Lab A. *Need:* reading a real spectrum.
   *Bridge:* the 1 kHz number sits in one region; which?
7. **Size, roughness, coating.** What each change moves (`R_s ∝ 1/a`, `C ∝` real area); why
   coatings lower the low-frequency impedance but not the plateau (the thesis's PEDOT finding:
   the 1 kHz impedance "converged" to the saline's resistivity). *Bridge:* now record through it.
8. **Recording through the interface.** Linear range (the sinh table); what each part removes
   from a signal, linked to N6's share, not re-derived; the DC path and the bias offset. Lab B
   (measured against underlying voltage). *Bridge:* to know `R_dc` you fit a spectrum. Can you?
9. **Fitting a spectrum and what it cannot tell.** The fitting procedure drawn as a loop (D7:
   data, model, residuals, parameters, interval). Results of experiment E1 (right model, bands)
   and E2 (missing diffusion): the narrow wrong interval; the lowest-frequency reading as the
   honest rival; the wider model. *Bridge:* recording uses millivolts; stimulation uses volts.
10. **Pulses: the large-signal interface.** D8: one biphasic pulse, measured voltage with
    access step, polarisation, E_mc, the window band. The water window as published, both
    readings (textbook and seen). *Bridge:* the storage figure people quote: does a pulse get it?
11. **Porous coatings: stored against deliverable charge** (core result; the transmission-line
    derivation marked Deeper and visible after it). D9 (pores as a ladder of resistors and
    capacitors, mouth to bottom, with the charge front at three times). Experiment E3 table;
    Lab C. *Bridge:* what do published limits mean then?
12. **Published limits, with their conditions.** Shannon's line drawn on log D–log Q axes with
    the Table-1 points (D10), the band 1.5–1.8, the microelectrode exception, the in-vitro/
    in-vivo gap, the 4.5× window effect. No safety claim of ours.
13. **Answer, closing table, what the engineer does differently, Readiness.** Every rival
    named at every size where it wins.

---

## 7. Experiment plan, fixed before any page number is read

All arms, settings and success lines below are fixed now. Settings (fit starts, bounds,
scatter level) were chosen on pilot seeds 0–999; final draws use seeds 100 000 + 1000 × row
+ draw, never seen.

**E1, right model, bands.** Worlds of §5.1 (11 electrodes) × lowest frequency {100, 10, 1, 0.1,
0.01 Hz} × 40 draws, 1 % complex scatter. Arms: 1 kHz rule; lowest-frequency reading; four-part
fit with 95 % interval; AIC choice against the no-leak model.
Success line 1: in cells with lowest frequency ≤ corner (`f_low/f_ct ≤ 1`), the fit's leak is
within ×1.25 in ≥ 95 % of draws and the interval covers in ≥ 90 % (Wilson 95 % interval on
the count printed beside it). Line 2: in cells with `f_low/f_ct ≥ 100`, the interval is wider
than 1 decade or AIC rejects the leak in ≥ 90 % of draws. *Could come out otherwise:* coverage
far below 90 % with the right model would mean the Jacobian interval itself is unreliable
here; then the page prints a parametric bootstrap interval instead and says so.

**E2, a missing part.** Same worlds with the diffusion part (`R_d/R_ct` ∈ {0.3, 1}, τ_d ∈ {1,
10 s}) × the same bands × 40 draws. Arms: 1 kHz rule; lowest-frequency reading; four-part fit;
**six-part fit** (with finite diffusion, the repair), each with its interval, its own eight
starts and bounds widened alike. Line 3: the four-part fit's 95 % interval for `R_dc` covers
the truth in ≤ 20 % of draws in every cell where the diffusion corner `1/(2πτ_d)` lies at or
below the lowest frequency (the claim "narrow and wrong"). Line 4: the lowest-frequency
reading is a lower bound (with a 3σ scatter allowance) in ≥ 99 % of all draws. Line 5: the
six-part fit's interval covers in ≥ 90 % where the band reaches 10× below `1/(2πτ_d)`, and is
wider than 1 decade elsewhere. *Could come out otherwise:* the six-part fit may not converge
from eight starts; then starts are doubled for both fits alike before anything is written,
and the count of non-converged draws is printed.

**E3, deliverable charge.** The §5.3 grid widened: `C_tot/S_geo` {0.1, 1, 10} mF/cm², τ_p
{0, 1 µs … 100 ms, one per half-decade}, `t_w` {20 µs … 5 ms, one per half-decade}; series
terms 4000 and 8000 (must agree to 1e-9). Arms of §5.3. Line 6: the storage rule's ratio
exceeds 2 wherever `τ_p > 3 t_w` and is within 1.05 wherever `τ_p < t_w/10`. Line 7: the
derived reading is within 1.20 on every point. Line 8: the measured rule's ratio is ≥ 1 on
every point (it never understates) and its largest value is printed with its condition.
Line 9 (control): on τ_p = 0 every arm but `C_e` equals 1 within 1e-9.
*Could come out otherwise:* if line 7 fails on the widened grid, the page prints the derived
rule's worst case and calls it a short-pulse approximation only.

**Budget:** E1 + E2 ≈ 11 electrodes × 5 bands × 40 draws × up to 3 fits ≈ 7000 fits; pilot
cost ≈ 0.012 s per fit-pair per start set → projected about 6–8 processor minutes; E3 under
10 s. Limit asked for stage 2: **15 processor minutes**, stop and ask at 12. One cell is
timed first on the busy machine before the rest.

**What is a simulation and what is published, said on the page beside each result.** E1–E3
are our worlds; the parameters borrowed from published electrodes are marked [source] on the
grid; nothing from them is said about real electrodes' fitted values.

---

## 8. Overlaps: taught there, reminded here, new here

| Idea | Taught in | Here |
|---|---|---|
| The electrode circuit R_s + CPE ∥ R_ct, magnitude/phase, `f^-n`, `Re{Z}`, the share, thermal noise, the 1 kHz rule, the capacitor cap | N6 (published, prerequisite) | reminded with one drawing and a link; boxes opened |
| Complex impedance, `j`, magnitude and phase | Complex Numbers, Fourier & Laplace Transforms (published) | linked |
| Nernst, equilibrium, driving force, membrane capacitance | N9 (published, prerequisite) | Nernst reused for an electrode; membrane's 1 µF/cm² as comparison |
| Linearity, transfer functions, frequency response | N7 (published) | linearity tested on Butler–Volmer; linked |
| Least squares | Linear Regression / optimisation lessons (published; exact title checked in stage 2) | used for the fit; nonlinear least squares explained in one paragraph and drawn (D7) |
| Diffusion equation / heat equation | Differential equations lesson (published; title checked in stage 2) | linked for the pore series |
| Confidence intervals | Random Variables / Statistical Inference lessons (published; titles checked in stage 2) | "95 % interval" explained at first use |
| Foreign-body response, encapsulation over weeks | row 37 | one sentence, link |
| Bias currents and front-end design | row 38 | one datasheet bound used |
| Recruitment, what a pulse excites | row 506 (planned) | named, "(planned)" |

**New here:** §0's owned list.

---

## 9. Drawings (every object and process the page names, drawn where first explained)

Module style: charcoal and amber, no green; schematic, says so; labels clear of lines at
every lab extreme.

- **D1 the crossing:** wire (electrons, arrows) → surface → tissue (Na⁺, Cl⁻ arrows); a stop
  sign for electrons in water and ions in metal; the two possible paths marked "pile up" and
  "react".
- **D2 the ticket office:** hall, glass screen, travellers pressed to it, clerks opposite, the
  tray under it, the hall doors far left (salt water), the queue from the back (supply), side
  windows down a passage (pores); each part tagged with its electrical name.
- **D3 the double layer to scale (nm):** metal charge sheet; water dipoles; inner and outer
  Helmholtz planes; solvated ions; diffuse cloud over ~0.8 nm; potential against distance
  (linear across the compact layer, exponential decay after); beside it a 4 nm membrane at the
  same scale; the two capacitors in series.
- **D4 Butler–Volmer:** current against overpotential, anodic and cathodic exponentials, the
  net curve, the linear part's slope `1/R_ct` drawn, the ±25 mV band and the sinh-error
  ticks (5, 10, 25, 50, 100 mV).
- **D5 the Randles circuit on its object:** the electrode in section with `R_s` drawn in the
  liquid, `C_dl` on the surface, `R_ct` and `Z_d` as the tray and queue; then Bode (magnitude,
  phase) and Nyquist of one spectrum with regions labelled (plateau, slope −n, corner,
  semicircle top, −45° line, DC); 1 kHz ticked.
- **D6 spreading resistance:** current lines from a disc and from a hemisphere, shells of
  `dr`, the integral; the scaling arrows (halve `a`: `R_s` ×2, `1/(ωC)` ×4).
- **D7 the fitting loop:** measured points, model curve, residual sticks, parameter update,
  interval band; a second panel with the wrong model's narrow band missing the truth.
- **D8 a stimulation pulse:** current (cathodic first, interphase, anodic), measured voltage
  with access steps, polarisation, the E_mc point 10 µs after, the window band.
- **D9 the pore ladder:** mouth to bottom as resistor rungs and capacitors, the charge front at
  `t_w` = τ_p/100, τ_p/10, τ_p; mouth voltage marked against the window edge.
- **D10 Shannon's plot:** log Q against log D, lines k = 1.5, 1.75, 1.8; the 2024 paper's Table-1
  points (geometric area) with their k; "cat cortex, Pt ≥ about 1 mm, geometric area" written on
  the plot; the 4 nC microelectrode line noted as a separate criterion.

## 10. Labs (each plays at once; no prediction step)

- **Lab A, the spectrum reader.** Controls: electrode radius, real-area factor, leak, diffusion
  share. Draws D5's Bode and Nyquist live, with regions and the 1 kHz reading. Readouts: corner,
  1 kHz magnitude, DC resistance. Question: which part does the 1 kHz number see?
- **Lab B, measured against underlying.** A synthetic tissue voltage (spikes plus a slow wave)
  through the electrode into an input (12 pF ∥ a DC path [choice]); controls: radius, leak,
  input DC path. Shows the two traces. Question: what does the interface take away, and at
  which frequencies? (N6's divider arithmetic, re-implemented and checked against fit.py's model.)
- **Lab C, the pulse into pores.** Controls: pulse width, τ_p. Shows D9's mouth voltage against
  the window and every rule's predicted charge beside the truth. Built from the E3 program.

Every control swept end to end in stage 2 (marks inside, labels clear, finite readouts).

## 11. Programs shipped (`public/learn-code/neuro-interfaces/`, few files)

`interface.py` (sizes by hand, Debye, Helmholtz, sinh table, Newman, Shannon worked example;
imports N6's `circuits.py` functions by copy checked byte for byte), `fit.py` (E1, E2),
`pores.py` (E3), `results.json` (one merged output), `check_claims.py` (every page number
from the results; UTF-8 console; writes only to a temporary folder), `library_route.py`
(`scipy.optimize.least_squares` against the scratch Gauss–Newton fit; impedance.py is not
installed and is not installed: named as the ordinary tool, not run).

## 12. Practice (none answered in the body, outputs, labels or lab states; searched in stage 2)

1. A 5 mm platinum disc reads 60 Ω at 100 kHz in a liquid of unknown resistivity. Give ρ; then
   the plateau of a 0.5 mm disc in the same liquid, and say what a recess would do.
2. Using the 2024 paper's own equation 2, find the criterion's line value of cathodic current
   at k_Sh = 1.5 under its conditions for a 100 µs pulse on a 2 mm² disc (never a safe current);
   then say which three conditions of the criterion your electrode would have to meet before
   the number means anything.
3. Synthetic spectrum (supplied as a table, 0.1 Hz–100 kHz): fit the four-part model, report
   the leak with an interval, then fit with a diffusion part and report which parameters
   change and what you can say about the DC resistance. (The outline's practice.)
4. A spectrum ends at 1 Hz with `|Z|` = 40 MΩ and phase −60°. What does it allow you to say
   about R_dc, and which single measurement would settle it?
5. Derive the hemisphere's spreading resistance and compare its `a`-scaling with the double
   layer's impedance; at what radius are the two equal at 1 kHz for 20 µF/cm² and 0.6 Ω·m?
6. A coating's slow-sweep storage capacity gives `C_tot`; its spectrum gives `C(2 kHz)` one
   quarter of that. Estimate the deliverable charge for a 200 µs pulse and the pore time
   constant, stating the model assumption.
7. Show that the Butler–Volmer linear term gives `R_ct = k_B T_K/(z e I_0)` and find the
   amplitude at which a symmetric two-electron reaction is 1 % nonlinear.
8. A paper (invented for this practice) quotes a charge injection limit of a coating "of 3 mC/cm²" with no pulse width,
   window or preparation. List what you need, and say in which direction each missing item
   could move the number.

Each has a hint and a worked solution, every one run once before printing; leaks checked
against Table-1 numbers, the sinh table and all lab states.

## 13. Words and symbols (to `neuro-terms.md` as proposals)

**Taken over unchanged:** N6's *f*, *f*₀, *Z*, *Z_e*, *Z_1k*, *Z_c*, *n*, *R_s*, *R_ct* (**the
leak**), *C_e*, *C_in*, **β**, *k_B*, **T_K**, the 1 kHz rule, the capacitor cap; N1's *Q*
(charge); N9's *z*, Nernst, *E*_X (not used for electrodes: see *V*_eq); round 3's *R* (rate)
and N4's *F* respected: the gas constant and Faraday's constant are named in words; the
markers.

**Given way:** η for overpotential (N5's η) → **V_ov**; *A* for area (N3's peak) → **S_geo**
(the 2024 paper's own *S*, subscripted); bare *D* for charge density (N4's diameter) → written
**Q/S_geo** in words "charge density per phase", the paper's *D* quoted once in its equation;
σ for the Warburg coefficient (noise symbols) → the diffusion part pinned by **R_d** and
**τ_d**; *i*, *j* for current (N6's *j* is the imaginary unit) → **I_F**, **I_0**, **I_b**.

| Symbol / word | Meaning | Unit |
|---|---|---|
| **the double layer**, *C_dl* | the charge sheet on the metal and the ion layer facing it; its capacitance | µF (or µF/cm² of real area, said) |
| **capacitive / faradaic transfer** | charge piled up without crossing / carried across by a reaction | — |
| *V_ov* | overpotential: electrode potential minus its equilibrium value *V_eq* | mV |
| *I_0*, *I_F* | exchange current; faradaic current | A |
| *α_a*, *α_c* | transfer coefficients (always subscripted; bare α is N3's) | — |
| λ_D | Debye length (λ subscripted; N3's λ is a threshold multiple) | nm |
| *R_d*, τ_d | the diffusion part's DC resistance and time constant | Ω, s |
| *R_dc* | DC resistance `R_s + R_ct + R_d` | Ω |
| *S_geo* | geometric area | cm² |
| **the water window** | the potential range between water's reduction and oxidation, always with its reference electrode and its source | V vs Ag|AgCl |
| **access voltage** | `I R_s`, the instantaneous step | V |
| **E_mc** (the measured rule) | the electrode potential 10 µs after the current stops, access voltage removed (written *V*_mc on the page: *E* is N9's reversal potential) | V |
| *C_tot*, *R_p*, τ_p | a porous coating's total capacitance, pore resistance, pore time constant | F, Ω, s |
| *t_w* | pulse (phase) width | µs |
| **charge injection limit** | the largest charge per phase whose most-polarised point stays inside the window | µC or µC/cm² |
| **storage capacity** | slow-sweep charge within the window ("CSC" said once) | mC/cm² |
| **the lowest-frequency reading / the storage rule / the measured rule / the pulse-matched reading** | this row's arms, named after what each computes | — |
| **the ticket office** | the world | — |

Clashes for the coordinator: (1) *E* for electrode potential is universal in the sources and
N9 holds *E*_X; this row writes *V* for every potential and *V*_mc for E_mc, quoting "E_mc" once
as the field's name; (2) *S* is N4's (cm²/g) unsubscripted; *S_geo* is proposed.

## 14. Claim ledger

How read: **image** = page rendered and looked at; **text** = the document's text extracted
here from a file the site served; **page** = a web page read through the fetch tool's quoted
fragments; **abstract** = Europe PMC's abstract record only.

| # | Claim used | Source | How read |
|---|---|---|---|
| 1 | Water window "typically [−0.6 V to +0.8 V vs Ag\|AgCl]"; Shannon's equation `log D = k − log Q`, `D = Q/S`, `I_c = √(S 10^k/Δt)` for square pulses, `S` geometric; "At k = 1.75 for platinum, this line divides..."; frequency and duty cycle not included; 4 nC/ph microelectrode limit (McCreery et al. 2010, as cited); damage reported as "shrunken neurons" (McCreery et al. 1990, as cited); 100 µs pulses, 50 Hz, 1000-pulse trains | T. Niederhoffer et al., "Extending the understanding of Shannon's safe stimulation limit for platinum electrodes...", *J. Neural Eng.* (2024), accepted manuscript, CC BY 4.0, UCL Discovery | text |
| 2 | Table 1: k, cathodic current, geometric and real charge density, real k (seven rows) | same, p. 9 | **image** |
| 3 | Helmholtz and Gouy–Chapman layers described; capacitive and faradaic charge injection; Butler–Volmer as written; Randles model "Cdl in parallel with a faradaic impedance ZF, both in series with a resistance RA"; `R_A = ρ/4a` (Newman 1966) and `ρ/(2πa)` (Hall 1975) as cited; CPE `1/(jωQ)^α`, Warburg "a CPE with α = 1/2"; EIS amplitude "5 mV to 100 mV" (citing Boehler et al.) and range "typically 1 Hz to 100 kHz" (citing Cogan 2008); "ZF dominates at very low frequency (< 1 Hz), but is often not observed for neural electrode" (citing Franks et al.); E_mc / access voltage method (citing Cogan 2008); Pt reactions (H plating, OH plating, oxide); Ag\|AgCl +197 mV vs NHE; Shannon k "≤1.75 is commonly considered", band "1.5 ≤ k ≤ 1.8"; criterion from Pt macroelectrodes ≈ 1 mm and larger, geometric area; in vivo CIC "1.1 to 24 times lower"; PEDOT 1 kHz impedance converges to the saline's resistivity; Pt CIL "4.5 times larger with the experimental safe limit" for 1 ms pulses; "CIL increased with pulse width" (citing Green et al.); 5 mm disc in PBS: ≈ 60 Ω high-frequency, Cdl 25 µF, α 0.9; 0.9 % saline Cdl 18 µF, α 0.94; 1 mm disc ten times higher plateau "whereas a 5-fold difference was expected" | T. Niederhoffer, *Electrochemical safety of neural implants: in vitro study of platinum electrodes behaviour near Shannon's safe stimulation limit*, PhD thesis, University College London (2024), UCL Discovery | text. **Not used:** its "Cdl = 20 µF.mm−2 [Merrill et al., 2005]" and its CIL values in mC.mm−2, whose units we could not confirm; only ratios from its text are used |
| 4 | Shannon equation limited by original experimental parameters; microelectrodes "do not follow the charge per phase and charge density co-dependence" | S. F. Cogan et al., "Tissue damage thresholds during therapeutic electrical stimulation", *J. Neural Eng.* 13 (2016) 021001 | abstract |
| 5 | Pt, Pt black, TiN at 1 cm² and 900 µm²; interface capacitance shunted by charge transfer resistance in series with solution resistance | A. Franks et al., *IEEE TBME* 52 (2005) 1295 | abstract |
| 6 | Charge-balanced waveforms and maximum potential excursions as criteria, critiqued | S. F. Cogan, *Annu. Rev. Biomed. Eng.* 10 (2008) 275 | abstract |
| 7 | Faradaic and non-faradaic mechanisms; an electrical model of the interface | D. R. Merrill, M. Bikson, J. G. R. Jefferys, *J. Neurosci. Methods* 141 (2005) 171 | abstract |
| 8 | Butler–Volmer as written, exchange current density, linear and Tafel limits, conditions | Wikipedia, "Butler–Volmer equation" | page |
| 9 | Randles circuit elements; Warburg "a line with an angle of 45 degrees"; "CPE replacing the double layer capacity"; Randles (1947) reference | Wikipedia, "Randles circuit" | page |
| 10 | Gouy–Chapman's capacitance "unphysically rises exponentially"; Stern combination; charge linear in voltage below decomposition | Wikipedia, "Double layer (surface science)" | page |
| 11 | Electrode circuit, `n` 0.88–1, 67 kΩ site with leaks 0.7/0.98 MΩ, 12 pF, bias < 20 pA, ±0.4 V offset | N6's ledger (Greenhorn et al. arXiv:2402.04389 images; Intan RHD2000 datasheet images) | via N6's research.md (re-checked on the images in stage 2) |
| 12 | `k_B`, `e`, ε₀ exact (2019 SI) | NIST CODATA 2022 | page (stage 2) |

### Source log (refusals and unavailable documents)
- Europe PMC full-text service returned HTTP 500 for two documents (Cogan et al. 2016 and
  Kumsa et al. 2017); not retried through any other copy. Abstracts only (row 4).
- nature.com returned 503 for Boehler et al. 2020 (*Nat. Protoc.*): unavailable; may appear
  only in Further learning as "not read by us".
- One publisher refused (403) a tutorial on impedance spectroscopy: named nowhere, per the rule.
- frontiersin.org returned 404 for a 2015 article on annular microelectrodes: unavailable,
  not used.
- Shannon 1992, McCreery 1990, Newman 1966, Randles 1947: not opened; every statement from
  them is "as cited by" rows 1–3.

## 15. Links in and out
In: N6 (prerequisite), N9 (prerequisite), N7, Complex Numbers. Out: row 37 (materials and
tissue response), row 38 (amplifiers), row 466 (noise and referencing, planned), row 506
(stimulation, planned), *Intracranial Recording: ECoG, Depth Electrodes and High-Density
Probes* (planned). "(planned)" on every link without a page file.

## 16. Open questions for the design reviewer
1. E3's world is a model chosen to show a mechanism; its main contrast (storage rule against
   deliverable charge) is partly by construction. Is the framing "the ideas add up, and the
   published direction agrees (limit rises with pulse width; slow-sweep storage above pulse
   limits)" enough, or should E3 be presented as a derivation with a lab rather than an
   experiment?
2. Is the E_mc finding (the measured rule overstates by up to 1.54× in pores at 50 µs) in
   scope for this row, or row 506's?
3. The DC-offset consequence uses N6's datasheet bound (20 pA). Row 38 may own bias currents;
   is one sentence with a link acceptable?
4. Symbols: *V_ov*, *S_geo*, *V*_mc, λ_D, *I_0*: please rule with the coordinator.
5. No measured material table of charge limits could be read (the obvious sources were
   paywalled or unavailable). The page therefore gives no per-material numbers, only the
   criteria and their conditions. Acceptable?

DESIGN READY

---

## Response to design review (round 36)

Every required change is applied; where a passage above still shows the stage-1 wording, the
frozen plan below and this section rule. Pilots moved to `pilots/` in this folder (p1–p3 with
their outputs; no paper copies).

1. **E3 reframed.** E3 is now a model calculation, derivation plus Lab C, with no success lines.
   §1 point 7, §5.3, §6.11 and §7's lines 6–9 are replaced by the frozen plan below. Line 6 as
   drafted was false (storage ratio 1.977 at τ_p = 3 t_w; it crosses 2 at τ_p/t_w = 3.076, from
   `pores.py`). Ratios only; `C_tot/S_geo` moves only the 1 kHz magnitude arm (two values kept for
   it alone).
2. **Measured rule** drawn as a curve of its ratio against delay/τ_p at t_w = 20, 200, 2000 µs; its
   largest value on the widened grid, 1.932 at t_w = 20 µs and τ_p = 10 ms, is printed with the
   condition that the 10 µs delay is then half the pulse. The mechanism is labelled "in this
   model". No safety meaning.
3. **Offset** reduced to one sentence (V_off = I_b·R_dc) and a link to row 38 (§1 point 4, §4.6).
   The 24 µV / 20 mV examples, the ±0.4 V comparison, Lab B's bias-current control and offset
   trace, and the offset part of practice 4 are removed; practice 4 now asks what the spectrum
   allows about R_dc and which measurement settles it. The Intan bound is not quoted on the page.
4. **Symbols** as ruled: k_Sh, ρ_el, q_e, c_salt, d_H, a_disc, ℓ_p, 2πf (no ω), ε₀ε_r (no bare ε),
   n as N6's exponent (Warburg n = ½), Q_CPE where a coefficient is needed; the §4.8 series index
   is m. Accepted symbols unchanged.
5. **Helmholtz** 10.6–29.5 µF/cm², Stern 9.4–21.9 µF/cm² (§3, §4.1, D3); the fitted 127 µF/cm²
   is "four to ten times" the smooth-surface range.
6. **Lower bound is a theorem** (§4.6): line 4 becomes a check. The opening says: the fit's narrow
   interval missed the truth, the guaranteed bound did not, and at 0.01 Hz the bound was also the
   closer number.
7. **Linearity** applies to the overpotential across the interface, which carries
   Z_interface/(Z_e + Z_in) of the signal (§1 point 4, §6.8); in stimulation the same quantity is
   volts.
8. **Budget.** Timed on the busy machine (`timeone`, 4 draws per call): four-part E1 draw (two
   fits) 0.059 s; E2 draw (four- and six-part) 0.14 s at a 0.01 Hz band and 0.57 s at a 100 Hz band.
   Full E2 (11 × 4 × 5 × 20) projected ≈ 26 min. **Cut, written before any final run:** E1 in full
   (11 electrodes × 5 bands × 40 draws ≈ 2.2 min); E2 on three electrodes (N6's 1.2 MΩ at n 0.90
   with leaks 12 and 100 MΩ, and the 67 kΩ site with its 0.7 MΩ leak) × 4 diffusion settings ×
   5 bands × 20 draws ≈ 7 min. Projected stage-2 total ≈ 9.5 processor minutes; stop and ask at 12.
9. **Three drawings added:** D11 the three-electrode set-up (working, counter, reference; the
   instrument applying a small sine or a slow sweep; what is measured), placed before the first
   spectrum; D12 the slow-sweep voltammogram (current against potential, window edges, storage
   capacity as the charge under the sweep, platinum's hydrogen and oxide regions, schematic);
   D13 the diffusion layer (concentration against distance, semi-infinite against finite),
   before §4.4.
10. **Sources and numbers.** Thesis values as printed: Cdl 25 µF with α 0.89 for the 5 mm disc in
   PBS 1× (60 Ω high-frequency); 18 µF, α 0.94 in unbuffered 0.9 % saline with 55 Ω. Pt windows
   printed as a spread with electrolyte and source: [−0.6 V, +0.8 V] (the 2024 paper, "typically"),
   [−0.6 V, +0.9 V] (the thesis's "usual"), [−0.8 V, +1 V] (the thesis, seen on its own
   voltammogram). No absolute µC/cm² from E3. Practice 8's figure is marked invented; practice 2 asks
   for "the criterion's line value at k_Sh = 1.5 under its conditions". The refused 403 document is
   a different document from Boehler et al. 2020 (confirmed: a tutorial in another journal);
   Boehler et al. stays as 503, "not read by us".
11. **Pilot code fixed in fit.py:** R_dc includes R_s and R_d in every label and ratio; the 1 kHz
   rule is compared with the full R_dc. Seeds: one `SeedSequence([36, experiment, electrode,
   setting, band, draw])` per spectrum, so no two cells share noise (this replaces the
   "100 000 + 1000 × row + draw" plan, which would have reused noise across cells).

## Stage 2: frozen plan (written 27 December 2026, before the final runs)

**E1** (fit.py E1, 11 electrodes × 5 lowest frequencies × 40 draws). Scored on R_dc = R_s + R_ct.
- Line 1: in cells with f_low ≤ f_ct, the four-part R_dc within ×1.25 in ≥ 95 % of draws and its
  95 % interval covers in ≥ 90 % (Wilson interval on each count printed).
- Line 2: in cells with f_low ≥ 100 f_ct, the interval is wider than 1 decade or AIC does not
  prefer the leak (AIC_four ≥ AIC_no-leak − 2) in ≥ 90 % of draws.

**E2** (fit.py E2, electrodes 3, 4, 9 × (R_d/R_ct, τ_d) ∈ {(0.3, 1 s), (0.3, 10 s), (1, 1 s),
(1, 10 s)} × 5 lowest frequencies × 20 draws).
- Line 3: the four-part interval for R_dc covers the truth in ≤ 20 % of draws in every cell where
  the diffusion corner 1/(2πτ_d) is at or below f_low.
- Line 4 (a check, by theorem): the lowest-frequency reading × (1 − 3 × 0.01) ≤ R_dc in ≥ 99 % of
  draws.
- Line 5: the six-part interval covers in ≥ 90 % where f_low ≤ 0.1/(2πτ_d), and is wider than one
  decade in ≥ 90 % of draws elsewhere where it does not cover.

**E3** (pores.py): a model calculation; printed are the curves (storage, naive and matched
readings against τ_p/t_w; the 1 kHz readings at three widths and, for the magnitude reading, two
capacitances; the measured rule against delay/τ_p at three widths) and their extremes on the
widened grid. No pass or fail.

A failed line is printed as failed in the opening, the answer, the closing table and Readiness.

## Stage 2: final runs (27 December 2026)

Processor time: fits 420.6 s (E1 118 s for 11 electrodes; E2 301.7 s for 3 electrodes), pores.py
3.2 s, interface.py and library_route.py under 2 s, timing calls about 10 s: **about 7.3 processor
minutes of 15**; the mark of 12 was not reached. Raw fits in `runs/`; summary in
`public/learn-code/neuro-interfaces/results.json`; printed lines in `summarize.stdout.txt`.

| Line | Result | Numbers |
|---|---|---|
| 1 | **FAILED** | 35 cells with f_low ≤ f_ct: within ×1.25 in 100 % of draws everywhere (1400 of 1400); interval coverage worst cell 35/40 (87.5 %), pooled 1324/1400 (94.6 %, Wilson 93.3–95.6 %). Seen after the finals: P(≤ 35/40 | 95 %) = 0.048, expected 1.7 such cells of 35, observed 1. |
| 2 | **FAILED** | 3 cells at ≥ 100× the corner: wide-or-no-leak in at worst 35 % of draws; but the intervals covered in 37, 38, 36 of 40, widths 0.85, 0.81, 0.69 decades (median): honest, narrower than predicted. |
| 3 | passed | 42 cells with the diffusion corner at or below f_low: four-part interval covered in 1 of 840 draws (worst cell 1/20); medians 0.505–0.928 of R_dc. |
| 4 | passed (a check) | 3400 of 3400 draws within the 3 % scatter allowance. |
| 5 | **FAILED** | six-part fit covered in ≥ 90 % in all 6 reachable cells (worst 18/20); elsewhere its misses were wider than a decade in only 1 of 297 misses: the larger model too is narrow and wrong when the band stops short. |

E3 (model calculation): storage rule 1.977 at τ_p = 3 t_w, crosses 2 at 3.076; over the widened
grid storage 1.000–79.79, C_e(1 kHz) 0.126–3.117, C(1 kHz) 0.450–4.859, naive 1.000–1.742,
matched 1.000–1.163 (worst at τ_p/t_w = 1.58), measured rule 1.000–1.932 (t_w = 20 µs, τ_p = 10 ms).
Flat control: all arms 1 except C_e (0.134–0.804).

## Drawing plan (full pass, Dec 2026)

| object or process | views it needs | drawing now | added in this pass |
|---|---|---|---|
| the electrode in tissue: wire, insulation, bare tip, cells, salt water, the amplifier it feeds | thing itself, zoom levels, system in context | none (the page began at the nanometre surface) | **ZoomFigure**: CortexSlab with a Microwire and a Pyramidal cell beside its tip, "to the amplifier"; the tip enlarged with insulation, bare metal, a cell membrane and Na⁺/Cl⁻ in the salt water; a box marks the surface the next drawing enlarges |
| two kinds of current at the surface | process (schematic) | CrossingFigure | none (now reached from the zoom) |
| ticket office (analogy) | comparison | TicketOfficeFigure | none |
| the double layer to scale | thing itself at nm scale, scale | DoubleLayerFigure | none |
| the three-electrode set-up and potentiostat | setup | SetupFigure (ElectrochemCell, Potentiostat, TestLead) | none |
| Butler–Volmer; diffusion layer | **[maths]** | ButlerVolmerFigure, DiffusionLayerFigure | none |
| spreading resistance | thing itself + maths | SpreadingFigure | none |
| Randles circuit on its electrode; spectra | map of relations; **[data]** | RandlesFigure, SpectrumFigure, SpectrumLab | none |
| fitting loop, intervals, recording lab | process; **[data]** | FitLoopFigure, IntervalFigure, RecordingLab | none |
| a biphasic pulse; voltammogram | timeline; **[data, schematic]** | PulseFigure, VoltammogramFigure | none |
| a pore of a porous coating and its ladder | cut-away, map of relations | PoreLadderFigure (pore in section + ladder) | none |
| pore and measured-rule curves; pulse lab | **[data]** | PoreCurvesFigure, MeasuredCurveFigure, PulseLab | none |
| the data behind Shannon's line: Pt discs on the pia (McCreery 1990, via Cogan 2016) against a microelectrode in the grey matter | setup, comparison, scale | none | **ShannonSetupFigure**: CortexSlab, a disc 1.6–8 mm across on the pia (from 0.02–0.5 cm²), a Microwire inside the cortex marked "does not follow the line" |
| Shannon's line with the seven settings | **[data]** | ShannonFigure | none |

Sources in this pass (29 Dec 2026): Cogan, Ludwig, Welle & Takmakov 2016 read in full on PMC (PMC5386002) through
Claude in Chrome: confirms the abstract claims and adds McCreery's conditions (Pt discs 0.02–0.5 cm² on the pial
surface, 50 pulses/s, 0.4 ms per phase, anodic first), k "typically chosen between 1.5 and 2.0", Fig. 1 at 1.85, and
the authors' caution about the 4 nC/phase line; all now on the page in section 13 and its reference entry. Boehler et
al. 2020 stays unread (nature.com HTTP 503, 29 Dec): moved from Further learning to Technical references as a named
unread source with what it would have checked. The "per-material charge-injection tables" of the old record were
never named and the page prints no per-material value, so nothing rests on them; they stay unnamed here. Every tag
that said "[source]", "[source: measured]" or "a thesis citing a textbook" now names Niederhoffer 2024 (thesis),
Niederhoffer et al. 2024 or Cogan et al. 2016, linked to an anchored entry.
