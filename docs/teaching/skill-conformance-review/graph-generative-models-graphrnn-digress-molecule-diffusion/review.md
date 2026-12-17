# Graph Generative Models (GraphRNN, DiGress, Molecule Diffusion): review record

## Author record

New lesson, revision 1, full mode, written 17 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** Every outcome, sequence step, misconception, the visual question and the practice task of
the blueprint (`generativeGraphBlueprints` in
`src/learn/data/curriculum/generative-graph-expansion.js`) is taught. The research record, the
coverage map, the claim ledger and the four recorded departures from the blueprint — the unpublished
DDPM prerequisite, the absence of a real molecular dataset, the absence of RDKit, and not training a
3D model — are in [research.md](research.md).

**Prerequisite gap.** `denoising-diffusion-probabilistic-models-ddpm` is not in
`src/learn/data/lesson-manifest.json`, so the lesson does not link it. Section 4 teaches the
diffusion idea from scratch for the categorical case it needs (a fixed corruption with a closed form,
a network that predicts the clean data, one step back repeated), and the opening says so. Section 6
states the Gaussian forward process for coordinates without deriving it. When the DDPM lesson is
published, section 4 should link its forward-process and reverse-step sections and can be shortened;
nothing else in the lesson depends on it.

**Route and reading order.** Shared opening (summary, prerequisites, exploration, first-pass route),
nine numbered sections, then the shared ending (practice, further learning, technical references,
readiness and next study):

1. What a graph generator has to produce: the atom list and bond matrix drawn beside the molecule
   (AnatomyFigure), valence and the validity rule, the dataset table, `toy_molecules.py` with its
   verbatim output.
2. The same molecule has many orderings: OrderingLab (number the atoms, watch the matrix, count the
   orderings, automorphisms and distinct matrices), the sum over sequences, a check question.
3. Write the graph one atom at a time: GrowLab (two orderings, step by step, the vectors and the
   bandwidth), breadth-first orderings and proposition 1, GraphRnnFigure (the two recurrent
   networks), `graphrnn_rings.py` with its verbatim output, RingsFigure (generated graphs).
4. Corrupt the molecule instead: the categorical forward process and its closed form, NoiseLab
   (step and noise rule), marginal against uniform transitions, the cosine schedule, a check question.
5. Denoise with a network that ignores the numbering: DenoiseLoopFigure, equivariance and the
   invariant loss, the step back by marginalizing over the predicted clean graph, ReverseFigure with
   the lesson's own numbers, `digress_toy.py` with its verbatim output, extra features (deeper).
6. Molecules that live in space: the zero-centre-of-mass subspace, bonds read from distances,
   BondRuleLab (margin and position noise), `coordinates_edm.py` with its verbatim output, atom and
   molecule stability, a check question.
7. Score a set of generated graphs: EvalLab (four generators, uniqueness counted two ways),
   `evaluate_molecules.py` with its verbatim output, the blind spot of each metric, the relabelled
   duplicate split that leaks.
8. Deeper: the published results table, size extrapolation, cost, conditioning, the RDKit bridge.
9. Practice: eight tasks with hints and solutions (five core, three deeper; one asks for code).

**Programmes.** `public/learn-code/graph-generative-models/`: README.md, data-provenance.md,
`graphgen_common.py`, `toy_molecules.py`, `graph_orderings.py`, `graphrnn_rings.py`,
`digress_toy.py`, `evaluate_molecules.py`, `coordinates_edm.py`, `rdkit_bridge.py`, and the saved
results `toy-molecules.json`, `graphrnn-samples.json`, `digress-samples.json`,
`evaluation-results.json`, `bond-rule-positions.json`. Every output shown on the page is verbatim
stdout of a run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, NetworkX 3.3, CPU). RDKit is not
installed, so `rdkit_bridge.py` was not run, the page says so, and no output is shown for it. Nothing
was installed or downloaded; the data are built by the programmes.

**Wiring.** Manifest entry added in `src/learn/data/lesson-manifest.json` (route id
`graph-generative-models-graphrnn-digress-molecule-diffusion` →
`./topics/graph-generative-models.jsx`). No blueprint file was needed: the blueprint lives in
`generative-graph-expansion.js` and is read by the catalogue, and generated navigation is rebuilt by
the build. No shared component or CSS was edited; the lesson's drawing primitives
(`graphgen-reading-flow/GgShared.jsx`, `gg-reader.css`) are a copy of the link-prediction lesson's,
with the colour roles changed for elements and generators.

**Numbers in prose.** Every value quoted in the body comes from a programme's verbatim output or
was recomputed with the lab model (`src/learn/data/graph-generation-models.js`) by node scripts:
the ordering counts (120 orderings, 2 automorphisms, 60 matrices; star 24/5; ring 10/12), the
adjacency vectors and bandwidths of both orderings in section 3 (S₂ = 1 0, S₄ = 1 1 0 0 and
1 1 0 1, M = 2 and 4), the 16 breadth-first orderings writing 8 matrices, the schedule values
(ᾱ₁₀ = 0.899, ᾱ₂₅ = 0.494), the resampling arithmetic in the section 4 check question
(0.101 × 0.507 and 0.101 × 0.890 against the measured marginals 0.493/0.397/0.110), the step-back
row in section 5, and the bond-rule thresholds in section 6 (margin 0 drops the double bond;
above about 0.17 Å every ring bond is promoted and carbon 0 carries 6 bonds). The practice
answers were computed by hand and checked the same way (practice 2's vectors and bandwidths 4
and 3 against the model).

### Checks run

All on the final build (`dist-new-graphgen`, port 7246), Edge persistent profiles with a real
16 px or 32 px default font. Scripts and logs are in the session scratch folder
`scratchpad/graphgen/` (`tools/*.cjs`, `out/*.txt`, `out/ctrlfinal-*.json`, `shots/`).

- Programmes: `toy_molecules.py`, `graph_orderings.py`, `graphrnn_rings.py`, `digress_toy.py`,
  `evaluate_molecules.py` and `coordinates_edm.py` were run here; the four Output blocks on the
  page are byte-identical to their stdout. `rdkit_bridge.py` was not run (RDKit absent) and shows
  no output. Nothing was installed or downloaded. Run times measured here: GraphRNN about three
  minutes, the diffusion model about ten.
- Page: no document overflow and nothing outside the viewport at 390/32, 768/32, 1280/16 and
  390/16; no scrolling `.lesson-math-display`; no mid-word breaks; no console or page errors
  (`tools/page.cjs`). A separate scan of the rendered visible text (`tools/innertext.cjs`) found
  no raw TeX, no literal `undefined`/`NaN`/`Infinity`/`null`, and no process words; the only
  flagged word, "canonical", is subject vocabulary (RDKit's canonical molecule strings and the
  lesson's canonical form).
- Drawing labels (`tools/minfont.cjs`): smallest rendered label 14.8 px at 390/32 and 28.8 px at
  768/32 across all ten figures and labs; none below 12 px.
- Label against stroke, fill and other labels (`tools/labcross.cjs`, a copy of
  `docs/teaching/skill-conformance-review/item16-rendering/tools/labcross.cjs`): 5 labs, 68 states
  each, at 390/32 and 1280/16 — 0 issues. `tools/labelcheck.cjs` at 390/32 over the whole page
  (13 SVGs, 216 texts) and each lab's states — 0 issues, 0 errors.
- Control distance (`tools/ctrldiffg.cjs`, every control operated and every drawing, readout and
  table diffed): 18 controls at 390, 768 and 1280 with a 32 px font; none over one screen, largest
  gap 412 px at 390. The five controls reported as changing nothing are the already-selected
  default buttons.
- Build-level checks: `npm run check:content` and `npm run check:repository` passed. The site-build
  check is wired to the shared `dist/`, which another agent's older build owns; running the same
  script against `dist-new-graphgen` passed (6,353 page entries, sitemap of 317 canonical pages
  including this lesson, 261 published lessons).
- Practice leak check: every practice answer and distinctive setup number was searched in the
  rendered body, the programme outputs, the README and provenance; the only shared strings are the
  practice's own given values and generic ones (1.000, 190 as an input, the dataset size 729). The
  values a lab can print were enumerated: the bond-rule lab can print 18 distinct distances, none
  of them practice 4's 1.30, 1.25 or 2.55; no schedule value the noise lab prints equals practice
  3's 0.55 or 0.80 (closest 0.556). No reachable lab state reproduces any practice setup: the labs
  use the lesson's fixed molecule, the ring of 5 and the star of 5, while the practice tasks use a
  six-atom chain, a five-node ring, a three-atom line and two invented metric tables.
- Informative states looked at (screenshots in `scratchpad/graphgen/shots/`): every figure and lab
  in its default state at 1280/16 and 390/32, plus seven edited states at both widths — the star
  of 5 at ordering 120, the spread-out order fully written, uniform noise at steps 25 and 50, the
  bond rule at margin 0.30 with the atoms moved 0.2 Å and at margin 0 as placed, and the
  add-a-carbon set with uniqueness counted over matrices.

Findings found and fixed during these checks: labels outside their drawing in three figures
(heights raised, long headings shortened); atom indices colliding with bonds and with the matrix
(indices now sit inside the atom circle as C₀, and the matrix moved below the molecule); bond
distances written over their own bond (moved into the readout); the ring and ladder samples drawn
tangled (the layout now tries several starting circles and keeps the lowest-stress one; 0 edge
crossings in the twelve drawn samples); vector names off by one against the atom numbers (both are
now 0-based, S₀ … S₄); readouts printing 1 and 0.8 instead of 1.000 and 0.80; and the valence
message printing C0 instead of C₀.

### Open items for the reviewer

- `rdkit_bridge.py` is unrun (RDKit absent); it was written from the RDKit documentation.
- The data are a constructed toy dataset, not a published one; a real benchmark would need a
  download. This is stated on the page and in `data-provenance.md`.
- The DDPM prerequisite is unpublished, so section 4 teaches the diffusion idea locally; when that
  lesson appears, section 4 should link it and can be shortened.
- The element hues (`elementHue`) and the generator marks in the evaluation figure are
  lesson-local colour encodings; the Deep Learning visual vocabulary has no entry for element
  identity. A coordinator may want to record them there.
- `src/learn/data/generated/outlines/graph-generative-models-graphrnn-digress-molecule-diffusion.json`
  is deleted by the build now that the topic is published, as it was for the other lessons
  published this week; that generated metadata belongs to the integration owner.
- The shared `dist/` build and `npm run check:site-build` were left to the coordinator.
- Not done: a screen-reader pass and an observed beginner walkthrough.

## Closure

Round 1, 17 December 2026. Independent closure reviewer; I did not write this lesson. Server
http://localhost:4795 serving `dist-review271` (build started 09:20:19). Every topic source is older
than the build start: the newest, `GgLabs.jsx`, is from 09:10:31. Scratch evidence is in the session
folder `scratchpad/closure/graphgen/`: programme reruns in `run/`, item-16 tools copied to `tools/`,
the full-grid sweep in `grid/grid.txt`, the whole-page scans in `cross.log` and `rule4/results.jsonl`,
and screenshots in `shots/`.

**Verdict: not accepted.** Five blocking defects and fourteen minors are listed below.

### What was checked

- **Ledger hashes.** All 22 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match.
- **Programmes, rerun offline.** I ran them on Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 and
  NetworkX 3.3, all on CPU, with the HF offline variables set. None of them loads weights.
  - `graphrnn_rings.py`, `evaluate_molecules.py` and `coordinates_edm.py`: stdout is byte-identical
    to the Output blocks.
  - `toy_molecules.py` and `digress_toy.py`: stdout is identical except that the shown output
    leaves out the final `saved …` line (minor m1).
  - All five saved JSON files are byte-identical to the published ones. `graph_orderings.py` also
    reproduces the 120/2/60 and 16 BFS orders / 8 matrices counts.
  - `rdkit_bridge.py` cannot run here because RDKit is absent. No output is shown or invented for
    it. The page and README say so.
- **Content correctness, recomputed.**
  - Orderings: 120/2 = 60; star 24 → 5; ring 10 → 12.
  - S vectors S₂ = 1 0 and S₄ = 1 1 0 0 / 1 1 0 1, with M = 2 / 4; the BFS bandwidth argument.
  - Q_t closed form: the product has ᾱ = ∏α, because mᵀ1 = 1.
  - Cosine schedule, from the model and the saved alpha_bar (largest gap 5e-8): ᾱ₁₀ = 0.899,
    ᾱ₂₅ = 0.494.
  - Check question: 0.101 × 0.507 and 0.101 × 0.890.
  - ReverseFigure: posteriors 0.991/0.007/0.002, 0.910/0.084/0.006 and 0.910/0.022/0.068; mixed
    result 0.918/0.064/0.018.
  - Bond distances 1.51/1.51/1.50/1.51/1.21. Thresholds: margin 0 reads C=O as single; above
    0.16–0.17 the bonds are promoted.
  - 0.99²⁰ ≈ 0.82.
  - Validity, uniqueness and novelty definitions. The 95.0% leak is computed after identical rows
    are dropped, so every held-out hit really is "another atom order".
  - Equivariance and the invariant loss are taught correctly. So are the reverse step by
    marginalising over the clean guess, zero centre of mass, bonds from distances, and atom against
    molecule stability.
- **Frontier claims against the papers (arXiv HTML, read today).** These match:
  - DiGress tables 2–4 (99.0/96.2; 85.7/100/95.0; 85.2/100/99.9).
  - Table 6 (QM9 with explicit H): uniform 89.8/70.5, marginal 92.3/66.8 ±11.8.
  - Table 7 extrapolation: 2.6/2.2/0.0 and 87.3/85.6/80.5.
  - App. F.3: about 20% of GuacaMol cannot round-trip. App. F.2: 33.4% QM9 novelty.
  - Lemmas 3.1–3.3. Section 4.2: the extra features help but are not required.
  - EDM tables 1–2 (98.7/82.0; data 99.0/95.2; 91.9 with H). EDM margins 10/5/3, and both
    quotations are verbatim.
  - O'Bray: "arbitrary ranking", "no inherent scale", the train–test reference, and kernel choice
    by perturbation. The BA example says "any model can rank first".
  - GraphRNN: 80–90% (section 1), equations 5–7, Proposition 1 in §2.3.4, M chosen empirically in
    App. A.1.

  Wording imprecisions are minors m4–m6.
- **DDPM gap.** Section 4 teaches the diffusion idea correctly and adequately for the categorical
  case: a fixed corruption, its closed form, a network that predicts the clean data, and one step
  back repeated from pure noise. Section 5 completes the step back. The research record says
  section 6 states the Gaussian process "with its two numbers α and σ", but the page does not
  (minor m8).
- **Records and flow.**
  - The research record, claim ledger and four departures are consistent with the page.
  - The blueprint (`generative-graph-expansion.js`) is fully covered: outcomes, the six sequence
    steps, both misconceptions, the visual question and the practice task. The prerequisite
    graph-transformer lesson is linked.
  - The reading flow follows the skill's shared opening and ending.
  - Manifest entry and generated navigation (order 128) are present.
  - The anchors to the link-prediction (`#2-hide-edges-without-leaking-them`) and
    graph-transformer lessons exist. The temporal lesson links forward to this one.
- **Item 16, run from a scratch copy of the item-16 tools with real Edge font profiles** (32 px at
  390 and 768, 16 px at 1280).
  - `cross.cjs`, whole page: 0 scrollers and 0 crossings at all three widths.
  - `rule4.cjs`: R2, R3, R3box, R4 and R4ui are all 0, with no page errors.
  - My full-grid sweep (`tools/grid.cjs`) uses `labcross-real.cjs`'s SCAN on every reachable
    state: every choice × every select option × every slider step. That is 604 states per width:
    360 ordering, 10 grow, 102 noise, 124 bond-rule and 8 eval. Result: 0 crossings, label overlaps,
    outside-SVG labels, SVG scrolls or page overflow, and no undefined/NaN/Infinity/null in any
    readout.
  - Smallest drawing label: 14.8 px at 390/32, 28.8 px at 768/32 and 14.4 px at 1280/16.
  - Atom-index labels sit inside the atom discs, and no bond crosses an index label.
- **Screenshots I looked at** (`shots/`): every figure and table at all three widths, plus 21 lab
  states at each width. The lab states include the ring and star at ordering 120, the spread order
  fully written, uniform noise at steps 25 and 50, and the bond rule at margins 0, 0.16 and 0.30 as
  placed and moved 0.2 Å. They also include add-a-carbon counted by matrices.
  - Tables are styled at 1280/16. Nothing scrolls sideways. `gg-reader.css` braces balance (35/35).
  - `find-jsx-comma-text.mjs` is clean. No JSX run-ons and no process words; "canonical" is subject
    vocabulary.
  - Control gaps are well under one screen in the screenshots (largest about 470 px at 390/32,
    ordering slider to drawing).
  - The scans miss two problems visible only by eye: B4 and m9.
- **Honesty of results.**
  - The learning-free baselines are reported fairly, including where they beat the model: degree
    and ring TV, and 59% rings by rewiring.
  - The toy-data and unrun-RDKit limits are stated.
  - The record overclaims in three places: m1, and the hedges m2 and m3.

### Blocking defects

1. **Practice 2 solution is wrong** (topic jsx, practice 2 solution).
   - The solution says A, B, C, D, E "could come from a breadth-first search". It cannot: a BFS
     from A visits both neighbours B and E before C. The lesson's own `m.bfsOrders` lists only
     0 1 4 2 3 and 0 4 1 3 2 from A.
   - Neither order in the task is breadth-first. The clause "although A has none in common with
     it" is also garbled.
   - **Fix:** give a genuine BFS order (e.g. A, B, E, C, D: S₁ = 1, S₂ = 0 1, S₃ = 0 1 0,
     S₄ = 1 1 0 0, bandwidth 2), ask which order is BFS, and recompute with the model.
2. **Practice 2 leaks through OrderingLab** (OrderingLab "ring of 5", against practice 2).
   - The practice graph A–B–C–D–E–A is the lab's ring of 5. Both practice orders are reachable on
     the ordering slider: ordering 1 is identity, and another ordering gives [0, 2, 4, 1, 3]. The
     lab prints the full matrix for each, and S_i is just row i read backwards.
   - The author's leak note ("labs use … the ring of 5 … practice tasks use … a five-node ring")
     contradicts itself.
   - **Fix:** use a graph that no lab offers (e.g. a five-node "house", or a six-node graph), then
     re-run the leak check.
3. **Wrong number in section 4** ("uniform noise would pass through graphs ten times denser").
   - For 20 atoms, uniform noise bonds 2/3 of 190 pairs, about 127 bonds, against about 20 real
     ones: about six times, not ten.
   - **Fix:** correct the factor, or state the two densities (0.67 against about 0.11).
4. **Corrupted molecules are drawn with bonds running through other atoms**
   (`GgFigures.jsx` DenoiseLoopFigure; `GgLabs.jsx` NoiseLab).
   - With `running.at` and r = 12, the C₂–O₄ segment passes 7.9 and 8.7 units from the centres of
     C₀ and C₃. So the noisy molecule in the denoising figure reads as C₂–C₀–C₃–O₄, not "a wrong
     bond to the oxygen".
   - NoiseLab draws every resampled pair on the same layout. Pair 2–4 passes through C₀ and C₃,
     and pairs 1–3, 2–3 and 0–4 graze discs (12.4–12.6 against r = 12).
   - At uniform step 50 the drawing is a tangle whose seven bonds cannot be counted, and its atoms
     carry no indices (`shots/390-gg-noise-1.png`, `1280-fig4.png`).
   - **Fix:** draw corrupted graphs on a layout where no pair segment comes within r plus a gap of
     a third atom (e.g. a regular pentagon), or curve such bonds. Add atom indices in NoiseLab.
     Pick a wrong bond for the figure that does not pass through atoms.
5. **ReverseFigure prints 0.00 for a nonzero value** (`GgFigures.jsx` ReverseFigure).
   - The row "if the clean bond were none" shows "double 0.00" for 0.002. Item 16 forbids printing
     0 for a finite nonzero quantity.
   - **Fix:** show three decimals, or "<0.01".

### Minors

- m1. Two Output blocks (`toy-molecules-output.txt` and `digress-output.txt`) leave out the final
  `saved …` line of stdout. The author record says "the four Output blocks … are byte-identical",
  but there are five. Show the full stdout, or record the truncation.
- m2. The RDKit prediction after `rdkit_bridge.py` is unsupported for an unrun programme: "expect
  the validity to differ: RDKit rejects molecules our rule accepts, and, with charges allowed,
  accepts some it would reject". The bridge sets no charges, and RDKit's neutral C/N/O valences
  equal the toy rule. Hedge it ("may differ, for example through kekulization"), and drop the
  charges clause.
- m3. Section 7 states "the explanation is" for why the independent draw has lower degree TV. This
  was not tested. Hedge it ("a likely explanation").
- m4. Section 8 table, GraphRNN row. "Grid and community graphs" is imprecise. The paper reports
  about 80% against traditional baselines (Community, Ego, Grid, Protein) and about 90% against
  deep baselines on the small datasets, with the 80–90% average in section 1. Also, "80–90%" breaks
  at the dash at 1280/16; use a non-breaking dash.
- m5. O'Bray's Barabási–Albert ranking example varies histogram bins and σ, not the kernel; the
  kernel-switch example is on community graphs. Reword "by choosing those parameters" and check the
  section number.
- m6. "EDM leaves novelty out of its QM9 tables": the main tables leave it out, but appendix C
  table 5 reports it. Say "main tables".
- m7. Readiness says "Next in this module is the section's last topic", but this lesson is the
  section's last topic: order 128, and the next lesson is Boltzmann machines in another section.
  Reword.
- m8. Either add one sentence on the Gaussian coordinate noise (z_t = α_t x + σ_t ε, projected to
  zero centre of mass) or correct the research record's claim that the page states α and σ.
- m9. GraphRnnFigure: the "edge-level network" title sits below the S-labels, far from the cells it
  names, at every width. Move it next to the cell columns.
- m10. Bond-rule prose: between margins 0.16 and 0.17, C₀–C₃ (1.50 Å) is promoted before the ring
  bonds, which the lab shows. The prose mentions only the ring bonds.
- m11. Practice 5 solution: "a valid molecule outside the training set must be one of the 729 held
  out" holds only within 2–5 atoms. Add the qualifier that section 7's check question already uses.
- m12. NoiseLab uses a new seed per step, so stepping t shows unrelated draws, not the progressive
  corruption of one molecule; uniform at step 25 shows the clean molecule. Couple the uniforms
  across t, or say so in the caption.
- m13. The generated navigation lists the unpublished DDPM lesson as a prerequisite, and "Before
  you start" links to its planned page. This is shared behaviour; the coordinator should note it
  with the DDPM gap.
- m14. DenoiseLoopFigure's text label describes the noisy molecule but omits the changed element
  (atom 1 drawn as N).

### Coverage limits

- No screen-reader pass.
- The Hamilton chapter contents were not re-read.
- The paper checks used the arXiv HTML versions listed in research.md.

## Corrections

Round 1 closure findings, closed by the author on 17 December 2026.

### Blocking

1. **Practice 2 solution.** Rewritten on a new graph (see 2). The order now asked about as breadth-first, A, B, C, D, E, F on the prism, is one that `m.bfsOrders` lists; the second order, A, B, D, E, C, F, is not, and the solution says why (E, two steps from A, is written before A's neighbour C). Vectors and bandwidths (3 and 4) recomputed with the lab model; the garbled clause is gone.
2. **Practice 2 leak.** The graph is now a six-node triangular prism, which no lab offers (every lab uses five-atom graphs). Leak check rerun: the practice's vectors match no vector GrowLab prints and no matrix OrderingLab prints; the only coincidences are the one-entry vector "1", the two-entry vector "0 1" (GrowLab's S₂ in breadth-first order) and the bandwidth value 4, each shown by GrowLab for a different five-atom graph, so none gives away a six-node answer. Checked against the readouts of all 604 lab states.
3. **Section 4 density factor.** Now states both densities: about 0.11 for a 20-atom molecule against two thirds of 190 pairs (about 127 bonds) under uniform noise, "some six times denser".
4. **Bonds through atoms.** Corrupted molecules (DenoiseLoopFigure, NoiseLab) are drawn on a regular pentagon, `pentagon` in `GgMolecule.jsx`, chosen so every pair segment clears the other three atom centres by at least 22.1 units against r = 12 (computed). Atom indices are drawn inside the atoms in both. The figure's wrong bonds (1–2 double, 2–4 added) and atom 1 as N are named in the walk-through and the text equivalent. A sentence before NoiseLab says the same molecule is now drawn on a circle.
5. **ReverseFigure 0.00.** Values print with three decimals (0.002).

### Minors

- m1. Both truncated Output blocks now end with their `saved …` line; all six shown outputs are full stdout.
- m2. The RDKit sentence no longer predicts a direction or mentions charges; it says the neutral C/N/O valences agree and any difference would come from RDKit's extra checks such as kekulization.
- m3. "the explanation is" → "a likely explanation, which this lesson does not test, is".
- m4. GraphRNN row: "five graph families", about 80% against classical and about 90% against deep baselines (small graphs only), sections 1 and 4.4; non-breaking hyphen in 80‑90%.
- m5. O'Bray wording: on Barabási–Albert graphs, sweeping histogram bins and kernel width put every model first for some choice; on community graphs switching the kernel alone changed the winner.
- m6. EDM: "main QM9 tables … reporting it only in an appendix".
- m7. Ending: this is the section's last topic; the module continues with alternative architectures; temporal and link-prediction lessons linked as companions.
- m8. Section 6 now states the Gaussian coordinate noise, z_t = α_t x + σ_t ε, projected to zero centre of mass.
- m9. GraphRnnFigure: the "edge-level network" title now sits directly under the S labels, beneath the columns it names. (Placing it between the boxes and the cells put the h-to-cell arrows through it, which labelcheck flagged.)
- m10. Bond-rule prose: C₀–C₃ (1.50 Å) is promoted alone at 0.17 Å, the molecule still valid; the ring bonds follow at 0.18 Å and the molecule is rejected (thresholds recomputed with the lab model: 0.16 none, 0.17 only 0–3, 0.18 all).
- m11. Practice 5: "a valid molecule of 2 to 5 heavy atoms that is outside the training set".
- m12. NoiseLab uses the same two uniform streams at every t (keep test, then redraw), so stepping t shows one molecule being corrupted progressively; with the training frequencies, t = 0 and 10 show the clean molecule, t = 25 has 7 bonds and atom 1 as N, t = 50 has 6.
- m13. Recorded for the coordinator: generated navigation lists the unpublished DDPM lesson as a prerequisite and "Before you start" links its planned page. Generated files not edited.
- m14. The NoiseLab readout now names each changed atom ("C₁ now reads N"); the denoising figure's text and walk-through name atom 1 as N.

Also changed while closing: the author record's "four Output blocks" claim is superseded by m1 (six blocks, all full stdout).

## Closure recheck (round 2)

17 December 2026, same independent reviewer. Server http://localhost:4795 serving `dist-review273`
(build started 13:09:39); the newest topic source, the topic jsx, is 12:53:48, so the build covers
every change. Evidence in `scratchpad/closure/graphgen/`: `grid-r2/`, `rule4-r2/`, `shots-r2/`,
`zoom/`, `cross.log`, `run/`, `t3.mjs`, `t4.mjs`, `tools/deadctrl.cjs`.

**Verdict: ACCEPT.** All five blocking items and all fourteen minors are closed. Two small
observations are recorded below; neither blocks.

### The five blockers

1. **Practice 2.** Recomputed with `m.adjacencyVectors` / `m.bandwidth` on the prism
   (`t3.mjs`). A, B, C, D, E, F: S₁ = 1, S₂ = 1 1, S₃ = 0 0 1, S₄ = 1 0 1 0, S₅ = 1 1 1 0 0,
   bandwidth 3. A, B, D, E, C, F: S₁ = 1, S₂ = 0 1, S₃ = 1 1 0, S₄ = 0 0 1 1, S₅ = 1 1 1 0 0,
   bandwidth 4. `m.bfsOrders` contains the first order and not the second, so the BFS claim and
   the reason given (E written before A's neighbour C) are both right. The shared last vector is
   real. The garbled clause is gone.
2. **Practice 2 leak.** Checked against the readouts of all 604 lab states at each of the three
   widths (1,812 readouts, `grid-r2/readouts-*.txt`). None of the distinctive answers
   (0 0 1, 1 0 1 0, 1 1 1 0 0, 0 0 1 1) appears anywhere, and no lab prints a six-node graph or
   any vector longer than four entries. The coincidences the author names are real but harmless:
   "1 1" and "1 1 0" occur only inside GrowLab's five-entry S₄ for the five-atom molecule, at a
   different index and on a different graph, and bandwidth 4 is GrowLab's spread-out order.
   Neither hands a learner any part of the prism answer. Not a leak.
3. **Density factor.** Section 4 now gives both densities (about 0.11 against two thirds of 190
   pairs, about 127 bonds) and says "some six times denser". Correct.
4. **Bonds through atoms.** Recomputed the pentagon: over all ten pairs and all three other
   atoms, the smallest clearance is 22.11 units against r = 12, so no bond can pass near an atom
   in any state. Looked at DenoiseLoopFigure and NoiseLab at 390/32, 768/32 and 1280/16, including
   uniform t = 50 (`shots-r2/390-gg-noise-1.png`, `768-gg-noise-1.png`, `1280-fig4.png`): the
   bonds are clear of the atoms, atom indices are drawn inside the atoms in both, and the figure's
   drawing matches its caption (0–1, 1–2 double, 0–3, 2–4; atom 1 as N).
5. **ReverseFigure.** Three decimals: the former "0.00" now reads 0.002.

### The minors

All fourteen verified. m1: the two Output blocks end with their `saved …` line, and I reran the
programmes — all five shown outputs are now byte-identical to stdout, and the five saved JSON files
are byte-identical to the published ones. m2, m3, m5, m6, m7, m8 and m11 are reworded as described,
and I checked m5, m6 and m8 against the papers again. m4: the GraphRNN row now splits 80% against
the classical baselines from 90% against the deep ones on small graphs, cites sections 1 and 4.4,
and "80‑90%" no longer breaks (`shots-r2/1280-fig6.png`); "five graph families" matches the paper's
section 4.1, which lists Community, Grid, B-A, Protein and Ego. m9: the title now reads
"edge-level network, above" directly under the S labels, which names its columns without putting a
label under the arrows; accepted. m10: recomputed with the lab model — margin 0.16 promotes nothing,
0.17 promotes only C₀–C₃ and the molecule stays valid, 0.18 promotes the ring bonds and C₀ reaches
6 bonds, so the prose is exact. m12: stepping t with the training frequencies now shows one molecule
degrading (clean to t = 14, 7 bonds at t = 25, 6 at t = 50). m13 is recorded for the coordinator.
m14: the readout names each changed atom.

### The five controls that "change nothing"

Not dead controls. For every lab, pressing the already-selected first option changes nothing,
pressing the second option changes the drawing and readout, and pressing the first option again
restores the original state (`tools/deadctrl.cjs`, all five labs).

### Regression checks

- Hashes: all 22 raw-byte SHA-256 values in `ledger-row-proposal.json` recomputed and match.
- `grid.cjs` full sweep (every choice × every select option × every slider step; 604 states per
  width): 0 crossings, overlaps, outside-SVG labels, SVG scrolls, page overflow or
  undefined/NaN/Infinity/null, at 390/32, 768/32 and 1280/16. Smallest label 14.8 / 28.8 / 14.4 px.
- `rule4.cjs`: R2, R3, R3box, R4 and R4ui all 0, no page errors.
- `cross.cjs`: 0 scrollers at all three widths; 0 crossings at 390/32 and 1280/16.
- Rendered page text with every solution opened: no raw TeX, no literal undefined/NaN/Infinity/null,
  no console or page errors, no sideways scroll at any width.

### Recorded, not blocking

- r1. At 768/32 `cross.cjs` now reports 14 label overlaps in ReverseFigure, all of them 3 px of
  line-box slack between vertically adjacent rows (boxes 38 px tall on a 34.5 px pitch at 28.8 px
  text). A magnified look (`zoom/reverse-768-x3.png`, device scale 3) shows the glyph ink clearly
  separated and every row legible. The three-decimal fix widened the value labels enough to make
  the rows overlap horizontally, which is what exposed the slack. A false positive, but worth a
  little more row pitch in this figure the next time it is touched.
- r2. The Corrections section says "all six shown outputs"; the page shows five Output blocks
  (`rdkit_bridge.py` correctly shows none). A record slip, not a page defect.
