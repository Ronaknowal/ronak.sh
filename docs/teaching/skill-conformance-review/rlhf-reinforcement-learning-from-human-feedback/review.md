# RLHF (Reinforcement Learning from Human Feedback) — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/rlhf.jsx`, `src/learn/components/lesson-labs/RLHFFlow.jsx`, `rlhf-flow.css`, `src/learn/data/rlhf-models.js` unchanged since f5f36926). Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 28 figures are `figure.rlhf-figure` (D01–D28) with their controls inside; every control was operated in the browser. Ledger record `docs/teaching/llm-architecture-training/rlhf-reinforcement-learning-from-human-feedback/delivery.md`. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED for practice, the KL lab and layout; the figure set needs several redrawn core pictures (see diagram gaps). The comparison → Bradley–Terry → reference-KL → score function → token trajectory → GAE → clipped PPO → complete loop → held-out/proxy evidence sequence is complete, correct and well bridged; every number recomputed.

## Material findings

1. [D] Six practices are answered on the page (body text, a figure state or a reachable lab state).
   - 1 (change the request to a complete sentence; which response, why the length rule fails, what makes it human feedback): §1 `rlhf.jsx:88–92` says "If the request asks for a complete sentence, B becomes the better fit. A rule saying 'prefer shorter responses' would miss the reason", D01's select "Complete sentence" marks B "✓ Supplied preferred response", and `:97–100` gives the annotation-provenance answer.
   - 4 (cycle A>B, B>C, C>A; evidence checks): §3 `:250–253` states that a scalar cannot satisfy this exact cycle and lists the checks (different contexts or raters, ambiguous instructions, incompatible preferences).
   - 8 (stream with 4 prompt positions, 3 response tokens + EOS, 2 PAD; attention validity, predicting positions, PAD sharing EOS's ID): D14 at "Prompt positions" 4, "Response actions including EOS" 4 prints exactly this layout — positions 0–9, attention 1×8 then 0 0, response targets at 4–7, predicting logits "3 → 4 … 6 → 7", and "The first response target uses logit 3"; its "Padding shares EOS token ID" toggle shows the shared-ID case. Only the −100/ID label row is left to the learner.
   - 11 (old_logp overwritten every minibatch): §8 `:562–564` "Keep the old log probability fixed: overwriting it after each minibatch would hide accumulated movement", repeated in D22's table and §9.
   - 13 (prompt column repeated in candidates; 193 tokens at max_length 192): §10 `:744–749` states the suffix rule, that the whole pair is filtered and "That is pair removal, not truncating both answers".
   - 6 (rewards and β ×4; reference [.4,.6,0]): §4 `:324–329` states the joint-scaling invariance and that a finite reward cannot create missing support; only the trivial [.4,.6,0] remains.
   Fix: give each a case the page does not discuss — 1: a request where the longer answer is wrong for a reason other than length (e.g. a "name two capitals" request with a one-capital sentence); 4: a three-annotator record set with conditioning metadata to diagnose; 8: a 5-position prompt with 2 response tokens + EOS and 3 PAD (D14 tops out at 4 prompt positions and always 2 PAD), plus left padding; 11: a loop that recomputes *reference* log-probabilities from the current actor (a different, undiscussed bug); 13: a record whose chosen suffix lacks EOS and a tokenizer that merges across the prompt join; 6: rewards and β scaled by different factors.

2. [A/E] D09 (exact reference KL) is wrong or prints raw `undefined` at reachable states (`RLHFFlow.jsx:534–598`, `rlhf-models.js:39–70`).
   - Current A 0.7, B 0.3 with "Give reference C zero support" shows C = 0 in the bars yet reports "Positive current mass on zero reference support gives infinite KL." C is computed as `1 − a − b` = 5.55×10⁻¹⁷, which the strict `value > 0` test treats as positive mass. The learner sees a correct-looking distribution declared infinite.
   - Any state with zero current mass on a response prints the literal word `undefined` in the "log(current / reference)" column (`fmt(null)` returns `'undefined'`): A 0.6, B 0.4 (row C); "Set current equal to reference" with zero support (row C) — `kl-undefined-cell-1280.png`. The sweep reproduces it at A = 0 too.
   Fix: snap C to 0 when |1 − a − b| < 1e−9 (or work in integer hundredths) and use a tolerance in the support test; print "— (zero mass, contributes 0)" for an absent term and change `fmt(null)` so it can never return the word `undefined`.

3. [E] Wide tables and grids scroll sideways at every width with the 32 px font. `rlhf-flow.css:172` `.rlhf-table{min-width:32rem}` = 1,024 px against a 758–760 px figure at 1280: all eleven lab tables scroll (D08, D09, D10, D11, D16, D17, D18, D22 ×2, D23 1,234 px, D25, D27). D17/D18 hide the "Action 2" column — the A2 column the walkthrough tells the learner to start from (`gae-table-cut-1280.png`). D14's token grid (`minmax(4.5rem,1fr)` columns) is 1,375 px and shows only positions 0–2 at 1280. Five display equations scroll at 1280 (898–1,157 px). At 390 the page itself overflows by 59 px: `ProbabilityBars` rows (`.rlhf-bar-row` 4rem/3rem/4.6rem fixed columns, `:191`, `:290`) extend to 417 px in D06–D11, D25, D27 (sweep `outside-root`); the D20 current-ratio marker is half outside its plot at ratio 0 and 2, and D23's operation chain overflows. At 16 px the tables fit. Fix: remove the rem min-width; let `Grid` tables reflow (transpose the per-action tables into one row per action, or use the shared `LessonTable` stacking); wrap the D14 grid into position groups that repeat the row labels; make the bar rows a two-row layout (label + value above the track) below ~24 em; break the long equations with `aligned` as DPO does.

4. [E] Controls far from what they change. Every figure places its control fieldset after all its drawings and readouts. Measured after operating each control, to the nearest edge of every changed element (drawings, bars, table rows, readout and caption lines): at 1280 30 controls in 16 figures are more than one screen (900 px) from something they change; at 768 24 controls in 13 figures; at 390 46 controls in 24 figures. Worst: D26 "Saved checkpoint" 3,555 px from the mean-proxy-reward plot it marks (3,740 at 390); D22 "Timeline step" 2,750 px from the timeline cells; D18 "True terminal" 1,942 px from the boundary drawing; D20 "Zero advantages" 1,873 px; D09 "Set current equal to reference" 1,765 px from the bars; D19 "No valid actions" 1,529 px; D27 1,501 px; D23 1,906 px. Fix: put each control row directly under the drawing it changes (D09/D10/D27 above their tables; D20/D26 between plot groups or with one compact selected-checkpoint marker plot), split D26's five stacked plots into a small-multiples grid or a plot selector, and move secondary tables below the controls.

5. [C] Colour identity changes between connected views (failure mode 6). D02 draws the fixed SFT reference blue and the reward scorer violet; D15 draws the fixed reference violet (the same violet as the reward decoder) and the value head blue. A learner following "reference" from D02 to D15 finds it in another hue and sharing a hue with the reward model. Fix: one mapping across D02, D15, D16 and D23 — e.g. actor amber, value cyan, reference blue, reward violet — with the dashed frozen edges kept.

## Diagram and illustration gaps

The lesson's 28 figures are mostly formatted HTML text: glyph arrows (↓ ⇣ ⇡ ↙ ↘) between sentences, empty colour grids standing for parameters, and number rows. Only the clipped surrogate (D20) and measured curves (D26) are real plots. Material gaps for core ideas:
1. The RLHF training loop (D02) — currently two columns of sentences with text arrows; the "gradient update returns to the current policy" loop is a sentence line (`pipeline-text-figure-1280.png`). Proposed drawing: three stage lanes (SFT, reward fit, policy optimization) with real arrows; solid data edges (demonstrations → SFT weights; pairs → reward weights; current policy → sampled tokens → frozen reward → scalar), dashed update edges returning in a drawn cycle to the current-policy matrix, and a dashed frozen edge from the SFT checkpoint to the reference.
2. The reward model itself (D05/D07) — currently a text row "[1, 0] · [0.4, −0.2] → 0.4" and a text gradient tree. Proposed drawing: prompt+A and prompt+B entering one shared encoder/head (same weight vector drawn once with two incoming edges), two score dots on a number line, the gap d and σ(d) curve with the point, and the dashed gradient (p − q)(hA − hB) returning into the shared weights.
3. The token-level trajectory (D13/D16) — currently an HTML tree of glyph arrows and a table. Proposed drawing: a time axis of states s0…sT (prefix boxes growing), action tokens on edges, per-token −β(log πold − log πref) bars under each action and the terminal reward bar on the final action, with V(st) markers above (the Huang et al. N+ picture the lesson cites).
4. GAE backward credit (D17/D18) — currently three stacked boxes with "↓ × 0.8" lines. Proposed drawing: the same time axis with δt bars and curved backward arrows labelled γλ carrying each residual into earlier advantages, a terminal/cut-off marker at the end showing bootstrap 0 vs V(next).
5. Minor: D21 (shared parameter beyond plateau) is three text paragraphs; a σ(θ) curve pair with the two ratio points moving after the step would show the "pushed past the plateau" claim.

## Minor findings

1. [E] D18 "Next-state value for continuing cutoff" does nothing in the default state (True terminal on); hide or disable it until the toggle is off.
2. [E] D27 at β 0.05 prints probability 0 for A (true value ≈ 2×10⁻⁹); format small nonzero values with significant digits.
3. [E] D26 stacks five 400×200 plots plus the sample panel into one 4,189 px figure at 1280; the y axes show only the extreme values (no ticks), and the "18.28" range label touches the left edge.
4. [B] The token tree D13 rounds branch labels while the readout uses unrounded values; at temperatures ≠ 1 the shown 2-decimal labels do not multiply to the shown product (the note explains it, acceptable).
5. [D] Practice 14 and 15 are design/diagnosis tasks whose principles appear in §11–12; acceptable because the numbers and decision are new.

## Verified clean

- Numbers recomputed (Python -B): σ(.6) = .645656, odds 1.822; gradient [−.354344, .354344] and w → [.435434, −.235434]; score-function [.375, −.375] and zero variance at b = 1.5; GAE δ [0, −.1, .7], A [.368, .46, .7], targets [.768, .96, 1.3]; surrogate rows for A = ±2; shared-parameter witness .945/1.336 → θ .715330, ratio 1.343156; 1/(2 + e²) = .106507; practices 3, 5, 7, 9, 10, 12 all correct. D19 statistics (mean .332, variance .10903) recompute.
- Programs run offline: `policy_gradient.py` and `token_credit.py` (no downloads) reproduce the lesson's estimates, baseline variances (b = 4 increases variance), witness, GAE and continuing-cutoff values. `pairwise_reward.py`, `token_ppo.py`, `transformers_bridge.py`, `reward_trainer.py`, `rlhf_study.py` were not run (long fits; results read from the bundled observations only).
- Practices 2, 3, 5, 7, 9, 10, 12, 14, 15 require transfer; no lab state reproduces 3, 5, 7, 9 or 10 (D09's reference is fixed at [.4,.4,.2] or [.5,.5,0]; D11/D12 rewards fixed [2,0]; D17/D18 rewards fixed; D20 advantage fixed ±2).
- Rendering: no raw TeX/`_`/`^`, no console errors, no SVG label overlaps or strokes through labels (label check over all figures and lab states at 1280), `find-jsx-comma-text.mjs` clean on both files; CSS braces balanced (154/154); the 16 px pass at 1280 is styled and only code blocks scroll.
- Sources are primary and annotated; the opening route and readiness ending are present.

## Corrections

Fixer pass, 2026-12-06 (REWORK of labs and drawings; prose order kept). Files: `src/learn/data/topics/rlhf.jsx`, `src/learn/components/lesson-labs/RLHFFlow.jsx`, new `src/learn/components/lesson-labs/RLHFDrawings.jsx` (drawing primitives and the new drawings), `rlhf-flow.css`, `src/learn/data/rlhf-models.js`. Checked on my own build (`dist-fix-llm12`, port 7134) in Edge with a real 32 px default font at 390, 768 and 1280.

### Material findings

1. **Practices answered on the page — fixed with new setups.** Every changed answer was recomputed (Python) and `practice-leak-check.mjs` (this folder) enumerates all lab models over their control grids (every select/toggle, spinner steps of every number field) and compares every printed quantity with the practice answers, and scans the body and lab sources for the new setup phrases. Result: no setup is reachable; the only numeric hits are listed and justified in the script (σ(−0.2) printed by the D06 gap control, and coincidental equalities in dense D09/D10/D22 grids that do not contain the practice inputs).
   - 1: new request “Name the capitals of France and Italy.” with A “Paris and Rome.” and B “Paris is the capital of France.”; the answer is coverage of the request, which neither a shorter nor a longer rule captures.
   - 4: three records with annotator and guideline metadata (brevity vs completeness); the learner shows the cycle and diagnoses it by grouping on the guideline; repairs are conditioning on the guideline, separate models or re-annotation.
   - 5 (newly leaked by the D09 fix): with C snapped to 0, D09 at A .7, B .3, zero support, β .3 printed the old answer exactly. New setup π=[.75,.25], reference [.55,.45], β=.3 → log(15/11)≈.310154928, log(5/9)≈−.587786665, terms .232616196 and −.146946666, KL≈.085669530, penalty≈.025700859.
   - 6: rewards and β scaled by different factors: reference [.5,.3,.2], rewards [1,0,−1], β .5 → [.918672,.074597,.006730]; rewards ×2, β ×4 → [.784399,.173139,.042463]; support part with reference [.7,.3,0] and reward 50 → [.945179,.054821,0].
   - 8: 5 prompt positions, 2 response tokens + EOS, 3 PAD, then the same row left-padded (and position IDs for learned absolute positions). D14 reaches at most 4 prompt positions and always 2 right PAD.
   - 11: a reference refreshed from the current actor every round (penalty and logged log ratio become 0 by construction). The D16 toggle “Equal old and reference probabilities” shows the consequence of equality but not this setup; the learner still has to see why the refresh makes old and reference equal.
   - 13: response mask built from `len(tokenize(prompt))` with a trailing-space prompt and a GPT-2-style BPE that merges the space into “ Paris”, plus a missing EOS. No body text discusses tokenization at the join.
2. **D09 KL wrong at reachable states — fixed.** `referenceTerms` treats masses ≤ 1e−12 as absent (1 − .7 − .3 = 5.55e−17 is residue) and D09 snaps C to 0 below 1e−9, so A .7, B .3 with zero support now gives KL .08228 instead of “infinite”. Absent terms print “— (zero mass)” and contribute 0; `fmt` can no longer print `undefined`/`null` (dash), prints ∞ for infinities and significant digits for tiny nonzero values. The infinite case names the response (“Response C has current mass 0.1 but reference mass 0, so the KL is infinite.”); A+B > 1 replaces the bars with a sentence.
3. **Sideways scrolling — fixed.** `.rlhf-table{min-width:32rem}` removed. `Grid` tables are drawn whole when they fit, transposed when that fits, and otherwise as one labelled card per row (measured, no scroll container). D14's grid is now an SVG drawn in position groups that repeat the row labels; bar rows are label + value above the track at every width; the D20 marker stays inside its plot; D23's operation chain is a drawing; the eight display equations break with `aligned` (and drop to .85 em in a column under 15 em). Measured: document width = viewport at 390/768/1280, no `.rlhf-math` or figure scrolls.
4. **Controls far from what they change — fixed.** Every figure now reads drawing → (live readout) → controls → tables. Controls were compacted (.8 em, two fields per row at 390), long numeric tables shortened to the values the drawings do not print, D17/D18's table dropped because the GAE drawing prints every reward, value, residual and advantage, D22's snapshot became a one-sentence readout, D25's literal record text is .75 em. `ctrlgap2.cjs` (operate every control, measure to the nearest edge of every changed element): max gap 832 px at 390 (limit 844), 778 px at 768 (limit 1024) and 1280 (limit 900); 72 controls, no FAR.
5. **Colour identity — fixed.** One mapping in D02, D15, D16 and D23 (and the D26 panels): actor/current policy amber, value cyan, fixed reference blue (#8fb2ff), reward model violet, gradient update dashed orange, frozen = dashed outline. D15 recoloured (value cyan, reference blue, frozen branch border neutral dashed); D24's label matrix neutral. Response identities A/B/C keep amber/light-blue/violet with letters, explained in `RLHFDrawings.jsx`.

### Diagram gaps

1. D02 is an SVG of the three stages: SFT and reward-fit lanes, the policy loop with solid data edges, dashed frozen copies to the reference (blue) and reward (violet), the objective, and a dashed orange gradient update drawn back to the current policy.
2. D05/D07: two inputs (x + y_A, x + y_B with h vectors) enter one shared reward-head box (w drawn once), two arrows to score dots on a −2…2 number line, the gap d; D07 adds the dashed orange gradient (p − q)(h_A − h_B) returning into the head. D06 is a σ(d) curve with the current point and guides.
3. D13 is a drawn token tree (selected path heavy amber). D16 is the token trajectory: state boxes s0…s3 with growing prefixes, action tokens on the edges, V(s_t) in cyan, per-token −β·log-ratio bars (blue) and the terminal score bar (violet) on the last action.
4. D17/D18 share a GAE drawing: per step r_t and V_t, δ_t bars, an arrow into each A_t node, curved backward arrows labelled × γλ, and a stop line with “terminal: V(next) = 0” or “cutoff: V(next) = v”.
5. Minor D21: a plot of both ratios against the shared θ with the 0.8/1.2 clip edges, hollow points before and filled points after the step.

### Minor findings

1. D18 next-state value is disabled while “True terminal” is on, with a sentence saying how to enable it.
2. Small nonzero values print with significant digits (D27 at β .05 prints A ≈ 2.06×10⁻⁹ instead of 0).
3. D26 is one drawing of five stacked panels on a shared round axis, each with min/max ticks, the selected checkpoint marked per panel; controls sit directly under it (the old 4,189 px figure is ~1,000 px at 1280).
4. D13 rounding note kept (acceptable per review).
5. Practices 14 and 15 unchanged (accepted by the review).

### Other changes and checks

- Lead sentences added before D04, D09, D18, D22, D23, D25, D26 and D28; D02 walkthrough describes the new arrow styles; “witness” wording replaced; D21 prose otherwise unchanged. Removed on purpose: none of the explanations; the D17/D18 numeric table (duplicate of the drawing) and two D16 table rows (pre-action value and completed score, printed in the drawing).
- Drawing labels are laid out in CSS px at the measured width (≥ 13 px, subscripts ≥ 12 px) with a dark halo. `labelcheck16.cjs` at 390 and 1280 over every lab state: 0 issues (overlap, stroke-through-label, outside, <12 px, literals). `minfont3.cjs`: smallest drawing text 19.2 px at 768 and 1280, no figure text under 12 px at any width; `textclip.cjs` at 390: 0 clipped. `sweep.cjs` at 390/1280: no literal undefined/NaN/Infinity/null, no marks outside drawings.
- `find-jsx-comma-text.mjs` clean on the three JSX files; no control bytes.
- Not done: `public/learn/examples/rlhf/study-protocol.md` contains authoring language (“alignment_author”, “accepted”), but it is a frozen pre-registered protocol pinned by hash and is not linked from the page; no `data-provenance.md` is linked. Programmes were not edited or rerun. Historical verifiers under `scripts/verify-rlhf-*` and the ledger folder were not updated and may assert old labels.

**Final check (build `dist-fix-llm12`, 32 px font):** ctrlgap max 832 / 790 / 790 px at 390 / 768 / 1280 (72 controls, none far); labelcheck 0 issues at 390 and 1280; document width equals the viewport at all three widths, no scrolling equation or figure, no literal undefined/NaN/Infinity/null; no page errors; `practice-leak-check.mjs` exits 0.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Build `dist-review169` on http://localhost:4795 (build start 19:29:03). All topic sources are older than the build: `rlhf.jsx` 15:25, `RLHFFlow.jsx` 16:09, `RLHFDrawings.jsx` 16:25, `rlhf-flow.css` 16:07, `rlhf-models.js` 14:57; `public/learn/examples/rlhf/*` unchanged since 2026-10-07. Edge with a real 32 px default font (computed 32px) at 390×844, 768×1024 and 1280×900, plus 16 px at 1280. Evidence and scripts: `scratchpad/closure/rlhf169/` (shots/, shots390/, shots768/, shots16/, splits/, ctrl-*.log, probe-*.json, lc-390.log, ss-*.log, prac.py, hits.mjs, run/).

**Verdict: NOT ACCEPTED.** The five material findings, the four material diagram gaps and the five minors of the review are closed. Two material defects remain (one newly found on the page as a whole, one in the lab labels), plus minors.

### Original findings — verified

1. Practices: closed. The seven new setups (1, 4, 5, 6, 8, 11, 13) are not on the page or reachable in any lab state. Every practice answer recomputed with Python -B (`prac.py`): 3 (p .450166003, gradient ±1.099667995, w [.2099667995, .0900332005], new gap .239867198), 5 (.310154928/−.587786665, terms .232616196/−.146946666, KL .085669530, penalty .025700859), 6 ([.918672,.074597,.006730]; [.784399,.173139,.042463]; [.945179,.054821,0]), 7 (.0384 vs .4704, mean [.96,−.96]), 8 (labels, logits 4–6 / 7–9 for left padding; checked by hand), 9 ([.6,.6]/[.9,1] and [1,1.4]/[1.3,1.8]), 10 (−4.2 slope −3; −2.7 flat), 12 ([.9025,.95,1]), 13 (prompt-alone n = full-string count, so no response token is scored) — all correct. `practice-leak-check.mjs` reruns with exit 0; I traced each numeric hit (`hits.mjs`): the D10 hits are a mass or tilt factor at unrelated inputs (e.g. .054821 is the unnormalised mass at reward −1.7, β .95, not the policy), D09's .587786665 is a positive log ratio ln(.9/.5), D06 prints σ(−.2) only as a sigmoid lookup — none reproduces a practice input or answer. Practice 11 vs the D16 toggle: the body (§6 “Equal old/reference probabilities leave only the terminal score”) and the toggle give one consequence; why a per-round refresh makes the two equal, why the logged KL hides drift, and the repair remain the learner's work. Acceptable. No “Practice N” presets or graded gates.
2. D09 KL: closed. A .7/B .3 with zero support gives KL .08228; absent terms print a dash; A+B>1 gives a sentence; no literal undefined/NaN/Infinity/null anywhere at any width (probe). D09 default recomputed (KL .087665, objective .65617).
3. Sideways scrolling: closed. Document width equals the viewport at 390/768/1280 on a direct load and after scrolling; no element with overflow-x auto/scroll overflows (no tables, figures, equations or code at any width); bar rows, D14 groups, D20 marker and D23 chain fit.
4. Control distance: closed. `ctrlgap2.cjs` (operate every control, nearest edge of every changed element): 72 controls, max 832 px at 390 (limit 844), 790 at 768 (limit 1024) and 790 at 1280 (limit 900); none far, no page errors.
5. Colour identity: closed. D02, D15, D16, D23, D26 use actor amber, value cyan, reference blue, reward violet, dashed orange update, dashed frozen outlines.

Diagram gaps 1–5: closed. D02 is a real three-stage drawing with the loop drawn back; D05/D07 shared head with two inputs, number line and the dashed gradient; D06 σ curve; D13 token tree; D16 token trajectory with states, actions, V(s_t), blue reference bars and violet terminal bar; D17/D18 GAE drawing with backward γλ arrows and terminal/cut-off marker; D21 θ plot with clip edges. Numbers in every drawing recomputed (D05 gap .6; D06 .64566/odds 1.82212; D07 new w [.43543,−.23543]; D09/D10 rows; D11/D12 means and variance .421875; D13 −.733969; D16 total 1.25; D17 δ [0,−.1,.7], A [.368,.46,.7], targets; D19 n 4, mean .332, var .109032, normalised .109/.388/1.114/−1.611; D20 2.4/−3; D21 .94517; D23 targets = A + V and EOS advantage = r − V; D25 σ(.445) .60951, BCE .4951, Brier .1525; D26 checkpoints and ranges match `observations/token_ppo.json`; D27 1/(2+e²)).
Minors 1–5: closed (D18 field disabled with a sentence; D27 prints 2.06×10⁻⁹; D26 one five-panel drawing with ticks and controls beneath; D13 note kept; practices 14/15 unchanged).

Removed content (judged as asked): the D17/D18 table duplicated what the GAE drawing prints (r, V, δ, A) and the readout prints the targets — nothing lost. The two D16 rows (pre-action value, completed score) are printed in the drawing — nothing lost. D22: the snapshot table's six quantities are all in the new readout; two small losses (minor 3 below).

### Other checks — clean

Label checks: `labelcheck16.cjs` at 390 (I stopped my 1280 run for time; the step sweep below covers 1280) (page: 15 SVGs, 336 texts; every lab through selects, toggles, buttons and typed extremes): 0 issues. My own `stepsweep.cjs` walked every step of every number field in every drawing lab, with toggles both ways, plus the full D20 ratio × ε grid (922 states) and D08 grid: 1,351 states at 390 and 1,351 at 1280, 0 overlaps / strokes through labels / outside / <12 px / literals. Looked at all 28 figures at 1280 (32 px); D02, D05, D07, D12, D14, D16–D18, D20–D23, D26 at 390; D02, D12, D16, D23, D26 at 768; D02, D09, D16, D23, D25, D26 at 1280 with 16 px: styled, tables bordered, drawings legible. `find-jsx-comma-text.mjs` clean on the three JSX files. CSS braces balanced (`rlhf-flow.css` 131/131, `lesson-flow.css` 31/31). No console or page errors. `policy_gradient.py` and `token_credit.py` rerun offline in scratch: outputs identical to `observations/categorical.json` and `credit.json`. `scripts/verify-rlhf-runtime-models.mjs` (output redirected to scratch): 603 conditions pass. Ledger proposal: all 155 current-file SHA-256 values match the raw bytes (previous-revision entries are historical and not rechecked).

### Remaining defects

Material

M1. Revision/provenance words attached to programmes, runs, files and outputs (closure bar), on the page and in the downloadable bundle. The fixer's note that `study-protocol.md` is “not linked” is wrong: it is inside `rlhf-programs.zip`, which §9 links as the “complete runnable bundle”.
   - Page: §2 “retained gzip”, “exact offline records are supplied”, “audit the supplied records”, “separate from the recorded canonical study”; §6 “retained probabilities”; §8/9 “follows one recorded rollout”, “Trace one retained rollout”, “the retained run is read in section 11”, “retained float32 run”, “The retained per-pair outputs”; §9 programme title “Run each frozen experiment once and retain its source-bound result” and “A completed stage is conserved … A changed source requires review instead of silently replacing a result”; §11 caption “Retained constructed-policy evaluation”, “retained actual generated failures”, “our tiny fixture”; “canonical study/program/run” (`rlhf.jsx:160, 183, 409, 504, 507`). Labs: D04 “The recorded study uses…”, D18 “The canonical finite-horizon experiment…”, D23 figure label “Recorded first-rollout tensors…” and select “Recorded trajectory”, D26 figure label “Recorded policy measurements…”, SVG label “Recorded measurements by PPO round…”, caption “Lines connect only recorded measurements”.
   - Shown programme `rlhf_study.py` (printed in full on the page): docstring “Run and retain…”, “seven supplied programs”, `verify_retained_result`, “Accept unchanged historical outputs…”, “The retained receipt…”, “Retained output changed”, “review before rerunning”. `token_ppo.py`/`transformers_bridge.py` (shown): function `fixture()`, “supplied causal_backbone.py/token_credit.py helpers”. `policy_gradient.py`/README: “witness”.
   - Bundle: `README.md` (“canonical native run”, “the original lesson's canonical trace”, “reviewed new experiment”, “witness”), `study-protocol.md` (“Frozen before any fit, … alignment_author”, “design review are accepted”, scratch path `scratch/rlhf-research/…`, “earlier TinyLM”).
   Fix: reword the page text and lab labels in plain learner terms (“the study's first rollout”, “the measured run”, “the bundled records”, “Saved trajectory”, “constructed task data”); take `study-protocol.md` out of the learner zip (or replace it with a learner-facing protocol summary) and reword README; reword `rlhf_study.py` (it is not in `STAGE_SOURCES`, so its edits invalidate no receipt). Renaming `fixture()` and editing docstrings of `token_ppo.py`/`transformers_bridge.py`/`policy_gradient.py` changes stage source hashes: rerun those stages locally and accept only if outputs are byte-identical (the two programmes I reran reproduce here despite the older local Torch); regenerate the zip, `download-manifest.json` and the ledger hashes.

M2. Mid-word and mid-number splits. Lab toggle labels at 390 break inside words: D12 “Compare b(action) = reward(acti|on)” (also at 1280) and D16 “Equal old and reference probabiliti|es” (`.rlhf-toggle > span { min-width:0; overflow-wrap:break-word }` in a narrow flex column; `splits/split-390-0.png`, `split-390-1.png`). Body and practice text at 390 break numbers and words: practice 5 solution “.31015492|8”, “−.58778666|5”, practice 6 “.00673|0”, “.04246|3”, practice 7 “.038|4”, “.470|4”, practice 8 “−10|0” lists, “demonstrations/comp|arisons” (§11), “unjudgeable”, “rejected”, “logπcurrent−logπold” (`splits/split-390-7.png`, `split-390-4.png`). A split number reads as a different value. Fix: give toggle labels room (min-width on the label column or shorter wording, e.g. “b = reward of the drawn action”), and add break opportunities in long tokens (space after ≈ and =, `<wbr>` after commas in the −100 lists and after “/”), then rescan at 390/768/1280.

Minor

m1. D12 checkbox and D19 “Excluded PAD filler” labels wrap awkwardly at 1280 even where words stay whole; consider a wider control column.
m2. D07: the dashed orange gradient arrow starts in empty space at the right; its label sits at the far left. Start the arrow at the label or place the label beside the arrow's start.
m3. D22: the cells now mark only the current step (“now”); the old “Passed/Upcoming” state of the other cells and the owner row text “fixed tokens, old scores, advantages and targets / unchanged within this batch” were dropped. Consider restoring a passed/upcoming tint and the rollout contents.
m4. D21: at the default rate the before (hollow) and after (filled) points nearly coincide; the readout carries the change. Optional larger marker offset or a short connecting arrow.
m5. D05/D07 score arrows cross (amber to the right dot, blue to the left); correct, but uncrossed routing would read faster.
m6. D28 caption “Zero epochs keeps collection.” is unclear; e.g. “With zero epochs only collection work remains.”
m7. D16 reference bars (±0.02 against a 1.3 score) are 2–3 px; legible as marks only via their numbers.
m8. Historical verifiers `scripts/verify-rlhf-browser.cjs` and `verify-rlhf-interactions.cjs` were not run (they assert earlier labels and write receipts into the old ledger folder); `verify-rlhf-runtime-models.mjs` passes with its output redirected. They are not wired into package.json or CI.

## Corrections (round 2, 2026-12-06)

Response to "Closure (round 1)". Build `dist-fix-llm12` on port 7134, Edge with a 32 px default font.

**M1 (process and provenance wording).**
- Page (`rlhf.jsx`): about forty phrases reworded in plain terms. Examples: "retained gzip" → "downloaded gzip"; "supplied records" → "bundled records"; "recorded canonical study" → "the study's own split"; "canonical program/run" → "study program/run"; "retained probabilities" → "stored probabilities"; "recorded rollout" → "one rollout from the study"; "retained run" → "measured run"; "retained float32 run" → "float32 run"; "retained per-pair outputs" → "saved per-pair outputs"; "supplied judgment/scores/criterion" → "stated"; "our tiny fixture" → "our tiny example". The §9 programme title is now "Run each experiment once and save its result with code and data hashes", and the paragraph after it no longer talks about receipts, conserving or review. The §11 caption is "Constructed-policy evaluation from the study run".
- Labs: D04 "The study uses…", D14 "stored position", D18 "The study's finite-horizon task ends…", D23 label "First-rollout tensors from the study…" and select "Saved trajectory", D26 label "Measured policy values…", drawing label "Measurements by PPO round…" and caption "Lines connect only measured checkpoints".
- Bundle:
  - `README.md` rewritten in learner terms.
  - `study-protocol.md` is replaced by a learner-facing summary of the study settings. The filename is kept because `preference_records.py`, a hashed stage source, names it in its selection rule. The authoring protocol is still preserved in the topic's ledger folder.
  - `rlhf_study.py`: docstrings, messages and the output file name reworded (`<stage>-receipt.json` → `<stage>-hashes.json`, "conserved existing result" → "kept existing result").
  - `verify_retained_result` keeps its name because `scripts/review-rlhf-content-closure.py` calls it. That historical script also expects the old "conserved" message, so it will no longer pass unchanged.
  - Regenerated `download-manifest.json` (new SHA-256 for README.md, rlhf_study.py and study-protocol.md) and `rlhf-programs.zip`. The zip has the same 16 members, order and timestamps, and every member is byte-identical to its served file.
  - No other live pin of those three hashes exists. The old values remain only in frozen historical records under `docs/teaching/llm-architecture-training/rlhf-reinforcement-learning-from-human-feedback/`, which were not rewritten.
- Left untouched (hashed stage sources whose recorded outputs must stay valid; not rerun here): `token_ppo.py` and `transformers_bridge.py` (`fixture()`, "supplied … helpers"), `policy_gradient.py` ("witness"), `preference_records.py` (its docstring, shown on the page, says "audit the supplied offline records.json"). Changing them changes the stage hashes in the recorded receipts. `token_ppo` is a long fit that I did not rerun.
- The remaining scan hits are subject uses: "the dataset's original official evaluation protocol" and the PPO paper's "original clipped surrogate".

**M2 (mid-token splits).**
- Toggle labels no longer break words (`overflow-wrap: normal`) and are shorter: D12 "b = reward of the drawn action", D16 "Old = reference log p".
- In the lesson text, ≈ and = now have spaces around them. `<wbr />` follows the commas inside bracketed lists, including the −100 label lists, and follows "/" between words (e.g. demonstrations/comparisons, prompt/chosen/rejected). "logπcurrent−logπold" is typeset with subscripts.
- Rescan with the closure reviewer's `probe2.cjs` (every 3+ character token in `main`): 0 mid-token splits at 390, 768 and 1280; document width equals the viewport; no literal undefined/NaN/Infinity/null.

**Minors.**
- m1: in a figure wider than 20 em, number fields take 9 em and toggles 11 em, so the D12/D19 labels have room at 768 and 1280.
- m2: the D07 dashed gradient arrow now starts right after its label and runs to the head.
- m3: D22 finished cells are dimmed again, and the caption says so. The rollout row lists "tokens, old scores, advantages, targets". The scalar-policy readout is one short sentence above the control, and the cells are more compact, so the 390 gap stays under a screen.
- m4: D21 draws a dotted line at θ before the step and a dashed amber line after it, above ratio 1. The caption explains both.
- m5: in D05/D07 the arrow to the higher score leaves from the head's right side, so the two arrows no longer cross.
- m6: the D28 caption now reads "With zero epochs only the collection work remains."
- m7: the D16 reference bars are at least 4 px wide (their exact values stay printed beside them).
- m8: the historical verifiers were not run or changed.

**Final check, round 2 (rebuilt after the last edit):** ctrlgap max 832 / 836 / 836 px at 390 / 768 / 1280 (72 controls, none far); labelcheck16 0 issues at 390 and 1280; probe2 0 mid-token splits, document width = viewport and no literals at 390 and 1280 (768 clean on the previous build, with only D22 changed since); `practice-leak-check.mjs` exits 0; `find-jsx-comma-text.mjs` clean; ledger-row-proposal.json regenerated (29 files, raw-byte SHA-256).

## Closure recheck (round 2, 2026-12-07)

Scope: M1, M2 and m1–m8 from round 1, plus regressions (recheck rules). Build `dist-review175` on http://localhost:4796 (build start 2026-12-06 21:41:34). No topic source or file in `public/learn/examples/rlhf` is newer than the build start; the newest are `RLHFFlow.jsx` (21:15) and `rlhf-flow.css` (21:14). Edge with a real 32 px default font at 390, 768 and 1280. Evidence and scripts are in `scratchpad/closure/rlhf175/`.

**Verdict: ACCEPT.**

**M1: closed.**
- **Page and labs:** a scan of the rendered text in `main` (probe2, all three widths) finds only two subject uses: "the dataset's original official evaluation protocol" and the PPO paper's "original clipped surrogate". The source has no other canonical, witness, fixture, supplied, retained, recorded, historical or accepted wording; "retain" (tied maxima) and "conservative" are plain meanings.
- **Coordinator decision:** the hashed stage sources `token_ppo.py`, `transformers_bridge.py`, `policy_gradient.py` and `preference_records.py` keep `fixture()`, "supplied" and "witness". These are accepted known items. The page prose does not present them.
- **`rlhf_study.py`:**
  - The docstring and messages now use plain wording ("save", "kept existing result", "use a new output folder").
  - It writes `<stage>-hashes.json`.
  - No served file, README, page text, observation or `rlhf-observations.js` contains "receipt". Only the historical `scripts/review-rlhf-content-closure.py` still uses the old name.
  - The function name `verify_retained_result` remains. Here it means "kept result", the plain sense for a caching driver. Renaming it to `verify_existing_result` is optional.
- **Bundle:**
  - Every one of the 16 members of `rlhf-programs.zip` is byte-identical to the served file and to the file in `public/`.
  - The served zip and the served `download-manifest.json` equal the repository files.
  - Every manifest SHA-256 matches its file.
  - The README is in learner terms; its file counts (nine Python files, eight teaching programmes) are consistent with the `rlhf_study.py` docstring ("seven teaching programs" it runs).
- **`study-protocol.md` summary:** checked against the code and the observations. These all match:
  - source hash; word limits 5–45 and 65; the `rlhf-study-31|` bucket rule `% 5`; 256/128 families sorted by digest, at most two rows each
  - 1,024 words; 400 steps at rate .5 and L2 .01
  - TRL route: 128/64 records; one-layer GPT2 with width 32, two heads and context 256; batch 8; 20 steps at .001; `max_length` 192; vocabulary 1,028 = 1,024 + 4
  - Token loop:
    - vocabulary of 13; 8 demonstrations covering both lengths; 8 comparisons (4 on length, 4 on capital)
    - SFT: 120 steps at .003 with clip 1; reward model: seed 37, 120 steps at .002, weight decay .01, centred once
    - PPO: β .1, γ 1, λ .95, ε .2, 4 epochs, minibatches of 4, value coefficient .5, 20 rounds × 16, at most 8 actions
    - evaluation: seed 901, 8 responses per prompt
  - Monte Carlo: 20,000 draws, seed 41; bridge: 2 layers, 2 heads
  
  One small inaccuracy (minor r2-1).

**M2: closed.** With all 32 practice `<details>` open, a scan of every 3+ character token in `main` finds 0 mid-token splits at 390 and 1280; probe2 finds 0 at 390, 768 and 1280. The toggle labels "b = reward of the drawn action" and "Old = reference log p" are whole at every width (`ctrl390/`, `ctrl1280/`).

**Minors m1–m8: closed.**
- m1: the D12 and D19 control rows read cleanly at 768 and 1280.
- m2: the D07 gradient arrow starts at its label.
- m3: D22 dims finished cells. At step 6 the cells are .6 opacity before and 1 for the current one. The rollout row lists its contents, and the readout values were recomputed: θ .5, collected at .4, log σ(.5) = −.474, ratio 1.04.
- m4: D21 has dotted (before) and dashed (after) θ lines, explained in the caption.
- m5: the D05/D07 arrows no longer cross.
- m6: the D28 caption is reworded.
- m7: the D16 bars are 4 px or wider.
- m8: the verifiers are recorded as historical.

**Regressions: none.**
- **Control distance:** `ctrlgap2.cjs`, 72 controls, max 832 / 836 / 836 px at 390 / 768 / 1280 (limits 844 / 1024 / 900); none far, no page errors.
- **Drawing labels:** `stepsweep.cjs` covers every step of every number field with toggles both ways, the full D20 grid and the D08 grid. 1,351 states at 390 and 1,351 at 1280: 0 overlaps, strokes through labels, labels outside, labels under 12 px, or literals.
- **Layout and text:** document width equals the viewport; nothing scrolls sideways; no literal undefined/NaN/Infinity/null; no console errors.
- **Script checks:**
  - `practice-leak-check.mjs` exits 0.
  - `find-jsx-comma-text.mjs` is clean.
  - `rlhf-flow.css` braces balance 134/134.
- **Ledger:** `ledger-row-proposal.json` has 29 current files, and all 29 raw-byte SHA-256 values match. The changed sources, README, `rlhf_study.py`, `study-protocol.md`, the zip and the manifest are all included.
- **Visual check:** I looked at D04, D05, D07, D16, D21, D22, D23, D26 and D28 at 1280, and at D05, D07, D21 and D22 at 390.

**Minor (non-blocking):**
- r2-1: `study-protocol.md` says "Seed 31" in the pairwise Fit bullet, but `pairwise_reward.py` uses no random seed (the fit is a deterministic zero-start full batch; 31 is the split salt). Suggested wording: "deterministic; no random seed".
- r2-2: at 390 the D12 label "Action-independent baseline" extends about 4 px past its field box, inside the figure and not touching the checkbox.
