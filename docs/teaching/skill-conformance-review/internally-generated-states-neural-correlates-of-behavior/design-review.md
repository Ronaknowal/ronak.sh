# Design review (27 December 2026)

Row N20, `internally-generated-states-neural-correlates-of-behavior`. Neuro, round 20.
Read: research.md and pilots/ (world.py, p1–p6 logs), the brief's wave-three table and visual rule, neuro-terms.md (rounds 1–19), N19's and N18's designs and reviews, and the published N13 page as cited.
Checked by hand:
- D6, the slow-drift hand rule. With carry-over r = e^(−1/τ_K − 1/τ_B), Bartlett's sum gives Var(r̂) ≈ (1/n)(1 + r)/(1 − r), so n_eff = n·tanh((1/τ_K + 1/τ_B)/2), which equals n·tanh(1/τ) for equal τ. The naive false-positive rate is 2Φ(−1.96·√tanh(1/τ)): .384 at τ = 5. Correct, with the conditions stated (stationary AR(1), n ≫ τ).
- D3, the residual confound β + γc(1 − rel)/(1 − c²·rel). Matches pilot P6.
- The collider in D4(a): stimulus and arousal are independent by randomisation. Conditioning on the lick (caused by both) makes blank-with-lick trials the aroused ones, so the stimulus coefficient for a cell driven by the lick and by arousal turns negative. Correct, and the conditions are stated per case.

**Verdict: REQUIRED CHANGES (5).** A clear design. The rig diagram comes first and the visual rule is met (D1–D9, with the hidden states dashed and the readings solid: the review focus drawn). Every comparison has its rival, and the regress-out rule is tied to a time diagram. The changes concern how much of the headline is built in, two published figures, attention (which N20 owns), and one symbol's scope.

## Required

1. **The peers' win: show what it owes to the unseen state, in the table and the opening** (open question 1). Peers carry every shared state, including the inner state that no camera sees, and the cameras are read through noise you chose. So "peers win from about 20 cells" is largely built in. In F1's main table, print **inner coupling 0 and 0.25 side by side** at every cell count, not only at 80 cells. The opening and the answer give the crossing cell count under both. The sentence carries its condition: "in our world, where part of the shared state is unseen and the cameras read arousal with reliability .5". The pupil-reliability variants (.2, .8) stay at 80 cells.
2. **Published figures: say what each is a share of, or leave it out** (open question 2).
   - Stringer et al.'s "20.2% ± 1.7% … from 256 peer PCs" is printed only after the surrounding sentence is read and the quantity named (total or reliable variance, of which components or neurons). Try the published *Science* version once (round 17 rule). If it is not served, re-read the preprint page once at the passage. If the referent is still missing, drop it.
   - Musall et al.: try the published *Nature Neuroscience* version once; keep "widefield, n = 22 sessions" with every number.
   - Harris 2020: look once for a published version. Otherwise "a preprint reports", as planned.
   - Never print a published share in the same sentence as a share of ours (as planned).
3. **Attention is N20's to own, not only to name** (open question 4). The brief gives N20 "arousal, attention, movement and state signals". Find one readable source (PLOS, Frontiers, eLife or a PMC page that serves) on attention as an internal state that changes responses to an unchanged stimulus. Quote its operational definition (a cue, a task) and its reported effect, with species and preparation. Write it as a short paragraph in section 2, with no simulation.

   If no source is served, the page says "no source on attention was read" and keeps one sentence, and the coordinator is told. Oscillations stay row 24's either way.
4. **Two kinds of gain, one sentence.** N20's G_{i,t} = exp(Σ_j q_{i,j} χ_{j,t}) differs from cell to cell, because the couplings vary. N19's mist is one gain G shared by every cell. Say on the page that N19's mist is the special case where every cell has the same coupling to one state. Write G_{i,t} with both subscripts everywhere on N20.
5. **The three wirings are a demonstration, and so is L6** (open question 3). L5 and L7 are checks. L6 ("the lag follows the slower path") is printed as the demonstration's result, labelled "a property of the filters we built in, shown by simulation", not as a finding about tissue. The point the reader takes away stays: a lag cannot name the arrow.

## Rulings on the author's open questions

1. Change 1.
2. Change 2.
3. Change 5.
4. Change 3.
5. The decision cell: **keep** it as the short third row of F3's table. Regressing out a consequence is N20's subject (regressing out behaviour). Its causal-graph reading is linked forward to the causal-inference row, with no do-calculus beyond the two reminder lines.
6. Symbols:
   - **q_{i,j}** for coupling is allowed **with both subscripts only**. N5's bare *q* (a drift size in round 4's rule) keeps its meaning.
   - χ_arousal, χ_move, χ_inner, τ_K, τ_B and n_eff are accepted.
   - "The limit" in N1/N3/N19's sense (reads the generator) is accepted.
7. Prerequisites: **yes to all three** (*Neuroscience Experimental Design…*, *Linear & Logistic Regression*, *Causal Inference & Do-Calculus*). Each is used and not re-taught. The edit to neural-expansion.js is the coordinator's.

## Borders

- **N19:** N19 owns noise correlations and decoders that model a shared gain. N20's pilot P5 (a decoder across states) is dropped and recorded, which keeps the border clean. N20 owns the sources of shared variation and regressing out readings. Agreed, with change 4.
- **N13:** the time point is not the experimental unit. Section 6 links N13's unit and does not re-teach pseudoreplication. Contiguous blocks for held-out shares (slow states leak across random splits) are new here. Agreed.
- **N18:** the check in section 11 is recorded. K, Δt, N_tr and FF(Δt) are N18's, and over-dispersion links to N18's trial gain. Agreed.
- **Row 488 and the causal-inference row:** behaviour as a measurement, and causal graphs in depth, are linked forward. Agreed.

## Optional

- Practice 2 (τ = 12 s): make sure Lab 4's τ values exclude 12 bins, so that its "hand rule's rate" readout cannot answer it.
- D7 (the lick collider with the 2 × 2 grid shaded by arousal) is the page's strongest picture. Keep it before the table, as planned.
