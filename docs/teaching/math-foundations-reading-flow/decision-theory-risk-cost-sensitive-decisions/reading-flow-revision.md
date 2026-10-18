# Decision Theory — reading-flow revision 3

Stable ID `decision-theory-risk-cost-sensitive-decisions`. Operation **improve** under the 10 October 2026 lesson-authoring skill, full delivery. Revision 3 of the delivery ledger (revision 2, the September live-exploration lesson, stays in history). Content and implementation written 18 October 2026; **independent runtime review has not happened yet.**

## Design and research

- Deep-dive research, coverage map and misconceptions: [design-r1.md](design-r1.md) §2. Concept map and reading order: §3. Foundational-visual decisions and drawing specifications: §4.
- Corrections that win over r1: [design-r2.md](design-r2.md). Independent design review with closure: [independent-design-review-r1.md](independent-design-review-r1.md) ("Closure r2", accepted).
- Numerical fixtures: [design-fixtures-r2.py](design-fixtures-r2.py) and its saved output; library probe [research/decision-sklearn-probe-r2.py](research/decision-sklearn-probe-r2.py).
- Rollback copy of the published September sources with hashes: `original/revision-published-2026-10-18/` (git-ignored, local only).

## What changed (against the published lesson)

- **Reading flow.** Root `lesson-flow`; the opening Callout, titled Investigation cards and titled Deeper cards are gone. Every figure sits before its walkthrough and carries its own caption.
- **Real drawings for the basic objects.** The two text-box "figures" are replaced. The lesson now has 26 drawings and labs: DT01 decision tree, DT01b loss grid, DT02 contribution bars, DT04 table shapes, DT05 joint-mass grid (lab L2), DT06/DT06b risk set and hull, DT07 staircase and cost (L3), DT08 fallback lines (L4), DT08b Chow bars, DT09 slot board, DT10 knapsack, DT11 coarse score, DT11b propriety curves, DT12 evidence order, DT13 test tree (L6), DT14 EVSI/EVPI curve, DT15 intervention bars, DT16 ambiguity band, DT17 loss → regret grids, DT18 risk plane (L7), DT19 utility chord (L8), DT20 Allais strips, DT21 tail fill (L9), DT22 capstone board (L10), plus DT03 risk lines (L1).
- **Labs.** Nine labs (L1–L4, L6–L10), each with one or two controls plus Reset directly under its drawing. L5 is the static DT09. No prediction gates.
- **Content added from the research pass.** The named general (Elkan) threshold with its reasonableness conditions; Chow's reject rule with the K-class never-reject bound; proper scoring (Brier and log loss, link to Entropy §7); class weights as an odds shift, in §6 after label shift; the optional scikit-learn route (≥ 1.6) with the reliability table and the well-specified control, teaching that tuning compensates for miscalibration; EVSI across priors (zero outside (1/57, 9/23), peak 49/8 at 1/8); Blackwell garbling; the KL ambiguity ball with its dual; least-favourable priors and the finite complete-class theorem in a §10 Deeper block; the vNM axioms, Savage and Allais in a §11 Deeper block; the pinball-loss bridge to quantile regression.
- **Practice.** Every task whose answer appeared on the page has new values (A, B, C, D, E, F, G, H, I, J, K, L, M, N), each recomputed.
- **Colour.** Mint and the off-palette amber, blue and green-tinted greys are gone. Action identities follow `visual-vocabulary.md`: release lavender circle, quarantine rose square, fallback coral triangle, amber outline for the selection, cyan dashed for a comparison.

### This pass (taking over the stopped author)

The stopped author had written the topic file, DecisionTheoryDrawings.jsx, the rewritten DecisionTheoryLabs.jsx, decision-theory-reading.css and the library example. All parsed and every import resolved. This pass:

- **One symbol, one meaning.** `w` had four meanings (class-weight factor, logistic coefficient, linear-programme weights, utility outcome). The class weight is now γ, the logistic coefficients β₀, β₁, and the linear-programme weights λ<sub>j</sub>, since they are mixing weights like λ in §10. `w` stays only for outcomes in §11, matching W. `k` stays the class label (§4, §5). Demand is S, so D appears only in D(Q‖P₀).
- **Phone layout defects found by looking at screenshots, now fixed:**
  - DT08: the "predict faulty" label was clipped and "predict sound" crowded the axis title.
  - DT06/DT06b: "always low" overlapped "invert signal".
  - DT18: point A collided with the y-axis title.
  - DT01b: "quarantine" was cut off.
  - DT12: the stage names overflowed their boxes.
  - DT20: the 1% labels were clipped at the right edge.
- **Checks written:** [numbers-r3.py](numbers-r3.py) and an updated [browser-check-r3.cjs](browser-check-r3.cjs). The browser check now ignores programme file names in its raw-underscore scan.

## Checks actually run (18 October 2026)

- **Programmes.** All 11 standard-library programmes re-executed under Python 3.12.8: stdout identical to the published Expected result. The scikit-learn programme re-executed under scikit-learn 1.7.2 / NumPy 2.4.4: identical apart from a trailing newline. It needs ≥ 1.6 for `FrozenEstimator`, and the 1.7.2 run satisfies that.
- **numbers-r3.py: 202 checks, 0 failures, 0 leaks.** It recomputes every number in the body and in practice solutions A–N with exact fractions (the KL ball and its dual numerically), and confirms each stated phrase occurs in the source. The leak scan searches the teaching body before §13, the drawing, lab and model sources, and every programme's code and printed output for each practice's answers and distinctive setup phrases.
- **Lab reachability, checked by reading each lab's fixed table and control range.** *Superseded: this hand check missed practice E, which lab L1 could reproduce. See the stage-5 corrections below, where the check is now done programmatically.* The original list read: no lab state reproduces a practice's inputs:
  - L1 fixes damage at 80 (practice A uses 50 and N uses 40);
  - L2 has accuracy .8 (C uses .75);
  - L3 uses demand 0/2/10 (D uses 2/6/7);
  - L4 uses costs 8/2 (B uses 6/3);
  - L6 has sensitivity .8 and false-positive rate .1 (F and G use other tests);
  - L7 uses A = (0, 6), B = (4, 0) (H uses (0, 8), (5, 0));
  - L9 uses losses 0/10/100 (I uses 0/20/50);
  - L10 uses the original six items (L and M use new items).
- **Production build** into a private `dist-decision-theory`, served on 127.0.0.1:5841. The served bundle was confirmed to contain the new text.
- **browser-check-r3.cjs at 1280, 390 and 768 px with 200% text:**
  - 26 drawings and labs per layout, 165 lab states swept per layout;
  - 0 marks outside a drawing, 0 overlapping labels, 0 console errors, 0 page overflow;
  - keyboard arrow moves the first slider;
  - 0 raw `_ ^ { }` or process wording in learner text.
- **Screenshots inspected** as contact sheets (every figure and every lab's maximum state at all three layouts), plus individual captures of DT06, DT08, DT09 in page context, DT18 and DT20. The DT09 title looked clipped only because the sticky site header covered it in the capture; a page-context capture showed it intact.
- **Cleanup.** The server is stopped and the port is free, `dist-decision-theory` is deleted, and no `__pycache__` was left under `public/`.

## Open limits and notes for the reviewer

- At 768 px with 200% text, SVG labels stay at about half the body text size. They are legible, and every value also appears in a caption or readout. This is the same recorded limit as the other accepted Mathematics lessons.
- The geometry check compares marks with the SVG box, so it cannot see a label overflowing its own rectangle (DT12) or a header covering a capture. Contact sheets were inspected for that reason.
- Three numbers coincide with body numbers for unrelated setups: practice L's 52 (an average before price) against the body's 52 (price-12 total), practice E's threshold .1875 (L1 at quarantine 15 shows 15/80), and N's threshold .2 (L1 at quarantine 16). None reproduces a practice's inputs or its answer.
- Unused legacy files, kept for the coordinator's keep/remove decision: `DecisionTheoryFigures.jsx` and `decision-theory-labs.css`. The site no longer imports them, and the old CSS still contains mint. They are still read by the revision-2 tooling `scripts/format-decision-theory-source.cjs` and `scripts/verify-decision-theory-models.mjs` (hash and parse checks), so removing them would also need those historical scripts retired. Do not run `verify-decision-theory-models.mjs` for revision 3: it checks the old lab structure.
- No screen-reader pass was done.

## Stage-5 corrections (independent-review-r3.md)

| Finding | Resolution | Check |
| --- | --- | --- |
| 1 (material): practice E was reproducible in L1 (damage 80, quarantine 15 reachable) | E now uses damage 70 and quarantine 14: threshold 14/70 = .2, score-only 10.5, group-aware (3.5 + 14)/2 = 8.75. The reviewer's suggested 60/12 was not used because its answer 7.5 coincides with two numbers already on the page (§4 plug-in 7.5, practice I's mean 7.5). | numbers-r3.py part 3 now reads every lab slider's range from the lab source, confirms each lab's fixed inputs in that source, and tests every practice against every lab of the same kind (12 pairs): 0 reproducible. A negative test with the old E (damage 80, quarantine 15) reports exactly one leak, E in L1. |
| 2: DT04 showed two cases, not three | The middle panel is now the endpoint tie: rows (0, 40) and (0, 80) are equal only at p = 0, where the strict conditions on p* fail. The generic rows are neutral strokes (solid row 1, dotted row 2), not the action hues. | Seen at 390 and 768@200%. |
| 3: practice B differs from design B″ | Recorded: B uses fallback .6 (regions .1 and .8) instead of B″'s .9 (.15 and .7), because B″'s .7 boundary repeated DT08's .7 (non-blocking note at design closure). L4 cannot reproduce B (costs 8 and 2). | numbers-r3.py (B); reachability check. |
| 4: "save as decision_example.py" disagreed with Download | The run instruction now says copy or download a block and run the saved file with python; no file name is promised. | Text check. |
| 5: Y used before prose; S reused as a label; DT16 "p₀" | §1 defines "written Y = 0 or Y = 1"; §4 says "1 − P(label = k)"; DT16 labels "P₀: .08" as in the prose. | Rendered text scan. |
| 6: colour roles | DT15: only G₂'s net (the selected group) is amber; G₁'s is text colour. DT11's caption states that each bar's hue is the group-aware action (lavender release, rose quarantine). DT18: A circle, B square, C diamond. DT04 generic rows no longer use action hues. | Seen at 390 and 768@200%. |
| 7: DT05 right-hand column unlabelled | Header "error area / π(θ)R(θ, δ)" above the column; the shortened main header is "width = P(X \| θ), height = π(θ)". The optional rescaled strip was not added: the row widths already carry R(θ, δ). | Sweep (an early two-line header collided on phone and was respaced). |
| 8: small labels | DT01: "information x" above its edge. DT06/DT06b: "always / high" on two lines with a leader to its point, clear of the hull edge and of "follow signal". DT14: ticks labelled 1/8 and 9/23; 1/57 marked with a dotted guide and a label above the curves. L1: "release 80p" above-left of its own line. L4 at fallback 0: "use the fallback everywhere; it ties with predict sound at p = 0 and with predict faulty at p = 1". | Seen at 390 and 768@200%; sweep. |
| 9: dangling phrase in practice L | "…picks item 4; the test's gross value is 64 − 52 = 12." | numbers-r3.py (L gross 12). |
| 10: SVG labels at 768@200% | Not changed. SVG text is sized in viewBox units and the drawings already scale to the wider column; enlarging labels with the root font would roughly double them again and overlap most drawings, so each figure would need relayout. Every value remains in a caption or readout. Recorded as the module's existing limit. | — |
