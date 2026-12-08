# SimPO (Simple Preference Optimization) — skill-conformance review

Reviewed: 2026-12-06, source as of commit 472a8301 plus working tree (topic `src/learn/data/topics/simpo.jsx`, `src/learn/components/lesson-labs/SimPOFlow.jsx`, `simpo-flow.css`, `src/learn/data/simpo-models.js` unchanged since f5f36926). Rendered on http://localhost:4797 (build dist-review163) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at 16 px. All 27 figures (D01–D27) are `figure` elements with their controls inside; every control and select option was operated. Ledger record `docs/teaching/llm-architecture-training/simpo-simple-preference-optimization/delivery.md`. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED. The comparison → policy-only scoring → causal gather and masks → sum vs mean → probability tree → margin loss and units → token credit → mean ranking vs sampling → non-complementary links → shared-mass drift and auxiliary NLL → scratch ablation → native CPOTrainer → held-out and generation evidence → conflicting labels and objective coordinates sequence is complete, correct and carefully scoped; defects are practice leaks, wide tables/equations, control placement and two core pictures that are formatted text.

## Material findings

1. [D] Five practices are answered on the page.
   - 15 (q = .75, β 2, γ .5; optimum, smoothing, γ = 0, endpoints): identical to §11's worked example (`simpo.jsx:741–746`: d ≈ .698124 and .799306, "At gamma zero they coincide", the q = 1 infimum) and to D25's default state, which prints both optima.
   - 8 (gap .4, β 2, γ .6): D14 at "Gap d" 0.4, "Gamma" 0.6 prints "2d − γ = 0.2 … sigmoid = 0.5498", "−2d − γ = −1.4 … sigmoid = 0.1978", "Sum = 0.7477" and "These are training links, not two measured human-choice probabilities" (checked in the browser).
   - 6 (ratio .25, β 4; halve β): D21 at β 4, ratio .25 prints `simpo_gamma=1` and "TRL receives γ = βδ = 1"; at β 2 it prints 0.5.
   - 12 (repair a plain SimPO config): §9 `:591–596` lists the exact repaired configuration (`loss_type="simpo"`, `beta=2`, `simpo_gamma=.4`, `cpo_alpha=0`, `alpha=0`, `label_smoothing=0`) and D21 prints it as code; `:567–571` gives the BOS/EOS and whole-pair filter checks.
   - 14 (online-reference DPO, cached DPO, SimPO): §10 `:685–697` answers it sentence for sentence, and D24's select is exactly these three implementations.
   (10 is close: §7 `:418–420` states that token-mean and response-mean NLL weight responses differently and that native CPO uses the token mean; the numbers are new.)
   Fix: 15 — q = .6, β 3, γ .9 (outside D25's fixed β 2); 8 — β ≠ 2 (D14 fixes β 2), e.g. β 3, gap .25, γ .45; 6 — a recipe in the original "gamma_beta_ratio" units with β 2.5 and ratio .3, asking for the TRL value after a change to β 1.5 (D21 steps β by .25 but the question then requires the learner to choose which quantity to hold); 12 — a config that sets `loss_type="sigmoid"` with `simpo_gamma` and asks what objective actually runs; 14 — a case with a shared-base LoRA reference where the "reference" is the adapter-disabled policy, which the page does not cover.

2. [E] Wide tables and equations scroll at every width with the 32 px font. D03's 13-column logits table is 1,541 px and opens scrolled so columns 0–1 are cut mid-number ("1.04" shows as ".04"; `logit-table-cut-1280.png`); D06/D13's leaf table (877 px) hides the exp(mean) column — the geometric means .6325/.6463 that the paragraph below compares; D20's native position table is 8,180 px (4,089 px even at 16 px); D18's outcomes table 1,020 px and D21's field table 1,010 px also scroll at 1280. Eleven display equations scroll at 1280 (977–1,644 px; two still scroll at 16 px) because each is written as one long line. At 390, 23 regions scroll. Fix: let the logits and leaf tables wrap into column groups or transpose them (one row per vocabulary ID / per leaf); draw the native mask as a fitted grid like the SFT capstone; break every multi-part equation with `aligned` / line breaks at the commas (as DPO does).

3. [E] Controls far from what they change. Controls sit after each figure's drawings and tables. Measured after operating each control, to the nearest edge of every changed element: at 1280 24 controls in 14 figures are more than a screen (900 px) away; at 768 22 in 12 figures; at 390 33 in 21 figures. Worst at 1280: D23 "Held-out prompt" 2,969 px from the generated record it replaces; D19 "Actual record" 2,424 px; D22 "Length stratum" 1,901 px; D04 "Response mask" 1,891 px from the token strip; D23 "Saved weights" 1,872 px; D04 "Padding token convention" 1,710 px; D18 "Measured quantity" 1,690 px; D22 "Checkpoint" 1,667 px. At 390 the worst is 5,306 px (D23). Fix: put each control row immediately under the drawing it changes; in D22/D23 put the selectors above the per-pair record and move the long all-pair tables after them.

## Diagram and illustration gaps

The lesson has real drawings for the causal gather (D03 table), masks (D04), rulers (D07), the loss/derivative curves (D09), the margin units (D10), the gradient plane (D16), the scratch outcomes (D18) and the measured scatter (D22). Material gaps:
1. The complete probability tree (D06, reused in D13) — currently three bordered text columns with glyph arrows ("↓ EOS · p = 1", "↳ B1 · p = 0.9") over a table (`probability-tree-text-1280.png`). This is the figure that carries the section's key claim (mean ranking prefers B1 although A is sampled more often). Proposed drawing: a real tree with a root node, edges labelled with transition probabilities whose thickness is proportional to probability, the forced EOS edges drawn dashed with "p = 1, still a target", leaf nodes labelled with mass, target count L and geometric mean, and the sum-winner and mean-winner leaves outlined (white) — the rank select should move that outline instead of only changing one word in the table label.
2. The policy-only versus reference computation (D02 "Both candidates share policy weights") follows DPO's pattern of sentence rows under empty weight grids. Proposed drawing: A and B token strips entering one policy block, each strip's per-token log-probabilities averaged into u⁺ and u⁻ (division by L drawn on each path), then βd − γ and the loss; a greyed, crossed-out reference block on the DPO side for contrast.

## Minor findings

1. [E] Words run together where `<Code>` follows a line break without a space: "beta=2 andsimpo_gamma=.4" (`simpo.jsx:592–593`), "installpython -m pip …" (`:268–269`), "Runpython -B simpo_algebra.py" (`:270–271`), "probability_treeenumerates" (`:279–280`), "Eachcontinuation" (`:494–495`), "fit.python -B simpo_study.py" (`:704–705`), and the same pattern at `:325–327` and `:471–473`. Add `{' '}` before each.
2. [E] D06's "Rank complete leaves by" select changes only one word of the table label ("sum ranks A first" → "mean ranks B1 first"); D10's "Quantity held fixed" select shows no difference at the default β = 2; D13's "Simulation seed" does nothing in "Exact probabilities" mode; D24's "Cached pair count" does nothing unless "DPO: cached reference" is selected. Disable or hide controls that cannot act in the current state, and make the D06 ranking visible in the drawing.
3. [E] D24 formats counts with the browser locale ("1,07,712", "2,15,424" under an en-IN locale) while the prose uses international grouping; pass an explicit locale.
4. [B] The practice section has no `lesson-ending--practice` wrapper and the ending heading is numbered "15" after section 12 (the shared further-learning and references headings take 13–14 implicitly); check the numbering against the reader's section index.

## Verified clean

- Numbers recomputed (Python -B): softplus(−.2) = .598139 and slope −.900332 at d = .3; √.4 = .6325, ∛.27 = .6463; drift −2σ(.4) = −1.197375, θ .119738, probabilities [.211650, .166578, .621772], KL .175947; auxiliary steps (.096404, .01) and (−.113596, .1); conflicting-label optimum .698124 and smoothing .799306; practices 3, 5 (.854355, −1.723328), 8, 9 ([.311305, .278887, .409808]) and 10 correct.
- Programs run offline: `simpo_algebra.py` (69 checks), `response_scores.py` (13 checks; sums −4.165702 / −10.830213) and `objective_geometry.py` reproduce the prose values. `scratch_simpo.py`, `trl_simpo.py`, `simpo_study.py` were not rerun (fits); stated outcomes match the bundled results files as quoted.
- Practices 1, 2, 3, 4, 5, 7, 9, 11, 13, 16 require transfer; D08/D14/D25 fix β = 2 and D15 fixes the 10θ coupling, so 5 and 9 are unreachable.
- Rendering: no raw TeX/`_`/`^` in learner prose (underscores appear only in code identifiers), no literal undefined/null/NaN, no console errors, no SVG label overlaps or strokes through labels over every lab state at 1280, no page overflow at any width; `find-jsx-comma-text.mjs` clean; CSS braces balanced (89/89); 16 px pass styled.
- Colour: A amber, B violet, C cyan hold from D01 through the tree, ranking and drift figures.

## Corrections

Targeted fix, 2026-12-06. Files changed: `src/learn/data/topics/simpo.jsx`, `src/learn/components/lesson-labs/SimPOFlow.jsx`, `src/learn/components/lesson-labs/simpo-flow.css` (no shared component, data or programme file touched; `SimPOFlow.jsx` has no other importer). Built to `dist-fix-llm14`, served on 7136, checked in Edge with a real 32 px default font at 390, 768 and 1280. Evidence and tools: `scratchpad/fix-llm14/` (`ctrl-*.json`, `checks.log`, `leak.json`, `calc.py`, `shots/`).

### Material 1: practices answered on the page
All new numbers recomputed in `calc.py` (Python -B).
- 6: a recipe for the authors' trainer with beta 8 and ratio .3; TRL gamma 2.4; beta 5 holding the ratio gives gamma 1.5 (gap .3), holding gamma gives gap .48; passing .3 as gamma at beta 8 asks for .0375. D10 and D21 cap beta at 4, so neither can show this setup.
- 8: a dashboard case with gap .8, beta 3, gamma .5 (logits 1.9 / −2.9, values .869892 / .052154, sum .922045, shortfall .077955), plus gamma 1 (.802184 / .032295, shortfall .165521). D14 fixes beta 2 and caps 2d at 2, so the scaled gap 2.4 is unreachable.
- 12: now asks what a mis-set config actually trains: beta 6, intended gap .25, simpo_gamma=.25, label_smoothing=.1, cpo_alpha left at default. Answer: gap only .041667; gamma should be 1.5; default cpo_alpha adds chosen NLL; smoothing gives fixed-orientation smoothing with optimum (1.5 + log 9)/6 = .616204. The §9 repaired config is no longer the answer (different beta, gamma and the smoothing twist). Note: D21 can print `simpo_gamma=1.5` (with beta 2, ratio .75); that is a coincidence of one number, not the setup.
- 14: shared-base LoRA reference (adapter-disabled model), 1.2-billion-parameter base at 2 bytes, 6 million adapter parameters, 2.5 million pairs: separate copy 2.4 billion bytes and two reference forwards per pair; adapter-disabled reference no weight bytes but two forwards; float32 cache 20 million bytes and no forwards during training; SimPO none; validity only while the adapters start as an exact no-op and the base stays frozen. The page does not cover adapter references; D24's pair count stops at 1,000,000.
- 15: three of five annotators (q = .6), beta 3, gamma .9: repeated-record optimum .228597 (below the desired gap .3), smoothing optimum .435155, and the smoothing value that would match is ε = .553349 > .5. D25 fixes beta 2.
- Leak check (`tools/leakcheck.cjs`): 923 lab states (every select combination in every figure; number fields at min, max, default, 1/4, 1/2, 3/4) plus the body text, searched for the setup and answer strings of practices 6, 8, 12, 14 and 15. Hits are coincidences only: D08/D14 states printing z = −2.4, D22 row changes −0.0323, −0.4352, −0.2286, and the D21 line above. The body, captions and programmes contain none of the new setups. Practices 1–5, 7, 9–11, 13 and 16 were re-read against the changed labs: no lab state reaches them (the reviewer's verified-clean list stands).

### Material 2: wide tables and equations
- D03 logits: the 13-column grid is now four labelled columns, one per predictor position, each listing vocabulary ID and logit; the selected position is highlighted and the gathered target outlined. At narrow widths only the selected column is shown, with a note saying so.
- D06/D13 leaf table: transposed (one column per leaf, rows mass, L, sum, mean, exp(mean)); exp(mean) is visible at every width (cards at 390). The drawn tree also shows mass, L and g = exp(mean) in each leaf.
- D20 native table: replaced by a fitted grid of squares (prompt / response target / padding, selected target outlined) that wraps to the column, plus a readout of the selected position; the full ID/attention/label list and the response-target ID chips are kept in two disclosures.
- All topic tables now wrap their cells; tables that cannot fit a 390 column become labelled row cards (D06/D13 leaf table, D16, D18, D21, D22 and the body's outcome table, which previously used the shared LessonTable and overflowed at 1280). D04 and D24 stay tables at every width with a smaller font.
- All eleven multi-part display equations are split into lines (`gathered`/`aligned`, String.raw TeX). Measured: no display equation scrolls at 768 or 1280; at 390 all twelve still scroll inside their own math box (the shared MathBlock follow-up). `ctl2.mjs`: no hits for this topic.
- `textclip.cjs`: 0 clipped words at 768 and 1280; at 390 only the visually hidden headers of card-mode tables are reported. Page width equals the viewport at 390 and 1280.

### Material 3: control distance
Every figure now reads drawing → controls → readout → tables, with long record figures putting the selector first (D19, D23). Records show a 60–100 character excerpt with a "Show all" button beside the text; D23's per-sample token IDs and its supplied comparison are in disclosures that render only when opened; two-panel comparisons stay side by side at narrow widths (D11, D14, D15, D19, D23). Figure-level container breakpoints moved from 38rem to 18em so 768 and 1280 keep two columns and compact control rows. Results of `ctrlgap2.cjs` (every control operated, gap to the nearest edge of every changed element):
- 1280: 72 controls, none beyond one screen (largest gap 858 px, D18 "Measured quantity"; review: 24 controls in 14 figures, worst 2,969).
- 768: 72 controls, none beyond one screen (largest 866 px, D19 "Actual record"; review: 22 in 12 figures).
- 390: 75 controls (including the three "Show all rows" buttons), none beyond 844 px (largest 836 px, D20 "Saved pair"; review: 33 in 21 figures, worst 5,306).

### Diagram gaps
1. Probability tree (D06, reused in D13): a real SVG tree — prompt root, edges whose width follows the transition probability and labelled 0.4/0.3/0.3/0.9/0.1, dashed forced EOS edges labelled EOS (key: "p = 1, still a target"), leaf boxes with mass, L and g = exp(mean), and a white outline on the ranked-first leaf. D06's rank select now moves that outline (A for sum, B1 for mean); D13 outlines B1, tags A "largest mass" and adds a "draws N" line to each leaf in simulation mode.
2. Policy-only computation (D02): an SVG with A and B token strips entering one trainable policy block, per-token log-probability squares, Σ ÷ L₊ and Σ ÷ L₋ brackets into u⁺ and u⁻, then z = βd − γ (d = u⁺ − u⁻) and the loss; the frozen reference block is greyed and crossed out ("DPO only: not computed"). Sub/superscripts are real tspans.

### Minor findings
1. Run-ons fixed with `{' '}` at all JSX line breaks between a word and an inline element (`runons.py`): "and simpo_gamma", "install python …", "Run python …", "probability_tree enumerates", "Each continuation", "fit. python …", ".json. pack", "response_scores aligns", "Each Block", "in a fresh", "generate samples" and "explanation uses".
2. D06 ranking is now visible in the drawing (outline moves). D10's "Quantity held fixed" is disabled at β = 2 with the note "At β = 2 both choices give γ = 0.4; change β first" (beta now comes first). D13's seed field is disabled outside simulated draws, D24's cached pair count outside cached-reference DPO, each with a note.
3. D24 formats with `toLocaleString('en-US')` (107,712, 215,424).
4. The practice section is wrapped in `section.lesson-ending.lesson-ending--practice[data-lesson-ending=practice]`. The closing heading stays "15. What you can now do": it is the fifteenth H2 after the unnumbered Further learning and Technical references headings, and its anchor is unchanged.

### Other changes and removals
- Learner wording: "possibility witness" → "This example shows a possibility" (§7 and practice 9); "Exact program fixture" → "Exact program example" (D03); D05 control "Token contribution fixture" → "Token contributions"; D23 "All 16 declared … retained … native-fixture" → "The page keeps all 16 before/after samples … from a tiny model". The code identifier `fixture` in §8 and the subject word "supplied" (dataset labels) are unchanged.
- Removed on purpose: D02's schematic weight grids and glyph arrows (replaced by the drawing; its caption keeps "two more scores per pair, with no reference gradient"); D19's decorative fork glyphs; D03's separate arrow line (its text is in the readout). Nothing else removed; the body prose is unchanged apart from practices 6, 8, 12, 14, 15, the equations, run-ons and the two wording fixes above.
- Programmes, results files and data were not touched or rerun.

### Still open
- The shared RemoteCodeBlock download link breaks inside "objective_geometry.py" at 390 (no break points in that shared component).
- Display equations still scroll inside their own math box at 390/32 px (12 of 12); none scroll at 768 or 1280. This is the shared MathBlock follow-up.
- `textclip.cjs` at 390 reports only the visually hidden table headers of card-mode tables (45 words, all TH); no visible text is clipped. Page width equals the viewport at 390, 768 and 1280 (the 774 reading at 768 is the shared layout, unchanged).
- D23's dataset chosen/rejected continuations and per-sample token IDs, and D20's full position list and target ID chips, are in disclosures; when a reader opens them they can sit more than one screen from the selectors at 390.
- Not rerun: programmes and result files are unchanged, so no shown output changed.
- Other checks on the final build: labelcheck (every lab state) 0 issues at 390 and 1280; smallest drawing label 12.3 px at 390 (tree "prompt"), no text under 12 px in any figure at 390, 768 or 1280; no console or page errors; `find-jsx-comma-text.mjs` and `ctl2.mjs` clean for this topic; CSS braces 157/157.

### Follow-up round (coordinator request, 2026-12-06)
1. The five controls that were over the limit at 390 (D16 "Chosen NLL weight λ", D18 "Measured quantity" and "Exact table for", D22 "Length stratum" and "Exact pair") are now closed. The topic table takes an optional set of rows to keep when it turns into cards (only at narrow widths). The other rows are hidden at that width, with a note naming them ("The preference row, which λ does not change, is hidden at this width", "Updates 0 to 30 are hidden at this width", "The two sum rows are hidden at this width") and a "Show all rows" button above the cards. No table content is removed: wider screens show every row, and the button reveals them at 390. D16 also puts its changing step line directly under the control and moves the static denominator sentence to the end. D18's metric sentence ("These objectives differ…" / "One declared seed…") is now a note under the "Measured quantity" select, and its table label no longer repeats the metric title.
2. Process words (fix-brief note): every learner-facing "supplied", "original", "new" (in the process sense), "retained", "freeze" and "conservation" in the topic file and lab component was replaced. Examples: "given label/response/token/target/path", "dataset preference label", "the SimPO paper", "authors' implementation", "source row IDs", "pinned TRL 1.14.2 environment", "included study protocol", "Keep tokenizer … fixed", "fresh y1/y2", "Dataset chosen/rejected continuation". The programme title is now "Complete study protocol, stage runner and exact-result checks". Kept: the code identifier `fixture` (a function in `scratch_simpo.py`), and JavaScript `new` in code. The downloadable bundle README (`public/learn/examples/simpo/README.md`) still says "supplied", "original", "freeze" and "new". It is pinned by hash in `download-manifest.json` and packed in `simpo-programs.zip`, so changing it means rebuilding the bundle with the topic's `build-download.py`. That was not done here; see Still open.
3. Mid-token splits (`tools/wordbreak.cjs`, all disclosures opened): at 390/32 px D11's "Coefficient sum" (now "Sum = …") and D21's "label_smoothing" card value (now breaks after "_") are fixed. At 768/32 px and at 1280/16 px there are 0 splits. One split remains at 390, inside the shared RemoteCodeBlock's "Download objective_geometry.py" link, whose file name has no break points (shared component; follow-up).

### Final measurements (rebuilt dist-fix-llm14, port 7136, 32 px default font)
- `ctrlgap2.cjs`: no control beyond one screen at 390 (max 836), 768 (max 866) or 1280 (max 858); no page errors.
- `labelcheck16.cjs` over every lab state: 0 issues at 390 and 1280. `textclip.cjs`: 0 clipped words at 1280; at 390 only the 45 visually hidden headers of card-mode tables (all TH, no visible text). Page width equals the viewport at 390 and 1280.
- `wordbreak.cjs`: 0 mid-word splits at 768/32 px and 1280/16 px; 1 at 390/32 px, in the shared RemoteCodeBlock download link (see Still open).
- `leakcheck.cjs` (923 states): only the coincidences listed under Material 1.

### Bundle README (coordinator request, 2026-12-06)
`public/learn/examples/simpo/README.md` is reworded in plain learner terms. "supplied", "original", "frozen/freeze" (except the CLI option `--freeze`), "new" and the author note about "source-controlled teaching downloads" are gone; the commands are unchanged apart from example output names (`my-study-protocol.json`, `my-changed-observations`). The topic's `build-download.py` cannot be rerun here (it needs the original study receipts under `scratch/simpo-research/study/`, which are absent, and it would rewrite result and provenance files). Its archive step was reproduced instead (`scratchpad/fix-llm14/rezip.py`): same 25 members in the same order, fixed timestamp 2026-10-08 00:00, deflate. Run on the unchanged sources it reproduced the served `simpo-programs.zip` byte for byte (sha256 867900400e…). After the README edit only the README entry of `download-manifest.json` changed (010745381f… → c350e11ac7…, CRLF line endings kept as the build script writes them) and the zip was rebuilt (now 387c61231b…). Every zip member equals its served file and every manifest hash matches. No programme, data or result file changed, and the README is not among the study protocol's pinned inputs. The old README and zip hashes remain only in historical delivery records under `docs/teaching/llm-architecture-training/simpo-simple-preference-optimization/` and in the ledger's revision-1 row; no live check or page pins them. Ledger proposal hashes refreshed.

## Closure (round 1, 2026-12-07)

Independent closure reviewer. Server http://localhost:4798 (dist-review176, build start 00:21:55 on 2026-12-07). All topic sources are older than the build start: `simpo.jsx` 2026-12-06 20:29, `SimPOFlow.jsx` 21:20, `simpo-flow.css` 20:02, `simpo-models.js` 2026-10-08, bundle README/manifest/zip 21:49–21:50. Edge with a real 32 px default font at 390, 768 and 1280, plus 1280 at 16 px. Evidence: `scratchpad/closure/simpo176/` (`checks.log`, `ctrl-*.json`, `leak.json`, `selects.json`, `calc.py`, `zipcheck.py`, `run/`, `shots/`, `shots16/`, `tools/`).

**Verdict: not closed. Three small blocking items remain (all one-line fixes).**

### Blocking
1. Run-ons still render (review minor 1 was reported fixed, but these remain; checked in the page's innerText): "Runpython -B simpo_algebra.py" (`simpo.jsx:270–271`), "alpha=0 andlabel_smoothing=0 explicitly" (`:593–594`) and "around that stream;TinyLM adds positions" (`:472–473`). Fix: add `{' '}` at each of these line breaks.
2. Process word in §9: "the download records both package versions and the actual inspected source hashes" (`simpo.jsx:596`). Fix: for example, "the download stores both package versions and the hashes of the TRL source files it was checked against".
3. Mid-word splits in card-mode table labels at 390/32 px, in `td::before` labels that `wordbreak.cjs` cannot see: D16 shows "Contributi / on" (177 px word in a 156 px label column) and the body outcomes table shows "Continuati / on" (180 in 166). Fix: give the card label column room for its longest word (for example `grid-template-columns: max-content minmax(0, 1fr)`) or use shorter labels.

### Verified
- **Practices.** Every answer was recomputed (`calc.py`, Python -B): 3, 4, 5 (.854355, −1.723328), 6 (2.4, 1.5, .48, .0375), 7, 8 (.869892/.052154/.922045/.077955; with γ = 1, .802184/.032295/.165521), 9, 10, 12 (.041667, 1.5, (1.5 + log 9)/6 = .616204), 14 (2.4e9 bytes, 2e7 bytes), 15 (.228597, .435155, ε = .553349), and §11 (.698124, .799306). All are correct.
  - Practice 12 matches TRL's smoothing form ((1 − ε)·softplus(−z) + ε·softplus(z), z = βd − γ) and §11's d_S* with q = 1 − ε. Its setup (β 6, ε .1) cannot be reached in D25, which fixes β at 2. D21 only says smoothing "changes the link objective". Practice 12 asks the learner to carry §11 over to a new setup; it does not leak.
- **Leak check.** `leakcheck.cjs` covered 923 lab states plus the body, with needles extended to practices 2, 3, 5, 9 and 10. Hits are coincidences only:
  - D08/D14 print z = −2.4.
  - D08 at β 2, d .35, γ 1 prints z = −0.3 and softplus 0.8544. That is the same function value as practice 5 under a different setup; the derivative and the desired gap differ.
  - D08 prints derivative −1.0997 (= −2σ(.2), as in practice 9) as a plain β = 2 derivative.
  - D21 prints `simpo_gamma=1.5` (the coincidence the fixer reported).
  - D22 shows row changes −0.0323, −0.4352 and −0.2286.
- **Control distance** (`ctrlgap2.cjs`, every control operated): maximum gap 836 px at 390 (75 controls), 866 at 768 and 858 at 1280; no page errors.
  - The three "Show all rows" buttons are 26, 788 and 500 px from what they reveal.
  - After expanding, every select is within one screen of the nearest edge of its table: D16 445; D18 557 and 314; D22 623, 495 and 367.
  - The expanded cards and notes read correctly (screenshots `D16/D18/D22-390-b.png`).
- **D03 at 390.** Only the selected column shows for each of positions 0–3, the narrow note is displayed, and the gathered target is outlined (`D03-390-p0..p3.png`).
- **Rendering.**
  - `labelcheck16` over every lab state: 0 issues at 390 and 1280.
  - Smallest drawing label 12.3 px at 390.
  - `textclip`: 0 clipped words at 1280; at 390 only the visually hidden card-mode headers.
  - `hscroll`: page width equals the viewport at 390 and 1280. At 768 it is 774, the shared layout.
  - The only horizontally scrolling regions are display equations inside their math box at 390 and 768, the known MathBlock follow-up.
  - `wordbreak`: 0 at 768/32 px and 1280/16 px; at 390 only the shared RemoteCodeBlock link.
- **Selects.** `selects.cjs` flags 15 options at 390 and 101 at 768/1280, but these are false positives from the script's arrow allowance:
  - At 768/1280 the selects size to their widest option.
  - At 390 the longest options (D09 "Add distinct hinge loss", D24 "DPO: cached reference" and others) were set and looked at; the text fits before the arrow (`sel-*-390.png`).
- **Other checks.**
  - `find-jsx-comma-text.mjs` is clean.
  - CSS braces balance: `simpo-flow.css` 161/161, `lesson-flow.css` 31/31.
  - The 1280/16 px pass is styled (tree, tables, D24).
  - No console errors.
  - The D02 and D06 drawings were looked at; the D06 outline moves with the rank select.
- **Programmes rerun offline.** `simpo_algebra.py` and `objective_geometry.py` reproduce their results files byte for byte. `response_scores.py` differs only below 1e-9 (local torch 2.6 against the stated 2.14). The fitting programmes were not rerun.
- **Bundle** (`zipcheck.py` against the served files on 4798):
  - The served zip equals both the public and the dist copy, sha256 387c61231b…, and `testzip` passes.
  - It has 25 members, in manifest order followed by the manifest, each dated 2026-10-08 00:00 and deflated.
  - Every member equals its served file and the public file, and every manifest hash matches. The README hash is c350e11ac7….
  - `rezip.py` mirrors `build-download.py`'s archive step: same ZipInfo date, compression and member order, and the manifest is written with CRLF as `write_text` produces on Windows.
- **README.** The reworded text is plain. The only process-like words left are the CLI option `--freeze` and the hashed file name `study-protocol-freeze.json`.
- **Ledger proposal.** 295 raw-byte SHA-256 entries were recomputed. Every current-revision entry matches. The 11 mismatches are all in `previousRevisions[0]` (old README, manifest, zip, topic files and `tiny_causal_lm.py`), which is expected for a historical row.

### Minor (do not block)
- Shared components:
  - The RemoteCodeBlock link "objective_geometry.py" breaks mid-name at 390.
  - MathBlock equations scroll inside their own box at 390, and S(d) also at 768.
  - D20/D23 disclosures can open more than a screen from their selectors.
- With "Show all rows" expanded at 390, individual changed rows sit far below the selects: D18 "Measured quantity" 1,730 px, D22 "Length stratum" 1,298 px, D16 λ 958 px. The table's nearest edge is within the limit, and the reader asked for the expansion.
- D16 at 390 hides the preference row by default. That row is the only colour key for one of the three drawn vectors (the note says it is hidden).
- D21 at 768 renders its configuration `pre` at a very small size.

## Coordinator fixes after closure round 1 (2026-12-07)

1. Run-ons: added `{' '}` after "Run" (§ setup), "around that stream;" and "`alpha=0` and". A line-pair scan of `simpo.jsx` and `SimPOFlow.jsx` for text followed by an inline element across a line break found no other cases (the remaining link lines already carry `{' '}`).
2. Process word at `simpo.jsx:596`: now "so the download stores both package versions and the hashes of the TRL source files it was checked against."
3. Card labels: in `simpo-flow.css` both card grids (`.simpo-table-narrow td`, `.simpo-table-wide td`) now use `grid-template-columns: minmax(min-content, 1fr) minmax(0, 1fr)`, so the label column is never narrower than its longest word.

## Closure recheck (round 2, 2026-12-07)

Scope: the three round-1 blockers and regressions only. Server http://localhost:4796 (dist-review177, build start 00:56:50). Source files: `simpo.jsx` and `simpo-flow.css` saved at 00:56:15, `SimPOFlow.jsx` unchanged since 2026-12-06; all are older than the build. Edge with a real 32 px default font at 390. Evidence: `scratchpad/closure/simpo176/r2/` (`r2.log`, `cellsplit.log`, screenshots) and `tools/r2-*.cjs`.

**Verdict: one regression blocks.**

### Round-1 blockers
1. **Run-ons: closed.** The rendered text no longer contains "Runpython", "andlabel_smoothing" or "stream;TinyLM". The source line-pair scan finds no new cases.
2. **"inspected": closed.** The word is gone from the page and the source. The new wording, "the download stores both package versions and the hashes of the TRL source files it was checked against", is plain.
3. **Card labels: closed for the labels.** At 390 no card label splits: "Contribution" (D16) and "Continuation" (body outcomes table) stay whole, along with all 21 card labels. No card cell overflows its table, and the page width is 390.

### Regression (blocking)
- **D16 at 390, after "Show all rows":** the value cell of the preference row breaks inside the word, as "Preferenc / e gradient" (`r2/D16-390-b.png`). The new `minmax(min-content, 1fr)` label column leaves the value column narrower than "Preference" in its bold identity style.
  - `r2-cellsplit.cjs` covers every text word in every visible table cell, with all "Show all rows" buttons opened. This is the only mid-word split it finds. D21's "Chosen- / token" breaks at its hyphen, which is acceptable.
  - The row is hidden by default at 390, so the default view does not show it.
  - Fix: let the value column keep its longest word too, for example `minmax(min-content, 1fr) minmax(min-content, 1fr)` with a smaller gap. Alternatively shorten D16's first header (for example "Vector") or give the D16 card a smaller font. Then confirm that no card overflows at 390.

### Regressions checked, none found
- At 390: `wordbreak.cjs` finds only the shared RemoteCodeBlock link.
- `textclip.cjs` reports only the 45 visually hidden card headers, and `hscroll.cjs` shows the same items as round 1: the hidden headers and the MathBlock equations.
- Show-all-rows gaps are unchanged: D16 26/445, D18 557/314, D22 623/495/367.
- D03 still shows a single column at each of positions 0–3.
- No console errors; CSS braces 161/161.

### Ledger
- All 295 hashes in `ledger-row-proposal.json` were recomputed against the current files.
- Current-revision mismatches: only `simpo.jsx` and `simpo-flow.css`, which the coordinator's integrate step rehashes. Every other current file matches.
- `previousRevisions` mismatches are historical and expected.

## Coordinator fix after closure recheck round 2 (2026-12-07)

D16's table header "Contribution" is now "Vector" (`SimPOFlow.jsx`), so the card label column is narrower and the value column keeps "Preference gradient" whole at 390 after "Show all rows".
Both card grids in `simpo-flow.css` now use `grid-template-columns: minmax(min-content, 40%) minmax(0, 1fr)`: the label column is at most 40% of the card unless its longest word needs more, so the value column keeps at least the remaining width.

## Closure recheck (round 3, 2026-12-07)

Scope: the round-2 D16 split and regressions only. Server http://localhost:4795 (dist-review178, build start 01:10:02). Source files: `SimPOFlow.jsx` saved 01:08:42, `simpo-flow.css` 01:09:06, `simpo.jsx` 00:56:15; all are older than the build. Edge with a real 32 px default font. Evidence: `scratchpad/closure/simpo176/r3/r3.log` and `tools/r3-*.cjs`.

**Verdict: ACCEPT.**

- **D16 split: closed.** `r3-cellsplit.cjs` checks every word in every visible table cell with every "Show all rows" opened.
  - At 390 the only wrapped word is D21's "Chosen-token", which breaks at its hyphen.
  - "Preference gradient" now stays whole.
  - At 768 and 1280 no table is in card mode, and no word splits.
- **Card labels:** no label word splits at 390, and all 21 labels stay whole, including the new "Vector" and "Continuation". No card cell or child overflows its table.
- **Page width:** 390 at 390, 1280 at 1280. At 768 it is 774, the shared layout, unchanged.
- **Regressions:** none.
  - `wordbreak.cjs` at 390 finds only the shared RemoteCodeBlock link.
  - `textclip.cjs` reports only the 45 visually hidden card headers.
  - `hscroll.cjs` shows the same items as earlier rounds: the hidden headers and the MathBlock equations.
  - D06 and D16 screenshots at 390 look right.
  - No console errors; CSS braces 161/161.
- **Ledger:** all 295 hashes were recomputed. Current-revision mismatches are only `SimPOFlow.jsx`, `simpo.jsx` and `simpo-flow.css`, which the integrate step rehashes. Every other file matches.
- **Minors** remain as listed in round 1 and do not block: the shared RemoteCodeBlock and MathBlock items, the disclosure distance, row distances in the expanded "Show all rows" state, and D21's small configuration text at 768.
