# Design review (27 December 2026)

Row N14, `psychophysics-and-signal-detection-for-neural-engineering`. Neuro, round 14.
Read: psychophysics/research.md and its pilots, neuro-brief.md, resume-rulings.md, neuro-terms.md (rounds 1–13 and the one-course table), the published N3 and N5 pages, and the designs of N7, N8, N9, N13, N15, N16 and N17.
Checked by hand: 6.2 (PC .671 → .691, H − F .341 → .383); 6.8 (−37.0 %); 6.9 (1.129 → 0.930 g/L, −17.6 %); 6.10 (d′ .771, 0.841 g/L); 6.11 (SE 0.278 at 50 + 50); practice 1 (equal percent correct .725). All agree.

**Verdict: REQUIRED CHANGES (9).** A clear lesson that answers the catalogue's question directly. It names the no-model rival (the two-spoon choice) and lets it draw with or beat the model where it does. The changes concern symbols that clash with three rows, one leak that needs its simplest repair tried, and a practice that looks like real data.

## Required

1. **Symbols (round 14 ruling).**
   - θ is N9's **mark** (a firing threshold in mV, round 9). The criterion is **c** (from the halfway point), as the field writes it. Where the line's absolute position is needed, write it **c + d′/2** in words and symbol, with no new letter.
   - δ is N16's primate step and λ is N3's. The lapse share becomes **p_lapse**.
   - ψ is N15's speed share. The guess rate (bottom of the curve) becomes **p_guess**, and the psychometric function **p_yes(x)** or **p_correct(x)**, depending on the task.
   - **p_hit** and **p_fa** are accepted. The family is subscripted p, never bare p (bare *p* is N5's).
   - **σ_sig** replaces σ_s for the width of the stimulated (salted) spread. N13's σ_S (shank wobble) is too close.
   - **d′** beside N2's *d* is accepted: the prime is part of the symbol and is never dropped.
   - x is defined on this page with its unit (g/L; µA in a device).
2. **The rating area leaks: say so, and try its repair.** At 4,000 pairs, .069 lies well above .05 (interval about ±.008). Answer point 3 must not group the rating area with d′ (.048) and the two-spoon choice (.049) as resisting willingness: it resists most of it.

   The likely cause is the empirical (trapezoid) area with six steps, whose cuts move rigidly with her line (a [choice] of the world: say so). Add the **fitted area**: a straight line through the z-ROC points, area Φ(intercept/√(1 + slope²)). It is one arm, marked "added at design review", in every table of A.

   Keep 0.08 as A1's line, as fixed. Do not move it after seeing .069.
3. **The two arms added after the pilot need their own lines** (open question 2). The guess-corrected yes share has none in A. Fix one now, from 6.9's logic: its leak in C1 is above .10 and below the yes share's. Print both added arms in the opening's rival list, marked "added after the pilot", as you planned.
4. **"Cannot be inflated by a bias" carries its condition.** 6.4 proves it for a difference of sensations that is normal (symmetric and single-peaked about μ > 0). Write the condition in the same sentence in the answer and in section 5. "Needs no model" stays true of the *score*. The *proof* uses the model, so say "under the condition".
5. **Practice 6 must not mimic the real studies.** Its "invented" 19 µA and 24 µA sit next to Chandra et al.'s 19.37 µA and Kim et al.'s 23.6 µA. A reader will take them for the papers' values. Use clearly different invented numbers (for example 40 and 55 µA), or use the papers' own values with their sources once they have been re-read (both are [para] now).
6. **[para] numbers stay unprinted until re-read:** Chandra's µA values, Kim's 23.6 µA, and Kim's ± (unlabelled, never printed unless the page shows SEM or SD). The Hanley–McNeil standard error goes into the ledger as "named only, not read", like Green & Swets and Gourevitch & Galanter.
7. **Split experiment B under the slot limit.** pilot_b2 was stopped at 590 s after three of four blocks. In the finals, each call holds one block (seed × budget), saves on finishing, and stays under 590 s. A missing block is printed as missing. Budget: 30 processor minutes for the finals, ask at 24. The first cut stays as you wrote it (the 300-repeat fits at 160 spoons).
8. **Extreme counts are our simulation only** (open question 5). Until Hautus 1995 is served (one more Springer try in stage 2 is allowed), every sentence about the bias of the two corrections says "[ours] on our taster at 50 + 50 spoons", and no source's conclusion is implied.
9. **Move the record.** Copy psychophysics/research.md, the pilots and this review into `docs/teaching/skill-conformance-review/psychophysics-and-signal-detection-for-neural-engineering/` before building.

## Rulings on the author's open questions

1. Symbols: change 1 (recorded in round 14).
2. The two arms added after the pilot: accepted, marked on the page, with change 3.
3. The rating area's .069 near 0.08: change 2. The line stays fixed, and the fitted area is added as the simple repair.
5. Extreme counts: change 8.

N13 as a catalogue prerequisite: already in prerequisiteIds, and it precedes N14 in reader order. Link its experimental unit and power at section 9 and practice 4, as planned.

## Borders

- **Evaluation Metrics:** the confusion matrix, TPR/FPR, ROC from a score vector and AUC as pairwise ranking are linked and not re-taught. New here: a person's blank column, the rating ROC, the z-ROC slope, and the forced choice as the pairwise comparison run in a person. Agreed.
- **N13:** trials are not people. Independent samples and power are linked; N14 computes no study-level sample size beyond 6.11's per-session standard error. Agreed.
- **N5 and N3:** N5's hand-off of d′ and thresholds is delivered. N3's hash appears in one sentence. Agreed.
- **People with implants:** no human stimulation study was read, and the design claims nothing about people with implants. The two published designs are an animal study each, with species stated. Keep it so. The engineer version of the opening question ("people say 'I felt it' more often") stays hypothetical, worded as "suppose".

## Optional

- In C2, the rating area's higher power is at equal spoons but not at equal effort: each rating answer asks more of the taster. One sentence.
- Lab A: the extreme-count readout (naming the rule when p_hit reaches 1) is a good guard. Keep it.
