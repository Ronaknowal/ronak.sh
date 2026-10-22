# Graph Fundamentals (Adjacency, Laplacian, Connectivity) — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (two focused repairs; the figure set is strong)

**Evidence.**
- Production build at http://localhost:4795/learn/topic/graph-fundamentals-adjacency-laplacian-connectivity.
- All 29 `<figure>` drawings and the 7 `section.flow-lab` labs were captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. I looked at the desktop contact sheets of all figures and labs (`sh/gf-desk-0*.png`, `sh/gfl-0*.png`).
- Rendered text is in `text.txt`, geometry in `capture.json`, and the raw-notation scan in `scan.cjs`. All are in the scratch folder `conformance/batch08/`.
- The lesson was last revised on 6 October 2026 (`reading-flow-revision.md`), before the later skill updates. Paths below are relative to `src/learn/`.

## Material findings
1. **[C/E] The averaging lab's trajectory plot paints filled wedges instead of lines.**
   - `components/lesson-labs/graph-fundamentals-labs.css:46-47` sets `fill:` on `.gf-trace-0` and on `.gf-trace-1`/`.gf-trace-3`. These classes are shared by the polylines and the point circles. CSS overrides the polyline's `fill="none"` presentation attribute (`GraphFundamentalsDrawings.jsx:118`), so each trajectory is closed into a solid amber, neutral or cyan polygon.
   - In the lab "Which mean survives the updates?" (`desk-L05.png`), the plot reads as shaded areas between 6 and 2, which looks like probability mass or an integral. The caption describes "A is solid amber, B dashed neutral, C dotted cyan". The dashes are hidden under the fills, and the conserved-mean comparison (the lab's question) is hard to read.
   - Fix: scope the fill rule to the points, for example `.gf-trace-point.gf-trace-0 { fill: … }`, or add `.gf-trajectory { fill: none; }`. Then recheck all three update rules at steps 1 and 24, including the τ=.75 oscillation.
2. **[D] Practice answers on the page (failure mode 16).**
   - **Practice 7** ("U—V—W—Z with weights 1,2,1. Anchor U=0 and Z=12. Solve for V and W …") is §8's worked example:
     - F21 draws exactly that path with conductances 1,2,1 and boundary values 0/12.
     - The printed output of `first-hit-boundary.py` shows "boundary levels 0 / 12: ['0', '24/5', '36/5', '12']".
     - The prose after F21 says "V=24/5=4.8 and W=36/5=7.2", with the current check.
   - **Practice 9** (a triangle, one extra edge on a triangle vertex and an isolate, with duplicated records under trace(A³)/6) is F22's fixture relabelled: triangle A/B/C, leaf D on A, isolate E.
     - The prose gives A's coefficient 1/3 and the zero rule for degree below 2.
     - The program text says it "deliberately collapses repeated records" before computing trace(A³)/6.
   - Fix:
     - Change Practice 7 to a different path and anchors, for example U—V—W—Z with weights 2,1,3 and anchors U=10, Z=0, or move the worked example to weights 2,1,2.
     - Change Practice 9 to a structure not drawn in the body, for example a 4-cycle with one chord plus a pendant vertex. Ask for the effect of duplicates on both the triangle count and the degree.

## Diagram and illustration gaps
The foundational objects are drawn at first use, as real node-link and matrix-cell drawings with linked highlights:
- graph and adjacency side by side (F01);
- one row lookup (F02);
- direction, transpose and A versus Aᵀ (F03);
- walk lanes for A² (F04, lab L01);
- weak and strong components with the reachability matrix (F05);
- block structure of A and L by component (F06);
- local signed differences (F07);
- edge energy as squares (F08);
- signed incidence wiring (F09);
- the node → edge current → net outflow chain (F10);
- the single-edge outer product (F11);
- component indicators as the kernel basis (F12);
- circulation on a cycle (F13);
- normalization multipliers (F14);
- readings versus probability mass (F15);
- conservative transfer (F16);
- neighbor versus lazy snapshots (F17);
- harmonic interpolation with its energy parabola (F19);
- first-hit walks (F20, F21);
- triangle and clustering (F22, F23);
- GCN node mixing, channel mixing and ReLU (F24–F26);
- a dated availability cutoff (F27);
- COO → CSR (F28).

This matches the Spielman/Strang canonical pictures. Remaining gaps:
1. **Minor: the recorded karate network (§9, F29) is never drawn as a graph.** Only two degree bar charts and tables appear, so the "real data" step loses the object the whole lesson taught the reader to read.
   - Proposed drawing: a node-link layout of the 34 nodes with fixed coordinates (an offline, precomputed spring layout) in neutral.
   - Highlight node 0 in amber with its 16 incident edges drawn solid, and node 33 outlined.
   - Label the degrees "16" and "17" beside those nodes.
   - A short caption ties it to the "node 0 neighbors" CSR row.
   - Place it before the bar charts.
2. **Minor: the τ=.75 instability mode (F18) gives its amplitude growth only as a table.** Add a small stem plot of amplitude against update 0–4 on a fixed ±2.5 axis, with alternating signs visible, under the two mode drawings.

## Minor findings
1. **[B/E] Numbers glued to words in visible text.**
   - The F13 caption reads "A tree on three vertices has2 edges", and its edge labels read "flow1".
   - §2 reads "Starting result as identity encodes length0".
   - The L06 readout reads "The parabola uses fixed axes B0–8 and energy0–192" (`GraphFundamentalsLabs.jsx:45`).
   - The SVG `aria-label`s read "degrees2,3,1,0" (`GraphFundamentalsLabs.jsx:35`), "D stays4" (`:41`) and "step axis0–24" (`GraphFundamentalsDrawings.jsx:115`).
   - Restore the spaces.
2. **[C] Matrix tables scroll sideways at 768/200%** in 12 figures (F18 838/411 px, F29 877/411 px), and F27's scene scrolls at 390 px (540/350). F27 is a drawing, so it should recompose into a stack (edges above, constructed graph below) rather than scroll.
3. **[C] The labs repeat their drawings in tables.** L02 shows "Every signed coordinate of Lx", L05 shows the update matrix and all states, and L07 shows the outflow table. The skill asks labs to drop tables that repeat the drawing. Keep at most one exact table, below the readout.

## Verified clean
- Recomputed by hand and with Python:
  - Lx for x=[3,1,0,2,2] is [4,−3,−1,0,0], and the energy 2·4+1·1+0=9 equals xᵀLx;
  - S=HLH has entries −2/√6=−.816497 and −1/√3=−.57735;
  - the exchange step at τ=1/4 gives A 6→4.5;
  - mode [1,−2,1] has λ=3, so at τ=.75 the amplitudes are −1.25, 1.5625, −1.953 and 2.441;
  - the GCN row for B is 1/√6=.408248 and 1/3;
  - the harmonic B=4 from 3B=12.
- No raw `_`/`^`/TeX in learner prose. The scan hits are code identifiers and set braces.
- Page overflow is 0 at all three layouts, there are no console errors, and no SVG labels overlap or fall outside their drawing.
- Reading flow:
  - each section opens with a question, then the figure, then the walkthrough, equation and program;
  - the shared opening has the route;
  - figures and labs have no card chrome;
  - each lab has one to three controls under its drawing and opens live with no prediction UI.
- The colour vocabulary is followed:
  - amber for the selected row, operation or result;
  - neutral for fixed structure;
  - cyan dashed for comparison;
  - squares for anchors and "?" for undetermined values;
  - no green.
- Ten practice tasks, each with a hint and an explained solution. Programmes have recorded outputs.

## Corrections (2026-10-20, topic author)

Paths are relative to `src/learn/` unless they start with `docs/`. The check scripts are in the topic folder `docs/teaching/math-foundations-reading-flow/graph-fundamentals-adjacency-laplacian-connectivity/` (local):
- `check-conformance-corrections.py` recomputes values, enumerates lab reach and scans for leaks. Its output is `check-conformance-corrections.json`.
- `check-conformance-corrections-browser.cjs` runs the browser checks. Its report is `check-conformance-corrections-browser.json`.
- `karate-layout.py` regenerates the network coordinates.

Browser evidence: production build `dist-fix-graph` served on 127.0.0.1:5890 and checked at 1280×900, 390×844 and 768×1024 with 200% root text. The build has since been deleted and the port is free.

**Material 1 (filled trajectory wedges).**
- Change: in `graph-fundamentals-labs.css`, `.gf-trajectory` now has `fill:none`, and the trace fills are scoped to `circle.gf-trace-*`.
- Check: the browser check counted polylines with a computed fill other than `none`. The count was 0 for every rule (exchange τ=.25/.5/.75, neighbor, lazy) at steps 1 and 24, in all three layouts.
- Screenshots looked at: `desktop-L05-exchange-0.25-step1` and `desktop-L05-exchange-0.75-step24` (lines and dots only, with the oscillation visible), and `tablet200-L05-exchange-0.75-step24`.

**Material 2 (practice leaks).**
- Practice 7 now has a new context and new numbers: a heating pipe P—Q—R—S with conductances 2,1,3, held at 10 °C and 0 °C. The answers are Q=80/11 and R=20/11, and every edge carries 60/11.
- Practice 9 is now a four-cycle with a chord U—W and a pendant R on U. The coefficients are [1/3,1,2/3,1,0] and there are 2 triangles. A duplicated U—W record makes trace(A³)/6 equal 4 and raises the row sums of U and W from 4→5 and 3→4.
- Hints and solutions were recomputed with Fraction and numpy.
- Lab reach: all 81 anchor-slider states and the 4 toggle states were enumerated. None reaches 80/11, 20/11 or 60/11.
- Leak scan: answer and setup phrases were searched in the body source outside the practice blocks, in all programmes and recorded outputs, in the drawing components, and in the rendered text outside the practice blocks. There were no hits.

**Gap 1 (karate network never drawn).**
- Added `RecordedNetworkGraphFigure` in `GraphFundamentalsFigures.jsx`, placed before the degree bars.
- It is a fixed Kamada–Kawai layout of all 34 nodes and 78 ties. Node 0 is filled amber and its 16 ties are amber. Node 33 has a dashed cyan ring. Labels read "node 0 · degree 16" and "node 33 · degree 17", and the caption ties the figure to the CSR row.
- Screenshots looked at: desktop, phone and tablet200 versions of the recorded network.

**Gap 2 (τ=.75 amplitudes only in a table).**
- The amplitude table was replaced by a stem plot for updates 0–4 on a fixed ±2.5 axis, with alternating signs, plus a line giving the exact values.
- The values are asserted in the check script.
- Screenshot looked at: `desktop-mode-stems`.

**Minor 1 (glued numbers).**
- Spaces were restored in all the cited strings, in the remaining SVG titles and aria-labels (for example `potentials3…`, `U0 and Z1`, `row0…`, `step${i}`), and in "length 0".
- Check: the browser scan of rendered and SVG/aria text for `[A-Za-z]{2,}[0-9]` returns an empty list in all three layouts.

**Minor 2 (sideways scrolling).**
- F27 (availability) is now two drawings in a stacking grid: dated records with the cutoff, then the prediction graph. It no longer scrolls at 390 px.
- The `gf-wide-scene` min-width rules were removed.
- Narrow-container table padding was reduced and table headers may wrap.
- The indptr and CSR-excerpt tables were transposed, and the F18 table was removed.
- At 768/200% only two cell grids still scroll: the 4×4 six-decimal normalization operator (572/411) and the 3×3 six-decimal T (500/411). They are kept as exact cell grids by design.
- Page overflow is 0 in all three layouts.

**Minor 3 (labs repeating drawings in tables).**
- L02: the Lx table was removed.
- L05: the states table was removed. The update matrix is kept below the readout, and the line-style note was moved below the readout so the controls sit directly under the drawing.
- L06: the reduced-equation table was removed. The readout states 3B = rhs, and the Lx table is kept.
- L07: the outflow table was removed. The readout states B's net outflow.

**Lab extremes.**
- At desktop and phone, every select option, both ends of every range, every checkbox and every button (pressed up to 30 times) was driven.
- Result: the lesson stayed mounted, there were no page or console errors, no NaN, Infinity or undefined appeared in readouts or cells, and no labels or marks fell outside a lab drawing.
- Remaining geometry flags come only from KaTeX's internal brace SVGs.

## Closure (2026-10-20, same independent reviewer)

**Verdict: accepted.**

**Checked against the fresh production build at http://localhost:4795.**
- Ran `capture.cjs`, `labs.cjs`, `scan.cjs`, `ovf4.cjs` and `sweep.cjs`. The sweep covers 114 actions at 1280 and at 390 px: every range to Home and End, every select option, and every lab button pressed three times.
- Recomputed the changed practice answers with `recompute.py`.
- Evidence is in the scratch folder `conformance/batch08/closure/`.

**Material 1 (filled trajectory wedges): closed.**
- In `desk-L05.png` the trajectories are now lines with dots. The A line is solid amber, D is a flat dash-dot line at 4, and the curves converge to 2.

**Material 2 (practice leaks): closed.**
- Practice 7 (pipe P—Q—R—S, conductances 2,1,3, held at 10 °C and 0 °C). Recomputed Q=80/11, R=20/11 and a flow of 60/11 on every edge.
- Practice 9 (four-cycle U—V—W—Z with chord U—W and pendant R).
  - Recomputed 2 triangles and clustering coefficients [1/3, 1, 2/3, 1, 0].
  - With the duplicated record, trace(A³)/6=4 and the row sums of U and W become 5 and 4.
- No answer or setup phrase appears in the rendered body before §10 (80/11, 20/11, 60/11, "pipe", "chord", "pendant").
- The anchor lab (A and C from 0 to 8 on weights 2,1) cannot reach the practice values.

**Gap 1 (karate network): closed.**
- The new F29 is a node-link drawing of all 34 nodes and 78 ties.
- Node 0's 16 ties are amber, and node 33 has a dashed cyan ring. The labels "node 0 · degree 16" and "node 33 · degree 17" are legible at 1280, 390 and 768/200%.

**Gap 2 (τ=.75 stems): closed.**
- F18 is now a stem plot on a fixed ±2.5 axis with alternating signs: 1, −1.25, 1.563, −1.953, 2.441.

**Minor 1 (glued numbers): closed.**
- The rendered-text scan for `[A-Za-z]{2,}[0-9]` finds nothing apart from code and file names.

**Minor 2 (sideways scrolling): closed.**
- F27 now stacks at 390 px, with dated records and the cutoff first and the prediction graph below.
- At 768/200% the only scrolling region in the figures is F24's 3×3 six-decimal T grid (500/411 px). I accept keeping that exact cell grid as a deliberate exception.

**Minor 3 (labs repeating drawings in tables): closed.**

**Regressions: none found.**
- Page overflow is 0 at all three layouts.
- No page or console errors during the sweep, and no NaN, undefined or Infinity in readouts.
- The raw-notation scan is clean; its hits are code identifiers and set braces.
