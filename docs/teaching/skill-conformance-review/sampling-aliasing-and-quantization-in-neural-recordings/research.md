# N8 research and design (stage 1, revised after design review round 11)

Topic id: `sampling-aliasing-and-quantization-in-neural-recordings`
Catalogue title: **Sampling, Aliasing and Quantization in Neural Recordings**
Category `computational-neuroscience`, order 437, `prerequisiteIds: [signals-and-systems-for-neuroengineering]`
(unchanged, ruling 1), status `planned`. Catalogue entry in `src/learn/data/curriculum/neural-expansion.js`.
Short name `sampling`; port 7712; dist folder `dist-sampling`.
Record folder: `docs/teaching/skill-conformance-review/sampling-aliasing-and-quantization-in-neural-recordings/`
(this file, `review.md` = the design review, `pilots/`). Paper copies stay in the scratchpad and are
deleted at the end of stage 2.

The topic note (`docs/teaching/topic-notes/sampling-aliasing-and-quantization-in-neural-recordings.md`,
open) is adopted in section 7 of the page (V_LSB²/12 from the integral, input spread over many steps
against a slow input on few codes, clipping separately, approximation kept apart from device noise).

---

## 1. The reader's question, and the answer in plain words

**Question.** A common set-up stores the spike band at 30,000 samples per second with steps of 0.195
µV; a widely used probe stores its spike band at 30 kHz and its field band at 2.5 kHz. Why those
numbers? What would 10,000 per second, 10 bits or a narrower span *lose*, and what would they *invent*?

**Answer (pilot form; numbers replaced by finals at stage 2).**
- A rate loses nothing it can hold and invents everything it cannot: a component above half the rate
  **folds** to a false lower frequency, and nothing in the numbers marks it. So the work is done
  *before* the converter, by an analog low-pass filter. A digital filter afterwards cannot tell the
  folded part from the real one.
- **How fast is fast enough is set by the narrowest spike you need, and is stated conditionally.**
  With a third-order filter whose corner is at f_s/4 (gain 0.037 at the fold f_s − f_c), keeping 95 % of
  a trough needs **f_s ≥ 4.3 / trough-to-peak** (kHz, trough-to-peak in ms) — the width rule, derived
  from the module's spike shape. For the narrowest spike of the module's world (trough-to-peak 0.33 ms)
  that is 12.8 kHz. In the pilot, 10 kHz cost cells of the module's world at most 1.4 points of hits
  (and nothing measurable with the corner at 0.4 f_s); for spikes narrower than the module's world
  (trough-to-peak under 0.25 ms, a declared extension) 10 kHz cost 26 to 35 points and 15 kHz 8 to 12.
  The rate is stated conditionally ("if the narrowest spike you need has trough-to-peak X ms, then
  f_s ≥ 4.3/X kHz with this filter"), and no rate is recommended for real tissue.
- **Where to put the corner is a trade, not a rule.** A corner at 0.4 f_s keeps more of a narrow trough
  (10 kHz: 12 to 21 points better for the narrowest cells than at f_s/4) and lets more fold (gain 0.284
  at the fold instead of 0.037). In tissue the fold costs little: the floor rose 0.9 % with *no* filter at
  10 kHz; in salt water, where only the amplifier's white noise remains, it doubled (0.67 to 1.40 µV
  r.m.s. in 300–2000 Hz). Bench tests show a cost that the hash hides; a tone above half the rate is
  invented in both.
- Sampling faster to see a peak is beaten by a plain rival: interpolating band-limited samples recovered
  the filtered peak within 0.3 % at 10 kHz for every spike of the module's world, where the raw samples
  were up to 9 % low. Interpolation cannot return what the analog filter removed (10 % of the narrowest
  module trough at 10 kHz).
- **Bits:** once the step is at or below the floor the floor hardly moves (step = floor adds 4.1 %,
  exactly); the step-below-floor rule is enough. The danger of a coarse step is a **shrunken MAD**: at 9
  bits over ±6.4 mV (step 25 µV) the detector's own threshold fell by 19 to 22 % (about 65 to 52 µV) and
  other detections rose from 0.1 to 1.6 per second; at 8 bits it fell by 68 % and other detections rose
  to about 160 per second. The "6 dB per bit" count (98 dB at 16 bits) describes a full-scale sine and
  says nothing about this.
- Below one step a single trace shows nothing, but the floor makes averaging work: a bump of 0.3 steps
  came back within 5 % after 10,000 trials with a floor of half a step, and never with no floor.
- **Span:** a narrower span gives a finer step for the same bits and clips slow artifacts (about 1 % of
  samples at ±1.6 mV in the pilot, costing up to 1.7 points of hits).
- **Field potentials** need few samples; a lower rate taken from the 30 kHz stream by dropping samples
  folds spike-band activity into the field band (1.4 to 2.3 times the contamination of filtering
  first, pilot 2; to be re-run on the module's spike).

**What an engineer does differently:** names the narrowest spike that must be kept and sets the rate by
the width rule *with the filter's corner and order stated*; puts the filter before the converter and
checks its gain at f_s − f_c; places the corner knowing the trade; sets the step against the floor and
the span against the largest artifact; computes MAD thresholds only on traces whose step is below the
floor (or fixes them in µV); decimates with a filter. And knows what nothing later returns: folded
components, detail the analog filter took, clipped stretches, sub-step detail in a noiseless trace.

**Simple rivals, named in opening, each comparing section, answer, closing table, Readiness:** the 2×
rule, the width rule (wins: one line, derived beforehand, checked by the finals), the step-below-floor
rule (enough), the 6 dB-per-bit count, filter later, sample faster (against interpolation), record
everything (no-model rival: 30 kHz × 16 bits, three times the data of 10 kHz × 16 bits — and in the
module's world 10 kHz is nearly as good).

---

## 2. The story, section by section

0. **Opening.** Question; the two real set-ups (Intan 0.195 µV step; Neuropixels 1.0: 30 kHz and
   2.5 kHz, 10 bits — no step quoted, change 3); short answer with the conditional rate and the rivals.
1. **The clock under the camera** (world, accepted). Stills every 55 s: hand creeps backwards, one turn
   per 11 min; every 20 s: true. Hour hand safe. Long shutter blurs the hand into a disc before the
   picture. Marks; glare. Five things, one per later section.
2. **A trace becomes a list.** x(t) → x[ℓ], t = ℓ/f_s; the recording path drawn as an object (D1).
3. **What a rate cannot hold.** Folding from the cosine identity; f_N; Shannon's theorem with its
   conditions. Examples (31 kHz at 30 kHz → 1 kHz; 50 Hz safe). **Lab A.** Links to the audio lesson §3
   and the Fourier lesson (proof).
4. **Filter before, not after.** Later filtering cannot undo. The analog filter measured at the fold:
   Intan's third-order filter (table p. 24: 0.12 at 2 f_c; our formula 0.037 at 3 f_c). The corner
   trade (f_s/4 against 0.4 f_s: 0.037 against 0.284 at the fold). Noise folding: saline against tissue.
   D3.
5. **What a spike needs.** The module's spike (N3's template, link): its trough is a Gaussian of SD
   τ_tr = 0.45 w/√2 and trough-to-peak ≈ 2.96 τ_tr; trough spectrum (4.3); what the filter at f_s/4
   keeps (table in section 5); the width rule f_s ≥ 4.3/trough-to-peak; interpolation against sampling
   faster. **Lab B.** No real width figure is printed (no usable source).
6. **The main experiment: rate.** Finals: hits by trough-to-peak, both bands (own and common
   300–4500 Hz), both corners, both thresholds; width rule checked cell by cell; the 2× rule's 12 kHz.
   The module's world needs only about 10 kHz; narrower spikes need more: said in that order.
7. **The step.** Staircase (D5); V_LSB = V_span/2^B; V_LSB²/12 with conditions; failure on few codes;
   the floor as dither; averaging below one step. **Lab C.**
8. **Bits against the floor.** √(σ_tot² + s·V_LSB²/12); step-below-floor rule; the 6 dB count; Intan's
   0.195 µV against a floor of about 11 µV; the shrunken MAD (finals). Neuropixels: why its step
   referred to the electrode cannot be read from the sheet (converter range ÷ (1024 × gain), eight gains,
   no gain stated for "±5 mVpp"); no figure set against Intan's.
9. **Span and clipping.** Artifacts; Intan's own note that electrode potentials "should be held within
   ±400 mV" of ground and its ±5.0 mV linear input range (p. 27); why one 10-bit channel cannot hold
   millivolt fields and microvolt spikes together (our arithmetic), and the two bands at two rates of
   the Neuropixels sheet.
10. **Field potentials and decimation.** 2.5 kHz for a band to 500 Hz [datasheet]; dropping samples
    against filter-then-keep (finals, absolute µV beside the ratio).
11. **The answer.** Checklist, closing table, what cannot be recovered.
12. **Deeper.** Round-robin skew (1/1.05 MS/s = 0.952 µs; p. 27, p. 7 "32 amplifiers can be sampled up to
    30 kSamples/s each"); clock jitter as slope × timing error; sinc reconstruction (Shannon eq. 7).
13. **Programs.** Scratch: `fold.py`, `spike_sampling.py`, `quantize.py`, `finals.py` (using
    `n3world.py`: N3's template copied unchanged with a test, N3's mask and detector), `check_claims.py`.
    Library: `scipy.signal.decimate`, `resample_poly`, `resample` (periodic edges), `numpy.round`/`clip`.
14. **Practice.** 15. Further learning, references, Readiness.

Borders kept as ruled: filters used, not taught (analog filter = N7's causal arm; detection band = N7's
forward-backward arm; no group delay or phase); no windows or spectral estimators (row 454).

---

## 3. Overlaps
| Idea | Taught in | Here |
|---|---|---|
| samples, rate, folding, Nyquist, 6.02 B + 1.76 dB, filter-then-keep | *Audio Sampling, Spectrograms & Speech Data Pipelines* §1–4 | re-told in neural units and linked; new: analog filter before conversion, corner trade, noise folding in tissue vs saline, spikes |
| sampling theorem proof | *Complex Numbers, Fourier & Laplace Transforms* §6–7 | link at first use; Shannon quoted |
| shrinking invents patterns | *Digital Images, Sampling, Color & Geometric Transforms* §6 | one-line link |
| quantization as compression | *Rate-Distortion Theory* | reminded |
| filters, H(f), f_c (any order, order stated), causal vs forward-backward | *Signals and Systems for Neuroengineering* (N7) | used, not taught |
| floor, band, σ_tot, [source: datasheet]; N6's 0.305 µV over an assumed ±10 mV | *Physical Units and Circuit Foundations…* (N6) | reminded; Intan's 0.195 µV over 12.78 mV is a different span, said so |
| spike template, hash, λ = 6, MAD scaled by 0.6745, band 300–6000 Hz, 1 ms dead time | *Neurons, Synapses & Neural Signaling* (N3) | template and detector copied unchanged (tested) |
| converters, amplifier noise per band | row 465 | not taught |
| interference paths | row 466 | only "a tone above f_N folds" |
| clocks between devices | *Neural Data Synchronization…* | link |
| spectra, windows | row 454 | not taught |
| fixed point; radio bit budgets | embedded and telemetry rows | not taught; practice 6 counts bits only |

---

## 4. Derivations (with conditions)
4.1 **Folding.** cos(2π(f + k f_s)ℓ/f_s + φ) = cos(2π f ℓ/f_s + φ) for whole k, and cos is even: the
seen frequency is the distance to the nearest multiple of f_s; the phase flips when folded from above.
Exact. At f = f_N the amplitude depends on phase.

4.2 **Shannon's theorem** (p. 11, Theorem 1; eq. 6–7, p. 12), with his remark that band and time limits
cannot both hold exactly — the reason margins exist.

4.3 **The module's spike and its spectrum.** N3's template: −exp(−(t/0.45w)²) + 0.45 exp(−((t − 0.75w)/0.9w)²),
normalised. Trough SD τ_tr = 0.45w/√2 (0.111 ms at w = 0.35); trough-to-peak 0.329 / 0.471 / 0.846 ms at
w = 0.35 / 0.5 / 0.9 (ours, at 240 kHz; N3's 20 kHz program gives 0.30 / 0.6 / 0.85 on its sample grid),
≈ 2.96 τ_tr. A Gaussian trough's spectrum falls to 1 % at 3.035/(2π τ_tr). Condition: the trough only;
the rebound is slower and adds lower frequencies.

4.4 **The width rule, at the corner run.** Third-order Butterworth with f_c = f_s/4 (finals' default
corner, change 6). Gain at f_N = 2 f_c: 0.124; at the fold f_s − f_c = 3 f_c: 0.037. The trough kept by
this filter (exact, pilot 5): 95 % needs f_s × τ_tr ≥ 1.39–1.43 over w = 0.2–0.9, i.e. **f_s ≥ 4.3 /
trough-to-peak** (kHz, ms); 90 % needs 1.11–1.15. At the alternative corner 0.4 f_s the same filter is
1.6 times higher: f_s ≥ 2.8 / trough-to-peak, with gain 0.456 at f_N and 0.284 at the fold. The rule
keeps the trough, not the detection: the finals check whether it predicts the hit loss (L4).

4.5 **The step's error.** Nearly flat input density inside each cell (MIT 6.441 §23.1.1) ⇒ uniform error
⇒ V_LSB²/12. Fails on few codes; overload separate; centre 0, boundary (V_LSB/2)² (topic note).

4.6 **Floor with a step.** √(σ_tot² + s V_LSB²/12), s = share of the quantization noise in the band
((f₂ − f₁)/f_N if white). Step = floor, s = 1: +4.08 %.

4.7 **Averaging below one step** (dither): E[round(x + σz)] → x smoothly once σ ≳ V_LSB/2; with σ = 0 the
average is round(x) for every trial count.

4.8 **Decimation.** Keeping every N-th sample is sampling again at f_s/N (4.1).

4.9 (deeper) **Round-robin skew** 0.952 µs; **clock jitter** r.m.s. 2πfAσ_t for a sine.

---

## 5. The world, exact answers, pilot numbers

**World: the shop clock under the security camera** (accepted, ruling 2). Exact: 55 s → backwards, one
turn per 660 s; 20 s → forward, 3 stills per turn; 30 s → direction undecidable.

**Recording world** (all [choice] unless marked): analog stand-in 240 kHz; spikes from N3's `template`
copied unchanged (`n3world.py`, `test_copy` passes against N3's program at 20 kHz). Near cells: 16 per
world, 10 with N3's widths w ∈ [0.35, 0.9] (trough-to-peak 0.33–0.85 ms) and 6 **narrower than the
module's world, a declared extension**, w ∈ [0.2, 0.35] (trough-to-peak 0.19–0.33 ms); amplitudes 60–200 µV; 6 Hz with a 3 ms dead time. Hash: far cells of
N3's widths 0.35, 0.6, 0.9, Poisson, exponential amplitudes, 10 µV r.m.s. in N3's band. Amplifier noise:
size 2.4 µV r.m.s. **[source: datasheet], typical, conditions blank ("Varies slightly (< 15%) with
amplifier bandwidth", p. 7, checked on the page image); no band is stated; its white spectrum to 20 kHz
with a third-order roll-off is our assumption.** Artifacts: four per 10 s, 1–4 mV, Gaussian SD 15 ms.
Field potential: pink 1–300 Hz, 40 µV r.m.s. Analog filter: third-order Butterworth, causal, corner
f_s/4 (and 0.4 f_s as a declared second corner). Detector: **N3's exactly** — the FFT band weight
1/(1+(300/f)⁴)·1/(1+(f/f₂)⁴) (= second-order Butterworth forward and backward per edge), threshold
6 × median|bp|/0.6745, downward crossings, greedy 1 ms dead time; f₂ = 6000 Hz or 0.45 f_s if lower
("own band"), and **300–4500 Hz at every rate ≥ 10 kHz ("common band", change 5)**. A hit: a detection
within 0.8 ms. Other detections: those within 0.8 ms of no planted spike.

**Exact (`pilots/exact.out`, `pilots/pilot5.out`):** aliases 31 kHz@30k → 1 kHz, 25k → 5k, 22.5k → 7.5k;
third-order gains 0.9923, 0.8901, 0.7071, 0.5009, 0.1240, 0.0370, 0.0010 at 0.5, 0.8, 1, 1.2, 2, 3, 10 f_c
(datasheet 0.99, 0.89, 0.707, 0.50, 0.12, 0.001); Intan span 12.780 mV; width rule (95 %, f_s/4) 22.0 /
17.5 / 14.75 / 12.75 / 9.0 / 7.5 / 5.0 kHz for trough-to-peak 0.188 / 0.233 / 0.283 / 0.329 / 0.471 / 0.567 /
0.846 ms.

**Isolated module spike, corner f_s/4** (trough kept by the filter / worst raw sample over phase ÷
filtered trough / worst interpolated ÷ filtered): trough-to-peak 0.329 ms at 10 kHz 0.902 / 0.914 /
1.000; at 15 kHz 0.974 / 0.948 / 1.000; 0.471 ms at 10 kHz 0.968 / 0.949 / 1.000; extension 0.188 ms at 10
kHz 0.686 / 0.819 / 0.988.

**Pilot 5 (seeds 1–3; never printed as results).** Hits, shared threshold (≈ 65 µV), common band:
| setting | ttp < 0.25 (ext.) | 0.25–0.33 (ext.) | module's world ≥ 0.33 |
|---|---|---|---|
| 30k, corner f_s/4 (reference) | .984 / .593 / .844 | .967 / .975 / 1.000 | .831 / .929 / .733 |
| 20k | .954 / .520 / .816 | .977 / .975 / 1.000 | .829 / .934 / .735 |
| 15k | .869 / .493 / .764 | .988 / .970 / 1.000 | .832 / .931 / .728 |
| 12k (the 2× rule for a 6 kHz band) | .738 / .397 / .656 | 1.000 / .944 / 1.000 | .829 / .927 / .728 |
| 10k | .631 / .334 / .570 | 1.000 / .917 / 1.000 | .817 / .925 / .729 |
| 15k, corner 0.4 f_s | .961 / .514 / .814 | .986 / .980 / 1.000 | .832 / .930 / .734 |
| 10k, corner 0.4 f_s | .838 / .470 / .720 | .995 / .969 / 1.000 | .821 / .938 / .725 |
| 10k, no filter | .900 / .519 / .797 | .972 / .959 / 1.000 | .829 / .931 / .726 |
At 7.5 kHz (own band only, 300–3375 Hz): module's world .795 / .911 / .721 against .831 / .929 / .735 own
band at 30k. Groups have 2–5 cells per world in the extension: finals have ten worlds and report by
trough-to-peak as a curve. Other detections stay at 0.1–0.2 per second at every rate.
Bits at 30 kHz over ±6.4 mV, own threshold (µV) and other detections per s: 16 bits 65.4/64.9/65.1, 0.1–0.2;
12 bits 65.5/65.0/65.2; 10 bits 69.0/68.7/68.8 (+5.5 %); 9 bits 52.7/50.9/52.0 (−19 to −22 %), 1.6–1.7;
8 bits 20.7/20.0/20.8 (−68 %), 162–165. Span ±1.6 mV: clipped 0.96/1.21/1.14 % (10 bits), hits in the
module's world .826/.921/.737 against .827/.931/.748 at ±6.4 mV × 10 bits (shared threshold).
Floor in 300–2000 Hz, noise only, 10 kHz: tissue 10.850 → 10.953 µV without filter (+0.9 % in all three
seeds); saline 0.672 → 1.395 (+108 %). (300–2000 Hz because the corner at f_s/4 = 2.5 kHz would cut a
wider band itself.)
Unchanged from pilots 1–2 (generic, not world-dependent): V_LSB²/12 ratio 0.930 and correlation +.163 with
no noise, 1.000 and .000 at σ = V_LSB/2; averaging 0.3 steps: 1.000 at σ = 0 for 100–10,000 trials, .048 at
σ = V_LSB/2 and 10,000 trials. Field-band dropping vs filter-first (pilot 2, old spike) to be re-run on
N3's spike in the finals.
Cost: pilot 5, 3 worlds × 15 settings + isolated tables + 6 floors: 10.9 processor seconds, 178 MB.

What came out otherwise (said on the page): in the module's world 10 kHz is nearly enough; noise folding is
small in tissue; removing the filter keeps more of a narrow trough at a fixed threshold; at 10 bits the MAD
*rises* 5.5 % (the step adds noise) while at 9 bits it shrinks.

---

## 6. The experiment, fixed beforehand (finals not run; reviewer re-checks first)
**Seeds.** Pilots 1–5 done on seeds 1–3. Finals 801–810; `finals.py` checksum written here before running.
**Arms** (same ten worlds; 16 bits ±6.4 mV unless stated): reference 30k, corner f_s/4; rates 20k, 15k,
12k, 10k, 7.5k at corner f_s/4; 15k and 10k at corner 0.4 f_s; 10k and 15k without filter; 10k + 3×
interpolation before detection; bits at 30k: 12, 10, 9, 8 (±6.4 mV); span: 10 and 8 bits at ±1.6 mV, 6
bits at ±0.4 mV; fine step sweep at 30k, V_LSB/σ_tot = 0.25, 0.5, 1, 1.5, 2, 3 (by span, artifacts
removed). Every rate arm in its own band and in the common band 300–4500 Hz (rates ≥ 10k). Noise-only and
saline traces for floors; field band: dropping every 12th vs `decimate` (FIR, zero phase).
**Scores.** Hits per cell (shared and own threshold), other detections per s, own threshold (µV), floor,
clipped share, isolated-spike peak/timing (exact). Paired differences per world against the reference;
95 % t interval over 10 worlds; every world printed; medians beside means. Results by trough-to-peak
(curve) and in three groups (extension < 0.25 ms, extension 0.25–0.33, module's world ≥ 0.33).
**Success lines** (a failed line is printed as failed):
- L1 module's world, common band, shared threshold: 10k − 30k ≥ −0.02 (mean) — "10 kHz is nearly enough
  here".
- L2 extension < 0.25 ms: 10k − 30k ≤ −0.10, interval below 0; 15k − 30k interval below 0.
- L3 the 2× rule (12k, 6 kHz band): extension < 0.25 ms, interval below 0.
- L4 width rule, cell by cell over all rates at corner f_s/4: cells whose rule rate is met lose ≤ 0.01 on
  average; cells whose rule rate is not met by more than 25 % lose ≥ 0.03.
- L5 corner trade: extension < 0.25 ms at 10k, corner 0.4 f_s − corner f_s/4 ≥ +0.05, interval above 0.
- L6 interpolation: isolated module spikes at 10k, interpolated within 1 % of the filtered trough, raw worst
  ≥ 5 % low; the trough kept by the filter printed beside.
- L7 folding: 10k without vs with filter, noise only, 300–2000 Hz: tissue < +5 %, saline > +50 %.
- L8 shrunken MAD: 9 bits own threshold ≥ 15 % below the reference, 8 bits ≥ 50 % below; other detections
  at 8 bits ≥ 10× the reference.
- L9 step-below-floor rule on the fine sweep: own threshold within 6 % of the reference at every
  V_LSB/σ_tot ≤ 1, and more than 10 % off at every ratio ≥ 2 (in either direction).
- L10 V_LSB²/12: within 2 % and |correlation| < .02 at σ ≥ V_LSB/2; correlation > .1 at σ ≤ 0.1 V_LSB.
- L11 averaging: 1.000 at σ = 0 for every trial count; < .10 at σ = 0.5 V_LSB, 10,000 trials.
- L12 span: ±1.6 mV × 10 bits clips ≥ 0.5 % of samples; hit difference against ±6.4 mV × 10 bits printed
  with its interval (pilot: small; "not settled" if the interval holds 0).
- L13 decimation: dropping samples ≥ 1.2× the spike-band activity of filter-then-keep in each of 1–30,
  30–100, 100–300 Hz; absolute µV beside every ratio.
**What could come out otherwise:** L1 may show a loss at 10k for module cells near threshold (pilot −0.014
in one world); L4's 25 % margin is a [choice] fixed now; L9 at ratio 1 sits near the 6 % line (10 bits ≈
1.15: +5.5 %); L12 may not be settled.
**Budget.** 10 processor minutes, ask at 8 (estimate about 2 minutes). Before the finals each arm's list is
printed (rates down to 7.5k, corners two) and the conclusion's arm is checked not to sit at an edge.

---

## 7. Drawings
D1 recording path as an object. D2 the clock (55 s creep, 20 s, blurred disc, marks, glare). D3 folded
frequency strip 0–60 kHz with spike band, hash, amplifier noise, a 31 kHz tone at 1 kHz, the filter's gain
at both corners. D4 the module's spike at three widths with trough-to-peak marked, their trough spectra,
the width rule's rates. D5 staircase, error sawtooth, span, clipped ends. D6 two bands of one channel
against one 10-bit span (our arithmetic). D7 finals: hit loss against trough-to-peak per rate, module's
range shaded, extension marked "narrower than the module's world", width rule boundary. D8 field band
after dropping vs filter-then-keep. Labels on lines of their own.

## 8. Labs
- **Lab A — Could these samples come from a faster oscillation?** Tone 0–60 kHz, rate 5–40 kHz; tone,
  samples, the lowest tone through them; readout f_a. (Practice 2 moved off its range, change 9.)
- **Lab B — What does a rate do to one spike?** Controls: trough-to-peak (module's range plus the
  marked extension), f_s, corner (f_s/4, 0.4 f_s, none). Readouts: trough kept by the filter, worst sampled
  peak, interpolated peak, worst timing error, width rule's rate.
- **Lab C — What does a step do?** V_LSB/σ_tot 0.1–4, trials 1–10,000. Quantized trace with its own and the
  shared threshold, error histogram, averaged sub-step bump; readouts own threshold, error ratio, error of
  the average. Data precomputed by the program behind section 8 (check_claims compares).

## 9. Practice (answers not in the body; scanned at stage 2)
1. The clock with stills every 40 s: what does the hand seem to do, how fast? (warm-up)
2. An interference at 230 kHz recorded at 100 kS/s (outside Lab A's ranges), analog corner 25 kHz third
   order: where does it land and at what share of its size? (core)
3. Repair an acquisition plan: 64 channels, 8 kS/s, no analog filter, 12 bits over ±50 mV, field band by
   keeping every 4th sample; floor 8 µV; narrowest wanted trough-to-peak 0.25 ms; artifacts to 3 mV. (main)
4. A 10-bit converter of range ±1 V after a gain of 400 (both given): step at the electrode; against a
   floor of 7 µV, does it pass the rule? Then the same converter at gain 100. (core)
5. An evoked response of 2 µV under a 5 µV step: floor 0.5 µV or 4 µV — in which does averaging 400 trials
   reveal it, and why? (core)
6. A 96-channel recorder under 40 Mb/s: rate, bits and span for spikes and fields, with the width rule
   stated conditionally. (deeper)
7. Program: give the hash only the narrowest far cells; predict, then run the folding cost. (code)

## 10. Symbols
As in the N8 block of neuro-terms.md, with round 11's rulings: ℓ, V_LSB, B, V_span, σ_q accepted; τ_tr =
trough SD inside derivation 4.3 only, results reported against **trough-to-peak (ms)**; f_c = −3 dB corner
of one stage of any order, order stated.

## 11. Prerequisites and links
Prerequisite: **Signals and Systems for Neuroengineering** (only). Links at first use: **Neurons, Synapses &
Neural Signaling**, **Physical Units and Circuit Foundations for Neural Engineering**, **Complex Numbers,
Fourier & Laplace Transforms**. Links out as before (spectral analysis, amplifiers and ADC, noise and
referencing, synchronization, telemetry, rate-distortion, audio sampling, digital images, spike sorting).

## 12. Neighbouring designs read
N3's page and program (template, mask, λ, MAD scaled by 0.6745, 1 ms dead time); N6's page; N7's block in
neuro-terms.md; audio-sampling §1–4; Fourier §7.

## 13. Claim ledger
| Claim | Source | How read |
|---|---|---|
| 16-bit ADC; V_LSB 0.195 µV "referred to the electrode"; f_H "3-pole 3rd-order Butterworth", 10 Hz–20 kHz | Intan RHD2000 datasheet, intantech.com/files/Intan_RHD2000_series_datasheet.pdf (served 27 Dec), p. 6 | page image |
| v_ni 2.4 µV r.m.s. "Typical. Varies slightly (< 15%) with amplifier bandwidth", conditions blank; "32 amplifiers can be sampled up to 30 kSamples/s each" | same, p. 7 | page image |
| filters "minimize aliasing…"; gain table | same, p. 24 | page image |
| ±5.0 mV linear input range at 3.3 V; 1.05 MS/s, "35 channels to be sampled at 30 kS/s each"; electrode potentials within ±400 mV of chip ground | same, p. 27 | page image |
| Neuropixels 1.0: AP 0.3–10 kHz at 30 kHz; LFP 0.5–500 Hz at 2.5 kHz; 10 bits; gains 50–3000 (8 values); input range "±5 mVpp" with no gain stated; AP noise 5.9 µV r.m.s. typical | imec datasheet, neuropixels.org (redirect to filesusr.com), p. 3 | page image. The step at the electrode cannot be read from it (converter range not printed, gain not stated) |
| Theorem 1; eq. 6–7 | Shannon 1949, Proc. IRE 37:10–21, scan at fab.cba.mit.edu (served) pp. 11–12 | page image |
| V_LSB²/12 under the high-rate condition; 6.02 dB per bit | MIT 6.441 ch. 23 §23.1.1 (ocw.mit.edu, served) | text |
| Jun et al. 2017 | PMC5955206 | refused (bot check); UCL copy not opened; no claim |
| Rey, Pedreira & Quian Quiroga 2015 | Europe PMC REST | server error twice; no claim |
| Navajas et al. 2014 | Europe PMC REST | abstract only (no numbers); no claim |
| Shin & Moore (PMC6763387) | Europe PMC REST | server error once; not retried by another route; no claim |
| Sukman & Stark 2022 (eNeuro) | eneuro.org, then PMC | refused at eneuro.org (403); the same paper was then opened on PMC by mistake; under the rule it is not used, and no figure from it appears |
| everything simulated | ours | [ours] |

---

## 14. Open questions
1. (Closed, round 16) Sukman & Stark 2022 is not used.
2. (Closed, round 16) f_s/4 is the default corner, 0.4 f_s printed beside it as the trade; a per-rate
   95 % corner appears only as a practice.

---

## Response to design review (round 11)

1. **Module's spike.** `n3world.py` copies N3's `template` unchanged; `test_copy` checks it equals N3's
   function at 20 kHz (passes). N3's range w 0.35–0.9 (trough-to-peak 0.33–0.85 ms) is the main world;
   w 0.2–0.35 (0.19–0.33 ms) is "narrower than the module's world, [choice]". Every result is reported by
   trough-to-peak; τ_tr = 0.45 w/√2 appears only in derivation 4.3 with its conversion (≈ trough-to-peak /
   2.96). The opening now says the module's narrowest spike needs about 12.8 kHz by the rule, and that in
   the pilot 10 kHz cost its cells at most 1.4 points.
2. **Source for widths.** The opening states the rule conditionally and recommends no rate for real tissue.
   The one source found was refused at its publisher and then opened elsewhere by mistake; it is not used
   (round 16). Other attempts: eneuro.org 403; Europe PMC REST 500 for Shin & Moore.
3. **Neuropixels' step.** Checked on the page image: the sheet gives 10 bits, eight gains 50–3000 and "±5 mVpp"
   with no gain stated and no converter range. The step at the electrode is not printed anywhere on the page;
   9.77 / 4.88 µV are withdrawn; the page explains step = converter range ÷ (1024 × gain) and that the sheet
   leaves it open. Practice 4 gives the gain.
4. **N3's detector.** Used exactly: N3's FFT band weight (order 4 in N3's exponent = second-order Butterworth
   forward and backward per edge), threshold 6 × median|bp|/0.6745 (note: N3's page says "6 times the MAD";
   its program scales the MAD by 0.6745 — I follow the program and will say "MAD scaled to a standard
   deviation" on the page, and report this wording gap to N3's owner), greedy 1 ms dead time.
5. **Common band.** Every rate ≥ 10 kHz is also run at 300–4500 Hz; both printed. In the pilot the common-band
   loss at 10 kHz in the module's world is −0.014 / −0.004 / −0.004.
6. **Margin matches the filter.** The finals' default corner is now f_s/4 (gain 0.124 at f_N, 0.037 at the
   fold); the width rule is re-derived at that corner (f_s ≥ 4.2/trough-to-peak, 95 % of the trough), and at
   0.4 f_s (2.6/trough-to-peak, gain 0.284 at the fold), both printed. The old "2.5 × the 1 % frequency" is
   withdrawn.
7. **Intan noise.** "[source: datasheet], typical, conditions blank; varies slightly (< 15 %) with amplifier
   bandwidth" (p. 7, page image); no band stated; the spectrum is ours, said once.
8. **Record.** This file, the review and the kept pilots (pilot1–5, n3world.py, exact.py and outputs) are in
   the record folder; paper copies stay in the scratchpad. Intan pages fixed on page images: p. 7 (noise, 30
   kS/s per amplifier), p. 27 (±5.0 mV, 1.05 MS/s, ±400 mV).
9. **Practice leaks.** Practice 2 now uses 230 kHz at 100 kS/s (outside Lab A's 0–60 kHz and 5–40 kHz) and asks
   also for the share of its size; practice 4 gives the gain and the converter range.


## Response to the re-check (round 16)

- **Sukman & Stark 2022** removed from the opening and the answer (no 14.5 / 16.8 kHz, no "held back");
  the two ledger rows are one note (section 13). The opening keeps the conditional rule and recommends no
  rate for real tissue.
- **Corner:** f_s/4 stays the default; 0.4 f_s is printed beside it as the trade. A per-rate corner keeping
  95 % at 10 kHz is practice 8 (with its gain at the fold), not an arm.
- **Optional, taken:** 32 near cells per world (16 in the module's range, 16 in the extension, of which about
  half below 0.25 ms); every group score is printed with its number of cells. Where the shrunken MAD is shown
  the page says that at 9 bits the module group's hits rose with the false detections.
- **Threshold wording:** "λ = 6 times the MAD scaled to a standard deviation (MAD ÷ 0.6745)" on the page.

## Finals frozen (27 Dec 2026, before the run)

SHA-256 of the programs as run (public/learn-code/neuro-sampling/):

```
3b68c8539aff8a1320664122a9723a50603b9cda1832474b2accfd4e7cc49c5b *finals.py
acae3b7cea9acb896808b497f544a6108f3d1a4330f8a7b4f7dfeb5c4d81905c *world.py
08fe9e4fc2842dcb9a0869d37dc76520a04b2b43260411e860d7395bec3ef0d4 *spike_sampling.py
ba849a6c1231206dca120f26409964ae5bd07f8fb4b35342723d3479bfffcd4e *quantize.py
```

Decided before the run, from spike_sampling.py (no world involved): the width rule constant is the
largest product of rate and trough-to-peak over the widths 0.2–0.9, rounded up: **4.3 kHz·ms** at a
corner of f_s/4 (products 4.08–4.25) and **2.8** at 0.4 f_s (2.57–2.75); 4.2 in the design was below the
largest product. 32 near cells per world (16 + 16), as allowed by round 16.

## Finals (run 27 Dec 2026, seeds 801–810, once; 60 s of processor time)

Output verbatim in `public/learn-code/neuro-sampling/finals.txt`; all digits in `results.json`.
Eleven lines passed, two failed:

- **L8 failed.** The 9-bit own threshold fell by 9.9 % (asked ≥ 15 %); 8 bits −51.8 % and 94.2 false
  detections per s against 0.04 passed their parts. Cause shown by L9's sweep (not a new run): with 32
  near cells the floor in the detector's band is 12.9 µV, so the 9-bit step (25 µV) is about twice the
  floor, where the sweep gives −13.6 %. Printed as failed in section 8, the run section and Readiness.
- **L13 failed.** Dropping against filter-then-keep: ×1.77 (1–30 Hz), ×1.35 (30–100), ×1.08 (100–300,
  asked ≥ 1.2). In 100–300 Hz most of the non-field activity is in the band before any folding
  (filtered first still carries 11.4 µV). Printed as failed in section 10.
- L1 −0.011 [−0.022, −0.000] in the module's range at 10k (passed, ≥ −0.02). L2 −0.178 and −0.053; L3
  −0.109; L4 met 0.0029 (n 780), missed by > 25 % 0.0975 (n 326); L5 +0.112 [+0.073, +0.150]; L6
  interpolated ≥ 0.9999, raw 0.903; L7 tissue +0.95 %, saline +107 %; L9 within 5.4 % up to ratio 1,
  −13.6 and −38.1 % at 2 and 3; L10, L11 exact; L12 clipped 0.92 %, −0.011 settled.

Observed after the finals and marked so on the page where used: removing the filter at 10k *raised*
narrow-cell hits (−0.038 against −0.178 with the filter) and invented no countable false detections in
this world; interpolation at 10k gained only 0.034.

Practice answers: `check_practice.py` (record folder; not in public/), output `check_practice.stdout.txt`.

After the finals one word of `world.py`'s module docstring was changed ("unchanged" to "exactly"); an
AST comparison with docstrings blanked shows the code identical, so the run stands. The file's new
SHA-256 is in ledger-row-proposal.json.

(Constants in sections 1, 2 and 4.4 above now read 4.3 and 2.8, the values fixed before the finals; the response to round 11 keeps the 4.2 it proposed.)


## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the lesson names; the kinds of view it needs (of the 11 kinds); what showed it before this pass; what was added.

| Named thing | Views it needs | Drawn before | Added / changed |
|---|---|---|---|
| shop camera and clock (analogy) | process step by step, changed case | ClockFigure (stills at 55 s and 20 s, long exposure) | none: an analogy; the stills carry it, a camera body would only decorate |
| the recording set-up: probe in cortex, nearby and distant cells, headstage with chip, cable, computer | thing itself, system in context, flow | none (PathFigure named the stages in text rows only) | **RigFigure** (section 2): CortexSlab, passive ProbeShank ('column'), near Pyramidal (amber) and faint distant ones, flex cable, Headstage with its chip, cable, Monitor; then PathFigure as the signal view |
| signal path through amplifier, filter, clock, rounding | flow, process step by step | PathFigure (signal at each stage) | caption source named (Intan datasheet) |
| the amplifier chip: die with 32 amplifiers and one converter | thing itself, zoom levels | none | **ChannelFigure** (section 4), top: ChipPackage with die cut away, cores 8 × 4, one channel marked |
| one channel as a circuit: differential amplifier, third-order low-pass, multiplexer, sample-and-hold with clock, converter | cut-away (inside the chip), flow | none (filter only as a gain equation; S/H nowhere) | **ChannelFigure**, bottom: OpAmp, Resistor/Capacitor first pole + Sallen–Key stage, SelectorSwitch, Switch + hold Capacitor, clock pulses, ADC; caption says the chip's own circuit is not published and the filter is one common topology |
| folding / aliasing | data plot, changed case | FoldFigure, FoldLab | — |
| the module's spike shape | data plot, comparison | ShapesFigure, SpikeLab | — |
| the simulated electrode world: electrode, 32 nearby cells of two widths, distant cells (hash), movement artifacts | system in context, comparison | none (described in prose) | **ElectrodeWorldFigure** (section 6): Microwire in CortexSlab, dashed circle of nearby cells, Pyramidal (wider, amber) and Basket (narrower, pale), faint distant cells, three voltage kinds drawn from template(); caption: the simulation has no geometry or cell types |
| rate vs detection results | data plot | RateFigure | — |
| converter staircase and error | data plot | StaircaseFigure, StepLab | — |
| thresholds vs bits | data plot | ThresholdFigure | — |
| clipping | process, data plot | ClipFigure | — |
| one probe site split into field and spike bands (Neuropixels base: two amplifiers, two 10-bit converters) | thing itself, flow, comparison | BandsFigure (signal only, "at the electrode" as text) | **BandsFigure rewritten** (now in NspSetupFigures.jsx): ProbeShank 'np1' with base chip, one site marked, two branches each an amplifier triangle feeding its sampled trace; old BandsFigure removed from NspFigures.jsx |
| decimation | flow, changed case | DecimateFigure | — |
| multiplexer timing | thing itself (symbols), timeline | MuxFigure | — |
| clock jitter | process | JitterFigure | — |
| maths and data plots (marked separately) | — | Fold, Shapes, Rate, Staircase, Threshold, Clip, Decimate, Jitter, three labs | unchanged |

Kit components used: CortexSlab, ProbeShank/probePoint, Pyramidal, Basket, Headstage/headstagePoint, ChipPackage/chipPoint, Monitor/monitorPoint, Microwire, OpAmp, Resistor, Capacitor, Switch, SelectorSwitch, Ground, Dot, ADC, circuitPoint. No new kit component.

### Source log (full pass, 29 Dec 2026)
- Sukman & Stark 2022, eNeuro 9(6), PMC9744183: read via Claude in Chrome on PMC (eneuro.org had refused). Table 1: TTP pyramidal 0.77 [0.76–0.77] ms, PV 0.29 [0.25–0.35] ms; recordings 1–5000 Hz, 20 kHz. **Restored** on the page (opening, section 5, closing table) with the rule's constant 4.3: 14.8 kHz (median PV), 17.2 kHz (PV down to 0.25 ms), 5.6 kHz (median pyramidal) [ours]. The round-16 decision "not used" is withdrawn under the 29 Dec access ruling.
- Jun et al. 2017, Nature 551:232, PMC5955206: read via Claude in Chrome on PMC. ADDS the makers' reasoning (10-bit converters "to minimize base area and power consumption"; band split with separate amplification). LFP band attributed separately: 0.5–1000 Hz in the 2017 paper, 0.5–500 Hz in the imec 1.0 datasheet.
- Shin & Moore 2019, Neuron 103:1150, PMC6763387: read via Claude in Chrome on PMC. ADDS the FS classification threshold TTP ≤ 0.4 ms (mouse SI), cited in section 5.
- Unchanged: Intan RHD2000 and imec Neuropixels 1.0 datasheets, Shannon 1949, MIT 6.441 (read 27 Dec).
- Every [source] tag now names its source and links to its Technical-references entry (id="ref-…").
