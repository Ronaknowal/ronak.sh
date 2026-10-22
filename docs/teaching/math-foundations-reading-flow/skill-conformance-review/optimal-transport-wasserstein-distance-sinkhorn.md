# Optimal Transport (Wasserstein Distance, Sinkhorn) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (narrow: practice answers reachable in labs; the drawings are among the strongest in the module)

**Evidence.**
- Production build at http://localhost:4795/learn/topic/optimal-transport-wasserstein-distance-sinkhorn.
- All 68 figures captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Contact sheets are `sd-01…06.png`. Phone and zoomed views are in `mix.png`.
- Rendered text is in `text.txt`, geometry in `capture.json`.
- No console errors. No page-level overflow. No `<del>`.
- The TeX hits in the automated scan are KaTeX MathML annotations, not visible text: `text.txt` contains no backslashes.
- The entropic 2×2 optimum was recomputed with `python -B ot/chk.py`.
- All files are in the scratch folder `conformance/batch06/optimal-transport-wasserstein-distance-sinkhorn/`. Source: `src/learn/components/lesson-labs/Transport*.jsx` and `src/learn/data/transport-extension-models.js`.

## Material findings
1. **[D] Practice answers can be produced in the labs.**
   - **Practice 10 (unequal-weight barycentre) is the F56 "Unequal weights" preset.** The task: A at 0,2 with weights (.25,.75), B at 1,5 with (.5,.5), λ=.25.
     - The preset is defined in `data/transport-extension-models.js:5`: `a=[.25,.75]`, `y=[1,5]`.
     - The λ slider steps .05 and so reaches .25.
     - The lab then prints every output location and mass, W₂²(α,γλ), W₂²(γλ,β) and the weighted objective.
   - **Practice 1 is reachable in F09.** The task: source 0,2 with (.2,.8), target 0,1 with (.7,.3), ordinary distance.
     - F09 (`TransportLiveInvestigations.jsx`, FeasiblePlanLab) uses exactly those locations, has a0 and b0 sliders in .05 steps, and offers a "distance" preset and a "Use minimum cost" button.
     - It shows the feasible t interval, the cheapest plan and its cost. Only the tight prices remain for the learner.
   - **Practice 4 is partly reachable in F11.** The task asks about prices f=(0,3), g=(0,0). The F11 "Source price f1" slider runs from −1 to 3 and prints the bound 1.5 and the violated slack.
   - Fix:
     - Change the P10 weights to (.4,.6) and λ to .3.
     - Change the P1 locations to 0,3 and 1,2, or remove the a0/b0 sliders from F09. The F09 question is what changes when the weights move, which one slider can show.
     - Cap the F11 slider at 2.
2. **[B] Author and process vocabulary reaches the learner.**
   - "Fixture" appears in learner prose and captions: "In this symmetric half-weight fixture the columns also happen to match", "A zero distortion certifies this isometric fixture", "The small geometric fixtures are constructed for exact reasoning".
   - Defensive notes about how a figure was produced:
     - "Both are displayed final results, not a fabricated optimization trajectory" (F64);
     - "Every displayed entry is an actual model half-step" (F38);
     - "the plotted shaded strip only marks [0,1], not a rectangular density approximation" (F30);
     - "This small teaching example is separate from the recorded five-bin solve" (F59);
     - "The residual is from the full-precision executed plan, not a recomputation from the nine-decimal cells above" (F54).
   - These answer a reviewer, not the learner. Replace "fixture" with "example". Cut the provenance sentences, or reduce each to the one fact the reader needs (for example, "values after 40 half-steps").

## Diagram and illustration gaps
1. **Minor: dual prices as a picture (§2, F11/F12).** The certificate is shown only as slack matrices.
   - The standard Kantorovich-dual picture: source prices fᵢ as amber bars above the source atoms, target prices gⱼ as cyan bars above the target atoms, and each route drawn with its cost Cᵢⱼ against fᵢ+gⱼ.
   - Tight routes are marked as touching (slack 0) and carry the plan's mass. A violating route is a red overshoot.
   - The F11 slider would then raise one bar and visibly lift the bound line until a route overshoots. This connects "price" to the geometry.
2. **Minor: F15 (the gluing or triangle inequality).** It shows three disks on a line with "1" and "2" labels. Add the composed plan as two route ribbons (P then Q), merging into the direct route R=PQ/b, so "joint Rᵢⱼₖ" has a visible path.

## Minor findings
1. **[C] Colour vocabulary.**
   - The lesson uses lilac, pink/coral, blue and amber as identity hues for atoms (A0 cyan, A1 lilac, B0 pink, B1 blue, A2/B2 amber), for example in F20, F26, F27, F61 and F63.
   - The module visual vocabulary lists those extra hues only for Information Theory, RKHS, Itô, Differential Geometry and Decision Theory. It reserves amber for the selected result.
   - In F61/F63, amber is the identity of A2 and B0 while selection elsewhere is also amber. The legends do state the mapping.
   - Fix: add an Optimal Transport entry to `visual-vocabulary.md` (sources circles, targets diamonds, the hue per atom index, white outline for selection), and recolour A2/B2 away from amber.
2. **[C] Lab control count and placement.**
   - F09 has three sliders, four cost presets, four cell buttons, "Use minimum cost" and Reset (13 controls), placed below the plan matrix and readouts.
   - F18 has three spacing presets, a slider, three interval buttons and Reset.
   - The skill asks for one to three controls directly under the drawing. Split F09 into weight editing and cost choice, or drop the cell buttons (clicking a matrix cell can select it).
3. **[E] Axis titles extend past their SVG box** ("feasible t" F10/F36, "location" F17/F18/F23, "probability u" F19/F56, "entropy scale ε" F32, "transported mass m" F52). They render visibly (overflow is not clipped) but rely on `overflow:visible`.
   - The tick "0.1" overlaps "0" in F32. "−4" overlaps "0" in F23. "−3" overlaps "0" in F30.
4. **[C] Repeated matrices.**
   - The ε=.5 plan (.4404/.0596) is drawn in F31, F34, F35, F37, F38, F40, F44, F45, F48 and F49.
   - Where the point is "same plan, different quantity", one plan plus the quantity table would read faster.

## Verified clean
- The basic objects are drawn first and drawn well:
  - atoms as area-scaled disks and diamonds on equal-unit axes (F01–F04);
  - the coupling as a matrix with row and column marginal checks (F05/F06);
  - routes as mass-width ribbons linked to the matrix (F07/F09);
  - the feasible segment t∈[0,½] (F08/F10);
  - the CDF-gap area and the quantile coupling (F17–F19);
  - the ordered sweep with pointers (F20).
- The later ideas are also drawn: the mean map discarding conditional spread (F26/F27), displacement interpolation versus mixture (F28/F29/F55), alternating Sinkhorn corrections with residual trace (F37–F41), log-domain stabilization (F43/F44), the Sinkhorn divergence self terms (F49), unbalanced counts (F51), Gromov–Wasserstein triangles (F61–F63), sliced projections (F65) and the observed-versus-rank pairing on real sleep data (F67).
- Numbers recomputed:
  - entropic ε=.5 plan .440399/.059601, linear cost .619203, full objective −.410038 (`ot/chk.py`);
  - K=exp(−C/.5) entries 1, .13534 and .01832;
  - W₁=.4+.2+.3+.6=1.5 for the unequal fixture;
  - W₂²(N(0,1),N(4,9))=16+4=20;
  - Gaussian W₂²=5+1+1=7.
- The phone layout recomposes cleanly, with only small table scrolls. Labs show a live result with no prediction UI.
- All 12 practice tasks have hints and solutions. Apart from the three cases above, they change locations, weights and context.

## Corrections

Applied: 2026-10-20 by the topic author (not an independent review). Files changed: `TransportReadingLesson.jsx`, `TransportDrawingPrimitives.jsx`, `TransportFoundationsDrawings.jsx`, `TransportRegularizationDrawings.jsx`, `TransportExtensionsDrawings.jsx`, `TransportLiveInvestigations.jsx` and `optimal-transport-reading.css` (all in `src/learn/components/lesson-labs/`). No shared reader component, ledger, registry, manifest or the visual vocabulary was edited. Figure IDs, URLs and section anchors are unchanged.

Check scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/optimal-transport-wasserstein-distance-sinkhorn/`:
- `check-conformance-corrections.py`, run from the repository root and optionally given the browser output directory. Result: all checks passed.
  - It recomputes every added or changed number and confirms each corrected practice answer is in its solution.
  - It scans the body, drawing sources, models, every programme and its printed output, and the rendered page, for each practice answer and setup phrase.
  - It enumerates every reachable state of OT09, OT11, OT47/OT49, OT56 and OT63 against the tasks that share their mechanism.
  - It scans prose for missing spaces, raw notation and process words.
  - One phrase match is allowed: OT63's permutation button "(2, 0, 1)". It labels one of six orderings of a different triangle pair.
- `check-conformance-corrections-browser.cjs` (Playwright) runs at 1280 px, 390 px and 768 px with 200% text. Every result is 0:
  - page overflow and console errors;
  - raw `_`, `^`, `{}` or TeX in rendered text and SVG labels;
  - plain-digit indices (A0, P01, W2, a0);
  - SVG labels or marks outside their drawing, and label overlaps;
  - lab states with a problem: every slider was driven to both ends and every choice button and selectable cell was pressed (50 states).
  - Controls sit 18 px below each lab's drawing (35 px at 200% text).
- `write-ledger-row-proposal-conformance.mjs` writes `ledger-row-proposal.json`.

The build went to a private `dist-fix-ot` served on 127.0.0.1:5884. The server was then stopped, no listener remained on the port, and the directory was deleted. Screenshots looked at: OT09, OT11 (default and f₁ = 3), OT12, OT15 (desktop and 200%), OT35 (phone) and OT56 (200%).

### Material findings
1. **[D] Practice answers reachable or printed. Resolved, and widened.** Rechecking every task against the body and the labs found four leaks the review had not listed. Seven tasks now have new numbers and new contexts:
   - **P1:** warehouses at 0 and 3 km hold (.4, .6); shops at 1 and 2 km need (.55, .45).
     - Answers: plan ((.4, 0), (.15, .45)), cost 1.15, prices f = (0, 1), g = (1, 0).
     - OT09 also lost its b₀ slider (targets fixed at ½), so no OT09 state matches.
   - **P4:** bus depots at 0 and 4 km, garages at 1 and 3 km, C = ((1, 3), (3, 1)).
     - The invalid prices are f = (0, 3), g = (1, 0); the tight prices are f = (0, 0), g = (1, 1).
     - OT11 uses a different cost table.
   - **P6 (new leak).** OT49's default "Self β,β" solve was exactly the old task, and OT47 printed its diagonal mass.
     - New task: two machines, C = ((0, 2), (1, 0)), ε = 1.
     - Answers: t ≈ .4087872381, linear cost ≈ .2736382857, full objective ≈ −1.8945604585, bias below ε log 2.
     - No ε on the OT49 grid gives Δ/(2ε) = −1.5.
   - **P8 (new leak).** The OT68 table and the paragraph after it answered the old wording.
     - New contexts: rainfall totals, mirror-image molecules, and two latency laws with equal W₁ = .5 s but tail probabilities 0 and .05.
   - **P10:** delivery-time laws A = .4δ₁ + .6δ₄ and B = ½δ₂ + ½δ₈, with λ = .3.
     - Answers: masses .4, .1 and .5 at 1.3, 3.4 and 5.2; costs .792 and 4.312; objective 1.848; mixture objective 3.696.
     - The body sentence pointing to the practice calculation was removed.
   - **P11 (new leak).** Stage 9 computed the old inputs in full.
     - New inputs: a = 3, b = 12, c = 1.5, τ = 1, ε = .5.
     - Answers: m ≈ 2.301146726, and 2.834199316 at ε = 0.
   - **P12 (new leak).** The body stated the zero-loss mapping (1, 2, 0), the identity G and 391/3.
     - New task: 3-4-5 drone formations.
     - Answers: witness (2, 0, 1), identity G = 4/3, ordinary optimum 194/3 from (1, 2, 0).
2. **[B] Author and process language. Resolved.**
   - "Fixture" became "example" everywhere.
   - The provenance sentences in F64, F38, F30, F59 and F54 were cut, or reduced to the one fact the reader needs.
   - Also removed:
     - "Deeper proofs stay in the reading flow";
     - "teaching listing";
     - the note that the controls precede the gap ledger;
     - the hardware-benchmark disclaimer;
     - "without inventing a trajectory";
     - "maintained" library APIs;
     - "executed" and "Recorded …" labels;
     - "original output remains numerical evidence";
     - the further-learning note about checking a listing and not reviewing playback;
     - the offline-provenance sentence.

### Diagram gaps
1. **Dual prices as a picture. Drawn.** New `PriceRoutes` drawing, one column per route:
   - The source price fᵢ is a bar in the source atom's hue. The target price gⱼ is stacked on it in the target atom's hue.
   - The white tick fᵢ + gⱼ sits against a pale cost cap Cᵢⱼ. Slack is dotted and an overshoot is red. Each route's mass and slack are printed under it.
   - OT11's f₁ slider sits directly under the drawing. The walk-through explains that the occupied routes stay tight for f₁ ∈ [0, 2].
   - OT12 shows the feasible pair beside the invalid f = (0, 2), whose A₁→B₁ overshoot of 1 is red. A new paragraph follows the figure.
2. **F15 gluing. Redrawn** as two panels on a shared location axis, for α = ½δ₀ + ½δ₂, β = ½δ₁ + ½δ₃ and γ = ½δ₂ + ½δ₅.
   - The left panel shows the glued paths Rᵢⱼₖ, ¼ each, from α through β to γ. The right panel shows the direct coupling S.
   - Readouts: P cost 1, Q cost 2, glued paths 3, direct coupling 2.5.
   - The prose walks through the drawing. "Ujk" became Qⱼₖ to match the text.

### Minor findings
1. **[C] Colour vocabulary. Partly resolved in the lesson.**
   - A₂/B₂ moved from amber to coral (`#e58a78`). The F25 caption now says "coral point", and the barycentre label says "lilac".
   - `visual-vocabulary.md` is a coordinator file and was not edited. Proposed entry: "Optimal Transport:
     - sources are circles and targets diamonds;
     - identity hue by atom index: 0 cyan `#78cbe8` / pink `#f29ab1`, 1 lilac `#c6b6f0` / blue `#93aaf5`, 2 coral `#e58a78`, 3 peach `#f4bda2` / pale blue `#bad5e3`;
     - barycentre laws are lilac, and γ in the gluing drawing is pale neutral;
     - selection is a white outline, and a dual-price overshoot is red."
2. **[C] Lab controls. Resolved.**
   - OT09 dropped the b₀ slider, the unused "squared" preset and the four cell buttons; its matrix cells are now clickable. It has 7 controls.
   - OT18 dropped its three interval buttons and has 5 controls.
   - OT11 dropped its Reset, which duplicated "Use tight certificate".
   - In all eight labs the controls now come directly after the drawing, before the readouts and tables.
3. **[E] Axis titles and tick overlaps. Resolved.**
   - `Plot` reserves 10 more units below the plot for the axis title.
   - The first x tick is start-anchored, so it clears the lowest y tick (F23, F30, F32).
   - F30 uses y ticks 0, .2 and .4, because "0.225" ran outside the drawing.
4. **[C] Repeated ε = .5 matrices. Partly resolved.**
   - F35 now draws the objective as a signed bar sum (linear .6192, ε·H₋ −1.0292, sum −0.41) instead of a fourth copy of the plan.
   - F44 and F45 keep the matrix, because "unchanged plan" is their point. F37, F38 and F48 show different intermediate matrices.

### Further fixes from the checks
- **Notation.**
  - Real subscripts in every SVG label, readout, table header and legend: A₀, B₁, P₀₀, Cᵢⱼ, W₁, W₂², a₀, f₁, and `<sub>` for Q_α, γ_λ and S_ε.
  - Prose renders Fα, Jε, Pε, Sε and Eα with `<sub>`.
  - μ_a/σ_b, Σ_b^{1/2}, the F_ε minimum and ∏ s_k^{λ_k} are typeset with KaTeX.
  - The (a/(Kv))^.8 labels use `<sup>`.
- **Missing spaces.** About 90 instances fixed in prose, captions and labels, for example "is [0,.5]", "costs ½×2", "log m", "velocity vₜ", "et al. 2019", "GPLv2" and "A₀/A₁".

### Left open
- SVG labels are 14 drawing units, about 12 px at 768 px with 200% text, beside 32 px body text. They are legible but small; the fix depends on the shared reader width.
- Wide lab tables still scroll inside their own regions on phones, as intended.
- No independent re-review yet.

## Closure

Reviewer: independent, 2026-10-20.

**Verdict: accepted.** Both material findings are closed, including the four extra leaks the author found (P6, P8, P11, P12). Both diagram gaps are closed. Two minor items remain, listed under "Open".

**Evidence.**
- Fresh production build at http://localhost:4795.
- All 68 figures re-captured at 1280 px, at 390 px, and at 768 px with 200% text (`conformance/batch06/closure/optimal-transport-wasserstein-distance-sinkhorn/`).
- Every lab slider driven to both ends at all three layouts (`closure/o2/`).
- Results: 0 console errors, 0 page overflow, 0 `<del>`. The TeX hits in the automated scan are KaTeX MathML annotations only.

**M1 (practice leaks): closed.** Every new answer recomputes (`ot/chk2.py` plus hand checks).

| Task | Recomputed answer |
| --- | --- |
| P1 | t∈[0,.4], cost 1.95−2t, so the plan is ((.4,0),(.15,.45)) with cost 1.15. Prices f=(0,1), g=(1,0) are tight on all occupied routes. |
| P4 | f=(0,3), g=(1,0) violates the A₁→B₁ route. Prices f=(0,0), g=(1,1) give value 1. |
| P6 | t=.4087872381, linear cost .2736382857, full objective −1.8945604585. |
| P10 | Atoms .4/.1/.5 at 1.3/3.4/5.2. Costs .792 and 4.312, objective 1.848. Mixture objective 3.696. |
| P11 | m=exp((τ log ab−c)/(ε+2τ))=2.301147, and 2.834199 at ε=0. |
| P12 | Witness (2,0,1) with G=0. The identity pairing gives G=4/3. The best ordinary cost is 194/3, from (1,2,0). |

- **Leak scan.** None of these answers or setup phrases appears in the body. The only hits are the original body example's own f=(0,1), g=(0,0) and 391/3.
- **Lab reach.** None of the practice setups is a reachable lab state:
  - OT09 now fixes the targets at ½.
  - OT56 offers only the two built-in presets.
  - The OT49 cost table differs from P6.
  - The OT63 triangles differ from P12.

**M2 (process language): closed.** "Fixture" and the provenance sentences are gone.

**Diagram gaps: closed.**
- **Dual prices (OT11/OT12).** The price bars against cost caps, with dotted slack and a red overshoot, match the matrices. At f₁=3 the drawing shows g=(−1,−2), bound 0 and gap .5.
- **Gluing (F15).** P cost 1, Q cost 2, glued paths 3, direct coupling 2.5. All recompute.

**Controls.**
- **OT09 (7 controls) is acceptable.** It has three conceptual inputs: source weight, feasible fraction and a cost-rule choice. "Use minimum cost" and Reset complete it, and each control answers the "edit a feasible plan" question.
- **OT18 (5 controls) is acceptable.** "identical" supplies the null case, which the 0.5–3 slider cannot reach. "nearby" and "far" only duplicate slider values and could go.

**Open (minor).**
- OT11's static note ends "Zero gap certifies this plan." At f₁ outside [0,2] the live readout shows gap .5, so the sentence reads as false for that state. Reword it to "When the gap reads 0, it certifies this plan", or make it live.
- Coral and lilac hues still need the coordinator's Optimal Transport entry in `visual-vocabulary.md`.

### Reviewer follow-up (2026-10-20)
- **OT11 certificate sentence. Resolved.** The sentence used to say "Zero gap certifies this plan" whatever the slider position. It now follows the gap:
  - At zero gap it reads "these prices certify that this plan is optimal".
  - At a positive gap it reads "The gap is g, so these prices do not certify this plan: an occupied route has positive slack".
  - Check: the browser script now reads the sentence at f₁ = −1, 3 and 1. The gap is 0.5, 0.5 and 0, and the sentence matched each state. A fresh `dist-fix-ot` build on port 5884 gave 0 problems in 53 swept states, with 0 overflow, errors, raw notation and label problems at all three layouts.
  - The server was stopped, no listener remained on the port, the directory was deleted, and `ledger-row-proposal.json` hashes were refreshed.
