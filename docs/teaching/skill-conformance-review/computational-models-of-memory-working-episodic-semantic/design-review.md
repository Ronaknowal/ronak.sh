# Design review: Computational Models of Memory (Working, Episodic, Semantic) (row 33)

Reviewer: independent design reviewer, Neuro round 38 (27 December 2026). Rounds 36 and 37 (rows 36 and 38) belong to
the second design reviewer and were not yet logged when this was written; the rulings here follow rounds 28–35.
Reviewed `research.md` (stage 1) and `pilots/` against the nine checks of the neuro design brief, "Ownership, wave
five" and the carried rules.

## Verdict

**REQUIRED CHANGES: 8.** This is a rich, honest design.
- One test (wipe, ping, distractor) separates two working-memory mechanisms that explain the same behaviour, and the
  hand rule it breaks is named.
- The separation experiment isolates sparseness from size (EP-L2).
- The lookup is allowed to win every recall comparison.
- The uncentred-projection fault found in the pilot is kept on the page with both numbers.

The required changes:
- sources: several quoted claims are still [para], and Marr and Tsodyks & Feigel'man are unread;
- scope: capacity and forgetting move to a marked deeper part;
- E-cons is dropped;
- symbols;
- one drawing.

## Hand checks

- **T3, lifetime of a silent item: correct.** With R = 0, T2 gives an exact exponential decay of p_rel − p_0, so the
  lifetime is τ_F ln((p_rel(0) − p_0)/Δ).
  - WM-L3's band [1.6, 2.4] honestly allows for p_rel(0) changing with τ_F.
  - Practice 2's answers, not in the body: 0.8 × ln(0.55/0.1) = 1.36 s, and 0.8 × ln(0.25/0.1) = 0.73 s for the
    weaker cue.
- **T4, signal and crosstalk: correct.**
  - The signal on an "on" unit is (1 − a)·aN(1 − a).
  - The crosstalk variance per extra pattern is a(1 − a) × aN·a(1 − a) = a³(1 − a)²N, matching the design's
    (P_mem − 1)a²(1 − a)²N·a.
  - SNR² ∝ N/(P_mem a), so capacity rises as a falls. The ln(1/a) of T5 comes from the threshold tail and is not shown
    by this two-line estimate; the page should say so.
- **T5's number.** 1/(2a ln(1/a)) at a = 0.02 is 6.39, as printed. But the factor 2, like the whole asymptote, rests on
  Tsodyks & Feigel'man 1988, which is unread (required 1).
- **The uncentred-projection pilot fix** is recorded with both numbers (dense expansion 0.015 against direct 1.000 at
  g 0, 100 events) and planned for the page. Confirmed; keep it.
- **The capacity grid edge.** The pilot read "≥ 1,200 at a 0.02", which is the grid edge. The finals widen to 4,000.
  The asymptote (6.4 × N = 6,400) lies beyond even that, so required 3 asks for a rule in case the edge is hit again.
- **The pilot answers match the pilot outputs:**
  - WM: ping .97/.83/.54/.41; wipe .28/.21 against .48/.93.
  - EP: 10 %, 16 %, 83 %, 100 %, and the lookup 100 %.
  - SEM: old 0.71–1.25 against 0.00.

## Required changes

1. **Deferred source reads: done before printing, or the claim goes.**
   - (a) **Quotations still marked [para] are not printed until they are re-read in fragments.** This covers:
     - Mongillo et al. 2008 ("calcium-mediated synaptic facilitation");
     - Rose et al. 2016;
     - Wolff et al. 2017;
     - the Funahashi paraphrase;
     - Neuronal Dynamics §17.2;
     - Mi et al. 2017, which is [para] in §4 but "fragments" in the ledger. Resolve this to one mark.
   - The opening's biology paragraph uses Rose and Wolff. If they cannot be re-read, the opening opens with
     Funahashi's numbers (once re-read) and a claim that has been read.
   - (b) **Mongillo's parameter values:** read them before attributing anything. Otherwise τ_F 1.5 s, τ_D 0.2 s and
     p_0 0.2 stay [choice] with no attribution, as planned.
   - (c) **Tsodyks & Feigel'man 1988:** read before T5's asymptote or any constant is printed. Otherwise T5 says only
     "capacity rises as coding level falls" ([ours, measured]) with no asymptote formula. In that case Practice 5 is
     rewritten to need no constant, because its answer would otherwise rest on an unread source.
   - (d) **Marr 1971 is unread.** Remove "Marr's" from §5's sentence. Treves & Rolls (abstract read) carries the CA3
     proposal alone. Marr may be named only if read.
   - (e) **Tsodyks, Pawelzik & Markram 1998:** the equations come from a readable text, or are marked [ours: the form
     used here].
   - (f) **Hopfield 1982:** if PMC answers with a bot check, it is named only for the abstract fragment already read,
     and nothing more is tried.

2. **Scope (question 1): move capacity and forgetting to a marked deeper part.**
   - Section 7, with E-cap, E-forget, D14, F-cap and F-forget, goes into a visible "Deeper" part after the answer.
   - The main line keeps one paragraph: capacity rises as coding level falls (CAP-L1's result), unbounded weights black
     out, and bounded weights keep the newest (a palimpsest). The paragraph links to the deeper part.
   - This meets the catalogue's sequence item "capacity, interference and behavioural evidence". Interference is in
     E-SEM, and the behavioural evidence (Luck & Vogel, and the two consolidation views) stays in the main line.
   - The consolidation theories (Squire & Alvarez; Nadel & Moscovitch; Wilson & McNaughton) move to §9, beside
     complementary learning systems.

3. **The capacity grid edge.** If any seed's P_max at a 0.02 reaches the widened edge (4,000), the page prints "≥ 4,000
   (grid edge)" and CAP-L1 reads monotonicity only on the values inside the grid. Do not widen again after the finals.

4. **E-cons (question 2): dropped.** It is not piloted and has no line, and the page is long. The consolidation theories
   are stated with their sources, and both sides are given. The E-SEM replay arms already show what replay does in the
   model, and D18 draws the complementary systems.

5. **The lookup (question 4): accepted, with one wording limit.**
   - The page says plainly that the lookup recalls best everywhere.
   - What the networks add is said as what they compute: completion and generalisation (haddock) from local storage
     rules.
   - The page does not say that the brain stores events this way *because* of locality. That would be an untested
     cause (wave-five rule).
   - The category copy's expected tie or win on SEM-L2 is printed as planned.

6. **Symbols (question 5; recorded in neuro-terms.md, round 38).**
   - (a) **Couplings:** w_ii, w_iI and w_Ii are accepted: target first (round 28), with cell or population indices as
     in round 35's w_ij. J_E and J_I are renamed in T1 and T2.
   - (b) **The shared share** is accepted in words. In T6's formula, write it out as a word, e.g. "P_ctx × (shared
     share)²".
   - (c) **Coding level:** written **a_code**. Bare a is used elsewhere: row 26's mixing gain, and round 35's a_i for
     tiredness. "Page-only, said once" is not enough under the one-course rule.
   - (d) **T1's input variable:** h_i becomes **μ_i**, the mean input of population i, in row 24's μ family (bare h is
     row 10's gate). h_th becomes **θ**, and the slope k_h becomes **k_R**.
   - (e) **Accepted:** p_rel,i, p_0, x_av,i, τ_F, τ_D, bold page-only 𝐦^μ (μ as a superscript index, said once),
     o^μ, k_on, P_mem, P_max, P_ctx, w_max (from row 29), R_i, R_max.

7. **Draw the recording readout.** Before F-delay, add a drawing of the readout as a process:
   - four populations → 20 Poisson cells each → 80 spike counts in a window (300 ms before the ping, 100 ms from ping
     onset) → class means from the training trials → nearest-mean decision.
   - The decoders are rivals (the delay decoder embodies the hand rule), so their machinery is drawn.

8. **Small items.**
   - (a) WM-L2 is printed as a check by construction (question 3). That is accepted.
   - (b) T4's text says that the two-line estimate gives P ∝ N/a and that the extra ln(1/a) comes from the
     recall-threshold tail. The tail is not derived here, so its source must be read (required 1c) or it stays
     unstated.
   - (c) D8 has no cell counts unless they come from a source that was read, with the species stated, as planned.
   - (d) The "(planned)" marks on the links out to Biologically Plausible Learning Rules, Neuromorphic Computing and
     Catastrophic Forgetting are checked against the catalogue at stage 2.

## Rulings on the remaining questions

- **Question 6, Hebbian as a prerequisite: approved.** Add **Hebbian Learning & Synaptic Plasticity**: the covariance
  rule and clipping bounds are used throughout. Backpropagation stays a link.
- **Budget:** 20 processor minutes, ask at 16. Accepted. Dropping E-cons saves its share. Time one E-EP world first,
  as planned.

## The nine checks, briefly

- **Correct and complete:**
  - Every catalogue item is placed: phone number / event / fact; persistent vs activity-silent; partial cue;
    separation, completion and consolidation; generalisation vs memorisation; capacity, interference and behaviour
    (the last now split between the main line and the deeper part).
  - The visual question ("preserve one item while interference disrupts another") is answered in Lab A, with the
    distractor and the wipe.
  - The practice compares two mechanisms.
  - Both misconceptions are covered.
  - Task timescales are explicit (D2).
- **Order:** tasks → hold → silent hold → telling them apart → recall → similar events → facts → rule-breaking fact →
  engineer. Each step has a bridge and a need.
- **Overlap:** Modern Hopfield, row 24, row 29, N5, row 25 and Backprop are reminded and linked. Row 31's EP network is
  not shared, as stated, and row 27 owns ripples.
- **Pictures and labs:**
  - D1–D19 cover the objects and processes, with required 7 added.
  - The three labs play at once, as the catalogue asks.
  - Lab B's JS speed is measured at stage 2, with a precomputed grid as the fallback.
- **Evidence:**
  - Required 1 covers the outstanding reads.
  - No device or patient claims.
  - No refusals so far.
- **Practice:** answers are not in the body (Practice 2 checked). Practice 5 depends on required 1(c).
- **Fit:** required 6.
- **Neuro evidence:**
  - Markers are present.
  - The rivals are not softened: the delay decoder (the hand rule), the lookup (which wins recall), the category copy,
    nearest item, focused learning, the hybrid. The fresh code is a limit.
  - Failed lines are carried to the opening, the answer, the closing table and Readiness ("may fail" is planned for
    WM-L1 and SEM-L3).
  - Time step: WM at dt 0.5 ms, plus the lr check for SEM.
- **One course:** recorded in neuro-terms.md, round 38.

## Optional suggestions

- Lab A could add a two-item load (Practice 1's setting must stay out of reach). Alternatively, show the distractor
  sweep's graded vs all-or-none outcome as a small inset.
- F-sep could mark the coding levels used by the dense and sparse arms, so that the reader connects the curve to
  EP-L2.
