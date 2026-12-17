# Link Prediction, Knowledge-Graph Embeddings & Heterogeneous GNNs: review record

## Author record

New lesson, revision 1, full mode, written 17 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** Every outcome, sequence step, misconception and the review focus of the blueprint
(`generativeGraphBlueprints` in `src/learn/data/curriculum/generative-graph-expansion.js`) is
taught. Research record, coverage map, claim ledger and recorded departures:
[research.md](research.md).

**Route and reading order.** Shared opening (summary, prerequisites, exploration, first-pass
route), then nine numbered sections and the shared ending (practice, further learning, technical
references, readiness and next study):

1. A graph with facts missing: entity/relation/triple anatomy drawing (KgFigure), relation table
   with the rule each relation follows, link prediction vs knowledge-graph completion,
   transductive vs inductive.
2. Hide edges without leaking them: border split; BorderLab (graph drawing with training,
   validation and hidden test borders; score and leakage controls), walk-score equation, the
   degree-feature leak, the split-directions leak, `border_split.py` with its verbatim output,
   false negatives and type-aware negatives, a check question.
3. Rank every candidate, then filter the known answers: MRR, Hits@K, head and tail queries; RankLab
   (saved scores of all three trained models for all 56 test queries, raw/filtered); ties rule; a
   check question.
4. TransE: TranslationFigure (one query, three candidates), equation, TransLab (four patterns, the
   relation vector and one entity editable).
5. RotatE: RotationFigure (complex plane), equation, RotateLab (same four patterns, angle), DistMult,
   `relation_patterns.py` with verbatim output.
6. Training: loss, `kg_common.py`, `kg_embeddings.py` with verbatim output, ResultsFigure (per
   relation, every seed), sample-size and seed-spread interpretation, self-adversarial weights (deeper).
7. R-GCN: TypedLab (shared vs per-relation weights), RgcnFigure (France's typed messages, inverse
   type, self matrix), propagation and basis equations, encoder/decoder, split vs shared training,
   `rgcn_encoder.py` with verbatim output and interpretation; a check question.
8. Deeper: inductive methods (SEAL, GraIL), benchmark inverse leakage (FB15k/FB15k-237), published
   numbers, PyG route with `pyg_bridge.py` (not run, labelled), applications.
9. Practice: eight tasks with hints and solutions (five core, three deeper; one code change).

**Programmes.** `public/learn-code/link-prediction-knowledge-graphs/`: README.md,
data-provenance.md, geography-kg.json (constructed, described as such), border_split.py,
relation_patterns.py, kg_common.py, kg_embeddings.py, rgcn_encoder.py, pyg_bridge.py and the saved
outputs border-split.json, kg-embedding-results.json, test-query-scores.json. All shown outputs are
verbatim stdout of runs here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, CPU). `kg_embeddings.py`
and `rgcn_encoder.py` were each run twice with identical output. PyG is not installed, so
`pyg_bridge.py` was not run and the page says so; no output is shown for it. Nothing was installed
or downloaded.

**Numbers in prose.** Lab-state numbers quoted in the text (ranks 1.5 and 14.5, AUCs, Germany's raw
5 / filtered 2, Milan raw 19 / filtered 1, distances 4.472, 1.649, 0.36/1.28/1.61, typed messages
2.5/3.5/2) were recomputed with the lab model (`src/learn/data/link-prediction-models.js`) by node
scripts against the saved JSON files, and agree with the Python programmes (AUC 0.938/0.927/0.658
and 0.910/1.000/0.797 match `border_split.py`).

**Wiring.** Manifest entry added in `src/learn/data/lesson-manifest.json` (route id
`link-prediction-knowledge-graph-embeddings-heterogeneous-gnns-transe-rotate-r-gcn` →
`./topics/link-prediction-knowledge-graphs.jsx`). No blueprint file was needed: the blueprint lives
in `generative-graph-expansion.js` and is read by the catalogue. Generated navigation is rebuilt by
the build. No shared component or CSS was edited; the lesson's drawing primitives are a copy
(`linkpred-reading-flow/LpShared.jsx`, `lp-reader.css`) of the graph-transformer lesson's.

**Browser checks** (own build `dist-new-linkpred`, port 7242, Edge persistent profiles with 16 px
and 32 px default font): see "Checks run" below.

### Checks run

All on the final build (`dist-new-linkpred`, port 7242), Edge persistent profiles with a real 16 px or
32 px default font. Scripts and logs are in the session scratch folder `scratchpad/linkpred/`
(`tools/*.cjs`, `*.txt`, `tools/labelcheck-390.json`, `cd*.json`).

- Page overflow: none at 390/32, 768/32, 1280/16 and 390/16 (document width = window width); no
  console or page errors in any run.
- Drawing labels (`minfont.cjs`): smallest label 14.8 px at 390/32 and 28.8 px at 768/32 and
  1280/32 in every figure and lab; none below 12 px.
- Lab sweeps (`planesweep.cjs`, every choice-button combination × every slider step, with the
  other sliders at default, minimum and maximum; RankLab: all 56 queries × 3 models × raw/filtered;
  BorderLab: all 36 states): no text outside its drawing, no label–label overlap, no circle outside
  the drawing, no `undefined`/`NaN`/`Infinity`/`null`. One overlap found (Paris/Lyon labels at
  Lyon y = −2 in the many-to-one pattern) was fixed by putting those labels beside their points.
- Label–mark crossings (item 16). After the coordinator's request the plane labs (TransLab,
  RotateLab) were changed: every mark is now clipped to the frame in its geometry (segments cut
  with Liang–Barsky, arrowheads drawn only when the arrow ends inside the frame, end dots outside
  the frame not drawn), interior grid lines are gone (frame, ticks and, for rotations, the two
  axes remain), and each entity label takes, per state, the first of 45 candidate positions
  (8 directions × 5 distances, preferred side first) that touches no arrow, gap line, axis, dot,
  other circle, other label or the frame; positions away from the point get a short leader to the
  label's own circle. If no candidate were free, the name would be listed under the drawing; the
  sweeps record that this never happens (`data-unplaced` absent in every state). To make every
  state placeable, TransLab's entity slider now runs from −2 to 2 and the composition points
  moved to Lyon (−1.5, −1.5), France (−0.5, −0.5), Europe (e, 0.5); the prose's exact step is now
  (2.5, 2). Results on the final build: `planesweep.cjs` with a labcross-style stroke/fill test at
  390/32 and 1280/16 (TransLab 804 states, RotateLab 1,740, TypedLab 81, RankLab 342, BorderLab):
  0 issues; `docs/teaching/skill-conformance-review/item16-rendering/tools/labcross.cjs` (copy
  pointed at this session's 16/32 px profiles) at 390/32 and 1280/16: 5 labs, 151 states each,
  0 issues; `labelcheck.cjs` at 390/32: 0 issues on the page and in all five labs. Extreme states
  looked at: TransLab many-to-one with every slider at an end, composition at the exact step,
  RotateLab many-to-one at 157.5° and symmetric at 180° (`shots/S-390-*.png`).
- Control distance (`ctrldiffg.cjs`, every control operated, markup of every drawing diffed): 26
  controls, 0 over one screen at 390, 768 and 1280 (32 px), rechecked at 390 on the final build;
  largest gap 739 px at 390 (TransLab's entity slider). Four "changed no drawing" entries are the already-selected default buttons.
- Rendered text (`textscan.cjs` at 390/32, 768/32, 1280/16, 390/16): no raw TeX outside code
  listings, no literal `undefined`/`NaN`/`Infinity`/`null`, no process words, no scrolling math
  display, no clipped text, no mid-word breaks (only breaks after hyphens in ordinary compounds;
  `R‑GCN` and `FB15k‑237` use non-breaking hyphens, station pairs use a word joiner). Inline code
  identifiers over 16 characters break only at FileName's points (after `_`, before `.`). Every
  select's longest option fits its box at 390/32 (301 px of 317 px).
- `node scripts/find-jsx-comma-text.mjs` on every changed .jsx: clean.
- Shown outputs: the four Output blocks are byte-identical to the saved stdout of the runs.
- Practice leak check: every practice answer and distinctive setup word searched in the rendered
  body (without practice), programme outputs, README/provenance and the saved JSON: no hits. Against
  all 2,028 distinct numbers any lab can print at its own rounding (`lab-strings.mjs`): only
  generic values coincide (35, which the RotatE angle slider can show as a setting; 0.165, an
  intermediate exponential in practice 7; small integers). No lab can reach any practice setup:
  the lab entities, positions and graphs are fixed and differ from every practice. Practice 1, 2,
  3, 4 and 7 numbers were changed once during authoring to move them away from lab readouts.
- Practice 7 code solution: run against `kg_embeddings.py` (weights 1/16 reproduce the plain loss;
  training runs; the softmax of the three scores gives 0.169, 0.756, 0.076).
- `npm run check:content` and `npm run check:repository`: passed.

Informative states looked at (screenshots in `scratchpad/linkpred/shots/`): every figure and lab
in its default state at 1280/16 and 390/32 on the final build (`F-*.png`; 768/32 defaults were
looked at on an earlier build), and seven states at 768/32 on the final build (`S-768-*.png`):
BorderLab with leaked test borders and the walk score, RankLab raw for Milan, TransLab composition
at the exact step (2.5, 2) and many-to-one with every slider at an extreme, RotateLab symmetric at
180° and many-to-one at 157.5°, TypedLab with one shared weight. The `lp-pick` select font in
`lp-reader.css` was reduced to `max(12px, min(1em, 3.9cqi))` so the longest query option fits at
390/32.

### Open items for the reviewer

- `pyg_bridge.py` is unrun (PyG absent); it was written from the PyG documentation.
- The relation hues (`relHue` in `LpShared.jsx`) and the model marks in the results figure are
  lesson-local colour encodings; the Deep Learning visual vocabulary has no entry for relation
  identity. A coordinator may want to record them there.
- The data are a constructed graph, not a published dataset (recorded in research.md and on the
  page); a real benchmark would need a download.
- Not done: a screen-reader pass and an observed beginner walkthrough.

## Closure (round 1, 17 December 2026)

Independent closure reviewer, full round-1 check of the new lesson on `http://localhost:4795` (`dist-review263`, build started 03:59:33). Every topic source is older than the build start (latest: `lesson-manifest.json` 03:59:24, `LpLabs.jsx` 03:39); the served `learn-code` files are byte-identical to `public/`. Evidence: session scratch `scratchpad/closure/lp/`.

**Verdict: not accepted. One blocking defect.**

### Blocking

1. **Section 4, TransLab symmetric pattern: the instruction cannot be carried out.** The prose says "Move Spain onto France and set the step to zero to see it." In `transState` (`LpLabs.jsx`) France is fixed at (−1, −0.5) and Spain is (e, 0.5): the slider moves Spain only across, so Spain can never reach France. With e = −1 and step 0 the lab prints distance 1 and 1, never 0 (`shots/390-32-trans-sym-zero.png`). **Required fix:** let the Spain slider move Spain along a path through France (for example S = (e, 0.5 + (e − 1)/2), so e = 1 is the present default and e = −1 puts Spain on France), or rewrite the sentence to say what the lab really shows. Then re-run the TransLab sweep.

### Verified (no finding)

- **Maths and protocol.** TransE score −‖h + r − t‖, RotatE t ≈ h∘r with |rᵢ| = 1 and the sum of moduli (as in the programme), DistMult trilinear score and its symmetry, R-GCN equation 2 (1/c, W₀, inverse types) and the basis count (4·256 + 12·4 + 256 = 1,328, compared with 13·256 = 3,328). The logistic margin loss matches RotatE equation 4, and the self-adversarial weights match equations 5 and 6 (paper text checked). Raw and filtered ranking match `kg_common.rank`, the tie rule matches the equation (the answer itself is excluded from the tied count), and MRR and Hits@K use fractional ranks. Paper attributions checked against the parsed text: RotatE section 4.1 (Toutanova and Chen, 81%), Table 2, Table 5 (0.294 and 0.338), TransE "flawed" and filtered setting, R-GCN Table 5 (0.248 and 0.191) and Sun et al. 2020 Random protocol.
- **Prose numbers.** Recomputed from the saved JSON with the lab model (`nums.mjs`): border ranks 1.5 and 14.5 (4 above and 19 tied), AUCs 0.938, 0.910, 1.000, 0.658 and 0.797, reverse-lookup AUC 11/12 = 0.917, Germany TransE raw 5 and filtered 2 with Germany ranked first, Milan TransE raw 19 and filtered 1, Peru–Colombia hidden in both directions, seed-1 MRRs 0.799, 0.872 and 0.730 recomputed from the saved scores. Also checked: TranslationFigure distances 0.36, 1.28 and 1.61, RotationFigure 0.22, RotateLab 1.649, the Paris and Lyon fits near 157° and 113° with length 1.30, TransLab composition (2.5, 2), and TypedLab 2.5, 3.5 and 2. Mechanism claims were checked by retraining (`probe/probe.py`): the TransE borders vector has norm 0.35 against about 7 for the other relations in every seed, and the RotatE borders angles are all near 0° or ±180°.
- **Programmes.** All four shown outputs are byte-identical to fresh offline runs here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0). The three saved JSON files are reproduced byte for byte. A second run of `kg_embeddings.py` and `rgcn_encoder.py` gave identical stdout and JSON (`run1/`, `run2/`, `cmpout.py`). `torch_geometric` is absent here. `pyg_bridge.py` was read, not run; the page and README say it is unrun and show no output for it, so no output is invented.
- **Honesty of results.** The lesson says R-GCN does not beat DistMult overall (0.773 against 0.807, within the seed spread of 0.730–0.890). The tuning disclosure was checked by rerunning the eight-combination validation sweep (`sweeprun/sweep.txt`): learning rate 0.01, 800 steps and a share of 0.5 is the best mean validation MRR (0.813; the next best is 0.779), so the stated choice is correct. The statement that the shallow models were untuned agrees with the programmes.
- **Practice.** All eight answers were recomputed (2 and 24, then 2 and 35; 10.5 and 9.5, 0.095 and 0.105; 0.5, 1 and 0.721; 153°, −153° = 207°, 0° and 180°; 19,456 and 6,234; 0.169, 0.756 and 0.076, as is the code's equivalence to the plain loss). No answer or setup phrase appears in the body, the programmes, README, provenance or JSON. Every lab readout in the sweeps (`readouts-*.txt`) was checked. No lab can reach a practice setup: entity positions and graphs are fixed and differ from every task.
- **Rendering (item 16).** The item-16 tools ran from a copy in `scratchpad/closure/lp/tools`:
  - `cross.cjs` at 390/32, 768/32 and 1280/16: 0 scrollers, 0 crossings.
  - `labcross.cjs` and `labcross-real.cjs` at 390/32 and 1280/16: 5 labs, 151 states, 0 issues.
  - `rule4.cjs`: R2, R3, R3box and R4 all 0.
  - An exhaustive sweep (`sweep.cjs`, using the labcross-real stroke and fill test, label overlap, text outside the drawing, `data-unplaced`, bad literals, page overflow and minimum svg text). It covered TransLab 8,044 states (every rx × ry step at three entity positions, plus every entity step), RotateLab 580 states (every 2.5° for each pattern), TypedLab 90, BorderLab 36 and RankLab 336. Results: 0 issues at 390/32 and 1280/16, and 0 issues at 768/32 for RotateLab, TypedLab, BorderLab and RankLab. Smallest svg text: 14.8 px at 390/32. No console errors, and no unplaced labels in any state.
  - Labels, leaders and the arrowhead and clip behaviour were looked at in default and extreme states at 390/32, 768/32 and 1280/16 (`shots/`). The table, labs and drawings are styled at 1280/16. `lp-reader.css` braces balance at 35/35.
- **Control distance.** All 26 controls are within one screen at 390, 768 and 1280 (32 px). The largest gap is 739 px at 390 (`gap.cjs`).
- **Other checks.** `find-jsx-comma-text.mjs` is clean, with no process words and no JSX run-ons. SHA-256 of all 18 files in `ledger-row-proposal.json` match.
- **Wiring.** Manifest entry, lazy import in `generated/lesson-imports.js` and navigation entries are present. The planned outline JSON is removed as `verify-learning-artifacts.mjs` expects for manifest topics.
- **Reading flow.** The order follows the SKILL and the blueprint: the basic object is drawn first, and each figure is introduced before it is walked through. All six blueprint sequence steps, three outcomes and three misconceptions are taught. The departures are recorded.

### Minors

1. **R-GCN figure (section 7) is presented as complete but is partial.** It is introduced as "Here is what France receives in one layer" and shows four senders. In training France also receives from Paris along city_in, from Paris along has_capital⁻¹, and along borders and borders⁻¹ from Belgium, Germany, Switzerland and Italy. The next paragraph's c₍ᵢ,ᵣ₎ example (Paris and Lyon each count ½ along city_in) contradicts the drawing, where Paris arrives only along capital_of. Say "some of the messages", and draw Paris on city_in with ½.
2. **Colour collisions.** The results figure colours rows by relation, and its model marks reuse the same hues: TransE has city_in's blue, RotatE has capital_of's pink, DistMult has borders' cream. Capital_of's pink is also reused for "test border" (BorderLab) and "other true answer" (RankLab). Shapes and keys disambiguate, but the colours still clash. Use neutral row labels or model hues outside `relHue`.
3. **Tuning disclosure on the page omits the learning rate.** The page says "800 steps with half of the triples sent". The learning rate 0.01 (against 0.02 for the shallow models) was part of the selection. Add it.
4. **σ reused.** σ is the logistic function in section 6 and a ReLU-type nonlinearity in the R-GCN equation. It is defined locally but the change is not flagged.
5. **Settings stated only in provenance.** The DistMult weight penalty (1e-3) and the two-layer R-GCN encoder appear only in the provenance, not in the lesson text.
6. **Two practice parts are recall, not transfer.** Practice 3 part 2 (TransE forces r = 0 and merges the entities) and practice 4 part 3 (angles 0° or 180°) restate the section 4 and section 5 derivations. They are not numeric leaks.
7. **Small select text.** The `lp-pick` select text drops to 12 px at 390/32 (`max(12px, min(1em, 3.9cqi))`), much smaller than the reader's 32 px. It meets the 12 px floor.
8. **RotateLab fixed turns not drawn.** RotateLab's inverse and composition patterns do not draw the fixed turns (60°, 30°, 75°); only the readout names them. TransLab draws its fixed steps as dashed arrows.
9. **Practice 1 wording.** The solution's "the track B–E is not a neighbour of itself" is awkward. Better: "B and E are not counted as their own common neighbours".

Coverage limits: TransLab's full grid was not swept at 768/32 (it was at 390/32 and 1280/16, and every other lab was at 768/32). No screen-reader pass or beginner walkthrough was done.

## Corrections

Response to closure round 1 (17 December 2026).

- Blocker (Spain cannot reach France). TransLab's symmetric state now moves Spain along a line through France: S = (e, 0.5 + (e − 1)/2). The default e = 1 is unchanged at (1, 0.5), and e = −1 puts Spain on France at (−1, −0.5). The slider is labelled "Spain, along its path", and the section-4 sentence now says to slide Spain to −1 and set both parts of the step to zero. TransLab was swept again at 390, 768 and 1280 (every choice combination × every slider step), plus labcross at 390/32 and 1280/16; results under "Round-1 checks" below.
- Minor 1 (R-GCN figure). The figure now has five sender rows: Paris on capital_of (W₁), Paris on city_in · ½ and Lyon on city_in · ½ (both W₂), Spain on borders (W₃) and Europe on part_of⁻¹ (W₄), plus France itself (W₀). The lead-in says "part of what France receives", and the prose says which messages the drawing leaves out: the other borders neighbours and Paris along has_capital⁻¹.
- Minor 2 (model colours). Models now have their own encoding: TransE is a light neutral circle, RotatE a mid-grey triangle and DistMult a dark hollow square. No relation hue is used. The results figure's row labels are neutral text. Held-out facts in BorderLab and RankLab (test border, other true answer) now use a red, `heldOut`, that no relation uses. Pink is now only capital_of.
- Minor 3. The tuning sentence now reads "learning rate 0.01 (the shallow models use 0.02), 800 steps and half of the triples sent, were chosen among eight combinations of learning rate, steps and share".
- Minor 4. The R-GCN equation now uses φ for its nonlinearity, and the prose says it is not the logistic σ of section 6.
- Minor 5. Section 6 now states DistMult's weight penalty (0.001 times the sum of its squared entries). Section 7 states the encoder: two layers, 16 numbers per row, ReLU between them, learned starting rows.
- Minor 6 (transfer). Practice 3 part 2 now gives a fitted works_with vector equal to Bo − Kim (Kim (1, 2), Bo (1.6, 2.3)). The reader computes both distances (0 and about 1.342) and proves that (0, 0) minimises the larger one, at |Bo − Kim| ≈ 0.671. Practice 4 part 3 now uses two complex coordinates: sibling_of (180°, 0°) and rival_of (90°, 180°) applied to (1, i). The reader finds that sibling_of returns to h and rival_of does not. Neither case appears in the lesson body.
- Minor 7 (dropdown text). RankLab's query select used option labels of up to 43 characters. It now has grouped options "Head → Tail" under an optgroup for each relation, and a separate "Hide: the tail / the head" choice. The readout states the query. Pick text now scales as max(12px, min(1em, 6cqi)); measured sizes are under "Round-1 checks".
- Minor 8. RotateLab's inverse and composition patterns draw each fixed turn as a dashed arc with an arrowhead, in its relation's colour (capital_of 60°; city_in 30°, part_of 75°), inside the unit circle. The arcs count as obstacles for label placement. The prose names the arcs.
- Minor 9. Practice 1 now says "the new track joins B and E directly, and B and E are not counted as their own common neighbours".
- Leak check rerun after the changes (lab-strings.mjs regenerated with the new Spain path): see "Round-1 checks".

### Round-1 checks

Fresh build (dist-new-linkpred), preview on 7242 with --strictPort.
- planesweep (32 px profile; every choice × every slider step, others at default/min/max) at 390, 768 and 1280:
  - TransLab 804 states, RotateLab 1740, TypedLab 81, BorderLab 2, RankLab 348.
  - 0 issues at every width, including 768/32.
- labcross: 5 labs, 129 states, 0 issues at both 390/32 and 1280/16. The state count fell from 151 because the 43-option query select is now a grouped select plus a two-way choice.
- labelcheck 390: 0 issues.
- ctrldiff 390: 28 controls, 0 more than one screen from their drawing.
- minfont: smallest figure/lab text is 14.8 px at 390/32.
- Select text: 21 px at 390/32 (was 12 px). Width is 348/348 with no overflow. textscan: no clipped select option at 390/32, 768/32 or 1280/16.
- textscan at 390/32, 768/32 and 1280/16: no literals, leaks, word breaks or clipping. The three rawTex hits at 1280 are `\n` inside Python print calls in code blocks.
- States looked at: Spain merged on France with a zero step (both distances 0); RotateLab inverse and composition with their dashed fixed-turn arcs; Milan raw rank 19; the new R-GCN and results figures.
- Leak check: lab-values.json was regenerated, 2287 distinct values. Practice answers that coincide with lab values: 35 and 0.165 (generic, as before). 1.342 and 0.671 do not occur in any lab, output or body text. textscan answer leaks: none.
- npm run check:content: pass. check:repository: pass.

## Closure recheck (round 2, 17 December 2026)

Independent closure reviewer. Scope: the round-1 blocker, the nine minors and regressions from the changes. Server `http://localhost:4796` (`dist-review266`, build started 07:54:02). Every topic source is older than the build start (latest: the topic file 04:45, `LpLabs.jsx` 04:43); the programmes and saved JSON are unchanged. Evidence: session scratch `scratchpad/closure/lp/` (`sw2-*.txt`, `readouts2-*.txt`, `shots2/`, `cross2.txt`, `labcross2.txt`, `labcross-real2.txt`, `r4b/`).

**Verdict: ACCEPT.**

### Listed items

- **Blocker (TransLab symmetric): closed.** `transState` now puts Spain at S = (e, 0.5 + (e − 1)/2): (1, 0.5) at the default, so the 4.472 in the prose still holds, and (−1, −0.5) = France at e = −1. With the step at (0, 0) and e = −1 the lab reads "distance 0; … distance 0. Every fact holds exactly." (`shots2/390-32-trans-sym-zero.png`). The rewritten sentence matches the lab.
- **Minor 1: closed.** The R-GCN figure shows Paris on capital_of (W₁), and Paris and Lyon on city_in · ½ (W₂). The lead-in says "part of what France receives". The prose names the omitted messages (other borders neighbours, and Paris along has_capital⁻¹, which is correct for the triple France has_capital Paris) and ties the ½ to c₍ᵢ,ᵣ₎.
- **Minor 2: closed.** Models are neutral shapes (light circle, grey triangle, dark hollow square), and the row labels are neutral. Held-out facts and other true answers use red `#e8625b`, which no relation uses; pink now means only capital_of.
- **Minor 3: closed.** The tuning sentence gives learning rate 0.01 (against 0.02 for the shallow models), 800 steps and a share of one half. This agrees with my round-1 rerun of the eight-combination sweep (best mean validation MRR 0.813).
- **Minor 4: closed.** φ replaces σ in the R-GCN equation, and the prose distinguishes it from the logistic σ of section 6.
- **Minor 5: closed.** Section 6 states the DistMult penalty (0.001 × the sum of squared entries, as in the code). Section 7 states the encoder: two layers, 16 numbers per row, ReLU between them, learned starting rows (as in `rgcn_encoder.py`).
- **Minor 6: closed.** Recomputed:
  - Practice 3: Bo − Kim = (0.6, 0.3); Bo + r = (2.2, 2.6); |(1.2, 0.6)| = √1.8 ≈ 1.342. The two differences differ by 2(Kim − Bo) of length 1.342, so by the triangle inequality the larger distance is at least 0.671. Equality forces r = 0, which gives 0.671 for both.
  - Practice 4: sibling_of maps (1, i) to (−1, i) and back to (1, i); rival_of maps (1, i) to (i, −i), then to (−1, i) ≠ h.
  - Both solutions are correct and are now transfer tasks.
- **Minor 7: closed.** RankLab now has a grouped "Test triple" select (one optgroup per relation, options "Head → Tail") and a "Hide" choice. The select text is about 21 px at 390/32 (`shots2/390-32-lp-rank.png`). The prose instructions match the option labels ("Milan → Europe" under on_continent, hide the head; "Colombia → Peru" under borders, hide the tail). The readout states the query.
- **Minor 8: closed.** RotateLab inverse and composition draw the fixed turns as dashed arcs with arrowheads (`shots2/390-32-rot-inv-m60.png`, `390-32-rot-comp-105.png`). They are inside the frame and clear of labels.
- **Minor 9: closed.** The practice 1 wording is fixed.

### Regression checks

- **Sweeps.** `sweep2.cjs` uses the labcross-real stroke and fill test plus overlap, outside-svg, unplaced, literal, overflow and minimum-text checks, with the RankLab sweep updated for the new controls (28 triples × hide × model × ranking = 336 states). TransLab 8,044 states, RotateLab 580, TypedLab 90, BorderLab 36. Results: 0 issues at 390/32, 768/32 (TransLab included this time) and 1280/16. Smallest svg text 14.8 px at 390/32. No console errors.
- **Item-16 tools** (scratch copy, pointed at 4796):
  - `cross.cjs` at 390/32, 768/32 and 1280/16: 0 scrollers, 0 crossings.
  - `labcross.cjs` and `labcross-real.cjs` at 390/32 and 1280/16: 5 labs, 129 states, 0 issues.
  - `rule4.cjs`: R2, R3, R3box and R4 all 0.
- **Control distance.** 28 controls, none beyond one screen. The largest gap is 841 px at 390 (RankLab's "filtered" button to its drawing), within the 844 px limit; it is 554 px at 768 and 1280.
- **Leak check.** The new answers and setups (1.342, 0.671, (1.6, 2.3), (0.6, 0.3), (2.2, 2.6), (1, i), (−1, i), (i, −i), works_with, sibling_of, rival_of) were searched for, along with all earlier answers:
  - None occurs in the body before practice, the programmes, README, provenance or saved JSON.
  - None occurs in any of the 5,065 distinct lab readouts captured at 390/32, which cover every swept state, including the redesigned RankLab.
  - TransLab's France–Spain distance is 1.118·|e + 1|, which cannot equal 0.671 or 1.342 on the 0.25 grid.
- **Other checks.**
  - The four shown outputs are still byte-identical to my round-1 offline runs.
  - `find-jsx-comma-text.mjs` is clean.
  - CSS braces balance at 35/35.
  - No process words.
  - All 18 SHA-256 hashes in `ledger-row-proposal.json` match the current files.

### Minor (non-blocking, new)

- In RotateLab's composition pattern the two fixed-turn arcs, city_in `#83b4e8` and part_of `#9fb0c4`, are close in hue and hard to tell apart at 390. The readout names both turns, so this is optional.
