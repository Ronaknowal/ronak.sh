# Abstract Algebra, Groups, Symmetry & Actions — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/abstract-algebra-groups-symmetry-actions.
- All 56 `figure` elements (F01–F56) and all 4 labs (`section.flow-lab`: L01 composition, L02 colouring orbits, L03 coset products, L04 equivariance) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, and the contact sheets and selected full-size captures were inspected.
- No document-level overflow and no console errors. Figure tables scroll internally in 11 figures on desktop, 18 at phone width, and most figures at 768/200%.
- Every lab select, button and range was driven at desktop and phone width (140 states). No SVG text outside its drawing or overlapping, no NaN/∞ readouts, no page errors (`aas.log`).
- The full rendered text (172 kB) was read in page order.
- Python `-B` recomputed the following, and all agree with the page:
  - binary classes 6/6 and ternary classes 24 (C4) / 21 (D4);
  - D4 average of the raw capstone matrix: self 17/2, neighbour 35/4, opposite 33/4;
  - output (129, 507/4, 519/4, 513/4) with mean 2055/16;
  - raw commutator defect 14.
- Scratch is in `conformance/batch14/`: `aa-text.txt`, `aa.py`, `abstract-algebra-…/`, `…-labs/` and `sheets/aa*`.

## Material findings
1. [D] Seven of the nine practice tasks are answered on the page or reachable in a lab (failure mode 16):
   - **A** (`…jsx:354`, uv and vu for u=r²s, v=r³, and the inverse of uv): the complete 8×8 "row-after-column square-group table" printed beside L01 gives both products. L01 also lets the learner pick any g, h and tracked vertex and shows both routes.
   - **C** (`:360`, the stabilizer of (1,1,0,0) and whether it is the kernel): L02 lets the learner paint (1,1,0,0) and prints "Moves fixing this state". The kernel answer ("only e survives") is stated under F23.
   - **D** (`:363`, three-colour counts under C4 and D4 plus a separating pair): the body states "24 rotation classes become 21 D4 classes" and gives the pair (0,0,1,2)/(0,2,1,0) in F27. L02 with q=3 also prints both counts.
   - **E** (`:366`, refute the quotient for H={e,s}): F33 and the following paragraph give exactly this refutation (er=r versus sr=r³s), and L03 starts in that state.
   - **F** (`:369`, the cyclic shift tested on (1,1,1,1) versus (1,2,4,8) with s): F44 states "Input (1,2,4,8) gives the distinct routes (2,1,8,4) and (8,4,2,1)". L04 offers the shift rule with these defaults.
   - **G** (`:372`, 2x≡4 and 3x≡4 modulo 8): F53 lists exactly these solutions ("2 or 6 modulo 8 … unique solution 4").
   - **I** (`:379`, SymPy r*s): F41 states "SymPy p*q applies p first … its sr path is 1→2→2".

   Fix: change the objects, not only the wording.
   - A: use the hexagon group D6, with u=r⁴s and v=r⁵, or ask for a conjugate.
   - C: use the action on unordered pairs of vertices (the edges and diagonals).
   - D: use edge colourings, or four colours with only C4 versus D4 counts.
   - E: use the subgroup {e, rs}.
   - F: use a "neighbour-difference" rule, x₍ᵢ₊₁₎−xᵢ, with input (3,0,1,5).
   - G: use 4x≡8 modulo 12 and 5x≡8 modulo 12.
   - I: use s*r in SymPy.
   - Remove the full Cayley table from L01 or move it to an "after practice" reference.
2. [C] Several figures and labs are oversized, with repeated stacked squares and tables, so the mechanism they claim to show is lost.
   - **F45 (finite-group averaging)** is 5,936 px tall at desktop. It shows 8 summands, each as 4 stacked labelled squares, and each followed by a 4×4 table. The object being averaged is matrices, but no matrix is drawn as a cell grid: the matrices appear only as tables, which the module vocabulary forbids ("Matrices are cell grids… not boxes").
   - **L04 (equivariance)** is 5,159 px tall. It contains 6 squares, 5 accumulator diagrams, about 14 tables (eight 4×4 commutator tables) and a control block in the middle. Its controls are not under the visual they change, and most tables repeat the drawing (visuals-and-labs, "Labs are figures that respond").
   - F07, F08, F24, F27 and L02 repeat 8–16 full squares, each with a two-line text legend.

   Fix:
   - F45: replace with one row of eight small 4×4 heat-map grids (P_g⁻¹WP_g), whose cell outlines are coloured by relation class (self blue, neighbour gold, opposite rose), then a "+ … ÷ 8 =" to one averaged grid. Keep one traced square route (g = r) beside the first grid.
   - L04: keep the two-route square comparison and one 4×4 defect grid under the controls. Move the commutator tables into a collapsed "all eight matrices" disclosure.
3. [C] Every square drawing is followed by a visible two-row text legend ("Position 0 A Position 1 B / Position 2 C Position 3 D"), which repeats labels already on the drawing.
   - At 390 px the legend's last value touches or overruns the right edge (F04, F05; L02 "Position 1 0").
   - Within L02, the circle glyph changes meaning between panels. In the painted squares, the circle's fill is the colour value (amber = 1, cyan = 0). In the "Apply s" cycle panel directly below, the same numbered circles are coloured by position identity (0 cyan, 1 amber, 2 rose, 3 pale). This is unexplained locally, contrary to review checklist 14.
   - Lessons-wide, the numbered circle carries the address while its fill follows the attached label. That is the right idea, but it is never stated at F01.

   Fix:
   - Move the position/value lists into the text alternative.
   - State the encoding once at F01: "number = fixed address; fill = the object or colour sitting there".
   - In the L02 cycle panel, draw the arrows on plain neutral circles and keep identity hues for the attached values only.
4. [B] Captions duplicate the following paragraph almost sentence for sentence, and the page carries implementation and process prose.
   - F14–F16, F20–F23, F29–F35 and others each have a caption, then a paragraph restating it, then a third paragraph with the formal statement.
   - Each program has a cost note ("Each composition/image costs constant work…", "The direct audit can test up to |G|²|H|² representative combinations…", "Naive products use O(|G|m³) arithmetic").
   - Version receipts appear in prose ("Recorded new output uses Python 3.12.14 and SymPy 1.14.0").
   - Lab manuals appear ("Reset restores r,s,vertex 1,stage 2", "Switching to q=2 reduces existing indices modulo 2").
   - Disclaimers are repeated ("not a calibration recommendation", "does not tell us whether outputs around 128 V make sense").

   Fix: keep one interpretation per figure (caption or paragraph, not both). Cut the cost and version notes to one line in the setup paragraph, and replace lab manuals with the lab's question.

## Diagram and illustration gaps
1. **Finite-group averaging as matrix grids (core, section 8).** See material finding 2. The proposed drawing is eight 4×4 grids that sum to the tied grid, with the relation-class colouring of F42 reused so the reader sees that averaging fills each orbit of cells with its mean.
2. **The quotient as a collapsed Cayley table (section 6).** F32 states the 2×2 class table in text. Proposed drawing: the 8×8 Cayley table with rows and columns ordered rotations-then-reflections and shaded by coset. The four 4×4 blocks are each uniformly one coset, visibly collapsing to the 2×2 sign table. Beside it, the same table ordered by the cosets of {e,s} shows mixed blocks, so the failure of a quotient is visible.
3. **Representation versus permutation matrix (section 7, minor).** F36/F37 show the 4×4 P_r as a table with a 1 per row. Draw it as a 4×4 cell grid with the four 1-cells filled and an arrow from each source column to its destination row on a small square beside it.

## Minor findings
1. [E] Raw underscore notation appears in learner prose in the central equivariance definitions (52 DOM hits including file names): "F(P_gx)=Q_gF(x)", "WP_g=Q_gW", "C_g=WP_g−P_gW", "P_g by placing a 1 in row g(i)". Use subscript characters (P_g → P𝑔 or KaTeX inline).
2. [C] F42's accumulator diagram has its sum node label ("7") in dark grey on the rose node, which is unreadable at desktop size. Use the readout colour.

## Verified clean
- Coverage: all ten blueprint outcomes:
  - composition order with words, permutations and matrices;
  - the group laws with counterexamples;
  - subgroup test, cosets and Lagrange;
  - actions, orbits, stabilizers and kernel;
  - orbit–stabilizer and Burnside with cycle counting;
  - homomorphisms, normality (sufficiency and necessity) and the first isomorphism map;
  - representations, invariance and equivariance;
  - tied weights with a group-average proof and Frobenius projection;
  - the ring/field branch with units, zero divisors and the gcd criterion;
  - the audit capstone.
- Conventions are stated: rightmost-first composition and the D4/D8 naming. No false statement was found.
- The basic object is drawn first and traced: the addressed square with attached labels (F01), one move on all positions, then the eight-map catalogue (F03). The real-object canonical pictures are present: the Cayley graph (F11), orbit graphs (F17/F20), the cycle diagram (F26) and the equivariance commutative square (F38).
- Labs open with live results, have no prediction UI, and their controls act on the topic's entities (moves, painted vertices, subgroup representatives, readings and weights).
- Ten standard-library programmes and a SymPy route have outputs. Every practice task has a hint and an explained solution. Task H requires a genuinely changed computation.

## Corrections (2026-10-21, author fix pass; awaiting reviewer confirmation)

Files changed: `src/learn/data/topics/abstract-algebra-groups-symmetry-actions.jsx`, `src/learn/components/lesson-labs/AbstractAlgebraDrawings.jsx`, `AbstractAlgebraFigures.jsx`, `AbstractAlgebraLabs.jsx`, `abstract-algebra-figures.css`. Models, programmes and their recorded outputs are unchanged. Stable IDs, `mechanism` values, lab ids and section headings are kept.

Checks (topic folder, local): `check-conformance-corrections-r1.cjs` (rendered checks plus a 477-state lab sweep at 1280 and 390 px), `check-auditor-selftest-r1.cjs` (shows the geometry audit flags a label crossed by a stroke and two overlapping labels), `check-practice-leaks-r1.py` (phrase search in body, SVG/aria labels, screen-reader tables, every swept lab state and every programme output; lab-reach checks; exact recomputation of every practice answer). Evidence: `conformance-corrections-r1/summary.json`, `report.json`, `leaks.json` and 180 element screenshots (`1280-*`, `390-*`, `768-200-*`). `node scripts/find-jsx-comma-text.mjs` passes on all changed .jsx files.

Material 1, practice leaks. Tasks now use new objects and new numbers, with hints and solutions recomputed by `check-practice-leaks-r1.py`:
- A: the hexagon group D6, with u = r⁴s and v = r⁵. No lab acts on D6. The full Cayley table was removed from L01.
- C: conjugation action of D4 on its four reflections. Orbit {s, r²s}, stabilizer {e, r², s, r²s}, kernel {e, r²}, so the action is not faithful. No lab offers conjugation. The reviewer suggested unordered vertex pairs, but every pair is a two-mark colouring that L02 can paint, so that would still leak.
- D: four colours, 70 rotation classes and 55 D4 classes, pair (0,1,3,3)/(0,3,3,1). L02 offers only two or three colours.
- E: refute with H = {e, rs}: er = r lies in rH, but (rs)r = s lies in sH. Then N = {e, r²} is normal and D4/N is C2×C2. L03 offers only {e, s} and C4.
- F: neighbour-difference rule on (3,0,1,5) with s, plus rotation equivariance. L04 has no such rule, and its tied family is symmetric.
- G: 4x ≡ 8, 4x ≡ 10 and 5x ≡ 8 modulo 12.
- I: three-factor word r s r² against `r*s*r**2`, and `stabilizer(1)`.
- Accepted overlaps, recorded in the script: (1) the SymPy table lists the image array (2,1,0,3) of r²s, but task I still has to find which move fixes 1; (2) L04 shows P_s x for any reading, but task F needs the difference rule, which no lab offers.
- Result: `leaks.json` shows no problems.

Material 2, oversized figures and labs.
- F45/G47 is now one traced g = r column route and a row of eight 4×4 heat-map summand grids P_g⁻¹WP_g, with outlines coloured by relation class, then "÷ 8 =" the averaged grid (17/2, 35/4, 33/4). It is under 666 px at 1280 px (was 5,936 px).
- L04 is now a commuting square of column vectors plus the W grid and the commutator grid for the selected move, with controls directly beneath. The eight commutators are in a collapsed disclosure. It is 916 px at 1280 px (was 5,159 px).
- Every matrix is drawn as a cell grid (MatrixGrid), not a table.
- F07/F08/F24/F27/L02 were recomposed. Associativity is one route plus a bracket drawing. Orbit lists, the binary classes, the stabilizer and chirality use compact mini-square glyphs that wrap. Redundant visible tables became screen-reader tables.
- Gap 2: G33 now draws the 8×8 Cayley table in two orders. Ordered by the rotation cosets it has uniform blocks collapsing to the 2×2 sign table; ordered by the cosets of {e,s} it has mixed blocks.
- Gap 3: P_r is a 4×4 grid with filled 1-cells beside the source→destination arrows (G39, G40).
- G26 is now a true cycle diagram drawn on the square.

Material 3, two-row legend. It was removed from every square. Values are now labels on the drawing, and the full position/value list is in each drawing's text alternative. F01's caption states the encoding: number = fixed address; fill and adjacent label = the object there; in arrow diagrams the circles are plain addresses. In the L02 cycle panel the arrows run on neutral circles, and only the attached values carry colour.

Material 4, captions and process prose.
- Captions are now encoding keys only, or removed; each figure has one walk-through paragraph. Duplicated formal paragraphs were merged.
- Visible figure titles were removed (they remain as the accessible name).
- Cost notes were cut to one line in the setup paragraph. The version receipt was removed. Lab manuals were replaced by each lab's question. The calibration disclaimer is now stated once.

Minor 1, raw underscores. All P_g, Q_g, C_g, W_{g(i),g(j)} and similar now use `<sub>`/`<sup>` in prose, and tspans or Unicode subscripts in drawings. The rendered-text scan (outside code and KaTeX) finds no raw `_`, `^`, TeX or literal undefined/null/NaN/Infinity. Missing values display as "—".

Minor 2, F42's "7". The accumulator now puts a dark Σ on the rose node and "= 7 V" in readout amber beside it. The global dark-text-after-node CSS rule was replaced by an explicit on-node class.

Rendered results, at 1280 px, 390 px and 768 px with 200% text:
- 0 console errors.
- 0 text–text, text–stroke, text–node or outside-drawing hits in all 60 figures and labs, and in all 477 swept lab states at 1280 and 390 px. The sweep covers every L01 pair; all 81 three-colour paintings under D4 and C4, plus q = 2; every L03 choice; and the L04 modes × moves × extreme readings, an invalid draft, and extreme tied weights.
- No document overflow.

Still open:
- A few text tables scroll sideways inside the figure at narrow widths: G53 at 390 px; G04, the L02 tally, G58, G51 and G53 at 768 px with 200% text.
- No screen-reader pass was made.

### Follow-up (2026-10-21): tables, equations, positional words

- Tables with three or more columns become labelled row cards (each value beside its column name) when their container is narrower than 40rem. Two-column tables wrap. The table container is full width, which fixes G49's table collapsing beside its drawing. The overflow hint now tests sideways overflow only.
- Five display equations that scrolled at 768 px with 200% text are broken into more lines: the encoding rule, Lagrange, orbit–stabilizer, Burnside and Frobenius.
- Positional words that break when panels stack were replaced by panel/grid headings or by route names: G18 and G46 captions; prose for G27, G41, G46, G48, G52 and L04.
- `check-conformance-corrections-r1.cjs` now also counts any shown scroll hint. Rerun at 1280, 390 and 768/200%: 0 sideways-scrolling tables or equations, 0 audit hits, 0 hits in 477 lab states per sweep, no raw notation, no console errors, no document overflow. `leaks.json` shows no problems and the auditor self-test passes. Screenshots were regenerated.
- The earlier "Still open" table item is closed. Still open: no screen-reader pass.

## Closure (2026-10-21, independent closure reviewer)

Verdict: **not closed — one material regression remains** (L04 at 768 px with 200 % text). Everything else in the original findings, the diagram gaps and the minor findings is closed.

What I checked, on the review server build (`http://localhost:4795/learn/topic/abstract-algebra-groups-symmetry-actions`):
- Static scan of all 56 figures at 1280, 390 and 768/200 %: no console errors, no document overflow, no table or equation scrolling sideways, no SVG label outside its drawing or overlapping, no literal undefined/null/NaN/Infinity. The only raw-notation hits are set braces, file names and Python's `^` (XOR), all of which are correct. The label-on-stroke hits all come from `aa-axis` lines that end at vertex centres under opaque discs; on the drawings nothing runs through a label.
- Lab sweep, 479 states at each width (1280, 390, 768/200 %):
  - L01: all 64 g×h pairs, with tracked positions;
  - L02: all 81 three-colour paintings under D4 and under C4, then back to q = 2;
  - L03: every subgroup and representative;
  - L04: 5 rules × 8 moves × 4 readings, the weight ranges at ±4, six invalid drafts, the disclosure and Reset.
  - At 1280 and 390 px there are 0 findings and 0 errors. At 768/200 % there are 34 findings, all the defect below.
- Rendered practice solutions were opened and read (`practice.txt`). `node scripts/find-jsx-comma-text.mjs` passes on all five topic .jsx files.
- `python -B verify.py` recomputes every new practice answer, and all of them agree with the page:
  - A: in D6, uv = r⁵s by the route 0→5→5, vu = r³s by 0→4→3, and (uv)⁻¹ = r⁵s.
  - C: conjugation is an action (checked for all 512 triples). The orbit of s is {s, r²s}, its stabilizer is {e, r², s, r²s}, the kernel is {e, r²}, and the action is not faithful. The other orbit is {rs, r³s}. Every exchange statement in the solution is right.
  - D: 70 rotation classes and 55 D4 classes. s(0,1,3,3) = (0,3,3,1), which lies outside the rotation orbit.
  - E: the cosets of {e, rs} are as stated. (rs)r = s lies in sH = {s, r³}, while er = r lies in rH = {r, r²s}. N = {e, r²} is normal and every coset squares into N, so D4/N ≅ C2×C2.
  - F: P_s x = (3,5,1,0), W P_s x = (2,−4,−1,3), Wx = (−3,1,4,−2) and P_s Wx = (−3,−2,4,1). W commutes with all four rotations (exhaustive over a grid of inputs) and with no reflection.
  - G: {2,5,8,11}, none, and {4}.
  - I: lesson r s r² = r³s with route 0→2→2→3. SymPy `r*s*r**2` = rs with vertex 0→1. stabilizer(1) = {e, r²s}, and the images of r²s are (2,1,0,3).
  - H, unchanged: 19/2, 35/4, 33/4, output (133/4, 67/2, 37, 149/4), mean 141/4, defect 0.
  - The G47 route values (8,1,2,4) → (58,79,128,212) → (79,128,212,58) and the average 17/2, 35/4, 33/4 are right.
  - The G33 coset-shaded Cayley table was spot-checked row by row (rows s and rs, entries r·s and s·r).
- Answer leaks: I searched the body, captions, SVG labels, programme output and every swept lab state. There are no D6/hexagon products, no 70/55, no (0,1,3,3), no {e, rs} cosets, no D4/N identification, no (3,0,1,5) or difference rule, no modulo-12 congruences, and no `r**2*s*r` or stabilizer(1). L01 has no Cayley table, L02 offers only q ∈ {2,3}, L03 offers only {e,s} and C4, and L04 has no difference rule.
  - Accepted partial overlaps: (a) the normality figure computes one conjugate, r s r⁻¹ = r²s. This is a single building block of task C, not its orbit, stabilizer or kernel. (b) The set {e, r², s, r²s} appears as the kernel of a different action, the one on the opposite-mark configurations. (c) The overlaps the fixer recorded for the SymPy array and the L04 shift. With S = P_r, the difference-rule routes could be derived from the L04 shift readouts only by an argument a learner would have to supply.
- Compacted figures still show their mechanism:
  - G47: one traced g = r route, eight heat-map summands with class outlines in fixed positions, then ÷8 to a class-constant grid. That is what "averaging fills each orbit with its mean" needs.
  - L04: a commuting square with the W grid and the commutator grid; the controls sit directly beneath and the eight commutators are in a closed disclosure.
  - The L02 cycle panel uses neutral address circles with coloured values. F42's "= 7 V" is readable. G39/G40 now show P_r as a filled cell grid.
- Row cards (e.g. G49 at 768/200 %) are labelled, and a not-applicable identity shows "—". The left/right scan finds only algebraic left/right uses and reading-order "above/below".

Remaining item, **material**:
- **L04 commuting square overflows the page at 768 px with 200 % text** when the readings contain quarter values at the range ends.
  - Input: `-20,-19.75,0.25,20`, under any rule (tied, raw, C4 average, D4 average, shift) and most moves.
  - The second column of the square (`P_g x`, `WP_g x`, `P_g Wx`, in `.aa-cd-corner` / `.aa-vector`) reaches x = 804 in a 768 px viewport. The document scrolls sideways (804/768) and the entries are cut, e.g. "−170.8…".
  - Integer extremes and the defaults do not trigger it, and 1280 and 390 px are clean. The fixer's sweep evidently did not include multi-digit fractional values.
  - Required fix: let the commuting square wrap or stack its two columns when its container is narrow, or size the vector cells to their content inside a container that wraps. Then re-sweep L04 at 768/200 % with readings such as `-20,-19.75,0.25,20` and `-19.75,-19.75,-19.75,-19.75` under every rule and move.
  - Evidence: `lab-768b-*.png`, `l4-768b-rot-frac-m7.png`, `labfind-768b.json`.

Not checked: no screen-reader pass (recorded as still open by the fixer).

Evidence folder: `C:/Users/ronak/AppData/Local/Temp/claude/C--Personal-Projects-and-files-Portfolio/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/conformance/closure/aa/`:
- `report-static.json`;
- `body-*.txt` and `practice.txt`;
- `desk-/phone-/tab200-F01…F56.png` and `sheet-*.png`;
- `labsweep.cjs`, `labfind-{1280,390,768b}.json`, `labstates-*.txt` and `lab-*.png`;
- `l4state.cjs`;
- `verify.py` and `leaks.txt`.

### Follow-up (2026-10-21): commuting-square overflow in L04

- The defect: with extreme quarter readings (for example −20, −19.75, 0.25, 20), L04's commuting square ran past a 768 px viewport at 200% text and cut its entries.
- The fix is in `CommutingRoutes`, which is also used by G41 and G46. When its container is narrower than 34rem, it switches from the 2×2 square to two labelled vertical chains, "through the top corner" and "through the bottom corner". The chains wrap and stack. The wide square is unchanged.
- `check-conformance-corrections-r1.cjs` now flags page overflow and any lab text or drawing beyond the viewport in every lab state. It also sweeps L04 at all three layouts. That sweep covers every rule × every move × five extreme fractional readings: both range ends, quarter steps and the longest-printing values.
- Results at each layout: 0 page overflow, 0 cut or beyond-viewport elements, and 0 audit hits. The 1280 and 390 px sweeps cover 677 states each; the 768/200% sweep covers L04's 200.
- The leak check stays clean. Its D phrase was narrowed to "total440" because a lab output of 440.25 V matched the bare number.

## Closure recheck (2026-10-22, independent closure reviewer)

Against the production build at http://localhost:4795. Scratch: `conformance/closure/aa2/`:
- `l4sweep.cjs` and `l4sweep.json`, with captures in `shots2/` (`shots/` holds a superseded first run);
- `tab-tied.png`;
- `scan.log` and `scan/`: the static regression scan, compared with `aa/report-static.json`.

Verdict: **accepted.** The L04 overflow is closed.

- **L04 sweep (`l4sweep.cjs`).**
  - Coverage: every rule (tied, raw, C4 average, D4 average, shift) × all 8 moves × 8 readings, at 1280, 390 and 768 px with 200% text. For the tied rule, five weight sets were also tried: none, (−4, −4, −4), (−3.75, −3.75, −3.75), (3.75, −3.25, 3.75) and (−0.25, −0.25, −0.25). That is 576 states per layout.
  - Readings:
    - `-20,-19.75,0.25,20`
    - `-19.75,-19.75,-19.75,-19.75`
    - `19.75,-19.75,19.75,-19.75`
    - `-20,-20,-20,-20`
    - `20,20,20,20`
    - `-19.25,-18.75,-17.25,-16.75`
    - `0.25,-0.25,0.75,-0.75`
    - `-13.75,19.25,-11.75,17.25`
  - What each state is checked for: page overflow; any element in the lab beyond the lab's box; any element whose content is clipped; bad text; and rejected input.
  - Result: 0 findings and 0 console errors at all three layouts.
    - The widest content reaches x = 730 at 768@200%, x = 370 at 390 and x = 1104 at 1280.
    - The longest printed value is "−166.96875".
    - At 768@200% the commuting square becomes the two labelled chains, "through the top corner" and "through the bottom corner", and every entry is whole (`tab-tied.png`).
    - Check: all weights −3.75 with x = (−20, −19.75, 0.25, 20) gives −3.75 × (−19.5) = 73.125 in every entry, as shown.
  - The only other thing the sweep recorded is the native readings text box scrolling its own text when a long reading string is wider than the box (165–409 px). That is normal input behaviour, not overflow.
- **Regression:** the static scan matches the earlier closure scan at every layout, with no new or removed issues. It shows 0 console errors and 0 overflow. `find-jsx-comma-text.mjs` on the topic .jsx files: 0 hits.
