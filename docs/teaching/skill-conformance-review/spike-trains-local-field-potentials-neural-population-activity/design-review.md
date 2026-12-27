# Design review (27 December 2026)

Row N18, `spike-trains-local-field-potentials-neural-population-activity`. Neuro, round 19.
Read: research.md and pilots/ (trains.py, pilot1.out, pilot2.out), the brief's wave-three table and the new "Visual rule for every neuro row", neuro-terms.md (rounds 1–18), N19's research.md (§1, §11) and design review (round 17), and the published N3 and N8 pages as cited.
Checked by hand:
- dead time CV = 1 − t_dead·R (0.96 at 20 Hz, 2 ms);
- gamma CV = 1/√a and LV = 3/(2a + 1) (0.333 and 1.5 for a = 4 and 0.5);
- trial gain FF = 1 + E[K]·CV_g² (2.8);
- renewal FF → CV² for long windows;
- the ramp from steps at random times (4.7);
- the expectation behind the cross-trial cost (4.5): cross-trial pairs need only each trial's first moment and independence.

All agree, with one bookkeeping point in change 2.

**Verdict: REQUIRED CHANGES (4).** The centre is good and well tested: the window is a choice, and the Poisson assumption lives in within-trial pairs. Each claim has a line, and the superposition argument is quantified rather than dismissed. The changes are the missing diagrams under the new visual rule, one formula's bookkeeping and credit, and two notes that keep N18 and N19 in step.

## Required

1. **Visual rule: draw the objects before the plots.** The design predates the rule. D1 and D10 point the right way but are too thin, and D10 comes last. Specify and place:
   - **(a) From trace to count, at section 1:** a short band-passed trace with N3's waveform (template unchanged), the threshold line, the crossing marked, the resulting time as a tick on a ms axis, and that tick falling into bins of width Δt with the count K written in each bin. Every arrow is labelled with what it does (detect, record the time, count per bin). The till roll sits beside it as the world's twin.
   - **(b) A raster and PSTH built step by step, at section 2/3,** in three stacked panels sharing one time axis:
     - 20 trials as rows of ticks;
     - the same ticks dropped into bins and counted across trials (a count per bin written in);
     - the count ÷ (N_tr × Δt) as bars in Hz, with the true rate dashed and marked "known only in simulation".
   - **(c) Spikes against field, at the start of section 7,** before any field trace: an electrode tip among cells (schematic, said so). Show:
     - one nearby cell firing (a brief, local current: the spike band);
     - many cells receiving synaptic input (slow currents, drawn as sink and source arrows along their dendrites, current entering at the synapse and leaving elsewhere along the cell);
     - a distant group whose aligned dendrites send a slow contribution to the tip (Herreras's remote sources);
     - a closed arrangement whose currents cancel.

     Label the scales in words with their source: the reach "from a few hundred micrometers to several millimeters", quoted from Łęski et al. Use colour plus shape for spike-band against field-band contributions.
   - Keep D5 (the two costs as arcs) and D6 (cells × bins matrix). They already draw the object.

   In section 7, the field traces of scenarios A–C come after (c).
2. **The two costs: count the pairs exactly, and give credit precisely.**
   - **Bookkeeping.** In 4.5 the cross-trial term is written 2/(N_tr(N_tr − 1)) × Σ "over pairs from different trials". The error has −2∫R̂R, and the unbiased estimate of ∫R̂R is (1/(N_tr(N_tr − 1))) × Σ over **ordered** pairs from different trials. Write whether the sum is over ordered or unordered pairs and give the factor that goes with it. Test the printed formula, not only the program, against a brute-force error on one data set (brief: a printed definition and its program can differ).
   - **Credit.** The cross-trial cost is least-squares cross-validation with the trial as the held-out unit. Call it "our derivation, following the least-squares cross-validation idea", not a new method.
   - **The Poisson-based kernel cost** carries [ours] at the formula, said to be written "from the same logic as the published bin method", and never attributed to the 2010 kernel paper, which was not read. You already planned this; it is required wording at the formula and in the closing table.
3. **Δt in two units across rows.** N18 writes Δt in ms and N19 in s. The same symbol is fine, but every Δt on both pages carries its unit at each use and in every axis label. Add one sentence on N18 noting that the next lesson works in seconds.
4. **Trial gain is not mist: one sentence on each page.** N18's trial gain lifts one cell's Fano factor. N19's mist is a gain **shared by all cells on a trial**: it also correlates cells. Say on N18, in section 5(d): "when the same gain multiplies every cell on a trial, cells also become correlated; *Neural Population Coding & Tuning Curves* calls this mist". N19 links back to N18 at its mist (recorded in round 19).

## The N18 ↔ N19 cross-check (owed to N19, round 17 item 5)

N19's section 11 assumes:
- a spike count in a bin;
- R in Hz;
- Poisson with variance = mean;
- the Fano factor;
- that real counts are often over-dispersed.

N18 teaches all five: K, Δt, R, FF(Δt) with its window, and over-dispersion through bursts and trial gain. N18 adopted N19's **K** and **Δt**. No mismatch remains except the two points above (the units of Δt, and trial gain against mist). N19 may build its sections 1 and 2 once it adds the back-link of change 4.

## Rulings on the author's open questions

1. *Stochastic Processes (Markov Chains, Brownian Motion, Poisson)* as a catalogue prerequisite: **yes**. The Poisson process, exponential waits and operational time are used and not re-taught. The edit to neural-expansion.js is the coordinator's.
2. **K** (spike count in a window) and **Δt** (window or bin width, unit always written) are confirmed module-wide.
3. LV: confirm the formula on Shinomoto 2009's page image before stage 2, as planned. If the page shows it, quote it. Otherwise cite Shinomoto 2003 for the formula as "commonly written" and keep the gamma check.
4. Calcium imaging: one sentence naming deconvolved events as another source of event times, with a link to the catalogue's calcium-imaging row. No new topic.
5. NWB `Units` and Elephant's `instantaneous_rate`, `cv` and `lv`: quoted from documentation only, with our numpy equivalents run. No output from either library is printed.

## Also checked

- The field demonstration (pilot 2) is labelled "by construction, the ideas add up" (round 9), and Lab C carries "not evidence about tissue". Mazzoni et al.'s R² values are a model study's ([source: model]).
- Spike times are taken as given, sorting is linked forward, and N3's short-interval check is linked, not re-taught. No LIF/HH dynamics.
- Simple rivals (flat line, fixed and tuned hand widths, the scaled hand width as the plain middle, both costs, oracle as a limit) are named in the opening and planned in every comparing place.

## Optional

- D8 (the timescale strip): mark each band's kind of time (N5's rule), as the design says.
- Practice 6 (a session that drifts) is a good transfer item. Run its solution once.

## Addendum (27 December 2026, round 19, after the rewritten section 7)

Re-read the revised section 7 (M1–M9) and the closing addendum.

- **Change 1 (visual rule) is met by M1–M9.** M1 draws the electrode among cells, with spike currents and slow synaptic loops and both bands sourced. M2 takes voltage to times to counts, with the low-passed field as its own strip. M3 builds the raster and PSTH step by step. M6 shows the two costs as pairs. M7 shows addition and cancellation. M9 goes from trains to the matrix. One addition: M1 or M7 carries Łęski et al.'s quoted reach ("a few hundred micrometers to several millimeters") as a label, with its source.
- **"Open/closed field":** printed as the literature's names only if a source we read uses them. Otherwise plain words ("aligned cells whose currents add" / "arrangements whose currents cancel"). Agreed with the author's note.
- **Changes 2, 3 and 4 still stand:** the cross-trial cost's pair bookkeeping and credit, Δt units across rows, and trial gain against mist.

Verdict unchanged: REQUIRED CHANGES (3 remaining). Once they are made, N18 builds without another design round.
