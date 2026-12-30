# Row 28 research and design (stage 1)

Topic id: `neural-information-measures-and-communication-metrics`
Catalogue title: **Neural Information Measures and Communication Metrics** (advanced, depth "specialist")
Module `computational-neuroscience`, wave four, reader position 28 (after Neural Oscillations and Attention, row 27;
before Hebbian Learning and Synaptic Plasticity, row 29). Short name proposed `neuro-information`, drawing classes
`ninfo-*`, port 7746, dist folder `dist-neuro-information`.

Blueprint (src/learn/data/curriculum/neural-expansion.js, the topic entry near line 243): summary "Connect
uncertainty reduction to neural coding and the usable communication rate of an interface"; prerequisites
*Entropy, Cross-Entropy & KL Divergence*, *Mutual Information & Information Bottleneck*, *Neural Population Coding
& Tuning Curves*; outcomes "Explain estimation bias in information calculated from finite neural data" and
"Compare selection accuracy, information transfer and practical task completion"; sequence "count uncertainty in a
small symbol task → response distributions to mutual information → finite-sample and binning bias → a toy
information-transfer metric → dwell time, errors, correction and user workload"; visual "confusion matrix and
communication timeline", question **"Can a more accurate interface communicate more slowly?"**, lab "change
selection latency and error-correction cost while comparing raw and usable throughput"; practice "compare two
simulated interfaces with different error and timing profiles"; misconceptions "classification accuracy is not
the same as information throughput" and "positive empirical mutual information can occur from finite-sample
bias"; review focus "metric formula assumptions, label priors, dependence and whether the user can correct
errors". This design keeps every item. "User workload" is named and left unmeasured (no simulation can measure
it; the page says so and names where it is measured in the literature without any number).

Owns (brief, wave four): entropy, mutual information, bias with finite trials, bits per second for interfaces.
Leaves: definitions and proofs of entropy and MI (the two math lessons: reminded, linked), Fisher information
(row 20, Population Coding: linked; J keeps its meaning), spike-train statistics (row 19), decoding pipelines
(later rows), spectra (row 26).

Folder: this record folder (moved from the scratchpad after the design review). Pilots in `pilots/` (infolib.py, pilot1.py, pilot2.py, pilot2b.py,
pilot3.py, chk3.py and their .out files). Pilot seeds 11, 12, 21, 22, 31, 32, 1–3; processor time about 30 s in
all (read inside each program); peak memory well under 100 MB.

Wave-four neighbours: no other wave-four research.md existed when this was written (scratch folders `ratenet/`
and `snn/` hold pilots only, checked 27 Dec). Rows 19 and 20 are published and were read in their page text.

---

## 1. The reader's question, and the answer in plain words

**Opening question (biology first).** A cell in a sensory area is shown one of eight stimuli, twenty times each,
and its spikes are counted in a window. A colleague computes "0.9 bits per trial" from the counts. A second lab
reports that the same kind of cell carries "an extra 0.6 bits in spike timing". And a speller driven by brain
signals is advertised at "28 bits per minute". What does each number mean, how much of it is the few trials it
was computed from, and does a higher number mean a person can write faster? The blueprint's question closes the
page: **can a more accurate interface communicate more slowly?**

**Answer in plain words (to be confirmed by the finals; pilot values in brackets).**
1. Information is a reduction of uncertainty: before the count, the stimulus is one of eight (3 bits); after it,
   some uncertainty is left; the difference is the mutual information, a property of the whole table of
   stimulus-to-response probabilities, not of one trial.
2. Computed by counting from few trials, it is too large, and the excess grows with the number of response
   values and shrinks with trials: about +0.35 bits on a true 0.86 with 20 trials per stimulus and 21 count
   values [pilot +0.33, +0.37]; +0.4 bits when the true value is 0. Of the standard corrections, the relabelled
   subtraction is right only when there is nothing to find and removes too much when there is something (−0.25
   at 20 trials); the analytic first-order correction removes about half the excess at 20 trials and works from
   about 80; the extrapolation from halves and quarters was the best at 20 to 40 trials, with a wide spread
   (SD 0.12 to 0.13 bits at 20).
3. Spike timing is the extreme case. Cut the window into 8 bins and the response can take 256 forms; the plug-in
   then reports about one bit of "timing information" at 80 trials per stimulus in a world where timing carries
   exactly none [pilot +1.02], and no correction removes it below 640 trials. The simple rival wins: decode the
   stimulus with and without timing (a model with one number per bin) and compare held-out accuracy. It never
   showed a gain where there was none and found the real one from 20 trials per stimulus in 93 % of repeats.
4. A decoder's accuracy is not information either. Turned into bits by the interface formula (Wolpaw's), it
   gave 0.28 bits where the counts carried 0.86, because that formula assumes errors spread evenly over the
   wrong answers and here errors fall on neighbours.
5. For an interface, bits per minute by the formula is what an ideal code could pass under four assumptions;
   what a person can type with a backspace is (2p_acc − 1) log2(N_sym − 1) bits per selection, zero below 50 %
   accuracy. In the simulated speller the formula's best setting was faster but less accurate (4 repetitions,
   82 %) than the typing best (6 repetitions, 93 %); and **yes, a more accurate setting communicates more
   slowly**: at 15 repetitions every selection was right and typing ran at about half the best rate [14.3
   against 26.9 bits/min]. Where errors fall on neighbours, the information per minute peaked at a setting
   where nothing could be typed at all (43–50 % accuracy).

Simple rivals, named everywhere they conclude: the **plug-in** (counted rule), **accuracy turned into bits**
(hand rule, Wolpaw's formula), the **decoder comparison** (the simple rival that wins for timing), and for the
interface **accuracy alone** and **selections per minute alone** (no-model rivals: what is reported without any
information measure). The exact value is a **limit** (reads the world's plan), never ranked.

What an engineer does differently: quote information only beside trials per stimulus and the number of response
values, with a correction and its spread; test timing codes by held-out decoding before any word entropy; report
an interface by typed rate with correction (and time per selection), with bits per minute only as a labelled
upper figure with its assumptions.

---

## 2. The world: the knocks through the sleeper-train partition

Two friends have adjacent compartments on a night train and talk through the thin partition by knocking. The
sender picks one of eight agreed signals; each signal is a knocking speed (slow to fast). The listener counts the
knocks heard in a two-second listening window. Some knocks are drowned by the rattle of the wheels, and the rattle
adds knocks that were never made, so the same signal gives different counts on different tries: the count is
Poisson around the signal's mean [choice]. Before a long night they practise: each signal tried a number of times
(N_tr per signal), to learn which counts follow which signal. Later they spell words through a grid of letters:
the sender knocks to mark a letter when the listener runs a finger along the grid (repetitions = flashes); a
"scratch" on the wall means backspace.

Mapping: signal = stimulus; knocks heard in the window = spike count K in Δt; practice tries = trials; the
listener's table of counts = the stimulus-response table; knock rhythm inside the window = spike timing (word);
the letter grid with scratch = a speller with backspace. Where it stops: a cell is not trying to be understood,
and its "code" was not agreed with the reader; the world has no learning by the listener during the night
(stationarity is assumed, as the interface formula assumes it).

Checked against every world in neuro-terms.md (through the crowd wave, row 13; N11's beacons) and the repository:
no train, compartment, partition or knocking world ("knocks" only as a swinging load in safe-rl.jsx, a different
sense; "hut" was rejected because GAE's walkers start at a hut; "tap code" nowhere). Sound is heard, not recorded:
no microphone (N3's stairwell). All numbers invented.

---

## 3. Biology first, then the question

- A sensory cell recorded on repeated presentations of a stimulus set; counts in a window (taught by row 19, Spike
  Trains). The question "how much does the response tell about the stimulus" is older than decoding; Strong,
  Koberle, de Ruyter van Steveninck and Bialek (arXiv version of their 1998 paper) estimated it model-free from
  words of spikes for the fly's motion-sensitive neuron H1, reporting rates "of up to 90 bits/s" for a fly held
  still in front of a randomly moving stripe pattern [source, arXiv cond-mat/9603127 v2, abstract and p. 2 read],
  and they had many hours of data from one cell, which is why the method worked there.
- The engineering question: an analysis lab must decide trials per stimulus, response bins and a correction before
  recording; an interface team must decide repetitions per selection and how to report speed. Both decisions are
  made with information measures, and both are distorted by finite data and by assumptions.

---

## 4. The story, section by section (bridge and need)

0. **Opening.** The three numbers of section 1 and the question. In brief: answer points 1–5 with the rivals named,
   the plug-in's excess, the decoder comparison's win, typed rate versus the formula, and "yes, more accurate can
   be slower".
1. **How much does a count tell? Uncertainty before and after.** Drawing D1 (the experiment) and D2 (the
   partition). Eight equally likely signals: 3 bits before. One count leaves a distribution over signals (Bayes,
   linked). Entropy reminded in one box (*Entropy, Cross-Entropy & KL Divergence* owns it). *Need:* a number for
   "how much a response tells" that does not depend on a readout. *Bridge:* average the leftover over counts.
2. **The table and the mutual information.** D3 (channel and the two-circle diagram), D4 (the table with its
   margins). MI(S; K) = H(S) − H(S | K) computed on the knocks' exact table (0.863 bits of 3), worked by hand on a
   two-signal table first. *Need:* the whole table, never one trial. Reminder box links *Mutual Information &
   Information Bottleneck* (owns definitions, symmetry, data processing). *Bridge:* the table is never known; it is
   counted.
3. **Counted from twenty tries: why the number is too big.** D5 (true vs counted rows, jagged; occupied bins). The
   MI lesson showed that a counted table of independent variables gives positive MI and taught shuffles as a
   reference; this section adds the neural facts: the size of the excess and what it scales with. First-order
   formula derived (section 6 here, D1): excess ≈ [Σ_s (R_s − 1) − (R − 1)] / (2 N ln 2) bits. Magri et al.'s
   ratio N_tr / N_r quoted with its condition. Plot: plug-in minus exact against trials per signal, two worlds.
   *Need:* to know how wrong a published number can be. *Bridge:* can it be removed?
4. **Four repairs and what each assumes.** D6 (three procedures drawn: the relabelling, the halves-and-quarters
   extrapolation with its parabola, the occupied-bin count). Table E1: plug-in, first-order correction, relabelled
   subtraction, extrapolation, against the exact value, null and informative worlds, two binnings. Why the
   relabelled subtraction over-corrects (derivation D2): relabelling spreads every row over all occupied bins, the
   maximum excess. *Need:* a rule for which repair to trust. *Bridge:* or skip the table and ask a decoder?
5. **A decoder's answer in bits.** D7 (count → likelihoods → choice → confusion grid; the chain S → K → Ŝ). Data
   processing (linked): MI of the confusion table ≤ MI of the counts with infinite data; with finite data the
   confusion table has its own excess (pilot: +0.21 bits under the null at 20 trials). Accuracy turned into bits by
   Wolpaw's formula: 0.28 bits on 0.86, because errors fall on neighbouring signals (D13 previewed). *Need:* the
   misconception "accuracy is not information". *Bridge:* the hardest table of all: timing.
6. **Timing: words and the exploding table.** D8 (a train cut into 8 bins → a word of 8 symbols; 9 counts vs 256
   words), D10 (the fly experiment of Strong et al., schematic, and the direct method's two entropies: across
   repeats at one moment, and across the whole record). E2: the plug-in "timing extra" in a world where timing
   carries none (exact 0), and in one where it carries 0.232 bits; every correction fails below 640 trials. D9 (the
   bin model: one probability per bin and signal). The decoder comparison wins. *Need:* the second misconception
   and the most common over-claim. *Bridge:* from cells to interfaces: the same table, now with a clock.
7. **Bits per selection: Wolpaw's formula and its four assumptions.** D11 (speller grid 4 × 7 with backspace;
   selection timeline: pause, flash repetitions, evidence, choice). Formula derived from MI under Thompson et al.'s
   four assumptions (memoryless channel, equal priors, equal accuracy, errors spread evenly) (derivation D3). D13:
   two confusion matrices (even errors; neighbour errors). *Bridge:* bits are not letters.
8. **What a person can type: the backspace walk.** D12 (the typed text's correct length as a walk: +1 for a right
   selection, −1 for a wrong one, whatever the selection was meant to be). Derivation D4: drift 2p_acc − 1 per
   selection; letters per minute = (2p_acc − 1) × selections per minute; zero below 50 %; equals the utility formula
   quoted by Thompson et al. from Dal Seno et al. (not read by us). E3: Wolpaw bits/min, confusion MI/min, the walk
   formula and simulated copy-typing against repetitions per selection. The answer to the blueprint's question.
   *Need:* the outcome "compare accuracy, information transfer and task completion". *Bridge:* the accuracy itself
   is measured on few selections.
9. **Accuracy from thirty selections.** D14 (calibration block → accuracy with interval → rate with interval). E4:
   spread of the formula's bits/min when p_acc comes from 30 calibration selections; what Thompson et al. ask
   authors to report (confidence bounds, chance, time per selection both ways). Workload named, unmeasured.
10. **Deeper (skippable): Shannon and Fisher.** Where row 20's J meets MI: for many cells with small errors, MI ≈
    H(S) − ½ log2(2πe/J) for a continuous stimulus (written out by us, conditions stated: unbiased efficient
    readout, Gaussian errors, J large); why it says nothing for eight discrete signals. No simulation; one
    paragraph and a link. (Open question 3.)
11. **Programs and the final runs.** world.py, finals.py, judge.py; success lines printed.
12. **The answer.** Opening question answered with numbers; closing table: measure → what it needs → where it
    stood (plug-in, first-order, relabelled subtraction, extrapolation, decoder comparison, accuracy→bits,
    confusion MI per minute, typed rate) with the rivals unsoftened.
Practice, Further learning, Technical references, Readiness.

---

## 5. Overlaps

| idea | taught there | reminded here | new here |
|---|---|---|---|
| entropy, bits, conditional entropy | Entropy, Cross-Entropy & KL Divergence | one box, H(S) of 8 equal signals | — |
| MI definition, symmetry, data processing, plug-in positive under independence, shuffle as reference, KSG | Mutual Information & Information Bottleneck (sections 1–4, 9) | one box and a link per use; "the MI lesson showed …" | size of the excess against trials and bins, first-order formula, over-correction of relabelling, extrapolation, timing words, decoder comparison |
| spike count in a window, Poisson count, Fano factor | Spike Trains (row 19) | link | — |
| Fisher information J, Cramér–Rao, d′ = Δ√J | Population Coding (row 20) | link; Deeper section 10 only | J related to MI (Deeper, words only) |
| likelihood readout | Population Coding (row 20) | the count decoder is the same rule for one cell | confusion matrix in bits |
| shuffled trials (within a stimulus, across cells) | Population Coding (row 20) | contrasted in one sentence: here labels are relabelled across signals; a different operation, a different name | the relabelled subtraction |
| d′, ROC | Psychophysics (row 14) | not used | — |
| feature selection by MI | Feature Selection lesson | not used | — |

---

## 6. Derivations, with conditions

**D1. First-order excess of the plug-in (Miller–Madow form for MI; Panzeri & Treves's form, written out by us).**
For one histogram of n draws over R̃ bins with non-zero probability, E[Ĥ] = H − (R̃ − 1)/(2 n ln 2) + O(1/n²)
(second-order Taylor expansion of −p log p around each true p, with multinomial variance p(1−p)/n, summed;
conditions: every non-zero bin's expected count not small, n ≫ R̃). Then
MI = H(K) − Σ_s P(s) H(K | s); with N_tr trials per signal, N = M N_tr total,
E[MI_plug] − MI ≈ −(R̃ − 1)/(2N ln 2) + Σ_s (1/M)(R̃_s − 1)/(2 N_tr ln 2) = [Σ_s (R̃_s − 1) − (R̃ − 1)] / (2 N ln 2).
The correction uses the counted occupied bins in place of R̃_s (the "naive count"; Magri et al. say the toolbox
estimates them by a Bayesian-like procedure, not used here). Undercounted bins at small N_tr make it too small.
Pilot null world, 20 trials, 21 bins: plug-in +0.40/+0.42, after correction +0.18/+0.21: half removed.

**D2. Why the relabelled subtraction over-corrects when there is information.** Relabelling signals at random
keeps the count marginal and makes every row a draw from it, so each row's occupied bins approach R̃ (the
largest); the real rows occupy R̃_s ≤ R̃. By D1 the relabelled excess is [M(R̃ − 1) − (R̃ − 1)]/(2N ln 2), at
least the real excess, equal only when every row spans every bin (no information). Hence exact in the null world
(pilot −0.017…+0.024) and too low in the informative one (pilot −0.25, −0.28 at 20 trials). Condition: first order.

**D3. Wolpaw's formula as MI.** With S uniform on N_sym symbols, correct with probability p for every symbol, and
errors spread evenly over the N_sym − 1 others, H(S | Ŝ) is the same for every Ŝ:
−p log2 p − (1 − p) log2[(1 − p)/(N_sym − 1)]; MI = log2 N_sym − that, which is the formula. If errors are
concentrated, H(S | Ŝ) is smaller at equal p, so the formula is below the confusion table's MI (concavity of
entropy: the even spread maximises the error part). Below chance the formula is not MI; programs set it to 0
(stated).

**D4. The backspace walk.** Let L be the number of correct letters at the start of the text minus the number of
wrong letters after them (one number: progress). Intention: if wrong letters exist, backspace; else the next
letter. Every right selection moves progress +1 (a needed letter, or the deletion of a wrong one); every wrong
selection moves it −1 (a wrong letter added, or a correct letter deleted by a mistaken backspace), whatever was
intended, provided p_acc is the same for letters and backspace (even errors) and ignoring the floor at an empty
text. Mean progress per selection 2p_acc − 1; finishing a text of L letters takes L/(2p_acc − 1) selections
on average (Wald's identity, p_acc > ½). Letters per minute = (2p_acc − 1) × 60 / t_sel; bits per minute =
that × log2(N_sym − 1). Thompson et al. print the same expression U = (2p − 1) b / c as Dal Seno et al.'s utility
for a speller (we did not read Dal Seno et al.). Pilot check: progress per selection 0.4192, 0.4053, 0.4164
against 2p − 1 = 0.4183, 0.4138, 0.4112 (8,000 letters, three seeds).

**D5. Quadratic extrapolation.** MI_plug(N) = MI + a/N + b/N² (Strong et al. eq. 4 for entropy; Magri et al.
eq. 11): estimates at N, N/2 (mean of two halves), N/4 (mean of four quarters), split within each signal, solved
for the intercept. Assumes the expansion holds already at N/4; fails when the table is far under-sampled (words).

---

## 7. Experiment plan, fixed beforehand

Final seeds **2800–2809** (row 28 × 100 + run); pilots used 11, 12, 21, 22, 31, 32, 1–3. Nothing is chosen on the
finals. Every number on the page is the mean over seeds with a 95 % t interval over the ten seed means (each seed
mean over its repeats), SD across repeats printed beside (that is the spread a single lab sees). Digits checked
between seed halves (2800–2804 against 2805–2809) to the printed place; otherwise one fewer digit is printed.
All programs numpy/scipy, run through small.sh, one call per seed, each saving `runs/seed_28xx.json`; merged into
one results JSON for the page.

**Worlds (all [choice]).** Eight signals equally likely. Informative: mean counts 1, 2.57, …, 12 (linear) in the
window; null: all 6. Binnings: counts pooled above 20 (21 values) and above 7 (8 values). Exact MI from the Poisson
table for each (informative, 21 values: 0.8627 bits).

**E1. The excess and its repairs.** Worlds {informative, null} × binnings {21, 8} × N_tr ∈ {5, 10, 20, 40, 80, 160,
640}; 50 repeats per seed (500 in all per cell). Arms: plug-in; first-order correction (D1, naive count);
relabelled subtraction (20 relabellings); extrapolation (D5; from N_tr = 10); confusion-table MI of the
leave-one-out Poisson decoder; accuracy → Wolpaw bits; exact (limit). Lines:
- L1: plug-in excess ≥ +0.2 bits at N_tr ≤ 20 in both worlds (21 values), and ≤ +0.03 at 640.
- L2: relabelled subtraction within ±0.03 of 0 in the null world at every N_tr ≥ 10; at least 0.1 bits below the
  exact value in the informative world at N_tr = 20 (21 values).
- L3: first-order correction leaves at least +0.1 at N_tr = 20 and at most +0.05 at N_tr ≥ 80 (both worlds, 21
  values).
- L4: extrapolation within ±0.06 of the exact value at N_tr ≥ 20 in both worlds (21 values); its SD across repeats
  at N_tr = 20 printed beside (pilot 0.11–0.13).
- L5: confusion-table MI below the exact value at N_tr = 640 (informative), and above +0.1 bits in the null world at
  N_tr ≤ 20: not a lower bound with few trials.
- L6: accuracy → Wolpaw bits at least 0.4 bits below the exact value at every N_tr ≥ 40 (informative).
- L6b (binning trade, printed, not a line about a method): exact MI and plug-in excess with 8 values against 21.

**E2. Timing words.** Eight signals, window cut into 8 bins, at most one spike counted per bin. Worlds: *rate*
(total mean 0.5 … 6, even over bins; timing extra exactly 0), *timing* (pairs of signals with equal totals, ramps
up and down; exact extra 0.232 bits), *dead time* (rate world with no spikes in neighbouring bins: dependence
between bins that is the same for every signal; exact extra computed by enumeration and printed, whatever it is).
N_tr ∈ {10, 20, 40, 80, 160, 640}; 30 repeats per seed. Arms: extra by plug-in, first-order, extrapolation,
relabelled subtraction (words minus counts each); decoder comparison: leave-one-out accuracy of the bin model
(independent Bernoulli per bin and signal, prior 0.5 smoothing) minus that of the count decoder, with the share of
repeats above 0. Lines:
- L7: rate world: plug-in extra ≥ 0.5 bits at N_tr ≤ 80 and extrapolated extra ≥ 0.2 at N_tr ≤ 160.
- L8: rate world: decoder difference mean ≤ 0 at every N_tr and share of repeats above 0 at most 0.45.
- L9: timing world: share above 0 at least 0.9 at every N_tr ≥ 20 (the control that needs the effect).
- L9b: dead-time world: share above 0 printed; if above 0.45 at any N_tr, the page says the bin model invents timing
  when bins depend on each other, and the opening's point 3 is restricted to independent bins.

**E3. The speller.** N_sym = 28 (27 letters and spaces, 1 backspace), grid 4 × 7. Per repetition the intended
symbol's score gains 1.5 noise SDs [choice]; t_sel = 2.0 s + 1.2 s × repetitions [choice]; repetitions 1, 2, 3, 4,
5, 6, 8, 10, 15. Error worlds: *even* (independent scores) and *neighbour* (symbols in the target's row and column
gain half as much). Per seed: 40,000 selections for p_acc and the confusion table; copy-typing 8,000 letters by the
walk of D4 wherever p_acc > 0.55. Arms: Wolpaw bits/min (hand rule), confusion-table MI/min, the walk formula,
simulated typing, accuracy alone, selections per minute alone. Lines:
- L10: even world: simulated typing within 3 % of the walk formula wherever p_acc ≥ 0.6.
- L11: even world: the repetitions with the highest Wolpaw bits/min are fewer than those with the highest typed
  rate, and the typed rate at the formula's best is below the typed best (interval excludes 0).
- L12: at 15 repetitions p_acc ≥ 0.99 and the typed rate is below 0.6 × the best typed rate (the blueprint's
  question).
- L13: neighbour world: confusion-table MI/min is highest at a setting with p_acc < 0.5 (typed rate 0 there); and
  Wolpaw bits/min is below confusion-table MI/min at every setting.
- L13b: neighbour world: typed against the walk formula printed (the formula assumes even errors; the backspace's
  own accuracy may differ).

**E4. Accuracy from a calibration block.** Even world, repetitions 4 and 6: 2,000 blocks of 30 selections per seed;
Wolpaw bits/min from each block's p_acc; printed: 2.5 and 97.5 percentiles, the mean against the value at the true
p_acc, and the share of blocks whose ranking of 4 against 6 repetitions is reversed. L14: the central 95 % of
block estimates at 4 repetitions spans more than ±15 % of the true value.

**Budget.** Pilot cost: E1-type 7 s per 40 repeats of 2 worlds; full finals estimated 60–90 s per seed, about 15
processor minutes. Limit asked: **20 processor minutes, ask at 16**; cut first: the 8-value binning at seeds
2805–2809. One seed timed before the rest.

**What could come out otherwise** (printed as failed if so): L4 at N_tr = 20 (pilot +0.043 and +0.006; edge of the
±0.06); L3's 0.05 at N_tr = 80 in the informative world (pilot 0.025, 0.042); L5's lower-bound half (pilot −0.029,
−0.024 at 640: small); L9b may show that the bin model invents timing under dead time; L11 may tie (pilot
4 against 6 repetitions, typed 25.9 vs 26.9: small, which is why its interval is required); L10 at p_acc near 0.6.

---

## 8. Pilot numbers (not for the page)

pilot1b.out (seed 12, 40 repeats, 21 values; mean minus exact (SD)), informative, exact 0.8627:
| N_tr | plug-in | first-order | relabelled | extrapolation | confusion MI | accuracy→bits | p_acc |
|---|---|---|---|---|---|---|---|
| 5 | +1.031 (.141) | +0.885 | −0.585 | — | +0.553 | −0.628 | .339 |
| 20 | +0.328 (.077) | +0.146 | −0.275 | +0.006 (.134) | +0.128 | −0.623 | .347 |
| 80 | +0.114 | +0.042 | −0.051 | +0.016 | +0.021 | −0.583 | .369 |
| 640 | +0.016 | +0.003 | −0.005 | +0.001 | −0.024 | −0.589 | .366 |
Null: plug-in +1.154, +0.419, +0.112, +0.016; first-order +0.894, +0.206, +0.031, +0.003; relabelled −0.008,
+0.013, −0.002, −0.000; confusion MI +0.721, +0.212, +0.073, +0.023 (N_tr 5, 20, 80, 640). pilot1.out (seed 11)
agrees in sign and size. (pilot1.out's first decoder leaked through its smoothing denominator, giving above-chance
accuracy under the null; replaced by the Poisson decoder in infolib.py before pilot1b; recorded.)

pilot2.out / pilot2b.out (seeds 21, 22): rate world exact extra 0.0000; plug-in extra +1.58, +1.51, +1.32, +1.02,
+0.69, +0.22 (N_tr 10…640); first-order +0.82 at 80, +0.07 at 640; extrapolation +0.61 at 80, +0.25 at 160, −0.01 at
640; relabelled −0.21 at 80. Timing world exact extra 0.2320; plug-in +1.04 at 80. Decoder difference: rate world
−0.013 … −0.029, share above 0 .23–.40; timing world +0.035, +0.065, +0.069, +0.076, +0.085, share .60, .93, .97,
1.00, 1.00 (N_tr 10…160).

pilot3b.out (seed 32, d = 1.5): even world p_acc .328 .545 .713 .816 .930 .975 .992 1.000 at 1, 2, 3, 4, 6, 8, 10, 15
repetitions; Wolpaw bits/min 13.1 22.5 27.6 **28.6** 26.8 23.4 20.2 14.4; typed 20.2 25.9 **26.9** 23.5 20.1 14.3
(from 3 repetitions); typed ÷ walk formula 0.934 (3 reps; chk3 with 8,000 letters and three seeds then gave
1.002, 0.980, 1.013), 0.975, 1.006, 1.004, 0.999, 1.000. Neighbour world p_acc .219 … .888; confusion MI/min peaks
18.29 at 4 repetitions (p_acc .505, walk formula 0.45) and 18.23 at 3 (p_acc .426, 0); Wolpaw 13.3 at its best.
pilot3.out (d = 0.9) was too hard (p_acc .91 at 15 repetitions) and set d to 1.5 before any line was written;
recorded as a world change made on pilots.

---

## 9. Drawings (the thing itself, before the plots; original SVG, charcoal and amber, no green)

Every object and process the page names, and its drawing:
| # | object / process | what it must show |
|---|---|---|
| D1 | the experiment | stimulus set of 8 (icons), the cell with an electrode (schematic, not to scale), one trial's timeline with the counting window Δt shaded and the count read off; "× N_tr trials per stimulus" stack |
| D2 | the partition (world) | two compartments, the sender's knocks at a speed, drowned knocks crossed out, rattle knocks added in another tone, the listener's 2-s window and the count; labels mapping to D1 |
| D3 | the channel | S → noise → K → readout → Ŝ, arrows; beside it the two-circle diagram H(S), H(K), overlap = MI(S; K), H(S|K) the rest, with the knocks' numbers (3 bits, 0.86 overlap) |
| D4 | the stimulus–response table | 8 × 21 grid of probabilities as shaded cells, row histograms, the column margin at the bottom; one cell traced into the MI sum |
| D5 | why counting inflates | one signal's true histogram as an outline and the 20-trial counted bars over it, empty bins marked, R̃_s counted; two signals with equal true rows drawn apart by chance |
| D6 | three repairs as procedures | (a) relabelling: signal labels moved across rows, row shapes become the margin; (b) extrapolation: data split into 2 and 4 parts, three points on an axis of 1/N, parabola to 1/N = 0; (c) occupied bins counted per row feeding the formula |
| D7 | the decoder | a count, the eight Poisson likelihood curves at it, the largest chosen, a tally into the 8 × 8 confusion grid; chain S → K → Ŝ with "MI cannot grow along the chain" |
| D8 | words | one spike train in a window cut into 8 bins → binary word 00101001; the count 3 beside; 9 possible counts vs 256 words as two blocks drawn to scale |
| D9 | the bin model | per signal, 8 bars (probability of a spike in each bin); a word scored as a product along the bins |
| D10 | Strong et al.'s experiment and the direct method | schematic fly, screen with stripes moving on a random walk, electrode at H1 (labelled schematic, after the paper's description, not its figure); raster of repeats; words read down a column (one moment, many repeats → noise entropy) and along the record (total entropy) |
| D11 | the speller and one selection | 4 × 7 grid with the backspace key; timeline: pause 2.0 s, repetitions of 1.2 s, the target's score rising above the others, the choice |
| D12 | the backspace walk | typed text as boxes (right letters, wrong letters), progress number moving +1/−1 per selection, the intended action at each step |
| D13 | two confusion matrices | even errors (flat off-diagonal) vs neighbour errors (row and column bands of the grid), with their bits at equal p_acc |
| D14 | the calibration block | 30 selections ticked/crossed → p_acc with interval → bits/min with interval |
Plots after the drawings: excess vs N_tr (E1), repairs table, timing extra vs N_tr with the decoder share
(E2), rates vs repetitions with the four curves and accuracy on a second axis (E3), block spread (E4).

## 10. Labs (both play at once; no prediction asked or graded)

- **The counted table** (section 4): sliders trials per signal (5…640, the E1 grid), values 8/21, world
  null/informative; shows one repeat's table (D4 style) and the distribution of the five estimates over the
  final repeats against the exact line. Built from the finals' saved repeats (the same data as the table).
- **The speller** (section 8): repetitions (1…15), error world even/neighbour, an "extra selections per error"
  dial (1 = backspace only, 2 = backspace and confirm) for the blueprint's correction-cost control; shows the
  confusion matrix, a 60-second typing timeline (D11/D12 style) and the four rates. The correction-cost dial's
  formula ((1 − (k+1)(1 − p)) generalisation) is derived in the page and checked by simulation in the finals
  (added to E3: k = 2 at the same repetitions, one line L13c "typed within 3 % of the formula").
Leak check: practice 6 uses N_sym = 30 and k = 3 so no lab state shows its answer.

## 11. Practice (answers nowhere on the page, outputs, lab states or labels)

1. By hand: two signals, 10 tries each, counts table given; plug-in MI, the first-order correction, and whether to
   believe a positive value.
2. Wolpaw by hand: N_sym = 6, p_acc 0.9, 5 s per selection → bits/min; the typed rate with a backspace; why they
   differ.
3. Plan a recording: a cell's counts take about 15 values; how many trials per stimulus for the plug-in, for a
   corrected estimate (Magri et al.'s ratios, with their condition), and what binning to 4 values costs in exact
   MI (program).
4. A fictional report: "spike timing adds 0.6 bits", 30 trials per stimulus, words of 10 bins of 3 ms. Say what
   the number can be made of and design the analysis that could support it.
5. Program: a given 5 × 5 confusion matrix with errors on one neighbour; compute its MI and Wolpaw's bits; explain
   the gap (new matrix, not the page's).
6. Two interfaces, N_sym = 30: A 98 % at 10 s per selection, B 86 % at 4 s; each error needs 3 extra selections
   (delete, confirm, retype). Which types faster; at what accuracy does B stop typing at all.

## 12. Symbols (neuro-terms.md block "Proposed by row 28")

Taken over: K (count), Δt (window, s here), N_tr (trials per stimulus, row 19), R (rate), J (Fisher, row 20, Deeper
only), the subscripted-p family (round 14). New, proposed:
- **S** the stimulus or signal as a random variable (capital; s_j its values in words "signal j"), **Ŝ** the
  decoded one. (*s* is N2's distance in lower case.)
- **N_S** number of stimuli (round 25; M is round 3's).
- **H(·)** entropy, always with a random-variable argument in capitals (N7's H(f) takes a frequency). Fallback if
  refused: "entropy of S" in words.
- **MI(S; K)** mutual information in letters (bare I is N9's current; J is Fisher), bits.
- **N_r** number of response values (Magri et al.'s symbol), **N_occ(s)** occupied values in row s, **N_occ** of
  the whole table (round 25).
- **N_sym** symbols on the interface, **p_acc** accuracy, **t_sel** (s) time per selection, **n_rep**
  repetitions per selection (N6's n is unsubscripted).
- words: **the plug-in** (counted rule), **the first-order correction**, **the relabelled subtraction** (Magri et
  al.'s "bootstrap"; renamed because row 20's "shuffled trials" is another operation), **the extrapolation**
  (quadratic, from halves and quarters), **the confusion-table MI**, **accuracy turned into bits** (hand rule,
  Wolpaw's formula), **the decoder comparison** (simple rival for timing), **the bin model**, **the backspace
  walk**, **typed rate**, **the formula's rate** (Wolpaw bits per minute), **the exact value** (limit).

## 13. Prerequisites and links

Catalogue prerequisites (exact titles): *Entropy, Cross-Entropy & KL Divergence*; *Mutual Information &
Information Bottleneck*; *Neural Population Coding & Tuning Curves*. Proposed addition (coordinator): *Spike
Trains, Local Field Potentials & Neural Population Activity*. Links out: *Psychophysics and Signal Detection for
Neural Engineering* (chance and criterion), *Neuroscience Experimental Design, Pseudoreplication and Statistical
Power* (trials vs animals), *Hypothesis Testing & Confidence Intervals* (t interval), *Maximum Likelihood & MAP
Estimation* (the decoder), later decoding rows (*Movement, Speech & Sensory-State Decoding*), row 26 spectra not
needed. Links in: row 20 already links here ("information beyond the local, linear J").

## 14. Claim ledger (how each source was read)

| claim | source | read how |
|---|---|---|
| ITR formula, its four assumptions, "do not recommend using ITR to optimize", "tracks poorly with achieved performance"; report MI if possible; time per selection both ways; chance and confidence bounds | Thompson, Quitadamo, Mainardi, … Huggins (2014), J Neural Eng 11:035001, author manuscript PMC4185283 | full text, served by pmc.ncbi.nlm.nih.gov (Europe PMC fullTextXML returned 500) |
| utility U = (2p − 1)b/c for a speller, b = log2(N − 1); efficiency metric's "two additional selections" | Thompson et al. 2014, quoting Dal Seno et al. 2010 and Bianchi et al. | as quoted there; Dal Seno et al. not read (IEEE, not served); our derivation D4 stands on its own |
| Wolpaw's formula original | Wolpaw, Ramoser, McFarland, Pfurtscheller (1998) | named only, not read; formula as printed by Thompson et al. |
| plug-in needs N_tr(s) about 100 × N_r; PT and QE accurate at N_tr(s)/N_r ≈ 3 (their simulated LFP power, 6 equipopulated bins per frequency, 36 values) | Magri, Whittingstall, Singh, Logothetis, Panzeri (2009), BMC Neurosci 10:81, PMC2723115 | full text (Europe PMC XML) |
| QE procedure, PT depends on occupied bins, bootstrap (relabelled) subtraction, shuffling method | Magri et al. 2009 | full text |
| bias illustration (uniform counts 0–9, two stimuli, 40 trials) | Ince, Mazzoni, Petersen, Panzeri (2010), Front Neuroinform 4:11, PMC2891486 | full text |
| words, naive entropy, extrapolation S0 + S1/size + S2/size², fly H1 "up to 90 bits/s", conditions | Strong, Koberle, de Ruyter van Steveninck, Bialek, arXiv cond-mat/9603127 v2 (PRL 80:197, 1998) | arXiv PDF, text extracted |
| Panzeri, Senatore, Montemurro, Petersen (2007) J Neurophysiol 98:1064 | — | **refused** (Cloudflare bot check, 27 Dec): stopped; named only as "not read by us" |
| Panzeri & Treves 1996; Paninski 2003; Nemenman et al. 2004 (NSB); Yuan et al. 2013 | — | named only, not read (Paninski's author PDF redirected; not followed) |
| D1–D5 | ours | written out on the page |

## 15. Open questions for the design review

1. Symbols S, M, H(·), MI(S; K), R̃_s: clashes flagged in section 12; fallbacks given.
2. No published BCI speed is quoted (brief: no patient outcome). Is one literature figure with its conditions
   wanted, or keep the interface wholly simulated? Design keeps it simulated.
3. Section 10 (Shannon and Fisher) is words only; drop it if the reviewer prefers the page shorter.
4. The dead-time world (L9b) can restrict the decoder comparison's claim; that is intended.
5. Proposed prerequisite addition (Spike Trains).


## Response to design review (round 25, 27 December 2026)

1. **D2 restated** (section 6 above stays as the design wrote it; the page's statement box in section 4 carries the
   corrected argument): relabelled rows are draws of N_tr counts from the column totals; the column totals are at least
   as wide as any informative row, so at N_tr draws they fill at least as many values; by D1 the relabelled excess is
   at least the real excess, equal only when every row equals the column totals (no information); the corrected value
   is at most the exact value. "First order" and equal tries per signal stand in the box.
2. **Opening numbers hypothetical.** The page writes "Suppose a colleague computes ... 1.2 bits per trial" (the value
   the page's one_table.py plug-in gives on one evening, exact 0.863, so the opening's number comes back in section 3)
   and "Suppose a second lab reports ... an extra 0.6 bits in spike timing"; the third is "our simulated speller,
   scored that way, shows about 28.5 bits per minute" (final value, read from the results). D4's formula and the
   references say "the same expression Thompson et al. print as Dal Seno et al.'s utility; we did not read Dal Seno et
   al."
3. **Decoder comparison detects, does not size.** Opening, section 6, answer, closing table and Readiness say it gives a
   share of studies and no bits, and that finding no gain does not prove timing carries nothing (the dead-time world's
   0.003 bits are never found). L9 FAILED in the finals (0.857 at 20 tries against the 0.9 asked; 0.967 at 40; pilot
   0.93): printed as failed in section 6 and in the success lines, and the opening and answer give both 86 % (20) and
   97 % (40). L9b held (largest share 0.343), so point 3 is not restricted.
4. **L9b and L13c run once on pilot seeds** as program checks before the finals: pilots/pilot4.py, pilot4.out (seed 41;
   dead-time exact extra 0.0030 bits, decoder share above 0 at most 0.23; correction cost k = 2 progress per selection
   within 0.007 of 1 − 3(1 − p)). Untuned. The page labels both lines "planned at design and run once on pilot seeds
   before the finals".
5. **Drawings added.** "Before and after one count" (OneCountFigure, section 1: eight equal bars 3 bits; the Poisson
   chance of 7 knocks per signal; the posterior with 2.56 bits left). D12 (WalkFigure) has a second strip with
   backspace-and-confirm (k = 2) and the line 1 − (k + 1)(1 − p).
6. **Symbols** N_S and N_occ(s) / N_occ on the page and in the program (`N_S`, `first_order_excess` docstring);
   M and R̃_s nowhere.
7. **Record moved** here: research.md, design-review.md, pilots/. Runs in runs/ (seed_2800 … 2809).
Rulings: no published interface speed (none on the page); the Shannon–Fisher section is kept as a "Deeper" branch with
the sketch, the differential-entropy unit caveat, no attribution to an unread paper, and J linked to Population Coding;
Spike Trains is a catalogue prerequisite and is named in the page's prerequisites.

## Stage 2: finals and the page (27 December 2026)

Finals: seeds 2800–2809, 342 processor seconds (seed 2800 timed first: 45 s; projected 7.5 min against the limit 20, ask
at 16). Running total with pilots and the program checks: about 6.6 processor minutes. Lines: 15 of 16 hold; **L9 FAILED**
(see 3 above). One grid point was added to E3 before the finals (5 repetitions); the typing best fell there (5), the
formula's best at 4 (L11 held, difference 1.225 ± 0.185 bits/min). World name "null" is printed "uninformative" on the
page (the page checker forbids the word null in rendered text); the program keeps the key `null`.
Page: src/learn/data/topics/neuro-information.jsx; drawings, plots, labs and primitives in
src/learn/components/lesson-labs/neuro-information-reading-flow/; model src/learn/data/neuro-information-model.js;
results src/learn/data/neuro-information-results.js (written by judge.py); programs public/learn-code/neuro-information/.

## Repairs after closure round 1 (27 December 2026)

No new simulation. judge.py gained one block that reads the saved runs: where the neighbour-error confusion MI per
minute peaks, run by run (3 repetitions in 6 runs, 4 in 4), and the paired difference 3 − 4 (+0.085 ± 0.089 bits/min,
includes 0). Sources: Panzeri et al. 2007 (refused, bot check) and Dal Seno et al. 2010 (never fetched: not a server
error or a 404) are removed from the page; section 8 keeps "the utility expression Thompson et al. print". The ledger
rows of section 14 above stay as the record of what was and was not read.

## Drawing plan (full pass, Dec 2026)

Every object, device, structure, process, setup and relationship the page names, the kinds of view it needs (of the
eleven: thing, cut-away, zoom, process, context, flow, timeline, scale, comparison, relations, data plot), the drawing
that shows it now, and what this pass added. Shared parts come from `anatomy/`; no kit file was changed. The new
and redrawn set-ups are in `neuro-information-reading-flow/InfoRigs.jsx`.

| named thing | views it needs | drawing before this pass | added or changed |
|---|---|---|---|
| the recording session (stimulus set, animal, screen, electrode, cell) | thing, context, zoom, timeline | D1: eight blank squares, a small cell and wire, the trial strip | **redrawn**: eight gratings at eight orientations; a head-fixed mouse (Rodent, head plate and clamp) facing a Monitor showing grating 5; the Microwire entering through the skull window; a zoom to a CortexSlab with the bare tip beside one Pyramidal cell (amber soma); the trial strip and window kept; "N_tr" now a real subscript |
| one cell and the electrode tip | thing, zoom | D1 (tiny) | in the D1 zoom |
| a spike count in a window | process, timeline | D1 trial strip | kept |
| the stand-in: sleeper carriage, partition, sender, listener, wheels | thing, context, flow | D2: two boxes, a bar, four circles | **redrawn**: carriage cut open along its side (body, roof, windows with curtains, berths, partition panel, underframe, two bogies with wheels on the rail and sleepers); the sender's Hand knocking; the listener's head (HeadLateral) against the partition; knocks as arrows (drowned ones coral); the wheels' noise; the listener's 2 s window under the carriage; the mapping lines kept |
| the channel S → noise → K → reader → Ŝ | flow, comparison (two readings), relations | D3: words with arrows, then two circles | **redrawn top**: the channel drawn twice, knocks (Hand, wheel on rail, tally of knocks, blue odds bars, guess) and a cell (grating, Pyramidal cell with noise, spikes in a window, decoder bars, guess); circles kept |
| entropy before/after one count | data plot (maths) | D0 bars | kept (maths) |
| the joint table | relations (table), data | D4 | kept (maths) |
| why counting inflates | comparison, data | D5 | kept; text now cites Panzeri et al. 2007 for the same account |
| the three repairs | process (procedures) | D6 | kept (procedure drawings) |
| the excess against tries | data plot | ExcessPlot, TableLab | kept |
| the decoder and confusion table | process, relations | D7 | kept |
| words and the word table | process, scale (9 against 256) | D8 | kept |
| the bin model | process (scoring one word) | D9 | kept |
| Strong et al.'s fly experiment | thing, context, process | D10: Fly with holder, screen, electrode at H1, raster | **changed**: labels and description now follow the paper (tungsten microelectrode near H1, fly immobilised before a display oscilloscope, stripes on a random walk); the holder is said to be the drawing's choice |
| the speller in use (person, screen, scalp electrodes, amplifier, ADC, computer, transducer, control interface) | thing, context, flow | **none** | **added** D11a SpellerRigFigure: a person (HeadLateral) facing a Monitor whose grid has one row lit; three ScalpElectrode cups on the top and back of the scalp; leads to an instrumentation amplifier (OpAmp 'inamp') and ADC; an Enclosure (computer); the transducer and control interface named as in Thompson et al. 2014; the chosen key back to the screen |
| the speller grid and one selection | thing (grid), timeline, data | D11 | kept; "27 letters" corrected to 26 letters and a space (label and text); "t_sel" now a real subscript |
| the backspace walk | process, timeline | D12 | kept |
| two confusion tables at equal accuracy | comparison | D13 | kept |
| a calibration block | process, data | D14, BlockPlot | kept |
| rates against repetitions | data plot | RatesPlot, SpellerLab | kept |
| Fisher information sketch (deeper) | maths | equation only | none needed (no object) |

Maths and data plots (D0, D4, ExcessPlot, TimingPlot, RatesPlot, BlockPlot, the circles) are kept as they were; they
do not stand in for any object, since each object above now has its own drawing.

### Sources read in the full pass (29 December 2026)

| source | route | used for |
|---|---|---|
| Panzeri, Senatore, Montemurro, Petersen (2007), J Neurophysiol 98:1064 | Claude in Chrome, journals.physiology.org (free to read; the fetch tool got HTTP 403) | eq. 4 = our first-order excess; the two-stimulus example (0.202 bits plug-in for a 0-bit neuron, 0.703 for a 0.666-bit one, 20 trials per stimulus, running text); ratios Ns/R̄ ≥ 32 (plug-in) and 2–4 (corrections) in their simulated words (13 stimuli, 8 bins of 5 ms, R̄ = 28); Miller–Madow underestimates; QE = least-squares fit to N/2, N/4; eq. 8 bound on decoded information; the timing-code warning; the shuffling estimator I_sh, unbiased at Ns/R̄ ≈ 1 with a correction, biased downward with strong dependence (refractory period) |
| Strong et al., arXiv cond-mat/9603127v2 | fetch tool (PDF bytes), text extracted locally with zlib | "tungsten microelectrode near the cell H1"; fly "immobilized 13.24 cm from the screen of a display oscilloscope"; vertical stripes taking a random walk |
| Thompson et al. 2014 (PMC4185283) | fetch tool | transducer ("acquires physiological signals and translates them into output signals") and control interface; event-related potential spellers are among the interfaces covered |

Still unread: Dal Seno et al. 2010 (IEEE TNSRE, subscription; would have checked the utility expression at its
origin); Wolpaw et al. 1998 (would have checked the formula at its origin); Panzeri & Treves 1996 (the Bayesian
estimate of missed values; named only, as Panzeri et al. 2007 describe it). Each is named on the page in the
technical references with what it would have checked. Paninski 2003 and Nemenman et al. 2004 are not relied on
anywhere on the page.

Unread sources given DOI links on 30 Dec 2026 (Crossref metadata checked by fetch): Wolpaw et al. 1998, Dal Seno et al. 2010, Panzeri & Treves 1996. Still unread.
