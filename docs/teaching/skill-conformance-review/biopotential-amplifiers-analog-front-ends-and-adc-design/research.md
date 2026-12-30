# Row 38 research and design (stage 1)

Topic id: `biopotential-amplifiers-analog-front-ends-and-adc-design`
Catalogue title: **Biopotential Amplifiers, Analog Front Ends and ADC Design**
Category `computational-neuroscience`, section *Neural Instrumentation, Interfaces and Device Engineering*,
`prerequisiteIds: [electrode-tissue-interfaces-impedance-and-electrochemistry, sampling-aliasing-and-quantization-in-neural-recordings]`,
status `planned`. Catalogue entry in `src/learn/data/curriculum/neural-expansion.js` (line ~278).
Short name `frontend`; build port 7762; dist folder `dist-frontend`; code folder (stage 2) `public/learn-code/neuro-frontend/`.
Record folder: this folder (`research.md`, `pilots/`). Scratch and paper copies: `scratchpad/n38/` (deleted at the end of stage 2).

Topic notes: `node scripts/build-curriculum-inventory.mjs --topic …` reports no destination note for this topic
(`docs/teaching/topic-notes/biopotential-amplifiers-analog-front-ends-and-adc-design.md` does not exist) and nothing relevant
in `UNASSIGNED.md`. Items left to this row by published neighbours, adopted here (section 11 lists where):
N6's page, section 5 end: "The amplifier also pushes a small noise current back through the electrode … the reference
electrode has an impedance and a noise too … These belong to Biopotential Amplifiers"; round 6's reservation "Amplifier noise
per band and current noise: row 465 [this row]"; N8's note "a coarse step lowers a MAD threshold before it adds noise".

---

## 1. The reader's question, and the answer in plain words

**Question.** An electrode delivers spikes of 60–200 µV that ride on a standing offset of up to a tenth of a volt, and the
offset jumps when the electrode moves (by 5–50 mV in our world: an invented [choice]; no source we read gives jump sizes or rates). A headstage datasheet promises 2.4 µV r.m.s., a gain of 192,
16 bits and ±5 mV. **Where must the gain go, what must happen to the offset before it, and which number on which
datasheet is the one that actually limits this recording?**

**Answer (pilot form, seeds 1–3; replaced by finals at stage 2).**
- **Gain does not make a recording quieter; it decides which noise counts.** Each stage's noise is divided by all the
  gain in front of it, so the first stage sets the floor once its gain is large enough: with a 20 µV second stage the
  first stage alone is within 1 % at a first-stage gain of 59, within 8 % at 20, and 8.4 times too optimistic at gain 1
  [ours, exact]. Past that point more gain buys nothing and spends headroom: it multiplies the spike and the floor alike.
- **The offset decides the architecture.** Between a gain too large (the offset clips) and a gain too small (the
  converter's step rises above the floor) lies a window, and its width in bits is the converter's bits minus
  log₂(span needed ÷ floor) — **the bits rule**: a converter needs B ≥ log₂(2 V_largest / σ_tot). With the offset removed
  before the gain (±5 mV left) a floor of 12.9 µV needs about 9.6 bits; converting a ±0.1 V offset needs 13.9 bits,
  ±0.4 V 15.9 bits; on the bench (floor 2.4 µV) 16.4 and 18.4 bits [ours, exact].
- **Removing the offset first has a price paid in time.** A first-order high-pass at f_L that meets a jump ΔV larger than
  the span is blind for τ ln(ΔV / V_lim), τ = 1/(2π f_L) — **the recovery rule**. At f_L = 0.1 Hz a 30 mV jump costs about
  2.5 s; at 1 Hz 0.25 s; at 10 Hz 25 ms. In the pilot the rule matched the simulated blind time within 1.5 % on every
  jump that was not cut short by the next one. With four jumps of 5–50 mV per 10 s, an AC chain at 0.1 Hz was clipped
  19–61 % of the time and lost 0.16–0.53 of the module cells' spikes at a fixed threshold; at 1 Hz 0.06–0.08; at 10 Hz
  about 0.01. **A reset** (the datasheet's "fast settle", our trigger on clipping) brought the 0.1, 1 and 10 Hz chains back to within
  0.003 of the no-jump reference (the 300 Hz chain loses for another reason, below).
- **Two plain rivals do as well as the reset.** *Turn the gain down* (an AC chain whose span is ±50 mV, step 1.5 µV): within
  0.010. *Convert the offset* (no analog high-pass, gain 6, 16 bits over ±200 mV, step 6.1 µV): within 0.003 — with 12
  bits over the same span the detector's own threshold sank and other detections rose to 65–106 per s (23–52 at the
  reference's threshold; N8's shrunken MAD).
  Both are predicted by the bits rule in tissue; on the bench the same 16-bit plan fails it (to be measured in the finals).
- **A clipped amplifier is not rescued by bits.** At the AC chain's gain with no offset removal, 100 % of samples were
  clipped whatever the converter. And a clipped stretch does a second harm: its band-passed trace is flat, the MAD
  shrinks, and the detector's own threshold fell to 0 µV in two of three pilot worlds (about 200 other detections per s).
- **Which datasheet number limits you depends on the electrode.** A bipolar instrumentation amplifier quoted at 8 nV/√Hz
  (0.55 µV r.m.s. over 300–5000 Hz) makes 18.4 µV r.m.s. on a 1.2 MΩ wire through its 0.3 pA/√Hz current noise, 34 times
  its voltage figure, and is the best of three on a 10 kΩ scalp contact [ours, on datasheet values and N6's electrode].
  And before its current noise, its bias current decides: ±2 nA typical (SHE die) through at least 1.2 MΩ is at least
  2.4 mV of offset, and through a gigaohm DC path volts. Intan's bias bound (< 20 pA, only within ±0.2 V) gives 24 µV to
  20 mV over the same range, and a shot-noise current bound (an assumption) of at most 0.15 µV on the wire.
- **Sharing one converter costs settling time.** After the multiplexer switches, the previous channel's voltage decays as
  e^(−t/τ); the datasheet's typical −68 dB between adjacent amplifiers corresponds to 7.8 τ; keeping a full-scale neighbour
  (6.39 mV) below a 12.9 µV floor needs 53.9 dB, 6.2 τ [ours, exact].

**What an engineer does differently:** writes the chain's budget before buying (floor at the input, largest excursion,
gain window, bits), gives the first stage enough gain and no more, chooses the input type by the electrode's impedance
(current noise, not voltage noise, for microelectrodes), decides how the offset is handled (remove first with a stated
corner and a reset, or convert with enough bits), predicts the blind time of every expected jump with the recovery rule,
and checks the converter's settling against the largest neighbour.

**Simple rivals, named in opening, each comparing section, answer, closing table, Readiness:** *the first stage alone*
(counted rule, wins once G₁ is large), *the datasheet voltage figure alone* (N6's datasheet rival, extended; wrong by 34× on
a microwire, right on the scalp), *more gain* (the hand rule "turn it up until it looks big"; loses), *turn the gain down*
(hand rule; wins in the pilot), *the bits rule*, *the recovery rule* (counted rules), *plug it in and look* (N6's no-model
rival: always right about that recording, only afterwards).

---

## 2. The story, section by section (with the bridge into each)

0. **Opening.** The question with the Intan numbers [source: datasheet] and an invented electrode; the short answer above;
   "nothing here is a claim about a patient or the safety of any device; every number is [source: …], [choice] or [ours]".
1. **The saffron on the spice scale** (world, section 7 of this file). Five things, one per later section: the bowl that
   overloads the fine scale; the coarse scale that cannot see the pinch; tare; the auto-zero that blinds the scale after a
   bump; one display switched between four scales. *Bridge:* "Now the same five in volts, and first the thing itself."
2. **The chain as an object.** D1: electrode → input (differential pair, its impedance, its bias current) → first stage with
   gain G₁ and the high-pass corner f_L → band filter f_H → second stage G₂ → multiplexer → sample-and-hold → converter (B
   bits, span). D2, the waveform ladder: one 40 ms stretch at every labelled point, with the voltage scale of each stage and
   its clip lines. Walk through by labels. *Need:* the reader has only N6's range chart (sizes) and N8's converter; nobody
   has yet shown what sits in between. *Bridge:* "the first box is a subtraction".
3. **Differential input.** V_diff and V_cm (N6's symbols); the amplifier's own rejection, CMRR = G_D / G_CM [source:
   Intan 82 dB typical]; how it combines with N6's unequal pair (what is left per volt of common voltage ≈ 1/CMRR + |ΔZ|/|Z_in|,
   worst case, signs unknown) [ours, derived]. The input's impedance and share are N6's (link, not re-taught). The input's
   bias current times the electrode's DC resistance is an offset (row 36 owns the DC resistance: link). One paragraph on
   the reference electrode: its own noise and its pickup reach every channel that shares it, so they cancel between two
   channels and not in any one; what to do about it belongs to the noise-and-referencing row (link, planned). D3.
   *Bridge:* "subtraction done, the next question is how large to make the difference, and where".
4. **Where the noise is decided.** Input-referring: divide each stage's output noise by the gain before it.
   σ_in² = σ₁² + (σ₂/G₁)² + (σ_q/(G₁G₂))² (derivation 4.1). Table at total gain 192 (pilot §1). *The first stage alone* and
   when it is enough; *more gain* and why it cannot recover anything below the floor (gain multiplies spike and floor alike:
   N6's share argument, linked). D4 (squares that add, N6's style, one per stage, each shrunk by the gain before it).
   *Bridge:* "the first stage decides; what does its one datasheet number hide?"
5. **What one noise number hides.** Noise density e_n(f) and current noise i_n(f) as datasheets give them; the band
   (N6's word); 1/f: e_n² = e_w²(1 + f_fl/f) ⇒ σ² = e_w²[(f₂ − f₁) + f_fl ln(f₂/f₁)] (derivation 4.2); a chopper input is
   flat (INA333: 50 nV/√Hz at 10 Hz, 100 Hz and 1 kHz [source: datasheet, typical]). Current noise through the electrode:
   σ_i² = ∫ i_n² |Z_e ∥ Z_in|² df (4.3), with N6's electrode model copied unchanged. Table: three amplifier types × four
   electrodes × two bands (pilot §3). The datasheet voltage rival. D5 (density against frequency: e_n flat or 1/f, i_n·|Z_e|
   for each electrode, crossing points marked). **Lab C.** *Bridge:* "less noise costs current; how much?"
6. **Noise costs current.** NEF (Hall, Makinwa & Jang 2023, eq. 1, with the π/2 noise bandwidth); σ ∝ 1/√I, so halving the
   noise takes four times the current (derivation 4.4); the differential-pair figure 2.02 [source: Hall et al., their
   derivation]; Intan's ≈ 7.6 µA per kHz of f_H per amplifier [source: datasheet p. 22]; why Intan's own NEF cannot be read
   from its sheet (no band for the 2.4 µV, like N8's Neuropixels step). Heat: link N4. Short; the derivation is Deeper.
   *Bridge:* "noise is settled at the input; now the other enemy at the input: the offset".
7. **The offset and the gain window.** Sizes: ±0.4 V allowed [Intan p. 7]; "up to 100 mV" [review: Zhou et al. 2023, §2];
   a target tolerance above ±50 mV [tutorial: Chen et al. 2022, Table II]. The window: G ≤ V_conv/(2 V_largest) (headroom),
   G ≥ V_conv/(2^B σ_tot) (N8's step-below-floor rule referred through the gain) ⇒ the bits rule (derivation 4.5). Table
   (pilot §2). Two ways out: remove the offset before the gain (Intan's A₀ = 0 V/V, "complete DC rejection" [p. 6]) or
   convert it (low gain, many bits; the review's "limited gain … very high resolution of ADC"). D6 (gain on a log axis; the
   headroom line and the step line; the window shaded for 12, 16, 20 bits; AC and DC cases). *Bridge:* "removing it first
   looks free; it is not".
8. **The price of removing it first.** The coupling circuit drawn (D7: C_in, C_f, the feedback element, gain C_in/C_f; Chen
   et al.'s statement that tens of pF are needed for about 1 Hz at 40 dB [source: tutorial]). What f_L does to the field
   band (gain at 1 and 10 Hz, exact). The step response with clip lines: the recovery rule t_blind = τ_L ln(ΔV_out/V_lim)
   (derivation 4.6) with its conditions; the reset [Intan p. 24: "2.5/f_H … 250 µs" at 10 kHz]. **Lab A** (the ladder).
   *Bridge:* "one jump is arithmetic; a recording has many, and a detector reads the result".
9. **The main experiment: the electrode that moves.** Plans (section 6), finals by seed, the table, the rivals. What came
   out otherwise. D8.
10. **The converter end.** The step referred to the electrode, V_conv/(G 2^B) (Intan: 0.195 µV at 192 [p. 6]); "16 bits
    cannot rescue a clipped amplifier" (the DC-at-AC-gain arm); the clipped stretch that shrinks the MAD (pilot); which
    stage clips first (headroom at each stage on D2). Short: N8 owns steps and spans; link.
11. **Sharing one converter.** Multiplexer and sample-and-hold drawn (D9: timing of switch, settle, sample, convert); one slot
    1/1.05 MHz = 0.952 µs [Intan p. 7]; crosstalk e^(−t/τ) (derivation 4.7); −68 dB typical between adjacent amplifiers
    [Intan p. 7; cause not stated by the sheet]; the budget "largest neighbour × crosstalk below the floor" (6.2 τ). **Lab B.**
12. **The answer.** The budget sheet as a checklist; closing table of rivals with where each is enough and where it
    misleads, with numbers; what nothing later returns (clipped stretches, noise below the floor).
13. **Deeper.** NEF derivation from shot noise; chopping (modulate above the 1/f corner, demodulate after); capacitive
    feedback and why sub-Hz corners need large elements; kT/C noise of the hold capacitor (one formula, N6's capacitor cap
    reused).
14. **Programs** (scratch and library routes, section 13). 15. **Practice.** 16. **Further learning**, references,
    Readiness.

Borders kept: no filter theory (N7); no sampling rate or aliasing (N8: the band filter at f_H is used, not taught); no
interference paths, grounding, driven reference or mains volts (noise-and-referencing row, planned); no electrode
electrochemistry, DC resistance fits or charge limits (row 36); no stimulation (stimulation row, planned); no firmware or
radio (embedded and telemetry rows, planned).

---

## 3. Overlaps
| Idea | Taught in | Here |
|---|---|---|
| share β, input capacitance 12 pF, floor σ_tot, the band, unequal pair (|ΔZ|/|Z_in|), offset ±0.4 V vs ±5 mV window on the range chart, thermal noise, budget as squares | *Physical Units and Circuit Foundations for Neural Engineering* (N6) | reminded and linked; new: CMRR combined with the unequal pair, amplifier noise per band, current noise (N6 left both here), the reference electrode in one paragraph |
| V_LSB, B, V_span, step-below-floor rule, shrunken MAD, clipping, the analog filter before the converter, round-robin skew | *Sampling, Aliasing and Quantization in Neural Recordings* (N8) | used; new: the step referred through the gain, the gain window and bits rule, clipping by the amplifier before the converter, settling crosstalk (N8 owns skew) |
| first-order high-pass, causal filtering, f_c | *Signals and Systems for Neuroengineering* (N7) | used, not taught; the step response of a first-order high-pass is shown once as needed for the recovery rule |
| electrode DC offset (half-cell potential), the double layer, R_ct, DC resistance and "offset per pA of bias current" | *Electrode-Tissue Interfaces, Impedance and Electrochemistry* (row 36, written in parallel; its pilots score R_dc as offset per pA) | the offset taken as a size [source]; bias current × R_dc stated once and linked; **to settle with row 36** |
| spike template, hash, detector, λ = 6 × MAD ÷ 0.6745, 1 ms dead time | *Neurons, Synapses & Neural Signaling* (N3) via N8's `world.py` | copied unchanged with an equality test |
| interference, references, grounding, driven reference, mains volts | *Neural Recording Noise, Referencing, Grounding and Interference* (planned) | not taught |
| heat from power | *Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier* (N4) | one link from section 6 |
| fixed point, data rates, radio | embedded and telemetry rows (planned) | not taught |

---

## 4. Derivations (with conditions)
4.1 **Input-referring a chain.** Stage k adds noise σ_k (r.m.s., referred to its own input) and has gain G_k. At the output
the noises are σ₁G₁G₂…, σ₂G₂…, …, independent, so their squares add; dividing the output by the whole gain gives
σ_in² = σ₁² + (σ₂/G₁)² + (σ₃/(G₁G₂))² + …. Conditions: independent noises, linear stages, the same band for each term
(here the band at the output). The converter's term is σ_q = V_LSB,conv/√12 under N8's conditions. Exact.

4.2 **1/f noise over a band.** With e_n²(f) = e_w²(1 + f_fl/f), ∫_{f₁}^{f₂} e_n² df = e_w²[(f₂ − f₁) + f_fl ln(f₂/f₁)]. Natural
log, said on the page. Condition: the model fits the datasheet's points (two points fit exactly; we fit INA128's 10 and
1000 Hz values: e_w = 7.98 nV/√Hz, f_fl = 5.7 Hz; i_w = 0.288 pA/√Hz, corner 88 Hz [ours]).

4.3 **Current noise through the source.** A noise current i_n at the input flows into whatever impedance the input sees,
the electrode in parallel with the input's own capacitance: v = i_n |Z_e ∥ Z_in|, density by density; σ_i² = ∫ i_n²(f)
|Z_e ∥ Z_in|² df. Condition: i_n independent of e_n (datasheets do not state correlation; the page says so). Shot-noise bound
for a CMOS input of bias below I_b: i_n ≤ √(2 q_e I_b) = 2.53 fA/√Hz at 20 pA [ours, assumption that the leakage is shot-like;
valid only where the 20 pA bound holds, inputs within ±0.2 V]. Each amplifier's own input capacitance is used for Z_in:
Intan 12 pF (p. 7), INA128 common-mode 100 GΩ ∥ 9 pF (p. 4), INA333 100 GΩ ∥ 3 pF (p. 5).

4.3b **Offset from bias current.** V_off = I_b R_dc. R_dc is row 36's (linked): its lowest-frequency |Z| reading is only a lower
bound; we use the range 1.2 MΩ (N6's wire read at 1 kHz, a lower bound) to 1 GΩ (row 36's example). Row 38 owns the budget:
V_off against the input range (±5 mV AC) and the ±0.4 V allowance.

4.4 **Noise against current.** Hall et al. 2023 eq. 1: NEF = v_n,rms √(2 I_tot / (π V_T 4 k_B T_K f_BW)). Solved for current:
I_tot = NEF² π V_T 4 k_B T_K f_BW / (2 v_n²): at fixed NEF and band, I ∝ 1/v_n². Their differential-pair value 2.02 (κ = 0.7)
quoted with its condition (subthreshold MOS, single pole). V_T written in words on the page ("thermal voltage
k_B T_K / q_e, 26.7 mV at 37 °C").

4.5 **The gain window and the bits rule.** Converter span V_conv (full scale at its input), gain G: the span at the
electrode is V_conv/G and the step V_conv/(G 2^B). No clipping needs V_conv/G ≥ 2 V_largest; N8's rule needs
V_conv/(G 2^B) ≤ σ_tot. Both hold for some G iff 2^B ≥ 2 V_largest / σ_tot. Exact; it inherits the conditions of N8's rule
(step at or below the floor; checked there on the module's world).

4.6 **The recovery rule.** A first-order high-pass meeting a step ΔV gives ΔV e^(−t/τ_L) (plus any earlier tail); with the
amplifier clipping at ±V_lim (input-referred) the output is clipped until ΔV_out e^(−t/τ_L) = V_lim:
t_blind = τ_L ln(ΔV_out/V_lim), τ_L = 1/(2π f_L), zero if ΔV_out ≤ V_lim. **Conditions:** linear filter before the clip,
first order, our model of the chain; a real coupled amplifier recovers by its own circuit (saturated feedback, the
pseudo-resistors in its feedback path [Chen et al. 2022, p. 2], whose value varies 0.1× to 10× [Zhou et al. 2023, §2]), and the page says the rule is a lower bound of our model, not a datasheet property. ΔV_out is the
output just after the jump (jump plus tail left from earlier jumps).

4.7 **Settling crosstalk.** After the switch the hold node approaches the new channel as a first-order settle with time
constant τ_mux; at sampling time t_s the old channel's share left is e^(−t_s/τ_mux). For a crosstalk of D dB:
t_s/τ = (D/20) ln 10 (−68 dB → 7.83). Condition: a single dominant time constant; the datasheet's −68 dB is measured
between adjacent amplifiers, cause unstated, so the page never says the mux causes it.

4.8 (deeper) **kT/C** on the hold capacitor: √(k_B T_K / C_hold), N6's capacitor cap; 65.4 µV for 1 pF before the gain
divides it.

---

## 5. The world, exact answers, pilot numbers

**World (everyday): the saffron on the spice scale** (section 7).

**Recording world** (all [choice] unless marked). N8's `world.py` copied unchanged (`cmp` equal to
`public/learn-code/neuro-sampling/world.py`): 10 s at 240 kHz, 16 module-range cells (trough-to-peak 0.33–0.85 ms) and 16
narrower (extension), 60–200 µV, the hash at 10 µV r.m.s. in band, amplifier noise 2.4 µV r.m.s. [source: datasheet, typical,
conditions blank] with N8's assumed spectrum, four slow artifacts 1–4 mV. Added here: a standing offset V₀ = 100 mV [choice,
under the review's "up to 100 mV" and the datasheet's ±0.4 V] and four jumps per 10 s of 5–50 mV (1 ms rise), turned back
towards V₀ once the offset has wandered 25 mV from it (so it stays within V₀ ± 75 mV). AC chain: first-order high-pass at
f_L started at steady state, then N8's `record` (third-order low-pass at f_s/4, 30 kS/s, 16 bits, clip at ±6.4 mV
input-referred, about Intan's 12.78 mV span). **Reset on the first clipped sample (our trigger; the datasheet leaves the trigger to the user)**, the best case of a
reset: on the first sample beyond the span, output held at 0 for 2.5/f_H
(f_H = 7.5 kHz [choice]: 0.33 ms), then the filter restarts with no memory (the datasheet leaves the trigger to the user; ours
is a [choice]). DC chain: no analog high-pass, span ±S at the electrode, B bits. Detector: N8's `score` (N3's band and λ,
own threshold and the reference's shared threshold), band 300–6000 Hz.

**Exact (`pilots/pilot_exact.out`):**
- Two stages (σ₁ 2.4 µV, σ₂ 20 µV, converter 16 bits over 2.4 V: σ_q 10.57 µV at the converter, 0.055 µV at the
  electrode at gain 192): input-referred 20.14 / 10.28 / 4.67 / 3.13 / 2.60 / 2.43 / 2.41 / 2.40 µV at G₁ = 1, 2, 5, 10, 20, 50,
  100, 192. First stage alone within 1 %: G₁ ≥ 14.7, 58.8, 294 for σ₂ = 5, 20, 100 µV.
- Bits needed (floor 12.9 / 10 / 2.4 µV): ±5 mV 9.60 / 9.97 / 12.02; ±50 mV 12.92 / 13.29 / 15.35; ±100 mV 13.92 / 14.29 /
  16.35; ±0.4 V 15.92 / 16.29 / 18.35. At V_conv 2.4 V: span ±200 mV → gain 6.0, 16-bit step 6.10 µV, 12-bit 97.7 µV.
- Current noise (µV r.m.s.; voltage term / current term), 300–5000 Hz: INA128 on 10 kΩ 0.55 / 0.20, on 67 kΩ 0.55 / 1.12, on
  1.2 MΩ 0.55 / 18.40, on 5 MΩ 0.55 / 61.2; INA333 3.43 / 0.07, 0.36, 5.98, 19.9; [withdrawn after round 37: CMOS input (24 nV/√Hz white [choice: what
  2.4 µV over 10 kHz would mean if white], shot bound 2.53 fA/√Hz) 1.65 / 0.002, 0.009, 0.15, 0.50; withdrawn: Intan's 2.4 µV varies < 15 % with bandwidth, so it is not white]. In 1–300 Hz with no leak
  the current terms on the wire grow to 1160 (INA128), 63 (INA333), 1.6 µV (CMOS): to be printed beside a 100 MΩ leak at stage 2,
  because with no leak |Z_e| grows without bound at low frequency.
- 1/f (e_w 24 nV/√Hz): f_fl 0 / 100 / 1000 Hz gives 0.42 / 0.71 / 1.86 µV in 1–300 Hz and 1.65 / 1.69 / 2.08 µV in 300–5000 Hz.
- Crosstalk: 40 / 54 / 68 / 80 / 96.3 dB need 4.61 / 6.22 / 7.83 / 9.21 / 11.09 τ. Full scale 6.39 mV at −68 dB leaves 2.54 µV;
  a 200 µV spike 0.080 µV. Full scale below 12.9 µV needs 53.9 dB.
- NEF: 2.4 µV over a one-pole 7.5 kHz band needs 3.82 µA at NEF 2.02 and 15.0 µA at NEF 4; 1.2 µV needs 15.3 and 59.9 µA.
  Intan at f_H 7.5 kHz draws ≈ 57 µA [ours from 7.6 µA/kHz]; an NEF of 7.8 would follow **only if** its 2.4 µV were over
  such a band, which the sheet does not say (not printed as Intan's NEF).
- High-pass gain on the field band: |H| = f/√(f² + f_L²) (to be printed at 1 and 10 Hz for every corner).

**Pilot (`pilots/pilot_main.out`, seeds 1–3; never printed as results).** Module-range hits at the shared threshold (the
reference's), difference from the no-jump reference per seed; clipped share; other detections:
| plan | seed 1 | seed 2 | seed 3 | clipped % | other /s (own thr.) |
|---|---|---|---|---|---|
| reference (no jumps, AC 0.1 Hz): hits | .787 | .880 | .775 | 0 | 0.0–0.1 |
| AC 0.1 Hz | −.162 | −.533 | −.482 | 18.8 / 59.7 / 61.0 | 0.6 / 200 / 194 (own threshold 56, 0, 0 µV) |
| AC 0.1 Hz + reset | −.001 | −.002 | .000 | 0 | 0.4–0.6 |
| AC 1 Hz | −.062 | −.082 | −.076 | 7.9 / 9.4 / 7.9 | 0.5–0.7 |
| AC 10 Hz | −.012 | −.009 | −.014 | 0.8 / 0.9 / 0.8 | 0.5 |
| AC 300 Hz | −.149 | −.127 | −.070 | ≈ 0.03 | 1.1–1.6 |
| AC 0.1 Hz, gain turned down (±50 mV) | −.010 | −.002 | −.001 | 0.6 / 0 / 0 | 0.5–0.8 |
| DC ±200 mV, 16 bits (step 6.1 µV) | −.003 | −.002 | −.001 | 0 | 0.7–0.8 |
| DC ±400 mV, 16 bits (step 12.2 µV) | +.004 | .000 | +.002 | 0 | 0.7–0.8 (own thr. +3 to +4 %) |
| DC ±200 mV, 12 bits (step 97.7 µV) | +.011 | −.020 | +.044 | 0 | 83 / 106 / 65 (shared: 52 / 43 / 23) |
| DC ±200 mV, 20 bits | −.002 | −.003 | −.001 | 0 | 0.7–0.8 |
| DC at the AC gain (±6.4 mV) | all spikes lost | | | 100 | — |
Recovery rule against the simulation, every jump not cut short by the next one (f_L 1 and 10 Hz, 24 events): within 1.5 %
(largest gap 269.7 against 265.7 ms). At 0.1 Hz most recoveries are cut short by the next jump (censored; reported as such).
The pilots import `world.py` (N8) and `circuits.py` (N6), copied byte for byte beside them from `public/learn-code/` (not
duplicated in this folder). Cost: 12.5 processor seconds for three seeds, about 18 chains each; memory below 400 MB (one N8 world).

What came out otherwise (said on the page): the AC 300 Hz corner lost 0.07–0.15 of hits with almost no clipping — the
first-order high-pass in front of the detector's own 300 Hz band reshapes the trough (cause **untested**; the finals carry a
no-jump AC 300 Hz control); the 12-bit DC plan *gains* hits at its own threshold because the threshold sank (the shrunken
MAD), with tens of false detections per second; turning the gain down is as good as the reset in this world.

---

## 6. The experiment, fixed beforehand (finals not run; the reviewer re-checks first)
**Seeds.** Pilots on 1–3. Finals on worlds 3801–3810 (offset seeds 10 000 + world). `finals.py` checksum written here
before running.
**Arms** (same ten worlds): reference (no jumps, AC 0.1 Hz); AC f_L ∈ {0.1, 1, 10, 300 Hz} × reset {off, on}; AC 0.1 Hz with
the span turned out to ±20, ±50, ±100 mV (16 bits; a list for "turn the gain down", so its best point is not at an edge);
control: AC 300 Hz with no jumps; DC ±200 mV × {12, 14, 16, 20 bits}; DC ±100 and ±400 mV at 16 bits; DC at the AC gain.
Jump rate: 1, 4 and 10 jumps per 10 s for AC 0.1 Hz and 1 Hz (with and without reset). Jump size (round 37): AC 0.1 Hz
and 1 Hz with all four jumps fixed at 10 mV and at 50 mV (signs as drawn), with and without reset. Delayed reset (round 37,
optional, taken): AC 0.1 Hz and 1 Hz, trigger 10 ms after the first clipped sample. 300 Hz template check (round 37):
N3's template at widths 0.35, 0.6, 0.9 (trough-to-peak 0.330, 0.565, 0.848 ms) through the reference chain and through
the 300 Hz first-order high-pass, then the detector band: trough depth ratio; the 300 Hz arm also at its own threshold, and
its hit loss by cell width. Bench condition: N8's `saline=True`
(no hash), noise-only floors in 300–6000 Hz for DC ±200 mV at 14, 16, 20 bits and for AC ±6.4 mV at 16 bits.
**Scores.** Hits per cell (own and shared threshold; module range and extension, cells counted), other detections per s,
own threshold (µV), clipped share, blind seconds per jump (simulated, censored marked) against the recovery rule, floors.
Paired differences per world against the reference; 95 % t interval over 10 worlds (explained at first use, linked as in
N8); every world printed; medians beside means.
**Success lines** (a failed line is printed as failed on the page, in the answer, closing table and Readiness):
- L1 AC 0.1 Hz, 4 jumps: shared-threshold module hits − reference ≤ −0.10, interval below 0.
- L2 reset at every corner: |mean difference| ≤ 0.01 (module range, shared threshold).
- L3 recovery rule: every uncensored jump at f_L 1 and 10 Hz within 3 % of the simulated blind time.
- L4 blind share per world at AC 1 Hz predicted by summing the rule over jumps within 10 % (non-overlapping jumps).
- L5 DC ±200 mV, 16 bits: |difference| ≤ 0.02 in tissue (the bits rule says 14.9 bits are needed).
- L6 the bits rule at its boundary: DC ±200 mV at 14 bits (step 24.4 µV ≈ 1.9 × floor) own threshold more than 10 % off the
  reference; at 16 bits within 6 % (N8's L9 lines applied through the gain).
- L7 12 bits: other detections ≥ 10 × the reference.
- L8 turn the gain down, ±50 mV: clipped share ≤ 1 % and |difference| ≤ 0.02.
- L9 control: AC 300 Hz without jumps loses ≥ 0.03 against the reference (the 300 Hz loss is the filter, not the jumps); if
  it fails, the page says the cause is unexplained.
- L10 bench: DC ±200 mV at 16 bits raises the noise-only floor in band by ≥ 5 % over 20 bits; in tissue by < 1 %.
- L12 jump size: AC 0.1 Hz loss at 50 mV jumps larger than at 10 mV (means); reset within 0.01 at both.
- L13 cause of the 300 Hz loss (may be named only if it passes): the template check's trough loss is larger for broader
  cells, and the per-width hit loss of the AC 300 Hz no-jump control has the same order (broad > narrow).
- L11 jump rate: AC 0.1 Hz loss grows with the rate (1 < 4 < 10 jumps, means), reset stays within 0.01 at every rate.
**What could come out otherwise:** L1 depends on the jump rate and sizes ([choice]); L6's 14-bit line sits near N8's −13.6 %
at a ratio of 2; L9 may show the loss is partly the jumps; L10's 5 % is our prediction from N8's √(σ² + s·V_LSB²/12): a 6.1 µV step against a
2.5 µV floor gives +22 % with the whole quantization noise in band and about +9 % with the share s ≈ 0.38 of
300–6000 Hz in 0–15 kHz; in tissue (12.9 µV) +0.35 %. If the bench rise is this small, the page says the bits rule is
cautious there (the step exceeds the floor, the floor hardly moves) and looks at the threshold instead (N8's shrunken MAD).
**Budget.** 10 processor minutes, ask at 8 (estimate 2–3 minutes: ten worlds × about 40 chains, 4 s per world-chain set in the
pilot). Before the finals each arm's list is printed (corners 0.1–300 Hz, spans ±20–100 mV, bits 12–20) and the arm the
conclusion beats is checked not to sit at an edge.

---

## 7. World: the saffron on the spice scale (proposed; checked)
A spice seller weighs a pinch of saffron (about 0.15 g) in a brass bowl (about 450 g) [all numbers invented]. The fine scale
(range 50 g, steps of 0.001 g) shows OVERLOAD with the bowl on it — too much gain before the offset is removed. The market
scale (range 5 kg, steps of 1 g) holds the bowl and cannot see the pinch — too little gain for its steps. **Tare**: put the
bowl on, press tare, and the fine scale reads from the bowl's weight — the offset removed before the gain. Its **auto-zero**
creeps back to zero on its own (a slow corner): a slow trickle of saffron is zeroed away as it falls, and when a customer
knocks the bowl and it shifts 40 g on the pan the fine scale shows OVERLOAD until the auto-zero has crept back — longer the
slower it creeps; pressing tare at once is the reset. A breeze over the stall makes the last digit dance: more digits do not
weigh the pinch better. And one display, switched between four scales by a knob: read too soon after turning it, the number
still holds part of the previous scale's weight. **Where it stops:** a scale has no gain stage and no frequencies; current
noise and the electrode's share have no counterpart; the page says so once.
Checked against every world in neuro-terms.md (rows 1–30) and src/learn: no saffron, spice stall or tare anywhere; "kitchen
scale" once in a meta-learning practice (a hen weighed); no jar, soup, salt, thermometer, clock, ruler or water. Not N6's jar
(no thermometer, no share), not N14's salt (no tasting), not N8's clock (no camera; the display-switching is a reading too
soon, not a sampled still).

## 8. Drawings (each a labelled drawing of the thing, at its place, walked through by its labels)
- **D0 the world**: stall, bowl on the fine scale with OVERLOAD, the market scale with "450 g", tare button, auto-zero arrow,
  one display with a four-way knob.
- **D1 the chain as an object**: electrode in tissue (link to N6's drawing style) → differential input pair with + and −
  (reference electrode) → first stage G₁ with coupling capacitor and feedback element (f_L) → band filter (f_H) → G₂ → 32-way
  multiplexer → hold capacitor → converter (B bits, span) → numbers; sizes under each block (µV, mV, V) [source/choice/ours
  marked].
- **D2 the waveform ladder** (the catalogue's visual): the same 40 ms at five points (electrode, after coupling, after G₁,
  at the converter, the numbers), each on its own scale with its clip lines; a jump arriving at 10 ms; clipping marked.
- **D3 differential input**: V_diff and V_cm arrows on the two inputs; G_D and G_CM paths; the unequal pair's two dividers
  (N6's drawing reused by link, not redrawn); what is left per volt.
- **D4 noise referred to the input**: three squares (first stage, second stage ÷ G₁, converter ÷ G₁G₂) at G₁ = 2, 20, 192.
- **D5 densities**: e_n(f) for the three amplifiers, i_n·|Z_e ∥ Z_in| for four electrodes, log–log, 1–10 kHz; bands shaded.
- **D6 the gain window**: log gain axis; headroom line (falls with the largest excursion), step line (rises with fewer bits);
  window shaded for 12, 16, 20 bits; AC (±5 mV) and DC (±100 mV, ±0.4 V) cases; floor in tissue and on the bench.
- **D7 the coupling circuit and its step**: C_in, C_f, feedback element, gain C_in/C_f; below, a 30 mV jump at three corners
  with the clip line, the blind time and the reset's 0.33 ms.
- **D8 finals**: hits difference per plan with 95 % t intervals, every world as a dot; blind seconds per jump against the
  rule (diagonal), censored jumps hollow.
- **D9 the multiplexer**: switch timing, settling exponential on the hold node, the sampling instant, the neighbour's share
  left; one 0.952 µs slot.
- **D10 noise against current** (in section 6): σ against I at NEF 2.02 and 4 (lines), Intan's 57 µA marked only as a current.

## 9. Labs (each one question, few controls, built from the same data as the section beside it)
- **Lab A — Where does the waveform break?** (section 8; the ladder D2 live). Controls: first-stage gain G₁ (log, 1–1000),
  f_L (0.1–300 Hz), jump size (0–100 mV), reset on/off. Readouts: input-referred noise (4.1), the window check (clips? step
  above floor?), blind time by the rule. Precomputed traces from `frontend.py` on world 1 (check_claims compares).
- **Lab B — How long must the converter wait?** (section 11). Controls: settle time in units of τ (2–12), neighbour's size
  (spike 200 µV … full scale 6.39 mV). Readouts: crosstalk (dB), ghost size against the floor.
- **Lab C — Which datasheet number limits you?** (section 5). Controls: electrode (10 kΩ, 67 kΩ, 1.2 MΩ, 5 MΩ), amplifier (three
  types), band (spike, field). Readout: N6-style squares (voltage noise, current noise, electrode thermal, hash) and the
  datasheet voltage rival beside the total.

## 10. Practice (answers not in the body; every hint run once; scanned at stage 2 against page, outputs and lab states)
1. (warm-up) The fine scale's auto-zero halves the remaining error every 3 s; the bowl is knocked 40 g heavier and OVERLOAD
   shows above 50 g of error: how long is the scale blind? (world only; no volts)
2. (core) First stage 3 µV r.m.s., second stage 45 µV, total gain 400: the smallest G₁ for which the first stage alone is
   within 2 %. Then the input-referred noise at G₁ = 4.
3. (core) A 14-bit converter over ±1.5 V; floor 8 µV; electrode offsets to ±80 mV: can a DC-coupled chain meet the bits rule?
   Which gain, and what is left of the window?
4. (core) An amplifier with 40 fA/√Hz flat current noise and 15 nV/√Hz voltage noise on a 3 MΩ resistance-like electrode,
   700–7000 Hz: which term wins, by how much, and what does the voltage figure alone claim?
5. (core) f_L = 0.5 Hz, span ±5 mV at the electrode, a 120 mV jump: blind time by the recovery rule; with a reset at
   f_H = 5 kHz.
6. (core) 64 channels at 20 kS/s through one converter, τ_mux = 45 ns: crosstalk in dB; is a 4 mV neighbour's ghost below a
   9 µV floor?
7. (main, the catalogue's practice) Three hypothetical datasheets (invented; voltage and current noise, bias current, gain,
   span, bits, f_L range, CMRR, current): choose and justify a front end for (a) a 1.5 MΩ microwire in tissue, (b) a bench
   test in salt water, (c) scalp electrodes; budget table with floor, gain window, blind time, crosstalk.
8. (code) Raise the jump rate to 20 per 10 s in `finals.py`; predict the AC 1 Hz blind share with the rule, then run.
9. (deeper) An amplifier: 3.1 µV r.m.s. over a one-pole 10 kHz band at 6 µA: its NEF; the current for 1.5 µV at the same NEF.

## 11. Symbols and words (proposed in neuro-terms.md, "Proposed by row 38")
Taken over: V_diff, V_cm, Z_e, Z_in, β, σ_tot, σ_amp, the band, the floor, an unequal pair, ΔZ (N6); V_LSB, B, V_span, f_s,
clipped, the shrunken MAD, the step-below-floor rule, the shared threshold / its own threshold (N8); f_c (round 11), causal
(N7); the hash, A, λ (N3); the markers incl. [source: datasheet] with typical/guaranteed and conditions; dish / animal /
person; the no-model rival.
New: **G₁, G₂, G_D, G_CM** (gain, V/V, always subscripted; bare G stays N19's shared gain); **CMRR** (words + dB);
**f_L, f_H** (the amplifier's high-pass and low-pass corners, the datasheet's names; each an f_c with its order stated);
**τ_L** = 1/(2π f_L); **V_lim** (the input-referred clip level, = V_span/2 at the converter or the amplifier's own swing ÷ gain,
whichever is smaller); **V_conv** (converter full scale at its own input); **ΔV_out** (output just after a jump);
**t_blind**; **e_n, i_n** (voltage and current noise densities, nV/√Hz, fA/√Hz, datasheet names); **e_w, f_fl** (white level and
1/f corner; not f_k: k is N1's); **τ_mux**, **t_s** (settle time constant, settle time); **NEF**, **I_tot**; **q_e** (electron
charge; q is N15's). Words: **remove the offset first** (AC-coupled plan), **convert the offset** (DC-coupled plan), **the
reset** (Intan's "fast settle" given once), **blind time**, **the gain window**, rivals **the first stage alone**, **the
datasheet voltage figure alone**, **more gain**, **turn the gain down**, **the bits rule**, **the recovery rule**.

## 12. Prerequisites and links
Prerequisites (catalogue, exact titles): **Electrode-Tissue Interfaces, Impedance and Electrochemistry**; **Sampling, Aliasing
and Quantization in Neural Recordings**. Suggest to the coordinator adding **Physical Units and Circuit Foundations for Neural
Engineering** (share, floor, unequal pair are used throughout; it is a prerequisite of row 36, so the chain is already
transitive) — optional. Links at first use: N6, N7 (*Signals and Systems for Neuroengineering*), N3, N4. Links out (planned
pages marked "(planned)"): *Neural Recording Noise, Referencing, Grounding and Interference*; *Embedded Processing, FPGA
Pipelines and Real-Time Neural Firmware*; *Wireless Neural Telemetry, Power Budgets and Thermal Constraints*; the stimulation
row; *EEG, Event-Related Potentials and MEG Measurement*.

## 13. Programs (stage 2, `public/learn-code/neuro-frontend/`)
Scratch: `frontend.py` (the chain: coupling high-pass with reset, gain, clip, N8's record; input-referring; the window),
`budget.py` (exact tables of sections 4–7 and 11: two stages, bits rule, current noise with N6's `circuits.py`, 1/f,
crosstalk, NEF), `finals.py`, copies `world.py` (N8) and `circuits.py` (N6) with byte-equality tests, `check_claims.py`.
Library route: `scipy.signal.butter`/`lfilter`/`lfilter_zi` for the coupling filter (and its reset by segment restarts),
`scipy.integrate.quad` for one noise integral against our log grid, `numpy` for the rest; costs and limits stated.

## 14. Neighbouring designs read
N6's page (all) and `circuits.py`; N8's research.md, `world.py` and terms block; N7's terms block; row 36's pilot headers
(`scratchpad/n36/p1_fit.py`: N6's electrode, R_dc as offset per pA — overlap noted in section 3); rows 31–37 have no
research.md yet; I will read 36 and 37 when they appear and adjust section 3.

## 15. Claim ledger
| Claim | Source | How read |
|---|---|---|
| A_D 192 V/V (45.7 dB) in midband, "yields an ADC step size (VLSB) of 0.195 µV, referred to the electrode"; A₀ = 0 V/V "Complete DC rejection"; f_L 0.02–1000 Hz, "1-pole roll-off below fL", registers 0.1–500 Hz; f_H 10 Hz–20 kHz, third-order Butterworth | Intan RHD2000 datasheet (intantech.com/files/Intan_RHD2000_series_datasheet.pdf, served 27 Dec), p. 6 | page image |
| ±5.0 mV AC input range; ±0.4 V allowable DC offset; CMRR 82 dB typical (50/60 Hz and 1 kHz); crosstalk −68 dB "Typical; measured between adjacent amplifiers on chip", 0.1 Hz–10 kHz; I_b < 20 pA (−0.2 to +0.2 V); C_in 12 pF; v_ni 2.4 µV r.m.s. typical, "Varies slightly (< 15%) with amplifier bandwidth"; f_MUX 1.05 MHz, "32 amplifiers can be sampled up to 30 kSamples/s each" | same, p. 7 | page image |
| "Each amplifier consumes power in proportion to its upper cutoff frequency … approximately 7.6 µA/kHz per amplifier" | same, p. 22 | page image |
| fast settle: "recommended duration … 2.5/fH … if fH is set to 10 kHz then … 250 μs" | same, p. 24 | page image |
| "Internal capacitors reject DC offset voltages at the input electrodes" | same, p. 1 | text |
| DSP offset removal: single-pole IIR high-pass on each sampled channel | same, pp. 32–33 | text |
| INA128, chip site origin SHE (the FRE origin prints 7 / 6.9 / 6.9 nV/√Hz and 0.17 pA/√Hz at 1 kHz; SHE used throughout, said on the page): e_N 10 / 8 / 8 nV/√Hz at 10 Hz / 100 Hz / 1 kHz (G = 1000, R_S = 0); i_n 0.9 pA/√Hz at 10 Hz, 0.3 at 1 kHz; I_B ±2 nA typical | TI INA128/INA129 datasheet SBOS051G (ti.com, served 27 Dec), p. 6 | page image |
| INA333: e_NI 50 nV/√Hz at 10 Hz, 100 Hz, 1 kHz (G = 100); 1 µVpp 0.1–10 Hz; i_N 100 fA/√Hz at 10 Hz; I_B ±70 pA typical; CMR 100 dB min at G ≥ 10; "zero-drift" (p. 1) | TI INA333 datasheet SBOS445C (ti.com, served 27 Dec), p. 5 | page image |
| NEF eq. 1 with the π/2 noise bandwidth; "many authors have neglected the π/2 term … reducing their reported NEF by 20%"; differential pair NEF 2.02 for κ = 0.7; NEF does not consider flicker noise | Hall, Makinwa & Jang 2023, IEEE Solid-State Circuits Magazine 15(2):28–33, author lab copy at bioee.ucsd.edu (served) | text, pp. 29–30, 32 |
| target specs: input-referred noise < 10 µV r.m.s., electrode offset tolerance > ±50 mV, CMRR > 80 dB, input impedance > 100 MΩ, power < 50 µW per channel; AC-coupled gain C_in/C_f; "input capacitors in the range of tens pF are required to obtain a high-pass pole around 1 Hz with a gain of 40 dB"; mux crosstalk; chopping against 1/f | Chen et al. 2022, *Recent Trends and Future Prospects of Neural Recording Circuits and Systems: A Tutorial Brief*, arXiv:2205.13812 (accepted IEEE TCAS-II) | text, pp. 1–3 |
| electrode offset "can reach the levels of up to 100 mV"; DC-coupled: "limited gain … very high resolution of ADC"; "any DC offset from the electrode can make the amplifier saturated"; sub-Hz corners need large components | Zhou et al. 2023, *A Review on Direct Digital Conversion Techniques for Biomedical Signal Acquisition*, Electronics 12(12):2676 (mdpi.com, served) | text, §1–2 |
| everything simulated or computed | ours | [ours] |

## Source log (refusals and failures; not named on the page)
- One journal paper (2003): an archive copy answered 403; named nowhere; no other copy opened.
- AD620 datasheet (analog.com): no answer for 30 s (unavailable); not retried; INA128 used instead.
- arXiv:2205.13812 PDF and the three datasheets were read as text extracted from the served PDF (PyMuPDF); tables checked on
  page images rendered from the same file.

---

## 16. Open questions for the design reviewer
1. Symbol for gain: G with subscripts (bare G is N19's shared gain) or the datasheet's A_D (bare A is N3's spike peak)?
2. Row 36 overlap: who states "bias current × electrode DC resistance = offset"? Proposal: row 36 owns it, this page links.
3. The offset world (V₀ 100 mV, four 5–50 mV jumps per 10 s) is a [choice] with no source for jump sizes or rates: the page
   reports blind time per jump (world-free, by the rule) first and the hits as one world's consequence, with the rate varied.
4. Is the clipping-triggered reset a fair stand-in for the datasheet's user-triggered fast settle? The page says the trigger
   is ours.
5. The "CMOS input" arm assumes 24 nV/√Hz white (what 2.4 µV over 10 kHz would be) and a shot bound from the bias limit;
   both [choice]/[ours, assumption]. Keep, or show only the two real datasheets?

---

## Response to design review (round 37)

Rulings taken: gain G₁, G₂, G_D, G_CM always subscripted (A_D quoted once as the datasheet's name); row 38 owns bias current
and every offset budget and links to row 36 for R_dc; Physical Units and Circuit Foundations is now a catalogue
prerequisite (coordinator).

1. **Opening question.** §1 now says the jumps are an invented [choice] of 5–50 mV and that no source we read gives jump
   sizes or rates. The page leads with blind time per jump (the recovery rule, world-free) and reports hits as one world's
   consequence.
2. **Offset budget.** New derivation 4.3b (V_off = I_b R_dc, R_dc from row 36 as a range whose lower end is a lowest-frequency
   reading: 1.2 MΩ to 1 GΩ). Section 5's table and Lab C carry one offset line per input type × electrode: INA128 ±2 nA typical
   (SHE die) → 2.4 mV to 2 V; INA333 ±70 pA typical (±200 pA max) → 84 µV to 70 mV (0.24 to 200 mV at the maximum); Intan
   < 20 pA → 24 µV to 20 mV, printed with its condition: < 20 pA only for inputs within ±0.2 V, < 500 pA to ±0.3 V, < 20 nA to
   ±0.4 V, typical or guaranteed not stated (p. 7, page image). The page says that the offset decides against the INA128 on a
   microwire before its current noise does. The offset world reaches V₀ + 75 mV = 175 mV, near the ±0.2 V edge of that bound:
   said beside the world.
3. **Jump sizes.** Fixed 10 mV and 50 mV runs (AC 0.1 and 1 Hz, with and without reset) added to section 6 with line L12.
4. **The reset.** Named "reset on the first clipped sample (our trigger; the datasheet leaves the trigger to the user)" and
   called the best case of a reset wherever compared. Optional arm taken: the same reset triggered 10 ms late.
5. **CMOS arm.** The assumed 24 nV/√Hz white density is withdrawn (Intan's 2.4 µV "varies slightly (< 15%) with amplifier
   bandwidth", which a white density would not). An Intan-like input appears only as "2.4 µV r.m.s. as printed, band and
   spectrum unstated" plus the shot-noise current bound √(2 q_e I_b), labelled an assumption and valid only within ±0.2 V.
6. **Input impedance.** Each sheet's own: Intan 12 pF (p. 7), INA128 100 GΩ ∥ 9 pF common-mode (p. 4), INA333 100 GΩ ∥ 3 pF (p. 5).
7. **300 Hz loss.** A shipped deterministic template check (section 6, line L13) plus the 300 Hz arm at its own threshold and
   by cell width. Until L13 passes, the page writes "cause untested".
8. **Sources.** (a) The refused paper is anonymised in the source log. (b) §4.6 now cites Chen et al. 2022 (p. 2) for the
   pseudo-resistors in the feedback path and Zhou et al. 2023 (§2) for their 0.1× to 10× variation; "nonlinear" is removed.
   D7's gain C_in/C_f is Chen et al.'s text (p. 2). (c) INA128 values are the SHE chip-site origin, said where used, with the
   FRE values in the ledger; Intan pp. 22 and 24 re-checked on page images, ledger marked.

## Finals frozen (27 Dec 2026, before the run)

Timing on world 3801 (one of the final worlds) exposed two program faults, fixed before the run; no setting, seed or line
was changed: (1) `world.near`, copied from N8, raises an error when a trace yields exactly one detection; finals.py uses the
same lookup with safe indices; (2) the DC chain's causal low-pass started from zero and rang on the 100 mV standing offset,
which raised the noise-only floors to 164 µV; `frontend.record_dc` now starts it settled (0.1 s of the first value in front,
dropped). The timing run's line values on world 3801 (said on the page as seen before the run): L2 failed through the 300 Hz
reset arm (−0.107, the filter loss of L9), L10 failed with the saline floor *falling* at 16 bits (−32 %), L13 failed (narrow
cells lost more than broad). 9.8 processor seconds per world.

SHA-256 of the programs as run (public/learn-code/neuro-frontend/):
```
a4de3df873a83d364ed0f4469d8924391e1870cea26960a0f43a27f9a001acff *finals.py
521926807363e2203fc0c37ad9518549d7bfa270d095a010d1c03f345cb7d561 *frontend.py
b0912d4d831648b771352203734ee44948765f69499706eb2dab2ade2745345e *world.py
4841b1f3105931d4d493a7b916102809b61a68516c2e5b4eb0bf0af9822d5031 *circuits.py
497002a25963f68b1655d06a8bfbf852c40a0882971539a829e7ad067b1e834a *budget.py
```
Processor time so far: pilots 12.5 s, exact pilot 0.02 s, two timing runs 20.3 s.

## Finals (run 27 Dec 2026, worlds 3801–3810, once; 95.5 s of processor time)

Output verbatim in `public/learn-code/neuro-frontend/finals.txt`; all digits in `finals.json`. Ten lines passed, three
failed (printed as failed on the page in section 9, the answer table and Readiness):
- **L2 failed** only through the 300 Hz reset arm (−0.154): the 300 Hz loss is the filter (L9: −0.153 without jumps), which
  a reset cannot repair. The resets at 0.1, 1 and 10 Hz: −0.0006, −0.0005, −0.0035.
- **L3 failed**: 5 of 73 uncensored jumps at 1 and 10 Hz more than 3 % off the recovery rule (largest 18.2 %, median about
  0.1 %). Not tested why; the page says so (the world's slow artifacts ride on the tail, a guess marked untested).
- **L10 failed**: on the bench the 16-bit step over ±200 mV made the floor *fall* by 31.9 % (at 14 bits to 0), not rise;
  in tissue +0.51 %.
- Passed: L1 −0.423 [−0.496, −0.350]; L4 largest gap 2.7 %; L5 +0.0002; L6 14 bits +10.9 %, 16 bits +1.3 %; L7 40.9 against
  0.04 per s; L8 clipped 0.24 %, −0.0024; L9 −0.153; L11 1/4/10 jumps −0.124/−0.423/−0.488, resets within 0.01; L12 10/50 mV
  −0.162/−0.395; L13 trough kept 0.849/0.797/0.759 at trough-to-peak 0.329/0.567/0.846 ms, hit loss narrow −0.065, broad
  −0.165: the cause (the 300 Hz high-pass takes trough depth, more from broad spikes) is named on the page.

Seen after the final runs and marked as such where used: one 0.1 Hz jump not cut short stayed clipped 1.19 s where the
rule gives 0.04 s (output just after the jump 6.6 mV, barely above the 6.4 mV limit).

Practice answers: `public/learn-code/neuro-frontend/practice.py`, output `practice.stdout.txt`, linked only from the
solutions (closure round 1, coordinator's ruling). Practice 3 now uses ±60 mV and a 7 µV floor (14.07 bits, gain 25,
step 7.32 µV), because its old answer was printed in section 7.

Seen after the final runs (closure round 1): L10's bench shrink holds only because 100 mV is exactly 16 384 codes of
6.1035 µV, so the noiseless bench sat on a code centre. `bench_check.py` (about 4 s): world 3801 at 16 bits, offset
+0, +¼ and +½ step: 0.751, 1.462, 2.096 µV (3802: 0.750, 1.462, 2.101); 20 bits 1.098–1.099 µV in every position.
The page says so in section 9 and rewords the opening, the answer row and Readiness; L10 stays failed. The 300 Hz
arm at its own threshold (module_own −0.073 [−0.090, −0.057]; −0.069 with no jumps) is now printed in section 9.

## Drawing plan (full pass, Dec 2026)

| object or process | views it needs | drawing now | added in this pass |
|---|---|---|---|
| the spice stall (analogy) | comparison | WorldFigure | none |
| the device the chain lives in: implanted animal, headstage, chip, amplifiers, multiplexer, converter, cable | system in context, zoom levels, thing itself | none | **DeviceFigure**: Rodent (rat) with headcap and a plugged Headstage and cable → the headstage enlarged (electrode connector, amplifier chip, cable connector) → inside the chip: four of 32 amplifiers, a SelectorSwitch multiplexer, one ADC, numbers out |
| the chain stage by stage | map of relations (circuit symbols), flow | ChainFigure | none (now reached from the device) |
| the waveform ladder | timeline **[model]** | LadderFigure, LadderLab | none |
| differential input, CMRR | thing itself (amplifier symbol) | DiffFigure | none |
| noise by stage, densities, NEF, gain window | **[maths/data]** | StagesFigure, DensityFigure, NefFigure, WindowFigure, BudgetLab | none |
| the coupling amplifier and its pseudo-resistor | thing itself (circuit) | CouplingFigure | none |
| finals, recovery rule, multiplexer settling | **[data]** | FinalsFigure, RuleFigure, MuxFigure, SettleLab | none |

Sources in this pass (29 Dec 2026): the AD620 datasheet (Rev. H) page 1 was read in Chrome's PDF viewer: its 100 dB
minimum CMRR at G = 10 now stands in section 3 (10 µV per volt [ours], eight times less than the chip's 82 dB, the
electrode column unchanged), its 9 nV/√Hz and 0.28 µV p-p in section 5; its tables are unread and the page says
so. The anonymised 2003 journal paper of the old record cannot be named from the record and supports nothing on the
page. Every "[source: datasheet …]" now names the datasheet (Intan RHD2000, INA128, INA333) and links to an anchored
reference entry.
