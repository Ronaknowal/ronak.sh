# Design review: Spiking Neural Networks (SNNs) (row 30)

Reviewer: independent design reviewer, Neuro round 32 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder, against the nine checks of the neuro design brief.

## Verdict

**Not yet approved: 8 required changes.** The design is honest and well built.
- Counts are held equal by construction, so the catalogue's question ("timing affects output when counts match") is
  asked cleanly.
- The headline does not flatter the spiking network. The coincidence table beats it, and a non-spiking twin matches
  it.
- The gradient derivation is exact and checked against autograd.

One sourcing breach must be removed (required 1). The rest concerns the world-change record, symbols, one
demonstration number and the control set.

## Hand checks

**Linear bins at chance (5.2): correct, and the caveat is right.**
- Reflecting a uniform volley time plus symmetric jitter at both ends gives a uniform time again. The spilled mass at
  −x equals the deficit at x, by the symmetry of the jitter. So every spike of every channel is uniform on
  [0, 100 ms] in both classes. Every bin then has the same firing probability in both classes, and every linear score
  has the same mean in both.
- Equal means do not force chance. If the score's variance differs between classes, a threshold placed off the common
  mean scores above .5. The page says "equal means" and reports the measured value (pilot .49–.51), which is the
  honest form.
- L2's band (.5 ± .02) is the right kind of line.

**The world change (clip → reflect).**
- pilot1.out prints the hand-wired-limit grid first (jitter .5/1/2 × volley 3/4 × window 2/4/6). Training output
  follows in the same file. The chosen jitter of 1 ms with a volley of 3 gives .940 in that grid, so **jitter and
  volley size were chosen on the limit before any learner**. Confirmed.
- **The edge rule was changed after a learner ran.** pilot4.out shows linear bins reading the clipped world at
  .577–.630. The design's sentence "World settings were chosen on the hand-wired limit alone … before any learner was
  run" is therefore true of jitter and volley size, but not of the edge rule. Required 2.
- The change is legitimate. It restores the premise that counts and bins carry nothing, and the clipped world is
  kept as a control row. The record must say what changed when.
- The limit in the reflected world is .945 (pilot5a), so the change did not move the limit.

**Hand BPTT against autograd: the claim holds.**
- The maximum absolute difference was 4 × 10⁻¹⁷ on gradients of about 10⁻¹, which is float64 rounding. L9's 10⁻¹⁰
  relative is the right line.
- What this checks is the implementation of one surrogate definition, not the surrogate idea. The page should say
  that in one sentence.
- The PyTorch check ran once outside the queue. In stage 2 it runs through heavy.sh, as planned.

**Integrate-and-fire with subtractive reset → ReLU (5.5): correct.**
- With constant input a per step, threshold 1 and V starting at 0, subtraction gives ⌊aN⌋ spikes in N steps, which is
  within 1/N of a.
- Reset to zero gives one spike every ⌈1/a⌉ steps: a = .73 gives .5.
- **But the demo number is not exact.** In exact arithmetic ⌊.73 × 1000⌋ = 730, a rate of .730. The printed .729 comes
  from floating-point accumulation of .73. The design calls the demo "exact arithmetic", which it is not. Required 6.

**PSP (5.1): correct.**
- V(t) = W τ_m τ_syn/(τ_m − τ_syn)(e^{−t/τ_m} − e^{−t/τ_syn}).
- The peak time is t* = τ_m τ_syn ln(τ_m/τ_syn)/(τ_m − τ_syn).

**The honest headline holds in the pilot.**
- Coincidence table .948 against the SNN's .911.
- Twin .919.
- MLP on bins .605.
- Fixed hidden layer .63–.65.
- Count reader .4925.
- L5 is a non-inferiority line for the twin (twin − SNN ≥ −.02) and L6 needs the table ahead, settled. The answer
  says spikes buy no accuracy here, and the plan prints whichever way the finals go.

## Required changes

1. **Remove the content of the refused paper and the 403 paper (sourcing breach).**
   - PMC answered the refused paper with a bot check, which is a refusal. Reading its abstract afterwards from the
     Caltech repository was another route to the same document after a refusal, which the sourcing rule forbids.
   - Under round 30's one-course rule, **a refused document is named nowhere**, not even as "not read by us". That
     rule governs here.
   - (a) The opening's owl sentence, §2's numbers (160 µs, 700 µm, 4–7.5 kHz, "response about double") and D2's labels
     are removed, and the ledger row is changed to "refused (bot check): not read, not cited".
   - (b) Biology first can stay in one of two ways:
     - describe delay lines feeding a coincidence detector from a source that was actually served and read; or
     - if no such source is read, make D2 a generic "delay lines + coincidence detector" schematic marked as a model
       idea [ours], with no species, no numbers and no attribution.
     Neuronal Dynamics §7.6 (read) carries "synchrony as a code" and can open the section.
   - (c) **The 403 paper** is named nowhere. The ledger already says "not cited". Keep it so, and
     drop the row's descriptive text.

2. **Make the world-change record accurate.**
   - §6's sentence becomes: "Jitter and volley size were chosen on the hand-wired limit before any learner ran
     (pilot 1). The edge rule was changed from clipped to reflected after pilot 4 showed a linear read-out of bins
     reading the clipped volley (.63). The change restores equal per-bin rates. Both worlds are reported."
   - The clipped control row on world 3001 runs **every cheap arm**: count reader, linear bins, MLP on bins and the
     coincidence table. The SNN and the twin run once each. These are printed beside the reflected world's values.

3. **Symbols.** Aligned with rows 24 and 29 and the module rules; recorded in neuro-terms.md, round 32.
   - (a) **W_in, W_out** (layer weight matrices, capital, always subscripted) are accepted. Bare W is N5's function.
     One entry of W_in is a single synapse's weight, written in row 29's style when needed (w_i). Population
     couplings w_ab do not occur here.
   - (b) **The coincidence window** is **Δt_c** (ms), not w_c. Δt is the window module-wide, and w_c would read as a
     weight. The hand-wired limit's window is Δt_c too.
   - (c) **The spike indicator** is **S_i[t]**, always with cell index and step. Bare S is row 28's stimulus.
   - (d) **The readout voltage** is **V_out**, not U_out. U is N21's unexplained share. τ_out is kept.
   - (e) **The surrogate's steepness** is **k_ψ** (mV⁻¹), and ψ is written as a function of V − θ directly. Bare u is
     N5's, and bare k would sit beside row 24's k_E.
   - (f) 5.4's output error "g" becomes **δ_out**, because g is the conductance family. On the page, adjoints are
     written ∂L/∂V[t]; code names are free.
   - (g) **I_syn** is kept, with one sentence saying that here it is in voltage units (mV/ms), the current divided by
     the capacitance. N9's I family is otherwise in current units.
   - (h) **Kept:** V from rest, θ (20 mV), V_reset (0), τ_m, τ_syn, dt, K for counts, s_tw, the delay in words,
     decay factors as e^{−dt/τ}.

4. **GRU control (question 1): not required.**
   - The twin answers the page's question, "what does the spike buy", by changing only the spike.
   - A GRU answers a different question (does a generic recurrent network do as well), and the coincidence table is
     already the plain winner.
   - Optional, only if the budget is left over after the finals, and labelled as such. The page names it in one
     sentence under "Where the description stops".

5. **Budget (question 2): 60 processor minutes, ask at 50 — accepted.**
   - The condition is that the stacked timing is measured first and the written cuts (a)–(c) are applied before
     queueing if it projects past 50.
   - The PyTorch equality check runs through heavy.sh.

6. **The conversion demo is "floating point", or exact.** Either compute it with exact rationals (rate .730) or say
   "floating-point accumulation (.729; exactly .730)". Lab D, which is "live, exact", must agree with whichever the
   page prints.

7. **Costs only with their published conditions.** This is already planned; keep every quote's setting beside it.
   - Rueckauer's "about 14 X" is a simulation at 28 nm.
   - "Two orders of magnitude for memory" is Rueckauer et al. citing Horowitz, printed as theirs.
   - Yan, Bai & Wong's 6.4 % is an analytical model, read from the abstract, for T of 5–10 against quantised networks.
   - Our operation counts are counts under a stated rule, never energy.

8. **Prerequisites (question 4): approved.**
   - Add **Brian2, Nengo & Neural Simulation Workflows** (dt, the tick, the exact case are used in §4 and §9) and
     **RNNs, LSTMs & GRUs** (BPTT carries §4–6).
   - Suggested, coordinator's choice: *Firing-Rate Models* is used in one sentence and could become a link rather than
     a prerequisite. That would keep the list at six.

## Rulings on the author's other questions

- **Question 3 (hand-derived BPTT beyond "conceptual"): keep.** The brief gives this row ownership of training, and
  the derivation plus the autograd equality is the clearest proof that the surrogate replaces exactly one factor. The
  three families' comparison (local, conversion, surrogate) stays conceptual, with one exact demonstration each, as
  designed.
- **Question 5 (symbols vs rows 24 and 29):** required 3. Row 24's V from rest and θ of 20 mV agree.
- **Question 6 (trained recurrent variant): no.** "Not trained here" is stated.

## The nine checks, briefly

- **Correct and complete:**
  - Every catalogue item is placed: the two outcomes, the six sequence steps, the visual and its question, the
    practice with a non-spiking baseline, both misconceptions, and the review focus.
  - Reset-gradient choice: the detached reset is quoted from SpyTorch, and Zenke & Vogels' finding is cited.
  - Time step: L8 at 0.5 ms.
  - Algorithmic vs hardware claims are kept apart (§11, D18).
- **Order:** each section moves from bridge to need to idea: two cells → equal counts → events → unrolled network →
  why the gradient dies → surrogate → conversion → experiment → checks → what was learned → costs.
- **Overlap:** rows 10, 11, 24 and 29, Backprop and RNNs are linked. The unrolled graph is redrawn for spiking cells,
  with the reset edge as the new part.
- **Pictures and labs:**
  - D1–D19 draw every object and process. D2 changes under required 1.
  - The labs play at once.
  - Lab C is recorded from the final run and labelled so.
- **Evidence:**
  - Required 1 and 7.
  - No patient, device-safety or clinical claim.
  - Prose is quoted only where equations were images.
- **Practice:**
  - Practice 1's values are off the page, and Practice 4's leak is not in Lab D.
  - Practice 2's answer is in the design only and must not reach the body. Re-scan at stage 2.
- **Fit:** required 3.
- **Neuro evidence:**
  - The markers are present.
  - The rivals are not softened: count reader, linear bins, MLP on bins, the coincidence table (which wins), the fixed
    hidden layer, the twin. The limit is never ranked.
  - "Settled" means the interval excludes 0.
  - The edge rule is applied to the lead arms first.
- **One course:** recorded in neuro-terms.md, round 32.

## Optional suggestions

- Lab A could add a fourth input that fires twice, to show the reader the count changing while the output depends
  only on the coincidence.
- In §10, the share of |W_in| on channels 1–8 could be printed beside the hand-wired limit's wiring, so the learned and
  told structures are compared directly.
