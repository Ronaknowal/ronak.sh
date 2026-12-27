# Design review: Whole-Brain Emulation & Connectomics (row 35)

Reviewer: independent design reviewer, Neuro round 35 (27 December 2026). Reviewed `research.md` (stage 1) and
`pilots/` in this folder against the nine checks of the neuro design brief, "Ownership, wave five" and the carried
rules.

## Verdict

**REQUIRED CHANGES: 7.** This is a strong frontier design that keeps to evidence.
- The answer to "what does a connectome determine" is measured against plain rivals, including a look-up that wins
  one score. That win is planned into the opening, the answer and the closing table (A4, answer point 4).
- The cause of the bare map's failure is tested by a factorial with a control.
- Every scale number carries its animal, sex, tissue and definition.
- Mind claims sit outside the page's evidence, and no conclusion is drawn about them either way.

The required changes:
- price the resting-rate measurement (an arm with half the cells' rates);
- reword "cheap";
- a time-step check for the main experiment;
- one unsourced ladder mark;
- symbols.

## Hand checks

- **6.3, thresholds from resting rates: correct.** From R = 4[k·0.1·Σw R + h₀ − θ]₊, θ = k·0.1·Σ w R^obs + h₀ −
  R^obs/4 reproduces every firing cell's rate exactly. Silent cells give only an inequality, hence the searched
  margin. The condition stated is the right one: uniform gain, so the operating point is matched at rest only.
- **Practice 2 (not in the body):** P(X ≥ 5) for Binomial(6, .77) = .374 + .208 = **.582**. The body's 6.4 must work a
  different case, as planned.
- **The pilot answers match the pilot outputs as summarised:**
  - bare map .45, walks .44, one hop .40, map + rates .73, shuffled .16;
  - look-up area .84 against .79, blend .80/.87;
  - other state: limit-in-training-state .29, bare map .32;
  - errors: .73 → .65 → .55.
- **The look-up's win is planned honestly.** A4 is a line the map could pass, and its failure would be printed.

## Required changes

1. **Price the measurement (question 3): add the half-rates arm.**
   - Add **map + resting rates of half the cells**: a random half measured, the rest given the median observed rate.
     The silent-cell margin is searched as before.
   - Run it at base for 20 runs and in Experiment B's realistic-error setting for 10.
   - The page's message is "budget for the measurements the map lacks". Recording every cell at rest is itself a
     whole-brain recording, so its value has to be shown at partial coverage.
   - If the budget needs room, apply the written cut (side conditions to 6 runs) first.

2. **Reword "one cheap measurement".**
   - Answer point 2 and §5 say "one measurement without stimulation (the resting rate of every cell)".
   - "Cheap" is dropped. The world's "walking the floor" stays as the world's version, with "where it stops: in a brain
     this is a recording of every cell".
   - The engineer paragraph names the half-rates result from required 1.

3. **Time-step check for Experiments A–C (wave-five rule).**
   - Re-run one base world (20 stimulations) at dt 0.5 ms, with the time constants of 10–40 ms unchanged.
   - Print the change in each arm's correlation and area.
   - If a conclusion moves, the page says so plainly.
   - Experiment D already has its corner check.

4. **The scale ladder: every mark sourced and conditioned; no speculation as fact.**
   - (a) **"The larval fly"** has no number or source in the ledger. Either read and cite the larval connectome with
     its conditions, or drop the mark.
   - (b) Mark each count as one of three kinds, by shape and caption: **mapped** (EM reconstruction), **counted**
     (isotropic fractionator; Herculano-Houzel citing Azevedo et al.'s measurements) or **quoted via N16** (worm
     302/385; mouse 7 × 10⁷).
   - (c) Every synapse total carries its definition. Examples: FlyWire's 5 × 10⁷ between neurons against about 1.3 ×
     10⁸ detected; H01's 133.7 against 149.8 million.
   - (d) H01's tissue condition (from one 45-year-old with drug-resistant epilepsy) is printed with every H01 number.
     It is a tissue source, not a clinical statement.
   - (e) D10's top rung reads "outside what this page can test (claims about a mind)", not "not science". That keeps
     the page to evidence levels without arguing the question.
   - (f) Sandberg & Bostrom is "not read by us" in Further learning only, with no claim. The refused 1986 worm
     reconstruction and the other refusals are named nowhere.

5. **Re-read the counts before printing (question 5): yes, required.**
   - Re-open the served full texts of Dorkenwald et al. and Shapson-Coe et al. Print each count only with the sentence
     and definition it comes from.
   - Wherever the text extraction is inconsistent or the number sits in a table or figure, check the page image.
   - Buhmann's PairCalyx counts: page image first, or only the abstract's 92–96 %.
   - Randi et al.: no further read by any route. Its arXiv abstract was read before the unrelated refusal, and nothing
     beyond the abstract is printed.

6. **Symbols** (recorded in neuro-terms.md, round 35).
   - **Accepted:**
     - **N_syn,ij**;
     - **w_ij**, a cell-to-cell weight written target first: the module's convention extended to two cell indices,
       alongside w_i and w_ab;
     - **ρ_det**;
     - R_i (Hz) and θ_i;
     - the arms' words.
   - **Adaptation:** a_i is kept for the tiredness. Its time constant is **τ_adapt**, following the module's adaptation
     family, and its strength is **b_adapt** (bare b is unclaimed but stays free).
   - **Drive:** written **μ_ext**, following row 24's drive. 6.3's h₀ becomes **μ_0** (bare h is row 10's gate).
   - **Strength:** the global strength k becomes **k_map** (bare k would sit beside k_E and k_ψ).
   - **Rate time constant:** τ_r becomes **τ_R**.
   - Correlation stays in words.

7. **Small wording and drawing items.**
   - (a) Answer point 3's "because each cell's threshold absorbs the error in its total input at rest" is marked
     [ours, from 6.3]. The factorial tests strength scatter against gap junctions. It does not test this account of
     why rates help, which is marked "not tested beyond rest".
   - (b) D8 states what each arm is told. That includes "the look-up is told the sense of the stimulated cells and
     needs past experiments on this brain".
   - (c) Lab 1's null case (both strengths 0, steady hub) is included as designed. Its JS port is tested equal to
     hub.py on the grid corners.

## Rulings on the author's other questions

- **Question 1, the look-up knowing the sense: fair.**
  - The experimenter knows which sense was stimulated, and the map arms are told which cells were.
  - The look-up is a different resource: past experiments on this brain. D8 and the closing table say so.
  - The no-label training average is printed beside it, as planned.
- **Question 2, a third modularity level: not required.** Base 0.6 and the control at 0 are enough. The page says the
  look-up's lead depends on modularity, which is a [choice], and prints both. A middle level is optional if the budget
  allows after required 1 and 3.
- **Question 4, prerequisite: approved.** Add **Firing-Rate Models and Recurrent Network Dynamics: E/I Balance and
  Attractors**: the rate cell and the target-first weights are used throughout. Psychophysics stays a link, for the
  ROC area.
- **Budget: 60 processor minutes, ask at 48.** Accepted. Required 1 (about 30 runs) and required 3 (one world) fit
  under the written 6-run cut of the side conditions. Time the first base job first.

## The nine checks, briefly

- **Correct and complete:** every catalogue item is placed:
  - tiny circuit;
  - imaging, segmentation and proofreading;
  - graph with errors;
  - what structure omits;
  - validation;
  - achievements kept apart from speculation.
  The visual question is Lab 1 ("can identical wiring produce different behaviour?"). The practice audits a claim and
  tests a graph model. Both misconceptions are covered. The review focus (releases with species, scale, coverage and
  error rates; evidence levels) is met by D3, D10 and D11.
- **Order:** map → pipeline → what is recorded → same wiring → world → prediction → errors → state → emulation →
  answer. Each section has a bridge and a need.
- **Overlap:** Graph Fundamentals, N2, N14, N16, row 24 and row 25 are linked, and N16's counts are reused as N16
  quotes them. Row 34 is "(planned)", and the page makes no hardware claims.
- **Pictures and labs:** D1–D11 draw every object and process, and changed calls are shown by shape. The three labs
  play at once. Labs 2 and 3 are prerecorded and compared by check_claims.
- **Evidence:** required 4 and 5. Refusals are named nowhere; unavailable sources appear only as "not read by us".
  Shiu's and Lappalainen's conditions are quoted as theirs.
- **Practice:** answers are not in the body (Practice 2 checked). Practice 3 is run once in the solution.
- **Fit:** required 6.
- **Neuro evidence:**
  - Markers are present.
  - Rivals are named and not softened: one hop, the walks, the look-up (which wins the area), the training average,
    measure it, and the shuffled-map control. The limit is never ranked.
  - Edge widening is applied (margin list widened).
  - Failed lines are carried to the opening, the answer, the table and Readiness.
- **One course:** recorded in neuro-terms.md, round 35.

## Optional suggestions

- Lab 3 could carry the half-rates arm's curve beside the full-rates curve, so that reconstruction error and missing
  measurement are priced on one axis.
- Experiment C could print, per cell, whether its resting rate moved with the state. That shows readers why
  re-measuring helps or does not.
