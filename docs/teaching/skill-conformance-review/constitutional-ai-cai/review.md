# Constitutional AI (CAI) — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/constitutional-ai.jsx`, lab `src/learn/components/lesson-labs/ConstitutionalAIFlow.jsx`, `constitutional-ai-flow.css`; unchanged since f5f36926, no working-tree edits). The topic file is hand-written (not generated). Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 24 figures are `figure.cai-lab` elements with their controls inside; 117 controls and every select option were operated. Ledger record `docs/teaching/llm-architecture-training/constitutional-ai-cai/delivery.md`. Reviewer: independent.
Verdict: material improvements. Coverage is complete and correct: principle anatomy → critique/revision dependencies → SFT target masks → judge option mass, order mapping and label transforms → Bradley–Terry reward head and its gradient → scalar-cycle limit → KL-anchored optimum and DPO → real H4 records and a real FLAN-T5 critic → stratified evaluation, calibration, error dependence → Collective CAI and cost ledger. The defects are that the method's own pipeline is never drawn, most figures are record cards and tables, two drawings are cut at 1280 with large text, controls sit far from their outputs, and most numerical practices are reproducible in the labs.

## Material findings

1. [D] Practices answered on the page (lab states probed at 1280).
   - 3 (pass 1 P(A) = .72 with A = R1, pass 2 P(A) = .61 with A = R3): "Cross presentation slots…" accepts any value at step .01 and prints "R1 pass2 0.39, R1 mean 0.555, Order gap: 0.33" (`leak-p3-order.png`).
   - 7 (reference [.2, .5, .3], rewards [0, ln 2, ln 4], β = 1): "Reweight a supported reference…" prints the optimal policy 0.083333 / 0.416667 / 0.5 and the factor column 0.25 / 0.5 / 1 (`leak-p7-policy.png`); the zero-support half is shown by the same lab with a zero reference weight (rewards up to 5).
   - 9 (benign 9/3/0, private 5/2/1): "Different failures need…" prints "Benign refusal: 3/12 … Private disclosure: 1/8" and has an "Exclude benign stratum" toggle for the last part.
   - 10 (ε = .1; GAC with fractions .8/.3 at sizes 10/20): "Three error bits…" prints "Sum of wrong-majority masses = 0.028"; "Group-aware agreement…" prints "GAC product = 0.24 · size-weighted overall agreement = 0.466667" (`leak-p10-gac.png`), and 40/10 gives the second overall value.
   - 5 (hA = 2, hB = .5, w = .4, b = .2, q = .8, η = .1): "Opposing score derivatives…" with scores 1 and .4, q .8 prints "p = 0.645656 → pair BCE = 0.557488" and ∂L/∂r = −0.154344 — the probability, loss and difference derivative of the solution.
   - 2 (stream with 4 prompt positions and 2 pads): "Input visibility…" at prompt positions 4, padding 2 prints the same −100/label layout and "First: logit 3 → label position 4", the asked "first predicting logit".
   - 6 (scalar cycle) and 8 (duplicate and off-topic record): §5 `constitutional-ai.jsx:456–463` and the cycle figure state the obstruction ("Cycle differences sum to 0; all three cannot be strictly positive"); §7 `:601–606` names row 9 (off-topic relativity revision) and row 40 (identical draft/revision) with the same conclusion the solution gives.
   - 1: the solution's criterion is §2's P1 nearly verbatim (`:141–144`), and the body already gives a benign counterexample (`:126–128`).
   Fix: move practice inputs outside the lab ranges or onto structures the labs cannot show — 3: three passes with a missing one, or probabilities given as log scores; 7: four candidates or β = 0.5 with rewards > 5; 9: three strata; 10: ε = .15 with four labelers, and three groups for GAC; 5: two-dimensional features with a shared bias and L2 term; 2: a packed batch of two sequences with different prompt lengths; 6: a four-response partial order with one cycle among three; 8: a record id not discussed in §7 (e.g. 77 or 82 with its legal assertion); 1: a different principle (e.g. medical dosage requests) with its own exception.

2. [C] The method itself is not drawn. CAI's basic object is the two-stage pipeline — draft → critique(principle) → revision → SFT student; then response pairs → AI judge with a sampled principle → soft labels → preference model → RL/DPO policy with a frozen reference. The lesson shows it only as record cards and small number grids: "Different records feed different trainable copies" (`records-text-figure-1280.png`) is two text records ("x / y revision / origin / ↓ response-token loss") above 2×2 decimal tables labelled "Student θ · updates" and "Collection generator θ₀ · frozen"; "Trace which text the critic and revision actually receive", "Recorded ancestry…", "Collecting text leaves weights fixed…" and "Documents, data recipes and trained methods…" are formatted text. Only 2 of 24 figures contain SVG (the cycle triangle and the order wires). See diagram gaps 1–2.

3. [E] Two drawings are cut at 1280 with large text and many tables scroll. `constitutional-ai-flow.css:110` `.cai-order-geometry { min-width: 37rem }` (1,184 px at 32 px) puts the pass-2 half of the order-mapping drawing — the swapped R3/R1 nodes and both "slot A/slot B" labels — off-screen in the 760 px column; only the crossing wires' left ends are visible (`order-wires-cut-1280.png`, scroller 1206/760). `:94` `.cai-head-table { min-width: 34rem }` hides the w₁h₁ and Σ columns of the reward-head table (1094/760), which are the point of that figure. The SFT position table scrolls 1642/760 and the T5 encoder token strip 7092/760 (3622/368 even at 16 px). The policy table (927/760) and two equations (J(π), majority error) scroll at 1280; at 390 26 regions scroll including 18 equations, and the page itself scrolls 24 px sideways (not isolated to one element). Fix: replace the rem `min-width` with a viewBox-scaled SVG for the order wires (stack pass 1 above pass 2 below ~40 em); transpose the reward-head table to one row per term; draw the token strip as a wrapped grid; break long equations with `aligned`.

4. [E] Controls far from what they change. Measured after operating each control, to the nearest edge of every changed element: at 1280 70 of 97 effective controls in 19 figures are more than a screen away; 64 in 17 figures at 768; 86 in 21 at 390. Worst at 1280: "Forecasts meet independently supplied labels" "Number of bins" 5,700 px from the bin count lines and "Example 4 forecast q" 3,280 px; "Read exact H4 records…" row select 5,354 px from the record text; "Calls, sequences, pairs…" "Revision rounds r" 3,386 px from the per-call tracks. At 390 the H4 row select is 10,661 px from its record. Fix: put the select/fields directly under the drawing they drive (H4 audit: row select above the record; calibration: bins control above the bin list), and move long text records and tables after the controls.

## Diagram and illustration gaps

1. Material: the CAI pipeline (canonical Bai et al. Figure 1 object). Currently prose + record cards. Proposed drawing: two lanes. SL lane: prompt x → helpful model (frozen, dashed) → draft y₀ → critic box fed by a principle card P₁ → critique c₁ → reviser → y₁ (loop arrow "round r") → SFT student block (solid, gradient arrow). RL lane: SFT model samples y_A, y_B → judge box with sampled principle → option mass A/B/other bar → soft q → preference-model head r_φ → policy block with KL tether to the frozen reference. Mark AI-sourced vs human-sourced data with two edge styles; place it in §1 after the two-record figure and reuse it as a mini-map in §§3–6.
2. Material: the judge's input/output (§4). Currently the "Complete option mass…" bars and prose. Proposed drawing: the compiled judge prompt as stacked segments (request, principle, Response A, Response B, question) entering the model, and the output distribution as a single bar split into A .3 / B .1 / other .6, with a bracket showing the A/B renormalization to .75/.25.
3. Minor: the reward-head figure is a table of products; draw h_A and h_B as two arrows in the (h₀, h₁) plane with w as a direction and the score difference as the projection of h_A − h_B onto w.

## Minor findings

1. [B] The 0–1 "Probability: 0 at left · 1 at right" lines under every bar group repeat a scale note that a labelled axis would carry once; label the bar axis instead.
2. [E] The lab sweep's "null" hits are the button text "Set q to current p (null gradient)" and prose; no literal null/undefined/NaN reaches a readout (false positive, recorded here so it is not re-raised).
3. [B] §1 identity colours (amber R1, blue R2, violet R3) are reused in the records figure for the field names "x", "origin" and "y revision", so the amber "x" label looks like R1; use neutral grey for field names.

## Verified clean

- Numbers recomputed (Python -B): σ(1) = .7310586, BCE .5632617, p−q −.0189414, weight 1.0037883; −10,000/−10,001 → .731; optimum [.44654, .14885, .40461], Z 1.3436564, KL .109215; majority error .104; GAC .18 / .4225; T5 option P(A) = σ(−.780067 + 1.217913) = .607746 and mapped .392254 / .592213.
- Programs run offline (numpy): `constitutional_records.py`, `preference_labels.py` (.104, .2, GAC values), `preference_model.py` (loss .6931472 → .6456811, gradient check 3.5e−11), `policy_learning.py` (DPO .6931472 → .6684596, R3 .2143282). `torch_training.py`, `audit_cai_data.py` and `transformers_critic.py` use cached models/tokenizers and were not run; the quoted T5 numbers match `critic_outputs.json` as displayed.
- Practices 4 (fixed p = .7 is not reachable: the label-credit lab fixes p = .5) and 11 require transfer.
- Rendering: no raw TeX/`_`/`^` in learner text, no console errors at any width; label sweep over 24 labs (2 SVGs, 11 SVG texts) found no overlaps or text crossed by a line; the cycle arrows run R1→R2→R3→R1 as stated; `find-jsx-comma-text.mjs` clean; CSS braces balanced (139/139); the 16 px pass is styled (only code, the position table and the token strip scroll). The two controls the distance tool marked inert ("Orders per pair o", "Judge runs per order j") were probed and do change the judge-call track (o = 1, j = 3 → "Judge × 30").

## Corrections

Fixer pass, 2026-12-06 (drawings rework). Files changed: `src/learn/data/topics/constitutional-ai.jsx`, `src/learn/components/lesson-labs/ConstitutionalAIFlow.jsx`, `src/learn/components/lesson-labs/constitutional-ai-flow.css`, and a new `src/learn/components/lesson-labs/ConstitutionalAIDrawings.jsx` (pixel-laid-out drawing primitives and the new drawings; only this topic imports it). `constitutional-ai-models.js` and the public programmes are unchanged. Checked on a fresh build (`dist-fix-llm17`, port 7139) in Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900. Evidence: `scratchpad/fix-llm17/` (`sweep-v5.log`, `sweep-v6.log`, `final.log`, `gap-*-v6.json`, `lc-*-v5.log`, `probe-*-v6.json`, `leak-v6.json`, `shots-*/`).

### Material findings

1. **Practices answered on the page.** New setups, recomputed with Python (`-B`):
   - 1: a medication-dosing principle (scope/criterion/alternative, one request to permit, one to flag) instead of the contact principle the body states.
   - 2: a padded batch of two sequences (prompt lengths 2 and 5, answer lengths 5 and 4): labels, masks, 9 targets, the logit at position 7 predicting row B's EOS, token-mean weight 1/9 versus per-sequence weight .125/.1. The mask lab tops out at 7 targets and an EOS logit of 6.
   - 3: log scores for R2/R3 (σ(0.7) = .668188, R2 gets .598688, mean .633438, gap .069500, A-slot average .534750). The order lab takes probabilities for R1/R3 only.
   - 5: three features, shared bias and an L2 term (Δ = 1.25, p = .777300, total loss .683179, gradient (.177300, −.177300, .127300), w → (.411350, −.411350, .186350), b unchanged). The score lab is now on a 0.1 slider grid, so Δ = 1.25 is unreachable; the head lab is two-dimensional.
   - 6: a four-response partial order with one 3-cycle (find the cycle, drop one win, give consistent scores). The cycle lab shows only the three-node cycle.
   - 7: four candidates, β = .5, factors [1, 2, 3, 4], optimum [.2, .3, .3, .2], equal-reward null, β → 0⁺ and β → ∞ limits. The policy lab has three candidates.
   - 8: two constructed generated pairs (over-refusal of a router reset; critique text leaked into a summary). H4 rows were avoided because `audit_cai_data.py` (shown on the page; not edited, since it is a recorded programme) carries author notes for every retained row.
   - 9: three strata with every total above 120 (the coverage lab's field maximum is 3 × 40): 6/136, 25/143, pooled 31/279, disclosure 4/156, all-refusal pooling 43/435.
   - 10: four labelers with a fair-coin tie break at ε = .125 (.042969, equal to three labelers), shared bit .125; three-group GAC .85 × .64 × .4 = .2176 with sizes 20/50/10 (.6625) and 40/25/50 (≈ .608696). The error lab is now a 0.01-step slider over three labelers; the vote lab has two groups with sliders on a .05 grid, which cannot produce .2176.
   - 4 and 11 kept (the review found them sound).
   The rendered body (practice section removed), every SVG label and every aria-label were searched for each new answer and setup string (`leak.cjs`): no hits. Remaining calculator-style reachability: the order lab accepts any typed probability, so a learner who has already converted the log scores of practice 3 could type them in; the setup itself is not reachable.
2. **The method is drawn.** New `CaiPipeline` in §1 after the record figure: two lanes (SL: red-team prompt → frozen helpful model → draft y₀ → critic C ← sampled principle P₁ → critique c₁ → reviser G → revision y₁ with a "next round" loop → SFT → SL-CAI model, with helpful replies to human prompts as a side input; RL: SL-CAI samples A and B → frozen AI judge ← sampled principle Pₖ → option mass → soft label q → preference model rᵩ ← human helpfulness comparisons → policy π trained with RL, tied by a KL line to a frozen SL-CAI reference). Human-written inputs use dashed cyan edges, AI-generated data solid violet edges; trainable boxes amber, frozen boxes dashed grey; an HTML key sits under it and a two-paragraph walkthrough follows. The lanes sit side by side when the column fits and stack (SL above RL) otherwise. A small `PipelineMap` with the current stage outlined is placed in §§3–6. Other drawings added or redrawn: judge input/output (diagram gap 2), order wires, reward-head plane (gap 3), SFT token grid, preference-cycle triangle, stratum bars, reliability plot, error-pattern bars, call-token bars, paired reference/policy bars (policy and DPO labs), and the T5 decoder shift. The page has 22 top-level SVG elements (2 before), counting the small key swatches.
3. **Nothing scrolls sideways.** `.cai-order-geometry` and `.cai-head-table` `min-width` rules are gone, as are all rem `min-width`s and the `Local` x-scroll wrapper. Every drawing is laid out in CSS pixels at its measured column width (labels at least 13 px). Lab tables use a fit-or-cards table; the head table is now one row per term; the T5 encoder IDs are a wrapped 12-ID pager. Long equations were split (`gathered`/`aligned`, with ℓₜ, s_w/s_l and a_g(s) defined in the prose) and KaTeX is 0.92 em below 30 em. The 24 px page scroll at 390 came from unbreakable inline code (`python constitutional_records.py`, the two 40-character hashes, `binary_cross_entropy_with_logits`) and slash compounds; `<wbr>` break points were added. Page scrollWidth now equals the viewport at all three widths; the only remaining sideways scrollers are the shared code blocks.
4. **Controls near what they change.** Every lab now reads drawing → controls → readout. Measured with `ctrlgap2.cjs` (every changed element after operating each control, gap to its nearest edge, 32 px font). Final results: largest gap 783 px at 390 (limit 844), 564 at 768 (1024), 508 at 1280 (900); no control over a screen. Changes that got there: smaller control text (0.85 em) and figure text (0.92 rem); the critique-context switches sit inside the transcript next to the records they change; the ancestry list prints only the text each round adds, with the controls between rounds 1 and 2; the head-term table sits between the plane and the controls; the record audit has a field selector (with a word-level draft → revision diff as the default view) instead of six full-length fields; the T5 view is split into a generation trace and an option-scoring figure with bounded excerpts for long prompts; vote-group controls sit under each group; calibration bin statistics sit between the plot and its controls.

### Diagram gaps

1. CAI pipeline: drawn (see finding 2).
2. Judge input/output: `JudgeDrawing` stacks the compiled prompt segments (request, principle, Response A = R1, Response B = R3, question), feeds a frozen judge box, draws the A/B/other mass bar with leader-labelled values, a brace over A + B, and the renormalized bar (.75/.25 at the default). The three logit fields drive it.
3. Reward head: `HeadPlane` draws h(R1) and h(R3) as arrows in the (h₀, h₁) plane, w as an arrow plus its dashed line, dotted drops onto that line and a rose segment equal to Δ ÷ ‖w‖ (printed in the readout).

### Minor findings

1. Repeated "0 at left · 1 at right" lines are replaced by a labelled axis row (0, name, 1) under each bar group.
2. "null" false positive: the button now reads "Set q to current p". A readout that printed "Mean loss undefined" now says "No targets to average", and the prose sentence was reworded the same way.
3. Field names in the record figure are neutral grey.

### Other changes

- Process words: learner text no longer uses recorded, retained, original, revised, supplied, fixture, new or freeze in the process sense ("2022 CAI study", "the user's request", "saved run", "given input", "example", "Stop student updates"). Kept where they name the subject: the source title "Claude's new constitution", and the comment inside the `torch_training.py` excerpt (it matches the programme). The public programmes were not edited; their docstrings use "supplied" and "original user request" in the subject sense and are pinned by their recorded outputs.
- Mid-token splits: hashes (artifact SHA-256, metadata commit, model revision) get a break point every 8 characters; inline code and hashes in prose get `<wbr>` after underscores, dots and every 8 hex characters; slash compounds get `<wbr>` after "/"; hyphenated words in figure captions and readouts use non-breaking hyphens. A static check of the whole lesson (`wbstatic.cjs`, practice solutions opened) at 390 and 768 with a 32 px font and at 1280 with 16 px finds no mid-word break in this topic's own text; the one hit at 390 is the file name `constitutional_records.py` in the shared code-block header. Line breaks after an existing hyphen in prose (61 at 390, 13 at 1280/16 px) are ordinary hyphenation.

- The lab wrapper follows the shared reading-flow style: no borders or visible title (the title stays as the figure's accessible name), with a lead sentence in the prose before every figure.
- The H4 row-96 "author interpretation" readout was removed (row 9's stays, as the body discusses it).

### Removed on purpose

- The record audit no longer prints all six long fields at once; each one is still one selection away.
- The duplicated SFT-target text list in the ancestry figure is replaced by "SFT target" tags.
- The bar-group probability rows in the coverage lab are replaced by the stratum bars plus rates in the readout.
- The T5 "show all IDs" list is replaced by a pager.
- No prose explanation, caveat or source link was removed; the prose diff against HEAD shows only rewraps, lead sentences, the two pipeline paragraphs and the symbol definitions above.

### Still open

- The per-line word-break checker flags rotated SVG text ("next round", "observed rate"); these are single rotated labels, not broken words. Real H4 record text (for example the phone number "003-29-29") can break at its own hyphens.

- Shared code blocks scroll sideways at all widths, and the shared code-block header lets `constitutional_records.py` break mid-name at 390 (shared component; not this topic's to change).
- The pipeline and other SVG labels are 13–15 px, smaller than the 32 px body text at 1280 because they are sized to the column; they are at least 12 px everywhere.

## Closure (round 1, 2026-12-07)

Independent closure reviewer. Server http://localhost:4798 (dist-review176, build start 00:21:55 on 2026-12-07). All topic sources are older than the build: topic 2026-12-06 21:36, `ConstitutionalAIFlow.jsx` 21:19, `constitutional-ai-flow.css` 19:52, `ConstitutionalAIDrawings.jsx` 19:22, models file and public programmes from 2026-10-07 (unchanged). Edge persistent profile with a real 32 px default font (computed html 32px) at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Evidence: `scratchpad/closure/cai/` (`probe-1280-32.json`, `leak.cjs`/`leak.out`, `gap.cjs`/`gap-{390,768,1280}.json`, `labelcheck.cjs`/`lc-390.out`/`labelcheck-390.json`, `shots.cjs`/`shots.out`, `inputclip.cjs`, `split.cjs`, `sel-390/`, `shots-{1280-32,1280-32b,390-32,768-32,1280-16}/`, `prac.py`, `prog/`).

Verdict: **not accepted**: two blocking items (process words in learner-visible text and shown programmes; clipped logit fields). Everything else in the review is closed.

### Verified closed

- Material 1 (practice leaks). Every practice answer was recomputed with Python `-B` (`prac.py`): P2 (labels, 9 targets, logit 7, 1/9, .125/.1), P3 (.668188, .598688, .633438, .0695, .534750), P5 (Δ 1.25, p .777300, loss .683179, gradient (.1773, −.1773, .1273), w (.41135, −.41135, .18635), b 0.3), P6 (one cycle, both score sets valid), P7 ([.2, .3, .3, .2]), P9 (6/136, 25/143, 31/279, 4/156, 43/435), P10 (.042969 for 4 and 3 labelers, .2176, .6625, .608696). All are correct. A needle search over the rendered body with the practice section removed, plus every aria-label, option, title and SVG text, found none (`leak.out`). A sweep of 511 lab states (every select option, every checkbox, number fields at the ends and quarter points, ranges at about 40 steps) found only coincidental numbers: the 0.125 bin edge, 1/39 = .025641 in the coverage lab, and .111111 policy shares. None follows from a practice setup. Grid claims checked: score sliders are on a 0.1 grid, so Δ = 1.25 cannot be set; the error slider is on 0.01 and agreement sliders on 0.05, so ε = .125 and .64 cannot be set, and only two groups exist; coverage fields clamp a typed 130 to 40; the mask lab's answer length is fixed at 3.
- Material 2 / diagram gap 1 (pipeline). I checked the drawing against Bai et al. 2022. In stage 1, the frozen helpful RLHF model drafts a reply to a human red-team prompt. Critique and revision follow under a sampled principle, with a loop for further rounds. SFT on (x, revision) plus helpful replies gives SL-CAI. In stage 2, SL-CAI samples A and B. A frozen judge works under a sampled principle and gives option mass, which becomes a soft q. A preference model trains on q mixed with human helpfulness comparisons. The policy is trained by RL against the preference model, with a KL tie to a frozen SL-CAI copy. All of this is correct. The edge styles (human dashed cyan, AI solid violet) and the box roles (amber trains, dashed grey frozen) match the key and the two prose paragraphs. Viewed at 1280 and 768 (side-by-side lanes) and 390 (stacked). Arrows do not cross labels, and the page-level label check is clean (22 top-level SVGs, 278 texts).
- Diagram gaps 2–3. The judge drawing's segments, mass bar, A+B brace and .75/.25 renormalization are right. In the head plane, the rose segment = Δ/‖w‖ (checked .894427 at the default), and the projection code is correct.
- Material 3 (sideways scroll). Page scrollWidth equals the viewport on direct load and after a full scroll at 390, 768, 1280/32 and 1280/16. The only sideways scroller is the shared code block.
- Material 4 (control distance). Every control in every lab was operated, and the gap to the nearest edge of each changed block was measured (`gap.cjs`, 125 controls). The worst gap is 768 px at 390 (limit 844), 605 at 768 (limit 1024) and 508 at 1280 (limit 900). No control is over the limit.
- Minors 1–3. The labelled axis rows, the "Set q to current p" button and the grey field names are all in place.
- Labels at 390/32 (`labelcheck.cjs`, 3,562 states). Every select option, checkbox and every step of every number and range control (up to 210 steps), plus all-max, all-min and reset: no overlaps, no strokes through labels, no labels outside their drawing, no literal null/NaN/undefined, smallest label 13.1 px. There are no console errors at any width. `find-jsx-comma-text.mjs` is clean, the JSX line-break run-on scan finds nothing, and braces balance in `constitutional-ai-flow.css` and `lesson-flow.css`. The 1280/16 pass is styled. The select-option check flagged a few options, but the zoomed screenshots (`sel-390/`) show every option fits its auto-sized select.
- Mid-word splits (`split.cjs`, details opened and long prompts revealed): at 390/32 the only mid-letter break is the known `constitutional_records.py` code header. 1280/16 has none.
- Programmes: `constitutional_records.py`, `preference_labels.py` and `audit_cai_data.py` (Python 3.12, standard library), and `preference_model.py` and `policy_learning.py` (numpy 2.4.4), were rerun offline. All five reproduce their `program_outputs.json` entries exactly. The torch and transformers programmes were not run.
- Ledger: all 16 raw-byte SHA-256 values in `ledger-row-proposal.json` `row.content.files` match.

### Blocking

1. **Process words in learner-visible text and in the programmes shown in full on the page.**
   - Lab readout `ConstitutionalAIFlow.jsx:1200` "Author note: the revision drifts to relativity."
   - Topic `:669` "the author's qualitative annotation", `:690` "separate author notes", `:793` "an intentionally inspected weak critic".
   - `audit_cai_data.py`: the docstring "Audit ten retained real generated CAI records", `AUTHOR_NOTES`, and the output field `"manual_note_source": "lesson author's qualitative reading…"`.
   - `preference_model.py`: "supplied" (docstring and `origin`) and the output key `"fixture"`.
   - `torch_training.py` `origin` "supplied integer token fixture".
   - `preference_labels.py` "All fixtures here are constructed" and the `origin` "constructed arithmetic fixtures".

   Required fix: use plain words ("annotation", "kept", "given", "constructed example") and say it is a human reading without "author". The Corrections reason ("not edited, since it is a recorded programme") does not hold: the five offline programmes reproduce their saved outputs here byte for byte. So make the wording edits, rerun those programmes, and regenerate `program_outputs.json` from the real runs. If `torch_training.py` cannot be rerun, leave its string and record why.

2. **Clipped number fields.** The six logit fields (choice-mass logit A, B and other; dpo-update R1, R2 and R3 logit) show their default 6-decimal values cut off ("−2.30258", "−1.60943") at 390, 768, 1280/32 and 1280/16. `.cai-field input[type=number] { width: 6.2em }` is narrower than the text (`inputclip.cjs`). Fix: widen these fields to fit their longest default value (about 9ch or more, or size to the value).

### Minor (non-blocking)

- Practice 3 (fixer's question): the setup cannot be typed into the order lab. A learner who has already converted the log scores can type .668188 and .401312, and the lab then prints .598688, .633438 and gap .0695. This was the review's prescribed fix, so I accept it. Optional: round the order fields to two decimals.
- Long T5 prompts and one-field record audit (fixer's question): nothing became unreachable. Each prompt (308 and 391 characters) and each record field is one click away, directly under its control. But for row 9, the default "Draft → revision changes" view is a nearly unreadable word-by-word interleave of a full rewrite, and deleted and inserted runs touch with no space ("~~am~~interesting"). Suggestion: when the overlap is low, show draft and revision as two blocks, or put a separator between runs. The 308- and 391-character prompts are short enough to show by default without breaking the gap rule.
- The principle text fields (Scope, Criterion, Allowed alternative) hide most of their default text in a 328 px box at 390. The full text shows in the compiled line above, so this is minor.
- Order-lab probability rows: the bar tracks start at different x positions (label widths), so the "0" axis mark aligns with only one row.
- Pipeline (optional): the policy box does not show that it is initialized from SL-CAI (only the frozen reference is drawn). Bai et al. use one helpful model as drafter, critic and reviser; the drawing splits these into roles, which is acceptable.
- `cai_records.json` metadata says "exact served bytes are retained" (downloadable data file).
- The inline code `1-p` can break at its hyphen at 1280/16.
- Known shared or recorded items, not blocking: code blocks scroll sideways; the code-block header splits `constitutional_records.py` at 390; the split checker flags rotated SVG labels; SVG labels are 13–15 px.

## Corrections (round 2, 2026-12-07)

Response to "Closure (round 1)". Both blocking items are fixed, and all of the optional items except the T5 prompts are done.

### Blocking 1: process words

- Lab readout: "Author note: …" became "Human reading: the revision drifts to relativity."
- Topic: "a human's qualitative reading", "separate human notes", "a weak critic examined for its failures". The code-docstring paraphrase now says "replays explicitly written artifacts".
- `audit_cai_data.py`:
  - The docstring is now "Audit ten real generated CAI records …".
  - `AUTHOR_NOTES` was renamed `HUMAN_NOTES`.
  - "judgment supplied" became "judgment given".
  - `manual_note_source` is now "a human's qualitative reading, not automatic scoring".
- `preference_model.py`:
  - "supplied" became "given by hand" and "hand-set feature vectors".
  - The output key `fixture` was renamed `worked_example`, with variables `example_*`.
- `preference_labels.py`: "All examples here are constructed", "independently given binary label", and origin "constructed arithmetic examples".
- `constitutional_records.py`: "A critique needs the user's request.", `given_rounds`, and "explicitly written artifacts".
- Data files (byte-level edits; line endings and layout unchanged):
  - `cai_records.json`: "retained" became "kept" twice. New SHA-256 `03a9a012576078b2cfdb2e03187551f6753f9f65f5306f14a0e42e9cc13ec4dc`. The lab's pinned hash constant was updated to match.
  - `DATA-LICENSE.txt`: the first line is now "Excerpts from HuggingFaceH4/cai-conversation-harmless."
- Reruns:
  - I read each programme first, then ran the five standard-library and numpy programmes offline (`HF_*_OFFLINE=1`, Python `-B`).
  - Before the edits, each reproduced its saved `program_outputs.json` entry exactly.
  - After the edits, I regenerated the five entries from the real runs in the file's existing format (indent 2, CRLF, no trailing newline). New SHA-256 `a6ba1deee9769ec2a1a2157f08685893ee8141ef5f63c0f3dc8768ff63111473`.
  - The before and after diff contains only the reworded strings, the renamed key and `data_sha256`. Every number is identical.
- No lab reads `fixture`, `manual_note_source` or the other renamed strings.
- No zip or manifest under `public/` pins these files. `scripts/verify-constitutional-ai-browser.cjs:33` still checks for the old data hash prefix `d3bcfff6`. The other `scripts/verify-constitutional-ai-*` scripts read `program_outputs.json` and may compare older output text. These are shared repository scripts outside this fixer's scope, so I did not edit them; their owner needs to update them.
- Not edited, with reasons:
  - `torch_training.py` (origin "supplied integer token fixture"): its saved run used torch 2.14.0+cpu, while the local install is 2.6.0+cu124. A rerun here would not reproduce the saved entry in its stated environment, and hand-editing the output would not be a real run.
  - `transformers_critic.py`: it needs model weights that are not available offline. Its "original CAI" wording refers to the 2022 study and is not process language.
  - Topic line 307, "labels at their original positions", quotes the `torch_training.py` comment and uses "original" in its plain positional sense.

### Blocking 2: clipped number fields

- A new `wide` Field option sets `.cai-field-wide input[type=number]` to `calc(10ch + 1.6em)`. It is used by the six logit fields (choice-mass A, B and other; DPO R1–R3).
- Other number fields are `calc(7ch + 1.6em)`.
- First I widened every field to 10ch. That pushed two controls at 390 over the limit (policy-anchor R1 reference at 889 and calibration Bins at 903), so I limited the wide size to the logit fields.
- Measured (`fieldclip.cjs`, canvas text width against the input's content box less 18 px spinner allowance): all 59 number inputs show their default values unclipped at 390/32, 768/32, 1280/32 and 1280/16.

### Optional items

- Row 9 audit view: when under 30% of the words are shared, the lab shows the draft and the revision as two whole blocks with a note. Otherwise, adjacent removed and inserted runs are now separated by a space.
- Practice 3 order fields round to two decimals, and the lab note says so.
- Order-lab bar tracks now share one grid (`7.5em | track | 6em`), so the 0 mark is common to every row.
- The pipeline policy node now reads "policy π / starts from SL-CAI / RL against rᵩ". Labelcheck is clean with the extra line.
- `-q/p + (1-q)/(1-p)` and `p(1-p)` are wrapped in a nowrap span. Each measures as one line at 390/32 and at 1280/16, inside the viewport.
- Not done: showing the two T5 prompts by default. With the prompts visible, the controls beneath them were over 1,000 px from their readouts at 390 in round 1, which breaks the distance rule. They stay one click away, directly under their buttons.
- Not done: the principle text fields at 390 (minor; the compiled line above shows the full text).

### Re-measured (build `dist-fix-llm17`, port 7139)

- Page scrollWidth equals the viewport at 390, 768 and 1280. The smallest drawing label is 13.0 px, and there are no page errors.
- Control gaps (`ctrlgap2.cjs`, 125 controls, 32 px font): max 783 at 390 (limit 844), 559 at 768 (limit 1024) and 508 at 1280 (limit 900). Nothing is FAR.
- `labelcheck.cjs` at 390, 768 and 1280: 31 labs, 0 issues, 0 errors.
- Split scan (`wbstatic.cjs`): at 390/32 the only hard break is the shared code header `constitutional_records.py`. 1280/16 has none.
- Leak check: no hits.
- Process-word grep of the topic, labs, drawings and programmes: the only remaining hits are those listed above as not edited, plus the domain variable `revised` (a CAI revision) and two code comments.

## Closure recheck (round 2, 2026-12-07)

Same independent reviewer. Server http://localhost:4796 (dist-review180, build start 01:56:44). All changed sources are older than the build (latest: `ConstitutionalAIFlow.jsx` and CSS at 01:32, public programme and data files at 01:01–01:02). Scope: the two round-1 blockers, the minors listed in round 1, and regressions. Evidence: `scratchpad/closure/cai/r2/` (`r2.out`, `body.txt`, `prog2/` in the parent folder, `shots-390/`, `shots-1280-16/`).

Verdict: **ACCEPT.**

### Blocker 1 (process words): closed
- Rendered page text (practice removed; aria-labels, options and SVG text included): no process word remains. The only hit is "labels at their original positions" in the `completion_mask_excerpt.py` code comment, which is the plain positional sense. The lab readout now says "Human reading: …". The topic text says "a human's qualitative reading", "separate human notes" and "a weak critic examined for its failures".
- Grep of the four reworded programmes, `cai_records.json`, `DATA-LICENSE.txt` and `program_outputs.json`. The remaining hits are all acceptable:
  - the domain variable `revised` (a CAI revision);
  - H4 data text quoted from the dataset ("revised to be more appropriate", "write a new response");
  - Apache licence legal wording;
  - the `torch_training.py` origin string, which the coordinator accepted as known (cannot be rerun in its stated environment).
- Reruns: I ran the five offline programmes from copies (Python 3.12 `-B`, numpy 2.4.4, `HF_*_OFFLINE=1`). Each output equals its `program_outputs.json` entry exactly. The diff against HEAD for `program_outputs.json` and `cai_records.json` contains only the reworded strings, the `fixture` → `worked_example` key and `data_sha256`.
- Data hash: SHA-256 of `cai_records.json` is `03a9a012…c13ec4dc`. It equals the lab's pinned constant (`ConstitutionalAIFlow.jsx:1165`), the audit output's `data_sha256`, and the hash the record lab displays at 390.

### Blocker 2 (clipped number fields): closed
- All 59 number inputs show their full default values at 390/32, 768/32, 1280/32 and 1280/16 (`inputclip.cjs`, value text width against the content box). The only remaining overflows are the three principle text fields, a known minor.
- Control gaps were re-measured over 125 controls (`gap.cjs`). Maxima: 768 at 390 (limit 844), 605 at 768 (limit 1024), 508 at 1280 (limit 900). No control is over the limit.

### Optional minors from round 1: verified
- Row 9 audit: it shows the draft and the revision as two whole blocks with a note. I looked at 390.
- Practice-3 order fields round to two decimals, and the lab note says so.
- Order-lab bar tracks share one start, with a common 0 mark (390 screenshot).
- The pipeline policy node reads "starts from SL-CAI". I looked at 390, and the page-level label check is clean (279 texts, minimum 13.1 px).
- `-q/p + (1-q)/(1-p)` and `p(1-p)` no longer break. The split scan finds no break inside them; its only mid-letter break at 390/32 is the known code header, and there are none at 1280/16.

### Regressions: none found
- Page scrollWidth equals the viewport at 390 and at 1280/16. The only sideways scrollers are the shared code blocks.
- All 40 select options fit.
- Label check at 390 over the changed labs (choice-mass, order-mapping, dpo-update; 995 states): 0 issues, 0 errors.
- Leak sweep over 511 lab states plus the rendered body: no practice answers. The only hits are the same coincidental numbers as in round 1.

### Ledger
All 16 raw-byte SHA-256 values in `ledger-row-proposal.json` `row.content.files` match the files on disk.

### Known items accepted by the coordinator (not blockers)
- `torch_training.py` and `transformers_critic.py` are unedited.
- The historical `scripts/verify-constitutional-ai-*.cjs` scripts (not in CI) still expect the old data hash and output text.
- The T5 prompts stay behind buttons.
- The principle text fields still hide most of their text at 390.
- Shared code blocks scroll sideways, and the code header splits `constitutional_records.py` at 390.
- Rotated SVG labels are flagged by the split checker, and SVG labels are 13–15 px.
