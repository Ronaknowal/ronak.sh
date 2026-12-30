# Physical Units and Circuit Foundations for Neural Engineering: research and design (stage 1)

Row N6 of the Neural Engineering & Computational Neuroscience batch. Topic id
`physical-units-and-circuit-foundations-for-neural-engineering`, checked in
`src/learn/data/generated/navigation.js`: title "Physical Units and Circuit Foundations
for Neural Engineering", category and track `computational-neuroscience`, section
"Circuits, Signals & Sampling", order 435, level foundation, status planned,
`prerequisiteIds` `["neural-engineering-from-biological-questions-to-engineered-systems"]`.
No blueprint file and no topic note exist for this id. Written 26 December 2026.

**Two authors.** The first author wrote a full draft of this file and five pilots, then was
lost to a network outage while reconciling vocabulary. The second author (this version) took
over, re-opened every source, re-ran the arithmetic independently (`p6.py`, `p7.py`) and
rewrote the design. What changed, so that a reviewer of the first draft knows where to look:

| Changed | First draft | This version | Why |
|---|---|---|---|
| World | roof-top beehives, a scale under one foot | **a thermometer taped to the outside of a jar** | the hive's share is two supports side by side, not two things in a row; and bees are already a world of the Meta module (honey cellar) and a practice item of the RL module (beehive scale) |
| The 1 kHz rival's verdicts | the rule was scored **without** the hash while the full sum had it | every arm is printed bare **and** with the same amplifier and hash terms | "the rule accepts an impossible claim" was true only of the bare rule; with the hash given, the rule and the full sum agree on that claim |
| "The rule is too small below 300 Hz" | stated for every electrode | true for every electrode **with a leak** (1.7× to 2.2×) and for no-leak electrodes up to `n` = 0.95; **false at the ideal-capacitor corner**, where the rule is 4.9× too large | the first grid stopped at `n` = 0.95 although the source's range runs to 1 |
| The share in the budget | left out of the sum | in the sum: signal, hash and thermal noise are divided alike, only the amplifier's term is not | derivation 4.8 |
| "It takes away very little" | stated in general | 0.5 % for a 67 kΩ site, 8 % for 1.2 MΩ, **27 % for 5 MΩ** | recomputed |
| A fourth rival | — | **peak ÷ hash**, no instrument at all | it lands within 4 % to 17 % of the full sum on all three tissue claims |
| A repaired rule | — | `sqrt(k_B T_K / C_e)`, one number at 1 kHz used properly | notes of the batch: say the finding as one line and score it |
| Divider loss at 10 Hz | "4.3 %" in the answer, 5.30 % in the table | 5.30 % (no leak), 3.05 % (100 MΩ leak) | the two places disagreed |
| Vocabulary | written against an empty `neuro-terms.md` | reconciled with rounds 1 and 2 and with N1, N2, N3, N5 (section 13) | the task the first author was on |

Stage 2 names, all checked free today: short `neurocircuits`, port **7685**, build folder
`dist-neurocircuits`, page `src/learn/data/topics/neuro-circuits.jsx`, labs
`src/learn/components/lesson-labs/NeuroCircuitsFigures.jsx` (+ `neuro-circuits.css`),
programs `public/learn-code/neuro-circuits/`, CSS prefix `ncx-`. Nothing listens on 7685.

Pilot code and saved sources: `<scratchpad>/neurocircuits/` — first author: `p1.py` to
`p5.py`, text extractions and page images of six documents under `papers/`; second author:
`p6.py`, `p7.py`, `render.py` and their outputs `p6.out`, `p7.out`. Python 3.12, NumPy,
one thread through `small.sh`.

**Every number marked "pilot" is design evidence and goes on no page as our result.**
Nothing is built. Provenance on the page uses the module's three markers (round 1):
**[source]** a number from a paper, datasheet or guideline with its conditions, **[choice]**
a number this page picks and says it picks, **[ours]** arithmetic or computation of ours. No
sentence mixes them. The module rule for this page: **a standard or guideline, a datasheet,
a published measurement and a computation of ours are always labelled apart**, and nothing
here is a claim about a clinical outcome, a device's safety or a patient's experience.
To keep them apart inside [source], this row takes N4's proposed sub-markers and adds one:
**[source: limit]** a number a standard or guideline sets (the ambulatory-EEG requirements),
**[source: measured]** a number somebody measured (the flexible array's impedances and
spikes), **[source: model]** a number from somebody else's simulation (the 18 µm fall-off;
N3's hash), **[source: datasheet]** a manufacturer's typical or guaranteed figure (new,
proposed by this row), and round 3's **[source, assumed there]**. Section 3.2's table
writes plain [source] for brevity; the page prints the sub-marker on every row, as listed
in the "kind of each source" list of section 14.

---

## 0. Processor time, read first

Budget: **18 processor minutes for design and lesson together.**

| Step | Processor seconds |
|---|---|
| First author, all steps (their table) | ~75 |
| `render.py` (two page images) | ~2 |
| `p6.py`, run once, and once more inside `p7.py` to time it (`time.process_time`) | 2 × 100.9 |
| `p7.py`, its own part | 20.3 |
| **Total design** | **~300 s = 5.0 minutes** |

`p6.py` cost five times what I expected: it integrates on 200 001 points about a thousand
times. **Stage 2 is planned at ≤ 6 processor minutes** and its programs therefore use the
closed form where one exists and 20 001-point grids elsewhere; one full run is timed before
anything else is run (target ≤ 40 s). **The line to stop and ask is 14.4 minutes (80 %).**
The cut written down beforehand: drop Lab C (the jar) first and fold it into a drawing;
then drop the `R_s` axis from the shipped grid.

Peak memory is a few tens of MB; everything belongs in `small.sh`. Waiting for a slot took
two to three minutes per call today: stage 2 should make few, complete calls.

This lesson is arithmetic. There are no seeds and no stochastic arms. Section 7 fixes the
**parameter grid** and the **success lines** instead, before any page number is read.

---

## 1. The reader's question and its answer

### The question

Given: *before any biology, a neural engineer does arithmetic. How large is the signal, how
large is the noise, and what does the electrode itself add? Work out whether a given
recording could have seen what someone claims it saw.*

Improved in two places:

- **"What does the electrode add"** hides two sums. The electrode *adds* thermal noise and
  it *takes away* a share of everything that comes from the tissue. The page keeps them
  apart.
- **"Could have seen"** needs a convention. This page uses the one a source defines: the
  **peak** voltage of the spike over the **rms** voltage of the floor, in a named band
  (Marblestone et al. define their ratio as peak over "voltage fluctuation floor"; Kleinfeld's
  notes call five times the rms an "eye-ball" ratio of 1). A claim that does not say peak or
  peak-to-peak, rms or peak-to-peak, is about six times wide, and the page shows a published
  sentence of that kind.

**Question on the page.** Someone shows you a recording and tells you what is in it. Before
any biology: how large is the signal, how large is the floor it stands on, and what does the
electrode add to one and take from the other? Do the arithmetic that decides whether that
recording could have seen what it is said to show, and say which number the claim still
owes you.

### The answer in plain words

1. Four numbers decide it, each with its unit: the spike's peak in µV, the hash in µV rms,
   the instrument's own noise in µV rms, and the band in Hz that the last two were counted in.
2. An electrode is not a wire. It is a small plain resistance followed by something that is
   almost a capacitor, with a leak across it. Its magnitude falls with frequency roughly as
   `f^-n`, with `n` between 0.88 and 1 in the fits we read.
3. What it takes away depends on what it is plugged into. Against a 12 pF input: 0.5 % for a
   67 kΩ site, about 8 % for a 1.2 MΩ wire, 27 % for a 5 MΩ tip (pilot). For this the 1 kHz
   number alone is enough: the one-line shortcut gives 8.30 % where the full curve gives
   7.9 % to 8.3 %.
4. The share is taken from the spike and from the hash alike, so against the hash it costs
   nothing. It only makes the amplifier's own noise look larger by one over the share.
5. What it adds is thermal noise, and only the **real part** of its impedance makes any. The
   usual rule (take the 1 kHz magnitude as a resistance, multiply by the bandwidth) is
   **1.9× to 4.9× too large in the 300–5000 Hz band**. Below 300 Hz it is **1.7× to 2.2× too
   small for every electrode with a leak**, and 4.9× too large for the one electrode that is
   an ideal capacitor (pilot).
6. A better use of the same 1 kHz number: read it as a capacitance `C_e` and take
   `sqrt(k_B T_K / C_e)`. For 1.2 MΩ that is 5.68 µV rms, and on our grid the true figure
   exceeds it only when the series resistance is 150 kΩ (5.86 µV) (pilot).
7. In tissue none of this usually decides, because the largest term is one the claim rarely
   states: the hash, the voltage made by all the other neurons. Published figures are "more
   than 10 to 20 µV" and "20 µV" in a 300 Hz–10 kHz band.
8. In the worked check a *perfect* electrode buys **7 %**; halving the hash buys **63 %**;
   moving 28 µm closer to the cell buys **172 %**. With no hash at all, on the bench in
   salt water, the same perfect electrode buys **87 %** (pilot). The electrode decides
   where there is nothing else to hear.
9. **The simplest rival nearly wins in tissue, and the page says so first.** Peak divided by
   hash, with no instrument at all, lands 4 % to 17 % above the full sum on the three tissue
   claims and gives the same verdict on the opening claim.
10. The opening claim (25 µV spikes at a ratio of 5 on a 1.2 MΩ wire, 300–5000 Hz) is not
    possible for any electrode on the grid at any published hash: the ratio is **2.1 to 2.4**
    at 10 µV rms and **1.2** at 20 µV rms (pilot). Only the datasheet figure taken alone
    says yes (10.4).
11. What the engineer does differently: writes the four numbers with their units before
    buying anything; asks a claim for its hash, its band and its convention; asks an
    electrode for its phase, not only its magnitude; and treats the number on the box as
    the least informative of the lot.

### The rivals, and where each is enough: said at the start, repeated wherever the page concludes

- **The 1 kHz rival** (the experimenter's rule of thumb): an impedance magnitude at 1 kHz
  and nothing else. *Enough* for the share (point 3). *Enough*, as an upper bound, for the
  electrode's thermal noise in the spike band. *Misleads* three ways: it is too small below
  300 Hz for leaking electrodes; it rejects a bench measurement that is real (claim D:
  it predicts 10.1 µV rms where every electrode on the grid gives 2.4 to 5.9); and, used
  bare, it has no term for the hash and accepts claim C at a ratio of 15. **Given the same
  hash and amplifier terms as the full sum, it never accepts a claim the full sum rejects in
  the spike band; it only rejects too much.** The page prints both forms.
- **The datasheet rival** (the manufacturer's figure taken on trust): 2.4 µV rms, typical,
  conditions cell blank, 25 °C **[source]**. *Enough* when nothing else is there: at the
  scalp, where the electrode adds under 0.1 µV, and as the floor under any bench claim.
  *Misleads* in tissue: taken alone it says yes to every claim on this page.
- **The peak ÷ hash rival** (no instrument at all). *Enough* for every tissue claim that is
  not borderline. *Misleads* at the border (claim C: exactly 5.00 where the full sum says
  4.8) and has nothing to say on the bench, where there is no hash.
- **The no-model rival** (N1's, module-wide): plug it in and look. It is right, and only
  after the electrode is made and in place; it does not say which term to change. Scored
  that way, not as wrong.
- **The repaired rule** `sqrt(k_B T_K / C_e)` is ours, found after the pilots, and the page
  says so. It is printed beside the rule it repairs wherever that one appears.

---

## 2. The world: the thermometer taped to the jar

Ines keeps a jar of sourdough starter on the kitchen windowsill. An hour after feeding it
she says: *"it woke up: it warmed by half a degree."* Her evidence is a small digital
thermometer taped to the outside of the glass. Could that thermometer have seen that?
Everything in the story is invented **[choice]** and the page says so; it makes no claim
about how much a real starter warms.

- **The share, two things in a row.** Heat leaves the dough through the glass and then
  leaves the thermometer into the room. The thermometer sits between the two, so it reads
  somewhere between the inside and the room. Where, depends on both: with the glass worth
  2 and the air around the thermometer worth 3 (same unit, kelvin per watt), it reads
  3/(2 + 3) = **0.6** of the way up from the room. Half a degree inside arrives as
  **0.30 °C**. This is the electrode's divider with the same shape and the same formula:
  the wall is the electrode, the path from thermometer to room is the amplifier's input,
  the room is the reference.
- **You cannot know the share from the wall alone.** A foam pad over the thermometer makes
  the second path 18 instead of 3 and the share 18/20 = **0.9**, with the same glass.
- **The wobble that averages away.** One reading scatters by 0.2 °C (draughts), and the
  display steps by 0.1 °C, which adds 0.1/√12 = 0.029 °C. She takes 20 readings before
  feeding and 20 after: the difference of the two averages scatters by 0.2·√(2/20) =
  **0.063 °C** (0.064 with the steps). The 0.30 °C stands 4.7 times above it.
- **The floor that is not the thermometer's.** During that hour the sun comes round onto
  the sill and warms the whole jar by 0.8 °C. At the thermometer that is **0.48 °C**:
  larger than what she is looking for, real heat in the real jar, and no amount of
  averaging removes it.
- **What the purchases buy.** A thermometer that steps by 0.01 °C improves the scatter by
  about one part in a hundred. The foam pad raises her signal by half, and raises the sun's
  by exactly the same half: the ratio of the two stays 0.5/0.8. What would work: a second
  jar beside it, same glass, same thermometer, unfed, and the difference of the two.
- **The verdict.** The thermometer could see 0.3 °C. It could not see *her* 0.3 °C, and a
  better thermometer does not change that.

Why this world. It carries every move the lesson makes, in the right shape: a meter that
sees a **share set by two things in a row**, and that cannot be read off either alone; a
floor that falls as 1/√N; a floor that does not, because it is in the thing measured and not
in the meter; the discovery that the two obvious purchases buy nothing; and a fix that is a
difference against a reference, which this row names and hands to *Neural Recording Noise,
Referencing, Grounding and Interference*.

**Where it stops, said on the page in one sentence each.** Her wall does not change with how
fast the temperature moves; an electrode's impedance changes with frequency, and that is
section 3. Her thermometer adds scatter that has nothing to do with the wall; an electrode's
own resistance *is* a source of scatter, and that is section 5.

**Freshness.** Not in `neuro-terms.md`'s taken list (the dropped ruler, the stairwell
microphone, the arm that will not lift the mug, the thumb and the keyboard). N4's proposed
**garden pond** has, among its four parts, "the film that coats a thermometer left in the
water": a thermometer appears in both worlds, in different stories (a film that grows on an
implant against a share set by two things in a row). Reported to the coordinator as a
possible overlap, not settled here. A
repository search finds thermometers as incidental instruments in several lessons (an oven
dial in `meta-problem.jsx`, radiator valves in `warpgrad.jsx`) and no jar, starter or
windowsill anywhere in `src/learn/data/topics` or in any `research.md`.

---

## 3. Sizes by hand: the range chart

**Named to avoid two collisions.** N2 owns **the ladder**; N1 owns **the decade chart**
(charge, voltage, time, distance from one ion to one spike). This figure is **the range
chart**: one logarithmic voltage axis and one impedance axis showing what a single amplifier
input has to cope with. The page links N1's chart and says in a sentence what differs: N1's
is the span biology covers, this one is the span one input must survive. Voltage is always
written with its place (round 2): across the membrane in mV, outside the cell in µV.

### 3.1 The by-hand kit (owned by this row)

- Prefixes p, n, µ, m, k, M, G, and the three products worth knowing by heart, each [ours]:
  1 pA × 1 GΩ = 1 mV; 5 nA × 1 MΩ = 5 mV (the datasheet prints this one); 20 pA × 100 MΩ = 2 mV.
- A capacitor's impedance `1/(2πfC)`: 12 pF is 1326 MΩ at 10 Hz and 13.3 MΩ at 1 kHz; the
  datasheet prints 1300 and 13 **[source]**.
- A time constant: 1.2 MΩ × 12 pF = 14.4 µs, a corner at 11 kHz.
- Decibels for a voltage ratio, `20·log10`: 90 dB is 31 623, 82 dB is 12 589, 6 dB is 2.
- **An exchange rate** (N2's word, used as N2 defines it): at 37 °C,
  `σ = 0.131 µV × sqrt(R in MΩ × Δf in Hz)`; 0.128 at 25 °C. One megohm over 10 kHz is
  13.1 µV rms; one kilohm over one hertz is 4.1 nV.
- The unit check the page makes the reader do once: J·Ω·Hz = (V·A·s)·(V/A)·(1/s) = V².
- One count of a `b`-bit converter over ±V is `2V/2^b`: 16 bits over ±10 mV is 0.3052 µV;
  the guideline prints 0.3 µV **[source]**. Used here as a *size* only; quantization noise
  and aliasing belong to *Sampling, Aliasing and Quantization in Neural Recordings*.

### 3.2 The chart's rows

Biological figures carry N5's setting (**dish / animal / person**).

| Quantity | Size | Marker |
|---|---|---|
| Boltzmann's constant `k_B` | 1.380 649 × 10⁻²³ J K⁻¹, exact | [source] |
| `k_B T_K` at 25 °C | 4.116 × 10⁻²¹ J; the datasheet prints 4.12 × 10⁻²¹ J | [ours] / [source] |
| Current through one ion channel | of order 1 pA | [source] |
| A neuron's resting resistance | 100 MΩ to 10 GΩ | [source] |
| Spike across the membrane | about 100 mV: N3's and N1's figure, linked, not re-sourced here | link |
| Spike outside the cell, a neuron right beside the electrode | **100 to 1000 µV** peak (the source writes 0.1–1.0 mV) | [source] |
| Spikes outside the cell, rat, flexible array | 100 to 400 µV peak-to-peak, **animal** | [source] |
| Distance over which that peak falls by `e` | about 28 µm, measured in salamander retina and cat cortex, **animal**; 18 µm in a simulation the source cites | [source] |
| The hash, a review's figure | "> 10–20 µV of voltage fluctuations" | [source] |
| The hash in a 300 Hz–10 kHz band, 30 µm sites | 20 µV; the paper does not say rms or peak-to-peak, **animal** | [source] |
| The hash N3's simulation fixes | 21.8 µV rms: N3's stated choice, linked; N3 says whether before or after its band | link |
| Scale bar on raw scalp EEG in a tutorial's idealized figure | 30 µV, **person** | [source] |
| Scale bar on the averaged components, same figure | 3 µV, **person** | [source] |
| Headstage input-referred noise | 2.4 µV rms typical, conditions cell blank, 25 °C; "varies slightly (< 15 %) with amplifier bandwidth" | [source] |
| Thermal noise of a 10 kΩ resistance over 1–40 Hz | 0.082 µV rms | [ours] |
| One count of 16 bits over ±10 mV | 0.305 µV | [ours] |
| DC offset the headstage allows at its input | ±0.4 V | [source] |
| Headstage AC input range | ±5.0 mV | [source] |
| Headstage common-mode rejection | 82 dB typical at 50/60 Hz and 1 kHz | [source] |
| Headstage input bias current | < 20 pA for inputs within ±0.2 V | [source] |
| Headstage input capacitance | 12 pF (10 pF amplifier + 0.4 pF protection diodes + about 1.6 pF pad and package) | [source] |
| Scalp electrode impedance, a guideline's requirement | below 10 kΩ | [source] |
| Amplifier input impedance, same guideline | above 10 MΩ; common-mode rejection above 90 dB | [source] |
| Electrode impedance put into two published estimates | 0.5 MΩ and 1 MΩ ("typical"), over 10 kHz | [source, assumed there] |
| Flexible-array site at 1 kHz | about 44 kΩ graphene, 67 kΩ gold, 46 kΩ TiN, **dish** (phosphate buffer) | [source] |
| Constant-phase exponent `n` in that paper's fits | between 1 and 0.88, **dish** | [source] |
| Fitted parallel resistance in those fits | 0.7 and 0.98 MΩ (flexible) against 97 MΩ (rigid); 0.3 to 84 MΩ in the literature it cites, **dish** | [source] |
| Band the headstage can be set to | lower edge 0.1–500 Hz, upper edge 100 Hz–20 kHz | [source] |

**Rounds 2 and 3 are obeyed**: every voltage carries its place; outside a cell it is in
microvolts, including the one its source writes in millivolts, and the page says it
converted it. The page does not say "a factor of 1000" between inside and outside (round 3:
about 550 to 1 up to 1,667 to 1 depending on where the electrode stands; 690 to 1 for N1's
measured pair) and links N3 for it. **`σ_bg` is said with "after the band" every time**
(round 3): every hash figure in this design is the level inside the stated band. Where a
source's number was *assumed* by its authors for an estimate (the 0.5 MΩ and 1 MΩ
electrodes, the 10 kHz bandwidth), the marker is **[source, assumed there]** (round 3).
None of the sentences read states a temperature, and only some a species and tissue; the
chart prints what each states and "not stated" for the rest.

**The ratio the reader should feel.** The ±0.4 V the input must survive is **4000 times** a
100 µV spike and **80 times** the ±5 mV window. Stated here and nowhere else.

**N1's four obligations (round 2 wording), applied once to the recording path.**
*What the dial really does*: a recorder sets nothing on purpose, yet up to 20 pA [source]
flows through the electrode, which across 100 MΩ is 2 mV [ours]. *What else could produce
the reading*: this whole page. *Where the description stops, with a number*: the 12 pF
picture of the input below about 10 Hz; the constant-phase fit outside the 1 Hz–500 kHz it
was fitted on. *How it stops and what remains after*: not addressed on this page, and the
page says so. Named as this module's frame, not an established standard.

---

## 4. Derivations, with their conditions

Notation is fixed in section 13. Voltages are `V`, never `v` (N1's conduction velocity).

### 4.1 The electrode as a circuit

`Z_e(f)` is the electrode's impedance in ohms at frequency `f` in hertz; `f₀` = 1 kHz.

```
Z_e(f)   = R_s + ( 1/Z_cpe(f) + 1/R_ct )^-1
Z_cpe(f) = Z_c · (j·f/f₀)^-n
```

- `R_s`: the part that does not change with frequency. Read it off the flat high-frequency
  end of a measured spectrum. Defined operationally; no geometry formula is used (none was
  opened).
- `Z_cpe`: the **constant-phase element**, almost a capacitor. `Z_c` is its magnitude at
  1 kHz. `n` = 1 is an ideal capacitor.
- `R_ct`: the leak across it (the sources call it the charge-transfer resistance).

The sources write the element as `1/(Q(iω)^n)`. `Q` is N1's charge, so the page pins the
element by `Z_c` and `n` and says once that it is the same object: `Z_c = 1/(Q(2πf₀)^n)`.
The source's own model has two such stages in series and, for one device, a diffusion
element; the page uses one stage and says so. What the double layer *is* belongs to
*Electrode-Tissue Interfaces, Impedance and Electrochemistry*.

**Condition.** `R_s + R_ct` must exceed the magnitude asked for at 1 kHz, or no such
electrode exists. The first author's pilot 4 ignored this, silently returned a plain
resistor for three rows and made the rule look exact; pilots 5, 6 and 7 refuse such rows.
The shipped program asserts the achieved magnitude on every row.

### 4.2 The real part of a constant-phase element (derived)

`j^-n = cos(nπ/2) − j·sin(nπ/2)`, so

```
|Z_cpe| = Z_c·(f₀/f)^n      phase = −90n degrees      Re{Z_cpe} = |Z_cpe|·cos(nπ/2)
```

Checked against complex arithmetic for `n` = 0.7, 0.8, 0.9, 0.95, 1.0 (`p6.py` B): 0.4540,
0.3090, 0.1564, 0.0785, 0.0000. At `n` = 0.9 only 16 % of the magnitude is real; a pure
capacitor has no real part. A straight line of slope `−n` on log-log paper, so `n` can be
read from the slope as well as from the phase.

### 4.3 Thermal noise (cited, then used)

Johnson (1928) measured it and Nyquist (1928) derived it. Johnson's abstract gives the
mean-square current as `(2kT/π)∫R(ω)|Y(ω)|²dω` and says that `R(ω)` is the **real**
component of the conductor's impedance. With `dω = 2π df` that is the modern one-sided
form (the factor is checked numerically: both equal 1.712 833 × 10⁻²⁰ J at 37 °C):

```
S_V(f) = 4 k_B T_K · Re{Z(f)}      [V²/Hz]
σ_th   = sqrt( 4 k_B T_K · ∫ Re{Z(f)} df over the band )
```

**Conditions**: thermal equilibrium at one temperature; a linear, passive impedance;
`hf ≪ k_B T_K`. For a plain resistance it is `sqrt(4 k_B T_K R Δf)`, the form the datasheet
prints. **The 1 kHz rule** is this formula with `|Z_e|(1 kHz)` put in place of `R`.

### 4.4 Closed form for a bare constant-phase element (derived, checked)

With `R_s` = 0, no leak, `Z_1k = |Z_e|(1 kHz)` and `n ≠ 1`:

```
σ_th² = 4 k_B T_K · cos(nπ/2) · Z_1k · f₀^n · ( f₂^(1−n) − f₁^(1−n) ) / (1 − n)
```

Against a 400 001-point integral on 80 combinations of `Z_1k`, `n` and band, the worst
relative difference is 3.4 × 10⁻⁹ (`p6.py` B).

### 4.5 How far off the rule is, for a bare element (derived; free of `Z_1k` and `T_K`)

```
( rule / full )² = (f₂ − f₁)(1 − n) / [ cos(nπ/2) · f₀^n · ( f₂^(1−n) − f₁^(1−n) ) ]
```

| `n` | 300–5000 Hz | 1–300 Hz |
|---|---|---|
| 0.80 | 2.263 | 0.602 |
| 0.85 | 2.625 | 0.633 |
| 0.88 | 2.943 | 0.668 |
| 0.90 | 3.230 | 0.704 |
| 0.95 | 4.589 | 0.903 |

(pilot, `p6.py` B). One table covers every bare electrode, which is why it is on the page.

### 4.6 The ideal capacitor with a leak: `k_B T_K / C` (derived, checked)

For `n` = 1 the element is a capacitance `C_e = 1/(2π f₀ Z_c)`. With any leak `R_ct` across
it, `Re{Z} = R_ct / (1 + (2πf R_ct C_e)²)`, and its integral over all frequencies is
`1/(4C_e)` whatever `R_ct` is. So

```
σ_th(all frequencies) = sqrt( k_B T_K / C_e )
```

The leak decides *where* in frequency the noise lies (around `1/(2π R_ct C_e)`), not how
much there is. For 1.2 MΩ at 1 kHz: `C_e` = 132.6 pF and `sqrt(k_B T_K/C_e)` = 5.6823 µV; the
integral from 10⁻⁴ to 10⁷ Hz gives 5.6823 µV (`p7.py` 2). This is the repaired rule, and it
explains two pilot results: the low band is not quieter than the spike band, and with a
100 MΩ leak (corner at 12 Hz) nearly all of it falls inside 1–300 Hz. **Condition**: exact
only for `n` = 1 and `R_s` = 0; for `n` < 1 the in-band figure can pass it in a wide band,
so the page calls it an estimate and prints where it fails.

### 4.7 The divider (derived)

The electrode stands in a row between the tissue voltage `V_tis` and the amplifier's input
impedance `Z_in` to the reference:

```
V_in / V_tis = Z_in / ( Z_e + Z_in )           the share  β(f) = | Z_in / (Z_e + Z_in) |
```

Same shape as the jar: the second thing in the row over the sum of both. With
`Z_in = 1/(j2πf C_in)`. The magnitude-only shortcut is `1/(1 + |Z_e|/|Z_in|)`; it is exact
when both are capacitors (`n` = 1), where the share is the same at every frequency.

**Condition**: `Z_in` is the impedance from that input to the reference and nothing else
draws current. The 12 pF picture leaves out the bias path, so **the page draws the share
from 10 Hz to 10 kHz only and says why**. Transfer functions in general belong to *Signals
and Systems for Neuroengineering*.

### 4.8 Who pays the share (derived, checked)

The spike, the hash and the electrode's thermal noise all sit before the divider, so all
three reach the input multiplied by β. The amplifier's own noise is added after it.

```
σ_tot² (at the input) = β²·( σ_th² + σ_bg² ) + σ_amp²
ratio = β·A / σ_tot
```

Two consequences. Against the hash the share cancels: `β·A / (β·σ_bg) = A/σ_bg`. And a
small share only makes the amplifier's term look larger, by `1/β`. Checked two ways: the
thermal noise at the input computed as `4k_BT·Re{Z_e ∥ Z_in}` and as `β²·4k_BT·Re{Z_e}`
agree to four digits, 3.3263 µV, against 3.6358 µV before the divider (`p6.py` C).
**Condition**: `Z_in` adds no thermal noise of its own (true of a capacitance); β is taken
as its rms over the band for the spike and the hash, a [choice] that assumes a flat
spectrum and moves nothing by more than the share's own spread across the band.

### 4.9 Unequal electrodes and common-mode rejection (derived)

Two inputs with source impedances `Z_a` and `Z_b`, the same `Z_in` from each to the
reference, and a common voltage `V_cm` on both:

```
V_diff = V_cm·[ Z_in/(Z_a+Z_in) − Z_in/(Z_b+Z_in) ] ≈ V_cm·(Z_b − Z_a)/Z_in
rejection allowed by the pair = |Z_in| / |ΔZ|
```

**Conditions**: `|Z| ≪ |Z_in|`; one common source; `Z_in` means *each input to the
reference*, which is not always what a specification's "input impedance" means, and the page
says so. The exact difference and the first-order form agree to 0.1 dB at the values used
(`p6.py` H). The page gives the result **per volt of common voltage** and makes no claim
about how many volts there are; that and the driven reference belong to *Neural Recording
Noise, Referencing, Grounding and Interference*.

### 4.10 Squares add; averaging (linked and derived)

Independent terms add as squares; the page links *Random Variables, Expectation &
Covariance* and draws squares whose areas add. The mean of `N` independent readings spreads
by `σ/√N`; something common to all `N` is untouched. The jar is the worked case.

---

## 5. What the pilots show (design evidence)

### 5.1 The datasheet's own table rebuilt (`p6.py` A; table checked on the page image)

A 10 % rise over 2.4 µV rms is 2.64; the added term is √(2.64² − 2.4²) = 1.0998 µV; the
resistors sit on both inputs, so each may add 1.0998/√2 = 0.7777 µV; then
`R = σ²/(4 k_B T_K · BW)` with the datasheet's `kT`.

| Bandwidth | Computed | Largest standard (E12) value below | Datasheet prints |
|---|---|---|---|
| 200 Hz | 183.50 kΩ | 180 kΩ | 180 kΩ |
| 500 Hz | 73.40 kΩ | 68 kΩ | 68 kΩ |
| 1.0 kHz | 36.70 kΩ | 33 kΩ | 33 kΩ |
| 2.0 kHz | 18.35 kΩ | 18 kΩ | 18 kΩ |
| 5.0 kHz | 7.34 kΩ | 6.8 kΩ | 6.8 kΩ |
| 10 kHz | 3.67 kΩ | 3.3 kΩ | 3.3 kΩ |

All six land on the printed value. The rounding to a standard value is our reading of how
the table was made; the datasheet does not say it, and the page says that.

### 5.2 Two published estimates recomputed (`p6.py` A)

| Source's statement | At 37 °C | At 25 °C |
|---|---|---|
| 1 MΩ over 10 kHz, printed "≃ 12 µV" | 13.09 µV rms | 12.83 µV rms |
| 0.5 MΩ over 10 kHz, printed "≈ 9 µV" | 9.25 µV rms | 9.07 µV rms |

Both sources put the electrode's impedance where the formula wants a resistance: they are
the 1 kHz rival in print, each marked as approximate by its author.

### 5.3 The share across the band (`p6.py` C)

Electrode 1.2 MΩ at 1 kHz, `R_s` = 50 kΩ, against 12 pF. Loss = 1 − β.

| Frequency | `\|Z_e\|` (`n` 0.9, no leak) | `\|Z_in\|` | loss, `n` 0.9, no leak | loss, `n` 0.9, 100 MΩ leak | loss, `n` 0.8 | loss, `n` 1.0 |
|---|---|---|---|---|---|---|
| 10 Hz | 75.2 MΩ | 1326 MΩ | 5.30 % | 3.05 % | 3.27 % | 8.29 % |
| 100 Hz | 9.47 MΩ | 132.6 MΩ | 6.59 % | 6.37 % | 5.10 % | 8.29 % |
| 1 kHz | 1.20 MΩ | 13.26 MΩ | 8.16 % | 8.14 % | 7.86 % | 8.29 % |
| 5 kHz | 292 kΩ | 2.65 MΩ | 9.48 % | 9.49 % | 10.60 % | 8.30 % |
| 10 kHz | 165 kΩ | 1.33 MΩ | 10.16 % | 10.17 % | 12.08 % | 8.35 % |

- **The surprise.** The loss is nearly flat over three decades and slightly *worse* at high
  frequency. "A capacitive electrode blocks slow signals" is wrong for this path, because
  what it is divided against is capacitive too.
- **The rival is enough here.** The shortcut at 1 kHz gives 8.30 %; the four columns give
  7.86 % to 8.29 %.
- **It is not always small.** 67 kΩ: 0.43 % to 0.61 %. 0.5 MΩ: 3.1 % to 4.5 %. 5 MΩ:
  24.9 % at 300 Hz, 27.2 % at 1 kHz, 32.1 % at 10 kHz (shortcut 27.4 %).

### 5.4 Thermal noise among electrodes that all read 1.2 MΩ at 1 kHz (`p7.py` 1)

`R_s` = 50 kΩ, 37 °C, µV rms. Columns are the leak.

300–5000 Hz. The rule says **9.83** for every one of them.

| `n` | no leak | 1000 MΩ | 100 MΩ | 12 MΩ |
|---|---|---|---|---|
| 0.80 | 4.76 | 4.76 | 4.82 | 5.23 |
| 0.85 | 4.23 | 4.24 | 4.31 | 4.79 |
| 0.88 | 3.88 | 3.89 | 3.97 | 4.51 |
| 0.90 | 3.64 | 3.65 | 3.73 | 4.32 |
| 0.95 | 2.93 | 2.94 | 3.05 | 3.80 |
| 1.00 | 2.01 | 2.03 | 2.19 | 3.20 |

1–300 Hz. The rule says **2.48** for every one of them.

| `n` | no leak | 1000 MΩ | 100 MΩ | 12 MΩ |
|---|---|---|---|---|
| 0.80 | 4.12 | 4.33 | 4.77 | 4.50 |
| 0.85 | 3.93 | 4.32 | 4.94 | 4.64 |
| 0.88 | 3.73 | 4.30 | 5.04 | 4.72 |
| 0.90 | 3.54 | 4.29 | 5.12 | 4.78 |
| 0.95 | 2.79 | 4.26 | 5.29 | 4.92 |
| 1.00 | 0.51 | 4.26 | 5.47 | 5.07 |

What the page builds on:

- **Spike band: the rule is 1.88× to 4.90× too large** on every row (1.68× if `R_s` is
  150 kΩ and `n` 0.8). A safe over-estimate, and a wasteful one.
- **Low band, any leak: the rule is 1.7× to 2.2× too small** (4.26 to 5.47 against 2.48),
  and the answer hardly depends on `n`. That is section 4.6 at work: about
  `sqrt(k_B T_K/C_e)` = 5.68 µV whatever the leak.
- **Low band, no leak**: too small up to `n` = 0.95 (2.79 against 2.48), and **4.9× too
  large at `n` = 1** (0.51): an ideal capacitor in series with 50 kΩ makes only the 50 kΩ's
  noise. No fit we read has that corner; every one has a finite parallel resistance. The
  page prints the corner and says the first design's grid had left it out.
- **The sixteen-times narrower band is not quieter.**
- **The repaired rule**, 5.68 µV for all 48 cells: never below a cell here; closest 1.04×
  (5.47), farthest 11× (the 0.51 corner) and otherwise at most 2.8× (2.01, 2.03). With
  `R_s` = 150 kΩ and `n` = 0.8 the spike band reaches 5.86 and passes it. (Ratios taken by
  hand from this table; the shipped program recomputes them.)

Which unknown moves the spike-band answer, around `n` 0.90, 100 MΩ leak, 3.729 µV (`p6.py` D):

| One change | Thermal noise | Change |
|---|---|---|
| `n` 0.90 → 1.00 | 2.190 | −41.3 % |
| `n` 0.90 → 0.80 | 4.819 | +29.2 % |
| `R_s` 50 kΩ → 150 kΩ | 4.662 | +25.0 % |
| `\|Z_e\|`(1 kHz) 1.2 MΩ → 0.6 MΩ | 2.958 | −20.7 % |
| `n` 0.90 → 0.95 | 3.053 | −18.1 % |
| leak 100 MΩ → 12 MΩ | 4.319 | +15.8 % |
| `R_s` 50 kΩ → 0 | 3.157 | −15.4 % |
| leak 100 MΩ → none | 3.636 | −2.5 % |

Halving the magnitude at 1 kHz is worth less than a change of 0.1 in `n`. The phase carries
more than the magnitude, and a one-frequency magnitude check reports only the magnitude (a
source says in so many words that this "does not offer sufficient spectral impedance
information").

### 5.5 The budget, and which purchase is worth anything (`p6.py` E)

The opening claim, central electrode (1.2 MΩ, `R_s` 50 kΩ, `n` 0.9, no leak), 300–5000 Hz,
amplifier 2.4, hash 10 µV rms. At the input: β = 0.912; thermal 3.33; amplifier 2.40; hash
9.12; total **10.00 µV rms**; ratio 25 × 0.912 / 10.00 = **2.28**. (Leaving the share out,
as the first draft did, gives 10.91 and 2.29: the share nearly cancels, as 4.8 says.)

| One change | Total at the input | Ratio | Change |
|---|---|---|---|
| electrode 1.2 MΩ → 0.1 MΩ | 10.28 | 2.41 | +5.8 % |
| electrode → perfect | 10.28 | 2.43 | +6.6 % |
| amplifier 2.4 → 0.5 µV rms | 9.72 | 2.35 | +2.9 % |
| band → 500–3000 Hz, same peak assumed | 9.81 | 2.33 | +2.3 % |
| hash 10 → 5 µV rms | 6.13 | 3.72 | +63.0 % |
| hash 10 → 20 µV rms | 18.70 | 1.22 | −46.5 % |
| hash → 21.8 µV rms (N3's world) | 20.30 | 1.12 | −50.7 % |
| 28 µm closer (peak × e) | 10.00 | 6.20 | +171.8 % |

The band row assumes the narrower band passes the same peak, which a real filter does not
(N3's pilot measured band-pass peak gains of 0.74 to 0.94); the page says so and leaves the
filter to rows 436 and 432.

**Where the electrode does decide** (same claim, hash lowered; "suppose the hash were
smaller", not a statement that it is):

| Hash, µV rms | Ratio | Ratio with a perfect electrode | Gain |
|---|---|---|---|
| 0 (salt water on the bench) | 5.56 | 10.42 | +87 % |
| 1 | 5.43 | 9.62 | +77 % |
| 2 | 5.08 | 8.00 | +58 % |
| 3 | 4.62 | 6.51 | +41 % |
| 5 | 3.72 | 4.51 | +21 % |
| 10 | 2.28 | 2.43 | +7 % |

**A check on a neighbour.** With N3's stated hash of 21.8 µV rms in its 300–6000 Hz band,
this electrode and this headstage raise the floor at the input by **2.3 %** (`p7.py` 5).
N3 leaves the instrument out of its simulation; by this arithmetic that costs it about two
per cent of its threshold.

### 5.6 The four claims, every arm (`p6.py` F, G; `p7.py` 3, 4, 7): the page's centre

Convention: peak over rms, in the stated band; a ratio of 5 is asked for (the "eye-ball"
figure of one source). Amplifier 2.4 µV rms. "Range" is over the whole grid of section 7
(`n` 0.80 to 1.00, leak none to 12 MΩ, `R_s` 0 to 150 kΩ where that fits under the
magnitude).

| Claim | Full sum, hash 10: central (range) | Full sum, hash 20: central (range) | Peak ÷ hash, 10 / 20 | 1 kHz rule, bare | 1 kHz rule + amplifier | 1 kHz rule + amplifier + hash, 10 / 20 | Datasheet alone |
|---|---|---|---|---|---|---|---|
| **A** 1.2 MΩ wire, 300–5000 Hz, 25 µV peak | 2.28 (2.10–2.42) | 1.22 (1.19–1.24) | 2.50 / 1.25 | 2.54 | 2.47 | 1.76 / 1.12 | 10.42 |
| **B** 5 MΩ tip, 600–3000 Hz, 60 µV peak | 5.15 (4.13–5.70) | 2.87 (2.65–2.96) | 6.00 / 3.00 | 4.19 | 4.13 | 3.40 / 2.43 | 25.0 |
| **C** 67 kΩ site, 300–10 000 Hz, 50 µV peak | 4.81 (4.79–4.86) | 2.47 (2.47–2.48) | 5.00 / 2.50 | 14.99 | 12.17 | 4.62 / 2.45 | 20.8 |

| Bench claim | Full sum + amplifier (range) | 1 kHz rule + amplifier | Datasheet alone |
|---|---|---|---|
| **D** 1.2 MΩ wire in salt water, 300–5000 Hz, "noise 6 µV rms" | 2.40–5.89 µV rms | 10.12 µV rms | 2.40 µV rms |

Verdicts, in the words the page will use:

- **A: not possible** on any row at either hash. Every arm but one says no; the datasheet
  alone says yes at 10.4. The opening claim is sunk by the hash, and the rule of thumb gets
  the verdict right for a reason that is not the real one (it blames 9.8 µV of electrode
  noise that is really 3.6).
- **B: possible only in a corner.** At hash 10 and `R_s` = 50 kΩ it clears 5 only if `n` ≥ 0.88 with almost
  no leak, or `n` ≥ 0.90 with a 100 MΩ leak, and never with a 12 MΩ leak; the central
  electrode passes up to a hash of 10.41 µV rms. At hash 20 it fails everywhere. **The 1 kHz
  rule, given the same hash, says no (3.40): it rejects a recording that can exist.** Peak ÷
  hash says a comfortable 6.0 and is 17 % too high, because at 5 MΩ the share is 0.718 and
  the amplifier's term is no longer small. The claim owes two numbers: its hash and its
  electrode's phase.
- **C: undecided inside the hash's own uncertainty.** 4.8 at hash 10, so it passes below
  about 9.6 and fails above. The electrode is irrelevant (range 4.79–4.86). The bare rule
  says 15 and the datasheet 21: both are answering a question about the instrument, and the
  instrument is not what limits this recording. The rule given the hash says 4.62 and agrees.
- **D: possible** on every row (at most 5.89). **The rule says it cannot be** (10.12). On
  the bench the instrument is all there is, and the rule is at its worst there. The
  datasheet figure alone is the floor: it would also pass a claim of 2.5 µV rms, which only
  the ideal-capacitor corner with no series resistance reaches.

So, fairly stated: with the hash given, the rule errs **only towards rejection** in the
spike band (B, D); it errs towards acceptance in tissue only when used bare (C), and that
is an omission, not arithmetic. The acceptance error of the arithmetic itself lives below
300 Hz (5.4). The first draft's sentence "the rule fails in both directions on these
claims" is withdrawn.

**The convention is worth as much as the physics.** One source reports spikes of 100–400 µV
peak-to-peak over a background of "20 µV" and writes "S/N = 5–20", which is the first
divided by the second, without saying whether 20 µV is rms or peak-to-peak. If a quoted hash
of 10 µV in claim A were peak-to-peak (six standard deviations, the usual convention, a
[choice]), it would be 1.67 µV rms and the ratio would be **5.21**: the claim flips to
possible. At 20 µV peak-to-peak it is 4.47. The page prints both readings and does not pick.

### 5.7 The scalp, where the same arithmetic gives the opposite advice (`p6.py` H)

A guideline for ambulatory EEG **[source: a professional society's minimum technical
requirements, not a measurement]** asks for scalp electrodes below 10 kΩ, input impedance
above 10 MΩ, common-mode rejection above 90 dB, and recommends 16 bits giving 0.3 µV over
±10 mV. Everything below is our arithmetic on those four numbers and says nothing about any
recording of any person.

- Thermal noise of 10 kΩ over 1–40 Hz: **0.082 µV rms**, a quarter of one converter count
  (0.305 µV). If the electrode is modelled as constant-phase instead (a [choice], no source
  opened for a scalp electrode's `n`), 0.24 to 0.27 µV: still under one count. Thermal noise
  is not why scalp impedance is kept low.
- The share: 10 kΩ against 10 MΩ loses **0.10 %**.
- The unequal pair: at the guideline's *minimum* 10 MΩ, a 1 kΩ difference allows **80 dB**
  and a 5 kΩ difference **66 dB**; 90 dB needs the two matched within **316 Ω**. Per volt of
  common voltage, 1 kΩ of difference leaves **100 µV**, three times the 30 µV scale bar of
  the tutorial figure. At 100 MΩ the same 90 dB allows 3.2 kΩ of difference; at 1 GΩ, 31.6 kΩ.
- So two of the guideline's numbers are compatible only if a third condition holds that the
  arithmetic supplies: either the electrodes are matched, or the input impedance is well
  above the minimum. The page states this as arithmetic on the document's own figures, says
  that it does not know what input impedances instruments in use have, and draws no
  conclusion about practice.

The low-impedance rule at the scalp is sound; the reason usually given for it (noise) is
not the one the arithmetic supports (matching).

### 5.8 Averaging (`p6.py` H)

The tutorial's idealized figure puts a 30 µV bar on raw EEG and a 3 µV bar on the averaged
components. To bring a 3 µV thing out of a 30 µV floor at a ratio of 2 takes 400 repeats; at
3, 900; at 5, 2500: `N = (σ·ratio/A)²`. Beside it, the jar's 20 readings.

---

## 6. The story, section by section

**Opening.** A sentence off a slide: *"spikes from single cells on 1.2 MΩ tungsten, 300 Hz
to 5 kHz, 25 µV at a signal-to-noise ratio of 5."* Could that recording have seen that? The
page says at once: four numbers decide; the answer is no; the simplest rival (peak over
hash) also says no; the rule of thumb says no for the wrong reason; the datasheet alone says
yes. The question and its numbers come back in section 9 with the answer.

**1. The thermometer on the jar.** Bridge: before any volts, the same job in degrees.
Section 2 worked end to end. *Need*: the reader must own "a share set by two things in a
row", "two floors" and "averaging helps against one of them" before meeting an ohm. Drawing
D2, Lab C.

**2. Sizes by hand.** Bridge: her degrees become volts, amperes and ohms. The kit of 3.1,
then the range chart (D1) with every number's marker. Ends on the 4000 : 1 between the
offset and a spike. *Need*: without the kit nothing later can be checked by the reader.

**3. The electrode is a circuit.** Bridge: those microvolts must get from tissue into a
wire, and the thing in between is not a wire, and unlike her glass it changes with
frequency. 4.1 and 4.2; drawing D3 and the spectrum D4. *Need*: everything after is a sum
over `Re{Z}` or a ratio of two `Z`s. Border: the chemistry is row 463's.

**4. What the electrode takes away.** Bridge: an impedance means nothing alone, exactly as
her glass meant nothing without the foam. 4.7, the table of 5.3, its surprise, and 4.8: who
pays the share. **First verdict on the 1 kHz rival: enough.** Lab B. Border: transfer
functions are row 436's.

**5. What the electrode adds.** Bridge: it takes a share of everything alike; does it add
anything of its own? Unlike her glass, yes. Johnson and Nyquist (4.3), the datasheet's
formula and its table rebuilt (5.1), the two published estimates (5.2), then 4.4, 4.5 and
the two tables of 5.4. **Second verdict: too large by 1.9× to 4.9× in the spike band; too
small by 1.7× to 2.2× below 300 Hz for any electrode with a leak; the repaired rule beside
it.** The page prints that this design's first table was wrong (pilot 4) and that its first
grid left out a corner. *Need*: the only place where a floor can be computed from first
principles rather than measured.

**6. The floor that is not yours.** Bridge: so buy a better electrode, and watch what
happens: the sun on her jar. The published hash figures, the budget of 5.5 (D5), the
purchases table, and then the turn: the table with the hash lowered to zero. **Third
verdict, on the datasheet figure**: typical, conditions blank, 25 °C, the chip alone. It is
the whole floor at the scalp and on the bench with a small electrode; in tissue it is the
smallest square in the drawing. Averaging (4.10, 5.8). Border: what makes the hash is N3's
and *Spike Trains, Local Field Potentials & Neural Population Activity*'s.

**7. The check.** Bridge: now decide the claim from the opening, and three more. One screen:
the four numbers, the two tables of 5.6 with every arm, the four verdicts in words, the
convention flip. Lab A. Closes with the four lines of "what the engineer does differently".

**8. The scalp: the control.** Bridge: everything so far said the electrode hardly matters
in tissue, so why does every scalp guideline insist on its impedance? 4.9 and 5.7. *Need*: a
reader who leaves with "impedance never matters" has learnt the wrong lesson.

**9. The answer, the closing table, and the borders.** The opening claim answered with its
numbers. Closing table: one row per rival, columns "what it needs", "where it is enough",
"where it misleads, with the number", every heading carrying its condition, no term that
only a deeper part explains. Borders with links: sampling, aliasing and quantization (row
437); signals and systems (436); the biology of the signal (432); the interface's chemistry
(463); amplifier and converter design (465); referencing and interference (466); EEG
practice (473); and **stimulation, charge and charge density (506): named, not taught**.

Marked "Deeper", each after the plain statement in its own section: 4.4, 4.5, 4.6, the leak
`R_ct`, the bias-path caveat. **The plain answer stands outside every Deeper part, and the
short route is walked once in stage 2 to see that every word on it is defined on it.**

---

## 7. The plan, fixed before any page number is read

**The grid.**

| Name | Values |
|---|---|
| `T_K` | 310.15 K everywhere; 298.15 K for the datasheet check |
| `\|Z_e\|`(1 kHz) | 10 kΩ, 67 kΩ, 0.5 MΩ, 1.2 MΩ, 5 MΩ |
| `n` | 0.80, 0.85, 0.88, 0.90, 0.95, 1.00 (source: 0.88 to 1; widened downward on purpose, and the page prints the source's range and the widened one apart) |
| `R_s` | 0, 10 kΩ, 50 kΩ, 150 kΩ where below the magnitude |
| leak `R_ct` | none, 1000 MΩ, 100 MΩ, 12 MΩ; a combination that cannot reach the magnitude is reported as unreachable, never substituted |
| band | 1–40, 1–300, 300–5000, 300–10 000, 600–3000 Hz |
| input | 12 pF; and 10 MΩ resistive for the scalp |
| hash | 0 (bench), 10 and 20 µV rms (the source's range); 1, 2, 3, 5 only in the "suppose" table |
| amplifier | 2.4 µV rms |

**Arms, for every claim**: full sum central and range; peak ÷ hash; 1 kHz rule bare, with
amplifier, with amplifier and hash; repaired rule with amplifier and hash; datasheet alone.
Every arm sees the same peak and band; the table says which arms were given the hash.

**Success lines, as numbers.**

1. Closed form 4.4 against the integral: relative difference below 10⁻⁶ on every row.
2. The six datasheet rows reproduce the printed values exactly after rounding down to E12.
3. 12 pF gives 1300 MΩ and 13 MΩ within 2.5 %; the converter count gives 0.3 µV within 2 %.
4. `sqrt(k_B T_K/C_e)` against the wide integral for `n` = 1: equal to 4 digits.
5. Spike band: rule ÷ full above 1.5 on every row of the grid. Low band: rule ÷ full below
   0.65 on every row with a leak. If either fails the sentence is replaced by the measured
   range. The no-leak corner is printed whatever it shows.
6. Budget: every instrument change below 10 % and the halved hash above 40 %, at hash 10.
   **And** the perfect electrode above 50 % at hash 0. If the second fails, "the electrode
   decides on the bench" is struck.
7. Claims: the verdict words of 5.6 are fixed now. A: every full-sum row below 5 at both
   hashes. B: at hash 10 the range straddles 5; at hash 20 every row below 5. C: every row
   within 5 % of 5 at hash 10. D: every row at or below 6.0. A claim whose rows do not do
   this gets the verdict its rows give, and the page says the design expected otherwise.
8. Peak ÷ hash within 20 % of the central full sum on A, B, C at hash 10. If so the opening
   and the answer both say the simple rival nearly wins.
9. Repaired rule: never below the full sum on rows with `R_s` ≤ 50 kΩ in the two main
   bands; within 1.4× on low-band rows with a leak. Printed with its worst row either way.
10. Common-mode: 90 dB at 10 MΩ needs a difference below 316.3 Ω.

**What could come out otherwise.** If a reviewer brings a sourced hash well below 10 µV rms
for some preparation, the "suppose" table becomes a result and the page must say in which
preparations the electrode decides. If the amplifier's noise below 300 Hz is well above
2.4 µV (the datasheet gives one typical figure and a 15 % remark, no spectrum), the low-band
claims lean further towards the amplifier; the page keeps low-band statements to the
electrode's term and says the amplifier's is not known per band. If the two-stage model of
the source matters, a second stage is added as a control row.

**Every printed number comes from the shipped program**, run by `check_claims.py`, which
writes to a temporary folder and compares, sets one thread, writes UTF-8 itself, and checks
every "at most / within / below" sentence unrounded with a tolerance no wider than the
printed bound. Full digits in the results file; rounding once, on the page.

---

## 8. Overlaps: taught there, reminded here, new here

| Idea | Taught in | What this page does |
|---|---|---|
| Complex numbers, `j`, magnitude and phase | Complex Numbers, Fourier & Laplace Transforms (published) | one sentence and a link; `j^-n` written out once |
| Integrals of powers | Single-Variable Calculus: Limits, Derivatives & Integrals (published) | used, linked |
| Powers, logarithms, slopes on log-log paper | Algebra, Functions, Exponentials & Logarithms (published) | reminded where the slope is read as `−n`; decibels defined here in one line |
| Variance, independence, squares that add | Random Variables, Expectation & Covariance (published) | reminded with the squares drawing; `σ/√N` in one line |
| Why anyone records; the four obligations; the decade chart | Neural Engineering: From Biological Questions to Engineered Systems (N1, prerequisite) | assumed; obligations applied once; chart linked and told apart |
| What an extracellular spike is; the hash; the audible set; a threshold on a floor | Neurons, Synapses & Neural Signaling (N3) | **border.** Its words and `σ_bg` are used as defined there; amplitudes enter as given numbers |
| Filters, transfer functions, what a band-pass does to a peak | Signals and Systems for Neuroengineering (N7) | **border.** One divider is derived because the page's own sums need it |
| Sampling, aliasing, quantization noise | Sampling, Aliasing and Quantization in Neural Recordings (N8) | **border.** One converter count used as a size |
| The double layer, materials, what the leak is | Electrode-Tissue Interfaces, Impedance and Electrochemistry (463) | **border.** Circuit used, chemistry not |
| Amplifier and converter design, noise spectra of amplifiers | Biopotential Amplifiers, Analog Front Ends and ADC Design (465) | **border.** Datasheet figures read, not explained |
| Referencing, grounding, mains, driven reference | Neural Recording Noise, Referencing, Grounding and Interference (466) | **border.** Limit derived per volt; the volts left there |
| Charge, charge density, stimulation limits | Electrical Neural Stimulation: Recruitment, Charge and Model Limits (506) | **border named only** |
| Scalp practice, ERP components | EEG, Event-Related Potentials and MEG Measurement (473) | two scale bars used as sizes |

**New here and owned by no other row**: the by-hand kit; the range chart with provenance;
the electrode as three numbers read off a spectrum; that only `Re{Z}` makes noise and what
that costs the 1 kHz rule; the share against a capacitive input and who pays it; the
four-number budget; the worked verdict on a claim with every rival beside it.

---

## 9. Drawings

Each is a drawing, labelled where its parts are, in the reading flow, described before and
after. Every label has a line of its own; names of bars stand above their bars; low and
high labels are staggered (N1's four collisions).

- **D1, the range chart.** One vertical logarithmic voltage axis from 0.1 µV to 1 V with
  the rows of 3.2 on it; colour and a text tag carry *kind* (signal, floor, instrument
  limit). The 4000 : 1 between offset and spike is drawn as a bracket. A second, short axis
  for impedances (10 kΩ to 10 GΩ).
- **D2, the jar.** The jar in section: dough, glass, thermometer, room, with the two things
  in a row drawn as two gaps the heat crosses and the share marked between them; a sun
  arrow on the jar labelled "does not average away" and a draught arrow on the thermometer
  labelled "averages away". Beside it the hour as a series of readings with the sun's ramp
  drawn through.
- **D3, the electrode as an object and as a circuit.** The tip in tissue on the left; on
  the right the same picture with `R_s`, the almost-capacitor and the leak drawn on the
  places they come from, then the amplifier's 12 pF. Below, D2's two gaps redrawn as these
  two impedances, so the reader sees the same shape. Colours of the three parts stay the
  same in D4.
- **D4, the spectrum.** `|Z_e|` and `|Z_in|` against frequency on log-log, slopes `−n` and
  `−1` written on the lines, 1 kHz ticked; below, sharing the axis, the share. The two lines
  must be seen to close slightly towards high frequency. A third trace: `Re{Z_e}`, well
  under `|Z_e|`, which is section 5's whole argument in one line.
- **D5, squares that add.** The three terms at the input as squares whose areas add: 9.12,
  3.33, 2.40 µV on a side, and the total 10.00 beside them. Then the same with the hash
  removed, where the electrode's square is suddenly the big one.
- **D6, the claims.** For each claim one horizontal axis of ratio with the line at 5; the
  full sum as a bar from its lowest to its highest row; each rival as a mark with its name
  above it. Marks are told apart by shape and text, not by colour alone.

Checked at design time: no label within reach of a line or axis at either end of any
control; nothing clipped at 390 px or at 768 px with 200 % text; tables that become cards
on a phone have every row and column named in full, with the condition in the heading.

---

## 10. Labs (each shows its result at once; no prediction step, no gate)

- **Lab A, the budget.** Controls: magnitude at 1 kHz, `n`, `R_s`, leak, band edges, hash,
  peak. Shows D5 live, β, the total, the ratio, the verdict at 5, and beside it every
  rival's figure. Reset. Built from the same program as the tables of section 7, so
  `check_claims.py` compares lab and section.
- **Lab B, the two impedances.** Controls: magnitude at 1 kHz, `n`, `C_in`. Draws D4 live.
  Readouts: loss at the band edges and the shortcut's figure. 10 Hz–10 kHz only, with the
  reason in the caption.
- **Lab C, the jar.** Controls: wall, air path, readings per side, scatter, display step,
  sun. Shows the hour and what arrives. Cut first if stage 2 runs long.

In stage 2 every control is dragged to both ends and looked at; the full range is swept
automatically for marks inside the drawing, finite readouts and no console error; each end
is tested against the unclamped calculation; small readouts use significant digits.
Unreachable combinations (4.1) show "no such electrode" instead of a number.

---

## 11. Programs shipped

`public/learn-code/neuro-circuits/`:

1. `units.py`: the by-hand kit and the three exact checks (12 pF, converter count, the
   datasheet's resistor table).
2. `electrode.py`: the model of 4.1 without `Q`; magnitude, phase, real part; the share;
   the unequal-pair limit; the guard, with a test that the achieved magnitude matches.
3. `noise.py`: the band integral, the closed form, the ratio, `sqrt(k_B T_K/C_e)`, and tests
   that they agree as section 7 demands.
4. `verdict.py`: the budget with the share in it, the four claims, every arm, both
   conventions.
5. `jar.py`: section 2's arithmetic.
6. `check_claims.py`: recomputes every number in prose, captions, labels and tables and
   compares the labs with the sections.

From scratch in NumPy first; then the ordinary-tool route (`scipy.integrate.quad`,
`scipy.optimize.brentq`) shown with its cost, only if SciPy is already installed (no
installs). Saved outputs in the repository are exactly what the programs print.

---

## 12. Practice (none answered in the body, the drawings, the program outputs, any label or any reachable lab state; checked in stage 2 by search)

1. The datasheet's table allows a 10 % rise. Work out the largest standard resistor for a
   **20 %** rise at 2 kHz, resistors on both inputs.
2. An electrode reads 300 kΩ at 1 kHz; its spectrum flattens at 20 kΩ at the top, and the
   sloping part has a phase of −67.5°. Name `n` and `R_s`; give the thermal noise over
   500–8000 Hz, what the 1 kHz rule says and what `sqrt(k_B T_K/C_e)` says.
3. Two scalp electrodes read 3 kΩ and 9 kΩ; the amplifier presents 50 MΩ from each input to
   the reference. What rejection does the pair allow, and how many microvolts appear per
   volt of common voltage?
4. Another jar: wall worth 4, air path worth 3, a claimed rise of 0.7 °C, 30 readings a
   side that scatter by 0.3 °C. What arrives, how far above the scatter does it stand, and
   is a display that steps by 0.01 °C instead of 0.1 °C worth buying?
5. You need a ratio of 5 on a 30 µV peak over a hash of 15 µV rms. Is there any band or any
   electrode that gets you there? Say what it means that there is not.
6. A claim says "spikes of 45 µV at SNR 4" and names no convention. Work it both ways
   against a hash of 10 µV rms and say what the claim must add to be checkable.
7. Show that `4 k_B T_K R Δf` is a voltage squared, and turn Johnson's `(2kT/π)…dω` into the
   per-hertz form.
8. An 800 kΩ electrode is tested in salt water over 1–300 Hz and reported at 3 µV rms in
   total. What does each rival say, and which single extra measurement would settle it?

Each has a hint and a worked solution; every hint and every solution is run once in stage 2
before it is printed.

---

## 13. Words and symbols, reconciled with `neuro-terms.md`

**Taken over unchanged** (each used exactly as its owner defines it): N3's **the hash**,
`σ_bg` (µV rms), `A` peak amplitude (µV), `r` distance from the electrode (µm), **trace**;
N1's **the four obligations** (round 2 wording), **the no-model rival**, **a limit, not a
rival**, **the decade chart** (linked); N2's **exchange rate**; N5's **dish / animal /
person**; the markers **[source] / [choice] / [ours]**.

**Given way** (twelve):

| This row wanted | Owner | This row uses instead |
|---|---|---|
| the ladder (of sizes) | N2: stations with their times | **the range chart** |
| the background, `σ_bio` | N3: the hash, `σ_bg` | N3's word and symbol |
| `Q` for the constant-phase coefficient | N1: charge | no letter: the element is pinned by `Z_c` and `n` |
| `g(f)` for the share | N2: standard gravity | **β(f)** |
| `v` for voltages | N1: conduction velocity | `V` with a subscript; noise terms are `σ` |
| `Z₁`, `Z₂` for two electrodes | clashed with this row's own `Z₁` = 1 kHz magnitude | `Z_a`, `Z_b`; the magnitude is `Z_1k` |
| "the recording chain" | N1: the chain of links | **the recording path** |
| "legs" of a differential input | N2: a leg is a stretch of a timed route | "each input" |
| "single units" in the opening claim | N3: a unit is a sorter's hypothesis | "spikes from single cells" |
| the four obligations in their first wording | round 2 revised them | the round 2 wording |
| "mismatch" for two unequal electrodes (first draft, 4.8) | N5: the mismatch, *m* (N5 raised this clash) | **an unequal pair**, "the difference `ΔZ`"; the word mismatch does not appear on this page |
| `T` for temperature | round 3: N3's threshold in µV | `T_K` (and see clash 2) |

**Clashes this row cannot settle, sent to the coordinator**:

1. **unit.** N3's *a unit* is a sorted group of detections; this lesson's title and half its
   sentences use *unit* for a physical unit. Proposal: on this page *unit* always means a
   physical unit and N3's sense never appears; N3's page is unaffected.
2. **`T`.** Round 3 agreed `T` as N3's threshold in µV. Every book and the datasheet write
   thermal noise with `kT`, and N5's block already lists `T` as N6's. This row has given
   way and writes absolute temperature as **`T_K`**; it asks the coordinator whether the
   product `k_B T` may stand on this one page, where no threshold has a symbol.
3. **The hash, `σ_bg`, `A`** are N3's proposals and no round has ruled on them. This row
   follows whatever the round decides.
4. **"a reading".** N2's rework defines *a reading* as one measurement of one leg of one
   person with a stated error, and N1 has *the reading* for what a device measures. The
   jar's thermometer "readings" are single measurements with a stated scatter, which fits
   both; if either owner objects, the jar says "looks at the display".
5. **Round 2 reserves "response against stimulus strength: N6".** This row's brief leaves
   stimulation to later rows and nothing here teaches it. Either the reservation means a
   different row, or the brief changed; the coordinator should say which.

**Proposed by this row** (added to `neuro-terms.md` as proposals):

| Symbol or word | Meaning | Unit |
|---|---|---|
| `f`, `f₀` = 1 kHz, `f₁`, `f₂`, `Δf` | frequency; the reference frequency; **the band**'s edges and width | Hz |
| `Z(f)`, `\|Z\|`, `Re{Z}` | impedance, magnitude, real part | Ω |
| `Z_e`, `Z_in`, `Z_1k` | the electrode's impedance; the amplifier's input impedance to the reference; `\|Z_e\|` at 1 kHz | Ω |
| `R_s`, `R_ct` | the part that does not change with frequency; **the leak** across the almost-capacitor | Ω |
| `n`, `Z_c` | the **constant-phase exponent** (phase −90n degrees); the element's magnitude at 1 kHz | —, Ω |
| `C_in`, `C_e` | input capacitance; the capacitance an electrode's 1 kHz magnitude amounts to, `1/(2π f₀ Z_1k)` | F |
| **β(f)** | **the share**: the fraction of a tissue voltage that reaches the input | — |
| `k_B`, `T_K` | Boltzmann's constant; absolute temperature in kelvin (round 3 gives `T` to N3's threshold) | J K⁻¹, K |
| `S_V(f)` | voltage noise density | V²/Hz |
| `σ_th`, `σ_amp`, `σ_tot` (with N3's `σ_bg`) | thermal, amplifier, total | µV rms |
| `V_tis`, `V_in`, `V_cm`, `V_diff` | voltage in the tissue, at the input, common to two inputs, between them | V |
| `N` | number of readings averaged | — |
| **the band** | always named beside any rms figure | — |
| **the floor** | `σ_tot` in a named band; never "noise floor" without the band | — |
| **the full sum** | thermal noise from `∫Re{Z}df` | — |
| **the 1 kHz rule / rival** | `sqrt(4 k_B T_K · Z_1k · Δf)`, an impedance at 1 kHz and nothing else | — |
| **the repaired rule** | `sqrt(k_B T_K / C_e)` | — |
| **the datasheet rival** | the manufacturer's noise figure taken alone | — |
| **the peak ÷ hash rival** | `A/σ_bg`, no instrument | — |
| **the ratio** (SNR) | peak over rms in a named band, said in words at first use | — |
| **the range chart** | this row's figure of sizes | — |

Notes for later rows, also added to `neuro-terms.md`: a published amplitude or noise figure
that does not say rms or peak-to-peak is about six times wide; rows 463, 465, 466, 473 and
475 will meet this. The recording path divides spike, hash and thermal noise alike, so only
the amplifier's term feels the share.

---

## 14. Claim ledger

Kind of each source, for the sub-markers: rows 1–3 constants and the law; rows 4–6
**datasheet**; row 7 a review (its 28 µm **measured**, its 18 µm **model**, its 0.5 MΩ and
10 kHz **assumed there**); row 8 lecture notes (1 MΩ **assumed there**); rows 9–11
**measured**; row 12 an abstract's statement; row 13 **limit**; row 14 an idealized
figure's scale bars (neither a measurement nor a limit, and the page says so); row 15
**model**.

How read by the second author, today: **image** = the page was rendered and looked at;
**text** = the document's running text was read in the first author's saved extraction;
**page** = the publisher's or archive's own web page was opened. The first author fetched
the six documents; the second author fetched nothing but the four web pages marked "page".
The fetch tool returns short quoted fragments and its own summary (N4's note): every "page"
entry below rests on a **quoted fragment**, none on the summary.

| # | Claim used | Source | How read |
|---|---|---|---|
| 1 | `k_B` = 1.380 649 × 10⁻²³ J K⁻¹, exact | NIST, 2022 CODATA, `physics.nist.gov/cgi-bin/cuu/Value?k` | page |
| 2 | Mean-square current `(2kT/π)∫R(ω)\|Y(ω)\|²dω`; `R(ω)` "is the real component of impedance of the conductor" | J. B. Johnson, "Thermal Agitation of Electricity in Conductors", *Phys. Rev.* **32**, 97 (1928), abstract | page (abstract only; full text not sought) |
| 3 | The force is calculated from thermodynamics and statistical mechanics and agrees with experiment | H. Nyquist, "Thermal Agitation of Electric Charge in Conductors", *Phys. Rev.* **32**, 110 (1928), abstract | page (abstract only) |
| 4 | `sqrt(4kTR·BW)`; `kT = 4.12 × 10⁻²¹ J` at 25 °C; the six-row table; 2.4 µV rms baseline; resistors on both inputs; 5 nA into 1 MΩ gives 5 mV; 12 pF = 10 + 0.4 + about 1.6 pF, "13 MΩ at 1 kHz" | Intan Technologies, *RHD2000 Series Digital Electrophysiology Interface Chips*, datasheet of 11 Dec 2012, updated 8 Dec 2023, p. 29 | **image** |
| 5 | AC input range ±5.0 mV; allowable DC offset ±0.4 V; CMRR 82 dB typical at 50/60 Hz and 1 kHz; bias current < 20 pA within ±0.2 V; `C_in` 12 pF; `\|Z_in\|` 1300 MΩ at 10 Hz, 13 MΩ at 1 kHz; noise 2.4 µV rms, conditions blank, "Typical. Varies slightly (< 15%) with amplifier bandwidth"; table headed 25 °C | same datasheet, p. 7 | **image** |
| 6 | Band edges programmable, lower 0.1–500 Hz, upper 100 Hz–20 kHz | same datasheet, p. 1 | text (running text of the feature list) |
| 7 | Peak of spikes from adjacent neurons 0.1–1.0 mV; falls roughly as `e^(−r/r₀)`, `r₀` ∼ 28 µm in salamander retina and cat cortex, ∼ 18 µm in a simulation; Johnson noise for 0.5 MΩ and 10 kHz ≈ 9 µV; interference from other neurons "has been reported to exceed the Johnson noise"; "> 10–20 µV of voltage fluctuations"; the ratio defined as peak over the fluctuation floor | A. H. Marblestone et al., "Physical Principles for Scalable Neural Recording", arXiv:1306.5709, pp. 7 and 9 | text |
| 8 | Neuron resistance at rest about 100 MΩ to 10 GΩ; single-channel current of order 1 pA; Johnson noise of 1 MΩ over 10 kHz ≃ 12 µV, "the root-mean-square level"; five times it as an "eye-ball signal-to-noise ratio" of 1 | D. Kleinfeld, *Physics 178/278* lecture notes, UC San Diego, §2 | text |
| 9 | Element written `1/(Q(iw)^n)`; `n` "between 1 and 0.88"; fitted resistances 0.7 and 0.98 MΩ against 97 MΩ; 0.3 to 84 MΩ in cited work; spectra taken from 1 Hz to 500 kHz in phosphate buffer | S. Greenhorn et al., "Ultrathin, flexible and MRI-compatible microelectrode array for chronic single units recording within subcortical layers", arXiv:2402.04389, p. 6 | **image** |
| 10 | `\|Z\|` at 1 kHz about 44 kΩ and 67 kΩ (graphene, gold), 46 kΩ TiN; model of a resistance in series with two parallel stages | same, p. 5 | **image** |
| 11 | Band-pass 300 Hz–10 kHz; background 20 µV, convention not stated; spikes 100–400 µV peak-to-peak; "S/N=5 – 20"; rats, N = 3 | same, p. 10 and methods | text |
| 12 | A single-frequency (1 kHz) impedance figure "does not offer sufficient spectral impedance information" | A. Akwaboah and R. Etienne-Cummings, "HermEIS: A Parallel Multichannel Approach to Rapid Spectral Characterization of Neural MEAs", arXiv:2403.07758, abstract | page |
| 13 | Input impedance greater than 10 MΩ; CMRR more than 90 dB; 16 bits recommended, 0.3 µV at ±10 mV; minimum sampling rate 256 Hz; scalp electrode impedances less than 10 kΩ | W. O. Tatum et al., "Minimum Technical Requirements for Performing Ambulatory EEG", invited review for *J. Clin. Neurophysiol.*, manuscript hosted by the American Clinical Neurophysiology Society, pp. 3–4 and 7 | text |
| 14 | Raw EEG against a −30 µV bar, averaged components against −3 µV bars; caption: "Idealized event-related potential (ERP) waveforms" | G. F. Woodman, "A brief introduction to the use of event-related potentials in studies of perception and attention", *Atten. Percept. Psychophys.* 72 (2010), Figure 1, p. 2033 | **image** |
| 15 | Hash 21.8 µV rms, band 300–6000 Hz, band-pass peak gains 0.736 to 0.940 | N3's design, `neurons-synapses-neural-signaling/research.md` §6: a neighbour's simulation, linked as such | text |

**Stopped, per the batch rule.** PMC answered the first author's request for Lempka et al.
(2011) with a bot check; that document was dropped and no other copy opened. Nothing rests
on it. The sampling-rate figure in row 13 is read but **not used** (row 437's).

**Deliberately absent.** Tissue resistivity and any geometric formula for `R_s`; an
amplifier noise density in nV/√Hz (the first author invented one in an early pilot and
removed it); the amplifier's current noise through the electrode (the datasheet gives none);
any `n` for a scalp electrode. Each is named on the page as not known here.

---

## 15. Shared files

`neuro-terms.md`: this row has **added its own proposals only** (a world line and an N6
block; the first author had added nothing, although N5's entry mentions the hives). Nothing of another row's was edited. Clashes 1 to 5 of section 13 are for the
coordinator and were not raised with other authors.

---

## 16. Open questions for the design reviewer

1. **Claim C is a borderline by construction** (50 µV over 10 µV is exactly 5 before the
   instrument). It is the case that shows the instrument's 4 % deciding and the hash's
   uncertainty swamping it. Honest example, or too neat? A 60 µV version passes everywhere
   at hash 10 (5.75–5.83) and teaches less.
2. **The repaired rule was found after the pilots.** It is exact only for `n` = 1. Section
   7 line 9 scores it; is that enough, or should it be left as a Deeper remark?
3. **The hash range rests on two sentences**: a review's "> 10–20 µV" and one paper's
   "20 µV" without a convention. Rows of the "suppose" table below 10 are ours. Is a third,
   stated-rms source needed before the page says "published figures are 10 to 20"?
4. **The amplifier's 2.4 µV rms is used in every band**, on the strength of "varies
   slightly (< 15 %) with amplifier bandwidth". Below 300 Hz that may flatter the amplifier.
   The page says so; should the low-band rows carry the electrode's term only?
5. **The unequal-pair result** is stated as arithmetic on a guideline's own numbers, with no
   statement about practice. Right register for the module rule?
6. **The datasheet's 82 dB** is likewise the chip alone, but its inputs share a reference
   pin of 325 pF, so 4.9's condition (the same `Z_in` from each input to the reference) may
   not describe it. The page therefore applies 4.9 only to the scalp case. Should it say
   anything about the headstage?
7. **Three labs or two**, and is section 8 a section or a coda?
8. **One stage or two** in the electrode model (the source fits two).

---

**DESIGN READY**

**Story in ten lines.** (1) A slide claims 25 µV spikes at a ratio of 5 on a 1.2 MΩ wire.
(2) First the same job in degrees: a thermometer taped to a jar sees a share set by two
things in a row, a scatter that averages away and a sun that does not. (3) Sizes by hand:
prefixes, three products, 0.131 µV per √(MΩ·Hz), decibels, and the range chart. (4) The
electrode is a small resistance, an almost-capacitor and a leak. (5) What it takes: a share,
8 % at 1.2 MΩ against 12 pF, flat with frequency, and the 1 kHz number is enough for it.
(6) The share falls on spike and hash alike, so only the amplifier feels it. (7) What it
adds: thermal noise from the real part only; the 1 kHz rule is 1.9–4.9× too large in the
spike band and 1.7–2.2× too small below 300 Hz when there is a leak. (8) In tissue the hash
is the big square: a perfect electrode buys 7 %, half the hash 63 %, 28 µm closer 172 %; on
the bench the electrode buys 87 %. (9) Four claims decided with every rival beside the full
sum; peak ÷ hash nearly wins in tissue. (10) At the scalp the same sums say thermal noise is
irrelevant and matching is what low impedance buys.

**Pilot numbers.** Datasheet table: 6 of 6 rows. Closed form against integral: 3.4 × 10⁻⁹.
`sqrt(k_B T_K/C_e)` = 5.6823 µV both ways. Share at 1.2 MΩ: 5.30 % to 10.16 %; shortcut
8.30 %. Thermal, 1.2 MΩ: spike band 2.01–5.23 against the rule's 9.83; low band with a leak
4.26–5.47 against 2.48. Budget for claim A: 10.00 µV rms, ratio 2.28. Claims at hash 10:
A 2.28 (2.10–2.42), B 5.15 (4.13–5.70), C 4.81 (4.79–4.86); D 2.40–5.89 µV rms against the
rule's 10.12. Peak ÷ hash: 4 %, 10 % and 17 % high. N3's floor raised 2.3 % by the
instrument. Scalp: 0.082 µV rms; 80 dB at 1 kΩ of difference; 316 Ω for 90 dB.

**World.** The thermometer taped to the jar of starter (replaces the first draft's hive
scale).

**Open.** The eight questions of section 16 and the five clashes of section 13.

---

## Design review

Independent design reviewer, 26 December 2026. Read: this file in full, `neuro-brief.md`,
`neuro-terms.md` (rounds 1 to 4 and all proposal blocks), `p6.py`/`p7.py` outputs, the saved
texts, and six page images (datasheet pp. 7 and 29, Greenhorn pp. 5 and 6, Woodman pp. 2032
and 2033). Own code: two NumPy programs written from the formulas of section 4, not from
`p6.py` (3001-point logarithmic grids, bisection for `Z_c`), run through `small.sh`.
**Processor time: 2.2 s + 4.1 s = 6.3 s of the 4 minutes allowed.** Nothing fetched, no
agents, no git writes.

**Verdict: APPROVED WITH CHANGES.** The arithmetic is right: every figure I recomputed
came out as printed, with the three exceptions in change 6. What has to change is what
two sources are said to say, what the opening may promise, and what a reader of a
foundation row is given before the budget.

### What reproduces (mine against the design)

| Figure | Design | Mine |
|---|---|---|
| µV per √(MΩ·Hz), 37 °C / 25 °C | 0.131 / 0.128 | 0.1309 / 0.1283 |
| `sqrt(k_B T_K/C_e)`, 1.2 MΩ; wide integral, `n` = 1, 100 MΩ leak | 5.6823 / 5.6823 | 5.6821 / 5.6823 (`C_e` 132.63 pF) |
| Datasheet resistor table | six of six | 183.50, 73.40, 36.70, 18.35, 7.34, 3.67 kΩ: six of six |
| Share lost at 1 kHz: 67 kΩ, 1.2 MΩ, 5 MΩ (shortcut) | 0.5 %, 8 %, 27 % (8.30 %) | 0.48 %, 8.16 %, 27.18 % (0.50, 8.30, 27.38 %) |
| Share table 5.3, all twenty cells | as printed | identical to two decimals |
| Thermal, 1.2 MΩ, both 6 × 4 tables | as printed | identical to two decimals, all 48 cells |
| Rule ÷ full, spike band; low band with a leak | 1.88–4.90; 1.7–2.2 too small | 1.879–4.899 (1.678 with `R_s` 150 kΩ); 0.453–0.582 |
| Thermal at the input against before it | 3.3263 / 3.6358 | 3.3263 / 3.6358 |
| Claim A budget | share 0.912, total 10.00, ratio 2.28 | 0.9120, 10.0002, 2.2800 |
| Purchases; the "suppose" table | as printed | identical, except the 0.1 MΩ row (change 6) |
| Four claims, every arm of 5.6 | as printed | identical, except C's range (change 6) |
| B passes up to a hash of; C passes below | 10.41; about 9.6 | 10.41; 9.58 |
| Scalp | 0.082 µV; 80 dB; 66 dB; 316 Ω; 100 µV per volt | 0.0817; 80.00 (exact form 80.02); 66.02; 316.2; 100.0 |

**"Spike, hash and thermal noise are divided alike" (4.8) is right, also for the
electrode's own noise.** A thermal source in series with `Z_e` reaches the input through
the same two impedances in a row as a tissue voltage does: `e·Z_in/(Z_e + Z_in)`. In
general `Re{Z_e ∥ Z_in} = (|Z_in|²·Re{Z_e} + |Z_e|²·Re{Z_in}) / |Z_e + Z_in|²`, and with
`Re{Z_in}` = 0 the second term vanishes, which is the identity the pilot found numerically.
Four conditions belong beside it on the page: (a) it holds frequency by frequency; over a
band the thermal term's effective share is 0.9149 where the flat-spectrum share is 0.9120,
equal to 0.3 %, not identical; (b) a resistive input (the scalp's 10 MΩ) adds the second
term, its own noise; (c) the amplifier's *current* noise is not spared, grows with `|Z_e|`
and is unknown here (said in section 14, must also be said at 4.8); (d) the reference
electrode's impedance and noise are not in the picture.

### Changes, in order of weight

**1. Neither "published hash" figure is a hash, and neither states r.m.s.** Marblestone
et al., p. 7 to 9, in the saved text: Johnson noise is one source, interference from other
neurons another, and then "The noise and interference from these sources realistically
produces > 10–20 µV of voltage fluctuations". That is the **whole floor of a recording,
electrode included**, with "more than" in front, kind unstated. Greenhorn et al., p. 10:
band-pass filtering "reducing the background noise down to 20 µV": again the whole
recorded floor, kind unstated. The design enters both as `σ_bg` and then adds an electrode
and an amplifier on top. Consequences, all to be carried through answer points 7 to 10,
section 6 and the chart rows:
- Hash 10 and 20 µV r.m.s. become **[choice]**, bounded above by two published *whole
  floors* of unstated kind. No sentence says "published hash figures are 10 to 20".
- "In tissue the hash dominates" then rests on our arithmetic, and can be shown honestly
  as a remainder: no electrode on the grid plus the amplifier makes more than 6.4 µV
  (central 4.5), so of a 10 µV r.m.s. floor at least 7.7 µV (central 8.9), and of 20 at
  least 18.9 (central 19.5), comes from somewhere else [mine]. Marblestone's "has been
  reported to exceed the Johnson noise" is a second-hand report (their reference 79, not
  read) and is printed as that. This is where Lempka 2011 would have stood; nothing in the
  file cites it, but this one conclusion has no measured source of its own. Say so.
- If the published number is the whole floor, then peak ÷ that number is not a rival that
  comes "4 to 17 % high": it is the ratio as Marblestone defines it (2.50 and 1.25 for
  claim A). The design's 2.28 adds an instrument to a figure that may already hold one.
  Print both readings of the number (it is the hash; it is the whole floor) wherever a
  ratio is concluded, and call the 4, 10 and 17 % "if the figure is the hash alone".

**2. The opening's "no" holds only under one reading of the convention, and the other
reading reverses the lesson, not just the verdict.** Mine, whole grid, claim A: figures
read as peak-to-peak (÷ 6) give 5.21 central, **3.75 to 8.06, 50 of 96 electrodes at or
above 5** for "10 µV", and 4.47, 3.44 to 5.90, 16 of 96 for "20 µV". There the electrode
decides, and peak ÷ hash says 15.0 and 7.5 (188 % and 68 % high): the simple rival that
"nearly wins" collapses. Since neither source states the kind (change 1), this is not a
footnote of section 7. The verdict on A is fixed as: **"not possible if the floor figures
are r.m.s. (1.2 to 2.4); undecided, and decided by the electrode, if they are
peak-to-peak (3.4 to 8.1)"**, and that sentence stands in the opening, in section 7, in
the answer and in the closing table. Answer point 10's "not possible for any electrode at
any published hash" is withdrawn.

**3. Say the honest headline in every place that concludes, and add the rival that is
missing.** Yes: with a hash of 10 µV r.m.s. or more, the instrument hardly matters and
the circuit work pays at the bench, at the extremes (5 MΩ: share 0.718, peak ÷ hash 17 %
high), under a small hash, and in telling which term to change. The opening and answer
points 7 to 9 say it. Sections 4 and 5 do not (their "verdicts" judge only the 1 kHz
rule), nor does the closing-table plan or a Readiness line. Add one sentence to each:
what the simplest rival gives there. And add the simple rival nobody tried: **peak ÷
√(hash² + datasheet²)**, the two numbers a reader has with no electrode model at all. It
gives 2.43, 5.83 and 4.86 against the full sum's 2.28, 5.15 and 4.81 (6.6 %, 13 % and
1.1 % high; it is the design's own "perfect electrode" row). It is the best simple form
and takes the place of bare peak ÷ hash in the headline; B is the one claim where it is
not enough, because the missing term there is the electrode's thermal noise (3.55 µV at
the input behind a share of 0.718).
The 1 kHz rule is now scored fairly: bare and with the same terms, authors' own "≈"
quoted, the "both directions" sentence withdrawn. Two small things: say that the "rule +
amplifier + hash" arm applies no share (with the shortcut share it is 1.75 instead of
1.76), and say that the low-band error of the rule matters only on the bench, since below
300 Hz tissue holds the slow field (N3's reservation to rows 436 and 447), against which
5 µV is nothing.

**4. The repaired rule: scored on all four claims it does not earn the name.** Mine,
with amplifier and hash at 10: A 2.13 (full 2.28; better than the rule's 1.76), C 4.82
(4.81), **B 3.87, below every one of the 96 rows (4.13 to 5.70): it rejects a recording
that can exist, as the 1 kHz rule does**; D 6.17 µV without the share, which says a
possible bench claim of 6 cannot be, and 5.74 with the shortcut share, which lets it pass.
It is the noise of all frequencies for `n` = 1 and `R_s` = 0, so in a narrow band it
overshoots (5 MΩ: 11.6 µV against 4.9). Ruling on question 2: it goes in a Deeper part
of section 5 as **the capacitor cap**, marked on the page as found after the pilots, with
its four scores in the claims table and the form (share applied or not) stated; it leaves
the numbered answer and the list of things the engineer does. Practice 2's electrode
(`n` = 0.75, outside the grid) has the cap *below* the truth (2.84 against 3.00 µV): keep
it, and let the solution say so.

**5. The title promises physical units and circuit foundations to a foundation-level
reader; the design gives units and one specialist circuit.** `neural-expansion.js` plans
this row as voltage as a difference, current-resistance-power, capacitance and stored
charge, a small network, an RC transient and an impedance plot, and *Membrane Biophysics*
names this row as its prerequisite. The design states `1/(2πfC)` and one time constant in
a list and never teaches Ohm's law, series and parallel, `Q = C·V`, or why a voltage
changes gradually. Add, between the jar and the electrode, one short section by hand:
Ohm's law with its unit check; two things in a row and two side by side (the jar is the
first); a capacitor as `Q = C·V` and `I = C·dV/dt` with one product by heart; **the step
response of R and C**, for which the jar already has the picture (the thermometer lags
the glass) and the page already has the numbers (14.4 µs, corner 11 kHz); then `1/(2πfC)`
as the same thing seen frequency by frequency. Charge appears as a quantity with its unit
(link N1's 0.905 pC); stimulation stays row 506's. The kit of 3.1 is early enough, but the
reader is only shown it: before section 4 the page makes the reader do three things with
the result printed below each: a prefix product, a decibel conversion, and the unit check
already planned. Practice then needs one RC item. If length is the worry, the cut is
Lab C and the averaging paragraph of 5.8, not this.

**6. Three places where the fixed grid and the pilot disagree.** (a) Claim C's range is
printed as 4.79–4.86; on the grid of section 7 (`R_s` = 50 kΩ is below 67 kΩ) it is
**4.67–4.86** (lowest: `R_s` 50 kΩ, `n` 0.8, 12 MΩ leak), so success line 7's "within
5 % of 5" fails as written. Either cap `R_s` at 10 kΩ for that site with a stated reason,
or print 4.67. (b) The purchase row "electrode 1.2 MΩ → 0.1 MΩ" (+5.8 %, total 10.28) is
at `R_s` = 10 kΩ, not the central 50 kΩ: at 50 kΩ it is 2.38, +4.3 %; at 0, +6.2 %. Name
the `R_s`. (c) The 67 kΩ site's own fitted leaks, 0.7 and 0.98 MΩ (checked on the image of
p. 6), are not on the grid, which stops at 12 MΩ. Add them for claim C: 4.80 to 4.82,
verdict unchanged. Also say on the page that `n` and the leak ranges come from 44 to 67 kΩ
sites in buffer under a 500 mV bias and are *applied* to a 1.2 MΩ wire and a 5 MΩ tip as a
[choice]; no source read gives either for those.

**7. The scalp section reads the 90 dB wrongly and twice speaks about practice.** The
document asks that *amplifiers* have "a Common Mode Rejection Ratio (CMRR) more than 90 dB
to improve signal-to-noise ratio": a property of the amplifier. What an unequal pair lets
through is a different limit. So "two of the guideline's numbers are compatible only if a
third condition holds" is withdrawn; the sentence is: *at the stated minimum of 10 MΩ, a
1 kΩ difference between two electrodes lets through what an 80 dB amplifier would, so
there the electrodes, not the amplifier, would set the limit* [ours, on the document's
numbers, per volt of common voltage]. Strike "the low-impedance rule at the scalp is
sound" and "why does every scalp guideline insist" (one document was read; soundness is a
judgement of practice). With that, "arithmetic on the document's own numbers, no statement
about practice" is the right register (question 5); call the document what it is, an
invited review hosted by the society whose running title says guideline. 5.8's 400
repeats treats a 30 µV scale bar as an r.m.s. and a 3 µV bar as a peak: write "suppose".
Question 6: one sentence and no number of ours. The chip's 82 dB is the chip alone
[source: datasheet, typical]; the same table (image of p. 7) gives the shared reference
pin 325 pF, 50 MΩ at 10 Hz and 0.5 MΩ at 1 kHz, against 12 pF on each input, so the two
paths are unequal by design and 4.9 does not describe them. Left to row 466.

**8. The amplifier's 2.4 µV r.m.s. in every band is a [choice] and is marked so**
(question 4). The datasheet gives no band for it. Print how far it can move the one
claim it touches: B central 5.30 / 5.21 / 5.15 / 5.08 for 1.36 / 2.04 / 2.40 / 2.76 µV,
and 56 / 51 / 41 / 39 of 96 electrodes at or above 5; A moves from 2.33 to 2.26. Low-band
rows carry the electrode's term only.

**9. N3's figure.** N3's design review found its hash to be 28.9 µV, not 21.8, unless N3
declares 21.8 a choice. The instrument adds **2.27 % at 21.8 and 1.30 % at 28.9** (mine).
Until N3 is closed the page prints neither as "N3's floor"; afterwards it prints the one
N3 ends with, and the chart row follows.

**10. Sources.** Verified on the images: datasheet p. 7 (±5.0 mV, ±0.4 V, 82 dB typical
at 50/60 Hz and 1 kHz, < 20 pA within ±0.2 V, 12 pF, 1300 and 13 MΩ, 2.4 µV r.m.s. with a
blank conditions cell and "Typical. Varies slightly (< 15%) with amplifier bandwidth",
heading 25 °C) and p. 29 (formula, `kT` = 4.12 × 10⁻²¹ J, six rows, both inputs, 5 nA and
1 MΩ, 10 + 0.4 + about 1.6 pF, 13 MΩ); Greenhorn p. 5 (44, 67, 46 kΩ; 1 Hz to 500 kHz;
`R_0` in series with two Randles circuits) and p. 6 (the element, 0.7 and 0.98 against
97 MΩ, 1 to 0.88, 0.3 to 84 MΩ); Woodman Figure 1 (bars of −30 µV and −3 µV; "Idealized").
Verified in the text: the five ACNS numbers; Kleinfeld's 12 µV and "eye-ball" sentence.
Lempka 2011: no sentence cites or needs it except as said in change 1. Hodgkin and Huxley
1952: not in this file.
**The six PDFs.** The ledger says only "the first author fetched the six documents". It
gives **no address, no host and no statement that the site served the file openly** for
any of them, and the scripts in the folder only read local files. From the files
themselves: the datasheet is Intan's own (dated 11 Dec 2012, updated 8 Dec 2023); the ACNS
file is a Word print of the manuscript; `flexmea.pdf` is a *Science Advances* manuscript
template; the Marblestone file carries no arXiv stamp; the Kleinfeld file's embedded
title is "Advanced Spike Sorting.ppt"; **`woodman2010.pdf` is the publisher's typeset
article** (InDesign, doi 10.3758/APP.72.8.2031), on a day when PMC bot-checked the same
author. I cannot tell from anything saved whether any of the six was refused first or
came by a second route. The brief forbids downloads of weights and data sets; whether six
papers count is the owner's call. Nothing was deleted. Until it is decided, stage 2 adds
the address of each to the ledger if the first author's log can be found, and otherwise
writes "origin not recorded".

**11. Smaller.** (a) Round 3 already agreed the hash, `σ_bg` and `A`: section 13's
clash 3 is closed. (b) Round 4: "measured" is never said of a computation; the success
lines' "measured range" becomes "computed range" on the page. (c) 0.131 µV per √(MΩ·Hz) is
a constant in a square-root law, not N2's exchange rate (a derivative): call it the
thermal constant. (d) Greenhorn's title contains "single units"; it stands in the
reference list as printed and nowhere else. (e) N3's hash is "the floor a threshold sits
on"; this row's floor is the total. Say once that the hash is the floor's largest part
in tissue, so the two uses do not collide. (f) The opening's slide sentence and all four
claims are invented; say so where they first appear.

### The open questions of section 16

1. **Claim C**: keep it. Say on the page that it was built on the border, and give the
   60 µV version in one line (5.60–5.83 on the full grid, passes everywhere) so the border is seen as the
   exception.
2. **Repaired rule**: change 4.
3. **Hash range**: change 1. A third source would have to state r.m.s. *and* separate the
   hash from the instrument; without one the figures are a [choice] under two bounds.
4. **Amplifier per band**: change 8.
5. **Register of the unequal pair**: right, after change 7.
6. **82 dB**: one sentence, change 7.
7. **Labs and the scalp**: two labs (the budget, the two impedances); the jar is a drawing
   with its worked numbers. The scalp stays a section, short: it is the control against
   "impedance never matters" and the page's only second circuit.
8. **Stages**: one. Say the source fits two. A two-stage control row only if the fitted
   values are read from the source's table on a page image.

### Success lines fixed for stage 2 (replace section 7's list where they differ)

1. Closed form against the integral below 10⁻⁶; datasheet table six of six; 12 pF within
   2.5 %; one count within 2 %; `sqrt(k_B T_K/C_e)` to four digits. Unchanged.
2. Spike band, rule ÷ full above 1.5 on every row; low band below 0.65 on every row with
   a leak; the no-leak corner printed. Unchanged.
3. Budget at hash 10: every instrument change below 10 %, the halved hash above 40 %; at
   hash 0 the perfect electrode above 50 %. Every row names its `R_s`.
4. Claim A: every row below 5 at hash 10 and 20 r.m.s.; **and** under the peak-to-peak
   reading the range straddles 5 at "10 µV" (expected 3.75 to 8.06). If it does not
   straddle, the verdict sentence of change 2 is rewritten from what the rows give.
5. Claim B: range straddles 5 at hash 10, every row below 5 at hash 20; the count of rows
   at or above 5 is printed (expected 41 of 96) with its movement under the amplifier
   figure. Claim C: every row between 4.6 and 4.9 at hash 10 on the full grid including
   the two source leaks. Claim D: every row at or below 6.0.
6. Simple rivals at hash 10 r.m.s.: peak ÷ √(hash² + datasheet²) within 15 % of the
   central full sum on A, B and C; bare peak ÷ hash within 20 %. Both printed again under
   the peak-to-peak reading, where they are expected to fail by more than 50 %.
7. The capacitor cap is scored on A, B, C and D, with and without the share. No success
   is required of it; its worst row is printed.
8. Common-mode: 90 dB against 10 MΩ needs a difference below 316.3 Ω.
9. The headline is present, with its condition (hash 10 µV r.m.s. or more), in the
   opening, sections 4 to 8, the answer, the closing table and Readiness; checked by search.
10. The short route is walked once: Ohm's law, the capacitor, the RC step, decibels and
    prefixes are each defined on it before first use.

### Computing limit

18 processor minutes set for design and lesson together; 5.0 used by the design; this
review used 0.1 of its own allowance. The limit stays at 18, the line to stop and ask at
14.4. The changes add no heavy run: the new arms are closed-form or one integral each,
and my whole grid with every arm cost 2.2 s on 3001-point logarithmic grids, so the
shipped programs need neither 200 001 nor 20 001 points; check one row against a finer
grid and say the digits that hold.

---

## Stage 2: frozen plan (written 26 December 2026, before the final run)

Written after the design review above and the coordinator's rulings, and **before**
`python finals.py` wrote `results.json`. The programs are in
`public/learn-code/neuro-circuits/`. A settings run (`python finals.py --pilot`, saved as
`pilot.json` and `pilot.txt`) was made first to check the reviewer's numbers with our own
code; nothing in the grid, the arms or the lines below was changed after it.

### What the review and the rulings change in the design above

Where this block and sections 1 to 16 disagree, this block holds.

1. **Hash 10 and 20 µV r.m.s. after the band are a [choice]**, under two published *whole
   floors* of unstated kind ("> 10–20 µV of voltage fluctuations", "the background noise
   down to 20 µV"). No sentence says "published hash figures". That the hash is the largest
   part of such a floor is **our remainder argument**: the electrode on our grid plus the
   amplifier cannot account for the floor. Every concluded ratio is printed under both
   readings of the figure (it is the hash; it is the whole floor) and both kinds (r.m.s.;
   peak-to-peak).
2. **Verdict on claim A**, in the opening, section 7, the answer and the closing table:
   *not possible if the floor figures are r.m.s.; undecided, and decided by the electrode,
   if they are peak-to-peak.* Answer point 10 of section 1 is withdrawn.
3. **The headline with its condition** (at a hash of 10 µV r.m.s. or more the instrument
   hardly matters; circuit work pays at the bench and at the extremes) stands in the
   opening, sections 4 to 8, the answer, the closing table and Readiness. The simple rival
   to beat is **peak ÷ √(hash² + datasheet²)**.
4. **The capacitor cap** (the "repaired rule" is not a name): a Deeper remark in section 5,
   marked as found after the pilots, scored on all four claims with and without the share;
   out of the numbered answer.
5. **A by-hand section between the jar and the electrode**: Ohm's law with its unit check;
   two in a row and two side by side; `Q = C·V` and `I = C·dV/dt`; the step through R and
   C (the thermometer lags); then `1/(2πfC)`. Before section 4 the reader does a prefix
   product, a decibel conversion and a unit check, each with its result below it. One RC
   practice item. **Two labs** (the budget, the two impedances); the jar is a drawing.
6. Claim C's range is printed on the full grid with the site's own two leaks; every
   purchase row names its `R_s`; the page says that `n` and the leak ranges come from 44 to
   67 kΩ sites in buffer under a 500 mV bias and are applied to a wire and a tip as a
   [choice].
7. **Scalp**: 90 dB is a requirement on the *amplifier*; what an unequal pair lets through
   is a separate limit, per volt of common voltage, on the document's own numbers. Struck:
   "the low-impedance rule is sound", "every scalp guideline insists", "two of the
   guideline's numbers are compatible only if". The chip's 82 dB gets one sentence and no
   number of ours.
8. **The amplifier's 2.4 µV r.m.s. in every band is a [choice]**, with claim B's
   sensitivity to it printed. Low-band rows carry the electrode's term only.
9. **No figure of N3's is printed** (its hash is under correction). The page links N3 for
   what the hash is.
10. The slide sentence and all four claims are **invented** and say so where they first
    appear. "Measured" is never said of a computation.
11. Words: *unit* is a physical unit only; `k_B·T_K`; *an unequal pair*; 0.131 µV per
    √(MΩ·Hz) is **the thermal constant**; **[source: datasheet]** with typical/guaranteed
    and its conditions.

**Woodman 2010 is not a source we may use** (coordinator's ruling: the saved file is the
publisher's typeset article, nothing records how it was obtained, and PMC bot-checked the
first author that day). The scalp section is built without it: no scale-bar figure, no
"30 and 3 microvolt" attributed to anything; the averaging arithmetic is a "suppose" on two
values marked [choice]. **What would return if the owner clears it**: the two scale bars of
its idealized Figure 1 as sizes on the range chart, and the sentence that averaging is how
a component of a few microvolts is brought out of an ongoing signal ten times larger. The
file was not opened again in stage 2 and no other copy was looked for. Ledger row 14 of
section 14 is withdrawn; rows of section 3.2 that cite it are withdrawn.

**The other five saved documents stay in use.** For each the ledger now says what the
file itself shows about its origin, and "address not recorded by the first author"
(section "Stage 2: ledger of saved files" below). Nothing was fetched to fill the gap.

### The reviewer's numbers against our own code (settings run, `pilot.txt`)

All reproduced, with one difference that we print as ours:

| Reviewer's figure | Ours |
|---|---|
| claim A, peak-to-peak reading: 5.21 central, 3.75 to 8.06, 50 of 96 at "10"; 4.47, 3.44 to 5.90, 16 of 96 at "20" | identical |
| peak ÷ hash under that reading: 15.0 and 7.5 | identical |
| peak ÷ √(hash² + datasheet²): 2.43, 5.83, 4.86; 6.6 %, 13 %, 1.1 % high | 2.43, 5.83, 4.86; +6.6 %, +13.3 %, +1.1 % |
| capacitor cap: A 2.13, C 4.82, B 3.87, D 6.17 without the share and 5.74 with | identical |
| claim C on the grid: 4.67 to 4.86; with the site's leaks only 4.80 to 4.82; at 60 µV 5.60 to 5.83 | identical |
| the 0.1 MΩ purchase: +4.3 % at `R_s` 50 kΩ, +6.2 % at 0 (the design's +5.8 % was at 10 kΩ) | identical |
| claim B against the amplifier figure: 5.30 / 5.21 / 5.15 / 5.08; 56 / 51 / 41 / 39 of 96; A 2.33 to 2.26 | identical |
| the thermal term's effective share 0.9149 against 0.9120 | identical |
| "rule + amplifier + hash" with the shortcut share: 1.75 instead of 1.76 | identical |
| **remainder: electrode plus amplifier at most 6.4 µV (central 4.5), so at least 7.7 of 10 (central 8.9) and 18.9 of 20 (central 19.5)** | **at the input: at most 5.89 (central 4.10), so at least 8.08 of 10 (central 9.12) and 19.11 of 20 (central 19.57).** Ignoring the share (an upper bound): at most 6.33, so at least 7.74 of 10: the reviewer's figures. The page prints the at-input numbers and says "at most 5.9, so at least 8.1". |

### The grid (unchanged from section 7, plus the review's additions)

`T_K` 310.15 K; `n` 0.80, 0.85, 0.88, 0.90, 0.95, 1.00; leak none, 1000, 100, 12 MΩ; `R_s`
0, 10, 50, 150 kΩ where below the magnitude (96 electrodes at 1.2 MΩ and 5 MΩ; 72 at 67 kΩ,
108 with the site's own leaks 0.7 and 0.98 MΩ); input 12 pF; amplifier 2.4 µV r.m.s.
[choice for every band], with 1.36, 2.04 and 2.76 for claim B's sensitivity; hash 10 and
20 µV r.m.s. after the band [choice], and the same figures read as peak-to-peak (÷ 6,
[choice]); 3001-point logarithmic grids, one row checked against 200 001 points.
Central electrode: `R_s` 50 kΩ (10 kΩ for the 67 kΩ site), `n` 0.90, no leak. The claim's
peak is taken as the voltage at the electrode's tip, before the share.

Claims (all invented): A 1.2 MΩ, 300–5000 Hz, 25 µV; B 5 MΩ, 600–3000 Hz, 60 µV; C 67 kΩ,
300–10 000 Hz, 50 µV; each "at a ratio of 5". D 1.2 MΩ in salt water, 300–5000 Hz, "6 µV
r.m.s. of noise".

Arms for every tissue claim, each seeing the same peak and band: the full sum (central and
range over the grid, with the count at or above 5); peak ÷ hash; peak ÷ √(hash² +
datasheet²); the 1 kHz rule bare, with the amplifier, with amplifier and hash (no share
applied; the shortcut-share variant printed beside it); the capacitor cap with amplifier
and hash, without and with the shortcut share; the datasheet figure alone.

### The ten success lines (the reviewer's, verbatim in substance)

1. Closed form against the integral below 10⁻⁶; datasheet table six of six; 12 pF within
   2.5 %; one count within 2 %; `sqrt(k_B·T_K/C_e)` to four digits.
2. Spike band, rule ÷ full above 1.5 on every row; low band below 0.65 on every row with
   a leak; the no-leak corner printed.
3. Budget at hash 10: every instrument change below 10 %, the halved hash above 40 %; at
   hash 0 the perfect electrode above 50 %. Every row names its `R_s`.
4. Claim A: every row below 5 at hash 10 and 20 r.m.s.; **and** under the peak-to-peak
   reading the range straddles 5 at "10 µV" (expected 3.75 to 8.06). If it does not
   straddle, the verdict sentence is rewritten from what the rows give.
5. Claim B: range straddles 5 at hash 10, every row below 5 at hash 20; the count of rows
   at or above 5 is printed (expected 41 of 96) with its movement under the amplifier
   figure. Claim C: every row between 4.6 and 4.9 at hash 10 on the full grid including
   the two source leaks. Claim D: every row at or below 6.0.
6. Simple rivals at hash 10 r.m.s.: peak ÷ √(hash² + datasheet²) within 15 % of the
   central full sum on A, B and C; bare peak ÷ hash within 20 %. Both printed again under
   the peak-to-peak reading, where they are expected to fail by more than 50 %.
7. The capacitor cap is scored on A, B, C and D, with and without the share. No success
   is required of it; its worst row is printed.
8. Common-mode: 90 dB against 10 MΩ needs a difference below 316.3 Ω.
9. The headline is present, with its condition (hash 10 µV r.m.s. or more), in the
   opening, sections 4 to 8, the answer, the closing table and Readiness; checked by search
   (`check_claims.py`).
10. The short route is walked once: Ohm's law, the capacitor, the RC step, decibels and
    prefixes are each defined on it before first use (recorded in `review.md`).

**A failed line is printed on the page as failed.** Lines 9 and 10 are about the page and
are judged after it is built; `finals.py` prints them as "checked on the page".

### Stage 2: ledger of saved files (coordinator's ruling)

For each of the five documents still in use: what the file itself shows about where it
comes from. **Address not recorded by the first author** for all five; nothing was fetched
to fill the gap; whether saved copies of papers are allowed is the owner's decision.

| File in `<scratchpad>/neurocircuits/papers/` | What the file itself shows | Address |
|---|---|---|
| `intan-rhd2000-datasheet.pdf` | Intan Technologies' own datasheet; first page dated "11 December 2012; updated 8 December 2023"; footer www.intantech.com | not recorded by the first author |
| `acns-aeeg-guideline.pdf` | a word-processor print of the manuscript "Minimum Technical Requirements for Performing Ambulatory EEG" (Tatum et al.), marked "Invited Review, Journal of Clinical Neurophysiology", running title "Guideline: Technical Requirements for Performing Ambulatory EEG", word counts on its first page | not recorded by the first author |
| `flexmea.pdf` | a manuscript in the *Science Advances* manuscript template (Greenhorn et al.), 28 pages, no journal pagination | not recorded by the first author |
| `marblestone-scalable-recording.pdf` | the text of Marblestone et al., "Physical Principles for Scalable Neural Recording"; the file carries no arXiv stamp | not recorded by the first author |
| `ucsd-electrical-measurements.pdf` | lecture notes of D. Kleinfeld (Physics 178/278, UC San Diego); the embedded document title is "Advanced Spike Sorting.ppt" | not recorded by the first author |
| `woodman2010.pdf` | the publisher's typeset article (doi 10.3758/APP.72.8.2031) | not recorded. **Withdrawn as a source; not opened in stage 2** |

Opened by the second author on the web, each served: NIST (`physics.nist.gov/cgi-bin/cuu/Value?k`),
the two 1928 abstracts at `journals.aps.org`, and the abstract page `arxiv.org/abs/2403.07758`.

### Computing

18 processor minutes in all; 5.0 used by the design. The settings run cost 10.6 s (the two
fine-grid checks are most of it). The line to stop and ask stays at 14.4 minutes.

## Full pass (29 December 2026)

### Source log

| source | route | date | what it gave | used |
|---|---|---|---|---|
| Woodman 2010, APP (author manuscript, PMC3816929), Figure 1 | Claude in Chrome, figure image | 29 Dec 2026 | idealised ERP figure: 3 µV and 30 µV scale bars; background EEG at least an order of magnitude larger; hundreds or thousands of trials | grounds the scalp "suppose" (3 µV under 30 µV), read as a [choice] |
| Lempka et al. 2011, J Neural Eng (PMC3196618) | WebFetch, PMC full text (abstract and results) | 29 Dec 2026 | simulation: 325 neurons, 9.5 × 10⁶/cm³, 20 Hz, 450–5000 Hz: biological 10.2 µV, thermal 6.23 µV (SDs); 3.86 µV at 2.4 × 10⁶/cm³; 17.7 µV at 100–10,000 Hz | names the paper behind Marblestone's "reported to exceed"; the hash stays a [choice] |

The reader-facing "Not used as sources" note is removed; both sources are now read and listed.

### Drawing plan (full pass, Dec 2026)

| thing in the lesson | kinds of view | current drawing | added |
|---|---|---|---|
| the jar and thermometer (analogy) | object, cross-section | JarFigure, JarBars | — |
| recording setup: electrode, headstage, monitor | setup | SetupFigure | — |
| resistances in a row and side by side | circuit | RowSideFigure | — |
| the RC step | timeline | StepFigure | — |
| sizes on one axis | scale | RangeChart (floors now one row per source) | — |
| electrode tip in tissue | structure, cross-section | TipFigure | — |
| electrode circuit and spectrum | circuit, plot | ElectrodeFigure, SpectrumFigure, RealPartFigure, ImpedanceLab | — |
| the noise budget | relationship | SquaresFigure, ClaimFigure, BudgetLab | — |
| scalp electrodes on a head wired to one amplifier | setup, in situ | none (only the circuit, PairFigure) | ScalpFigure: head with two cup electrodes in paste, leads to one differential amplifier, mains on both |
| averaging trials | process / data | none | AveragingFigure: one trial, average of 400, average of 2500 (seeded simulation of ours) |

### Drawing plan, object by object (review fixes, 30 December 2026)

Every object the page names, its real form, and where it is drawn as that form.

| object | real form | drawn as | where |
|---|---|---|---|
| sourdough jar and thermometer | glass jar with lid, starter inside, a small digital thermometer taped to the glass | jar in section with wall thickness, thermometer on the outside | JarFigure |
| microwire electrode | an insulated metal wire, tens of µm across, bare only at its tip, in tissue beside cell bodies | Microwire with bare tip beside neurons | SetupFigure, TipFigure |
| headstage | a small circuit board carrying the amplifier chip (Intan RHD2000 class), connector for the electrode underneath, cable out | Headstage (kit Chip.jsx) with chip and connector | SetupFigure |
| acquisition computer / monitor | a screen showing traces | Monitor (kit Chip.jsx) | SetupFigure |
| electrode–tissue interface | liquid around the tip, double layer on the metal | tip in section with the liquid and the layer | TipFigure |
| electrode as a circuit | series resistance, constant-phase element, leak, input capacitance to the reference | circuit symbols | ElectrodeFigure, RowSideFigure, StepFigure |
| scalp cup electrodes | metal cups pressed into conductive paste on the scalp, each with an insulated lead | ScalpElectrode (kit) on HeadLateral, leads to one amplifier | ScalpFigure |
| differential amplifier with reference | two inputs, subtraction, a reference pin | OpAmp symbol, ground | ScalpFigure, PairFigure |
| mains pickup | a voltage common to both electrodes from the room's wiring | dashed arrows to both electrodes | ScalpFigure, PairFigure |
| trial averaging | many repeats of a noisy recording averaged | three rows (one trial, 400, 2500), each scaled so its floor fills the same height | AveragingFigure |
| sizes from converter step to offset | one log axis | RangeChart, one row per source | RangeChart |
