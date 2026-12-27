# Design review: Biologically Plausible Learning Rules (Feedback Alignment, Equilibrium Propagation) (row 31)

Reviewer: independent design reviewer, Neuro round 33 (27 December 2026). Reviewed `research.md` (stage 1) and the
pilots in `scratchpad/n31/`, against the nine checks of the neuro design brief, "Ownership, wave five" and the rules
carried from wave four.

## Verdict

**REQUIRED CHANGES: 9.** The design is good.
- The task needs a hidden layer, and the page shows why.
- The FA mechanism has a control that removes exactly its cause.
- The EP estimator is checked against an exact gradient on the same network.
- The simple rival (the pairwise rule) is named as the winner.

The changes that matter most:
- One derivation is wrong as stated (required 1).
- The finite-nudge result needs a fair reference arm and its cause marked untested (required 2).

The rest are symbols, the prerequisites the derivations rely on, and moving the pilots into the repository.

## Hand checks (OMP_NUM_THREADS=1)

**5.2, "a linear readout is at chance": wrong as stated.**
- c(−x) = c(x) is right, and pairing x with −x makes every linear score symmetric about 0 within each class.
- But symmetric is not identical. Along a = (u₁ + u₂)/√2, class 0 (signs agree) has a wider spread of a·x than class 1.
- A single threshold on that score beats chance. On 2 × 10⁶ simulated draws, the best threshold (t ≈ 0.65) gave
  **.625**.
- What is exact: logistic regression's convex loss is unchanged by x → −x within each class, so its minimiser has
  a = 0. That gives the class share, which is the pilot's .4975.

**5.3, FA alignment in the one-cell chain: correct.**
- 2B_fb W_out − W_in² is conserved in continuous time.
- A discrete run (η 10⁻³, 20,000 steps) drifted from −1.0 × 10⁻⁴ to −6.8 × 10⁻⁴, which is Euler error.
- W_out took B_fb's sign.

**5.4, EP's theorem: correct, including the sign of the contrastive update.** Its conditions are the right ones.

**5.5 and its piecewise-smooth caveat: correct.** The symmetric cosine of .43 at β 1 comes from the clip changing
piece.

**The answer's pilot numbers match the table.**

## Required changes

1. **Restate 5.2, answer point 3 and D4.**
   - The page should say: "Logistic regression on x scores the class share exactly in expectation, because its convex
     loss is unchanged by x → −x within a class, so it chooses weight 0."
   - It should also say: "A boundary chosen for accuracy can do better: about .62 with one threshold along u₁ + u₂
     [ours]." That number comes from a small check shipped in the world program, not from this review.
   - D4 draws the logistic outcome. It may show the accuracy-chosen threshold beside it as the honest exception. It
     must not show "a linear boundary failing" as if every linear boundary fails.

2. **L8 and the exact-gradient arm.**
   - (a) **Fair learning rates.** The exact arm exploded without its guard. Widen its lr list downwards (at least ×0.3
     and ×0.1 below the smallest value), choose on the settings worlds, and apply the edge rule.
   - (b) **Wording.** Compare against "the guarded exact-gradient arm (recurrent backprop at the free state)", never
     against "its limit".
   - (c) **Untested cause.** If EP leads, the page names no cause. The candidates are units pulled off the clip, the
     guard's skips and step instability. Either mark the cause "not tested", or ship a small check that separates
     them (for example, the exact arm with gradient-norm clipping instead of skipping).
   - (d) **Skip counts.** Print them per epoch. Wherever skips exceed 5 % of examples, call the reference weak in that
     world.

3. **Symbols** (recorded in neuro-terms.md, round 33).
   - **Accepted:** B_fb, δ_hid, E_net, β_nudge, ε_settle, L, y_hid, y_out, y*, u₁, u₂, λ_KP, the alignment angle.
   - **Taken over from earlier rows:** W_in, W_out, δ_out, η_syn.
   - **In derivations the reader sees:**
     - parameters as the weights and biases, not θ (N9's);
     - the state as (y_hid, y_out), not s (N2's);
     - the total energy **E_tot** = E_net + β_nudge L, not F (N4's), with G written in words (N19's);
     - clip₀¹, not ρ (N5's);
     - the coupling matrix as its weight blocks or in words, not M (round 3's);
     - "the units off the clip" in words, not A (N3's);
     - the adjoint in words, not λ_A;
     - 5.3's error as δ_out with its sign, not e (N5's);
     - η_syn, not η;
     - Lillicrap's "+ C" as "plus a constant matrix".

4. **Prerequisites for the derivations (wave-five rule).** 5.3 uses an ODE, 5.4 uses the implicit function theorem and
   mixed partials, and 5.6 uses a linear solve and its adjoint.
   - Link the catalogue lessons that teach each, under their exact titles: ODE & Linear Systems, the
     multivariable-calculus lesson, and a linear-algebra lesson.
   - Otherwise quote the step from Scellier & Bengio with its conditions, marked as quoted.
   - Mark links to pages that do not exist yet "(planned)".

5. **Every number from a shipped program.**
   - Move the pilots into `pilots/` before building.
   - D7's flow field and its conserved curves come from a shipped program.
   - The .62 check (required 1) lives in the world program.
   - Paper dumps stay in scratch.

6. **Cross-family comparison (question 1): enough as designed, with one rule.**
   - Rank only within a family: FA, SS and KP against BP on the feed-forward network; EP against the guarded exact
     gradient on the settling network.
   - Put cross-family accuracies in one table only, each row naming its network, with the sentence "different
     networks; not a ranking".
   - The exact-gradient arm is backprop on the settling network. Name it so; no new arm is needed.

7. **The guard (question 2): acceptable**, under required 2.

8. **DFA two-hidden-layer study (question 4): not added.** Practice 2 covers the one-layer identity. DFA stays named,
   with Nøkland's description. Depth results at scale are quoted with their conditions and not reproduced.

9. **Small accuracy items.**
   - (a) FA and EP claims carry "on this task, at this size". Bartunov et al.'s "significantly worse than BP" at scale
     sits beside them in the answer.
   - (b) EP's overfitting (train .98–1.00 against test .85–.87) goes in the experiment table.
   - (c) Lillicrap's figure-label numbers and Scellier & Bengio's Table 2 are printed only after a page-image check.
     Lillicrap is cited as the 2014 preprint that was read.
   - (d) Grossberg, Crick, Kolen & Pollack, and Xie & Seung appear only "as cited by", with no content of their own.

## Rulings on the other questions

- **Question 3 (budget):** 60 processor minutes, ask at 48, accepted with the written cuts.
- **Question 5 (catalogue):**
  - Add **Linear & Logistic Regression** under its exact title.
  - Make **Spiking Neural Networks** a link rather than a prerequisite.
- **Question 6 (world):** the newsroom is accepted.
- **The finite nudge (L8):** keep it with no predicted direction. Print it with its interval, worded as in required 2.

## The nine checks, briefly

- **Correct and complete:** every catalogue item is placed. Required 1 fixes 5.2.
- **Order:** each section bridges to the next and is needed by it.
- **Overlap:** Backprop, row 29, row 30, EBMs and Hopfield are linked. Row 32 owns prediction-error networks and gets
  one forward sentence.
- **Pictures and labs:** D1–D15 cover every object and process. D4 changes under required 1. Labs A and D are live;
  B and C are recorded and labelled so.
- **Evidence:** the 403 document is named nowhere. nature.com (503) appears, if at all, as "not read by us". The page
  makes no patient or device claims.
- **Practice:** no answer appears in the body. Re-scan against the lab states.
- **Fit:** see required 3.
- **Neuro evidence:** the markers are present and the rivals are not softened. Failed lines are carried to the
  opening, the answer, the table and Readiness.
- **One course:** recorded in neuro-terms.md, round 33.

## Optional suggestions

- Lab A could count EP's stored phase products on the same meter as "copied weights".
- D13 could add the untrained network as a grey baseline row.
