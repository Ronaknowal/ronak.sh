# Spectral Graph Theory — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

**Evidence.**
- Production build at http://localhost:4795/learn/topic/spectral-graph-theory.
- All 34 `<figure>` drawings and the 10 `section.flow-lab` labs were captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. I looked at the desktop contact sheets of all of them (`sh/sg-desk-0*.png`, `sh/sgl-0*.png`).
- Rendered text is in `text.txt` and geometry in `capture.json`. The page-overflow probe is `ovf4.cjs` and the numbers were recomputed with `python -B sg_chk.py`. All are in the scratch folder `conformance/batch08/`.
- The lesson was last revised on 7 October 2026 (`reading-flow-revision.md`). Paths below are relative to `src/learn/`; the topic file is `data/topics/spectral-graph-theory.jsx`.

## Material findings
1. **[D] Practice answers on the page (failure mode 16).**
   - **"Solve a changed ridge filter"** (`spectral-graph-theory.jsx:261`, unit three-node path, x=[0,1,0], α=1) is the worked example.
     - F24 and its lab (L08) open on exactly that case.
     - They show the I+αL rows and print "At α=1, the middle impulse becomes (¼,½,¼). The fit cost is 3/8 and edge energy 1/8, totaling 1/2", which is the requested total and energy check.
     - The task is not "changed" at all.
   - **"Read the block signal before dividing"** (`:246`, x=[1,1,1,−1,−1,−1] at bridge .2 and .5) is answered in §1.
     - F03 computes ".2 × 4 = .8" for that signal.
     - F02's caption says "Increasing CD to 0.5 would make this row result 1".
     - F09 gives the related unit-norm energy .133333 against λ₂=.122027, which answers "is either number λ₂?".
   - **"Change the group values and disconnect"** (`:249`, start [4,1,1,−2,−2,1]) reuses F25's initial vector (4,1,1,−2,−2,1). The F25 caption states "For any positive bridge the exact limit is 0.5 at every node", which answers the task's second question outright.
   - Fix:
     - Ridge task: use a four-node path with x=[0,2,0,0] and α=½, or keep the three-node path with α=2. The answer is then (2/7, 3/7, 2/7); check that α=2 is outside the lab's ridge-slider range, or cap the slider.
     - Block-signal task: use x=[2,2,2,−1,−1,−1] at bridges .3 and .8.
     - Heat task: use a new start such as [3,0,0,1,1,−2].
     - Then rescan the body, figures and lab ranges (the ridge slider and heat time) for the new values.
2. **[C] The eigengap, the decision that picks k in §5 and §9, is never drawn.**
   - The page tells the reader that "an eigengap separates this selected block" (§9) and uses three lowest modes for three groups (§5).
   - The blueprint lists the misconception "The eigengap certifies a true number of communities".
   - The only spectrum shown is a table in L01 and λ dots on the gain-curve axes of F22 and F23.
   - The canonical spectral-clustering picture (von Luxburg 2007, Figs. 2–4) plots eigenvalue against index next to the eigenvectors. Without it the learner cannot see what "a gap after k" looks like, or when it is absent. See gap 1.
3. **[E] Page-level horizontal overflow at 768 px with 200% text.**
   - The document is 24 px wider than the viewport. The `body` has `overflow-x:hidden`, so the right edge of two lab controls is clipped rather than scrollable:
     - the cut-graph select "Two equal triangles / Unequal degrees and tail" reaches 770 px;
     - the filter-signal select "Groups plus local variation / Two constant groups…" reaches 792 px.
   - Evidence: `ovf4.cjs` output.
   - Fix: give the lab `<select>`s `max-width:100%` (or let the control row wrap them onto their own line) and recheck at 768/200%.

## Diagram and illustration gaps
The foundational objects are drawn well and in order:
- node values on the two-triangle graph (F01);
- one L row aligned with the node values (F02);
- edge energy as an area (F03);
- Lu=λu as paired bars beside the graph (F04, L01);
- kernel indicators per component (F05);
- the Rayleigh constraint circle (F06);
- one edge's rank-one increment (F07);
- volumes as degree tokens (F08);
- the indicator versus the relaxation (F09);
- degree coordinates (F10, F11);
- the threshold sweep on an axis plus the coloured graph (F12, L02);
- the isolate convention (F13);
- the median shift and threshold density (F15, F16);
- embedding rows, normalisation and Lloyd steps in three coordinate projections (F17–F20, L03–L05);
- Fourier reconstruction and filter gains (F21–F24, L06–L08);
- diffusion and walk lanes (F25, F26);
- the repeated projector (F27);
- polynomial locality (F28);
- the circuit (F29–F31);
- the CSR row (F32).

Remaining gaps:
1. **Material: eigenvalue plot and eigengap (§5, before the embedding table F17).**
   - Draw a stem plot of λ₁…λ₉ against index 1–9 for the nine-node three-triangle graph at the lab's bridge weight .08. Three stems sit near 0 and six near 3.
   - Add a bracket labelled "eigengap after k=3" between stems 3 and 4, and show the λ values on the stems.
   - Add a second state, or a toggle tied to the existing bridge slider in L05, at bridge weight 1, where the gap visibly shrinks. Caption: "a large gap suggests k=3 for this affinity; it does not certify true communities".
   - Reuse amber for the selected k stems and neutral for the rest.
2. **Minor: Cheeger bounds (F14).** The drawing is a single 0–1 axis with three closely stacked markers and text labels.
   - Redraw it as a horizontal interval: shade the permitted band [λ₂/2, √(2λ₂)] for φ* in pale neutral, mark the actual sweep φ=.032258 in amber, and label both ends.
   - Add a second row for the unequal-degree graph from L02 so the reader sees the band width change with λ₂.
3. **Minor: the recorded karate network (F34) is shown only as two 1-D coordinate ladders and crossing-edge tables.** Add a fixed-layout node-link drawing of the 34 nodes coloured by the selected side (amber/cyan), with the 10 crossing edges drawn dashed. This is the same object Graph Fundamentals F29 also lacks; one shared drawing could serve both.

## Minor findings
1. **[C] Many labs and figures repeat their drawing as a full table.** Examples:
   - L01's six-mode table;
   - L04/L05's nine-row distance table plus the centroid table (each lab is 2,000+ px on desktop and 5,500–6,400 px at 768/200%);
   - F17's three tables.
   
   At 768/200% such tables scroll sideways in 15 figures (F32 947/411 px). Keep one exact table per lab and move the rest into a disclosure.
2. **[C] F25 (diffusion trajectories) is drawn at roughly 300 px wide on desktop** with tick labels around 8 px. The "limit 0.5" convergence it illustrates is hard to see. Let it use the reading width as F22 does.
3. **[B] Glued words in the practice text:** "[1,0] and[0,1]" and "assigned points[1,0] and[0,1]" (`spectral-graph-theory.jsx:258`).

## Verified clean
- Recomputed with `sg_chk.py`:
  - the spectrum of the two-triangle graph at bridge .2 is 0, .122027, 3, 3, 3, 3.277973;
  - xᵀLx for the block signal is .8;
  - R_AF is 19/3 Ω;
  - the heat limit (mean) is .5;
  - the ridge solution is (¼,½,¼);
  - φ is .2/6.2=.032258 and Ncut is .064516.
- All match the page.
- No raw `_`/`^`/TeX in learner text; the only scan hit is set braces in a practice prompt. No console errors. SVG labels are inside their drawings with no overlaps at all three layouts.
- Reading flow:
  - the shared opening with section index;
  - each section opens with a question, then the drawing, then the walkthrough, equation and code;
  - labs open live with no prediction UI and have one or two controls under the drawing;
  - figures have no card chrome.
- Colour is consistent:
  - amber marks the selected node, row or set and the input bars;
  - cyan marks the comparison or output bars;
  - neutral marks fixed structure;
  - lavender and rose are used only as group identities for the third triangle, named in place.
- Eleven practice tasks, each with a hint and an explained solution. The recorded karate programme pins its carrier.

## Corrections (author, 2026-10-20)

Author self-check, not independent review. Check scripts live in the local topic folder `docs/teaching/math-foundations-reading-flow/spectral-graph-theory/`: `conformance-numbers.py` (writes `conformance-numbers.json`), `check-practice-leaks.mjs` and `check-conformance-browser.cjs` (writes `conformance-browser/report.json` and screenshots).

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 ridge leak | The task now uses a four-node unit path A–B–C–D, x=[0,2,0,0] and α=½. Answer y=[11/28, 33/28, 9/28, 3/28], total 2, energy 8 → 137/98. The ridge lab is fixed to a three-node path. | `conformance-numbers.py` (exact rationals); `check-practice-leaks.mjs` tokens plus lab-reach assertion |
| M1 block-signal leak | x=[2,2,2,−1,−1,−1] at bridges 0.32 and 0.84 (energies 2.88/7.56). The task adds a centring step: the mean is 0.5, the centred norm² is 13.5, quotients are 0.213333 and 0.56, and λ₂ is 0.185252 and 0.39177. I moved away from the suggested .3/.8 because every bridge slider steps by 0.05, so the modes lab would print λ₂ at .3/.8. | same scripts; the reach check confirms 0.32/0.84 are off every 0.05 grid |
| M1 heat leak | New object: path A–B–C plus a separate edge D–E, start [3,3,−3,4,2]. Limits are [1,1,1,3,3] and, once connected, 9/5. This teaches the node-weighted mean. The diffusion lab input stays fixed and has six nodes. | same |
| M2 / gap 1 eigengap | New `SpectralEigengapFigure` in §5, placed before F17: stem plots of ν₁…ν₉ at bridges 0.08 and 1. Amber marks the k=3 stems and pale the rest; the bracket shows the gap (1.414 → 0.793). The caption gives the certification caveat. Lead and walk-through prose added; the later gap paragraph links back to it. | `conformance-numbers.py` (largest gap after 3 in both states); geometry and overlap probe |
| M3 768/200 overflow | Lab select labels get `min-width:0` and a `minmax(0,1fr)` track, and selects get `width:100%`. | browser report: page overflow 0 at 1280, 390 and 768/200 |
| Gap 2 Cheeger | Redrawn as two band rows on a shared 0–0.4 axis: the two triangles (ν₂ .059358, φ* .032258) and the unequal graph (ν₂ .069645, band [.034822, .373215], φ* .0625). The figure computes φ* by exhaustive enumeration. Prose updated. | `conformance-numbers.py` exhaustive search; overlap probe |
| Gap 3 karate | New fixed Kamada–Kawai node-link drawing of 34 nodes and 78 ties, coloured amber/cyan by side, with the 10 crossing ties dashed. It sits at the top of F34. Graph Fundamentals F29 is not changed; another owner could reuse this drawing. | crossing list recomputed; screenshots |
| Minor 1 tables | Secondary tables moved into an "Exact values" disclosure: L03's unit-row table, the 9-row distance table in L04/L05 and the comparison lab's gain and node tables. Each lab keeps one table visible. The remaining tables still scroll inside `.sg-local-scroll` at 768/200 (for example F32). | screenshots |
| Minor 2 F25 | `DiffusionCurves` is now a 440-unit scene with max width 620 px: 620 px wide at desktop (labels about 22 px) and 350 px at 390 (about 13 px). | browser report |
| Minor 3 glued words | Fixed "and [0,1]" and "points [1,0]". The rewrites also remove "and−1", "is(", "0-and". | leak script pattern check |

Browser sweep: every slider stepped through its full range (with all select options at the slider ends), plus Home/End and every button. That covers about 1,650 lab states, with no page errors or console errors. No SVG marks fall outside their viewBox (only KaTeX glyph paths, which are not lesson drawings), no label overlaps in the changed figures, and no NaN/undefined readouts. The lesson stayed mounted throughout. No answer tokens appear in the body text or in any swept lab state. The raw-notation scan hits only KaTeX's text layer and a filename.

## Closure (2026-10-20, same independent reviewer)

**Verdict: accepted.**

**Checked against the fresh production build at http://localhost:4795.**
- Ran `capture.cjs`, `labs.cjs`, `scan.cjs`, `ovf4.cjs` and `sweep.cjs`. The sweep covers 110 actions at 1280 and at 390 px.
- Recomputed the changed practice answers and figure values with `recompute.py`.
- Evidence is in the scratch folder `conformance/batch08/closure/`.

**M1 (practice leaks): closed.**
- Ridge practice (four-node path, x=[0,2,0,0], α=½). Recomputed y=[11/28, 33/28, 9/28, 3/28], total 2 and energy 137/98.
- Block-signal practice (x=[2,2,2,−1,−1,−1] at bridges 0.32 and 0.84).
  - Energies are 2.88 and 7.56. The centred norm² is 13.5, so the quotients are .213333 and .56.
  - λ₂ is .185252 and .39177.
- Heat practice. The component limits are [1,1,1,3,3], and 9/5 once the components are connected.
- None of these values or setups appears in the rendered body before §10.
- The choice of 0.32 and 0.84 sits off the 0.05 slider grid, so the modes lab cannot print the answers.

**M2 / gap 1 (eigengap): closed.**
- The new F17 in §5 shows ν₁…ν₉ stems at bridges 0.08 and 1. I recomputed both spectra.
- The bracket "eigengap after k = 3" reads 1.414 and then 0.793. Amber marks the kept modes. The caption carries the caveat that a gap does not certify communities.
- The figure is legible at 768/200%.

**M3 (overflow at 768/200%): closed.** Page overflow is 0 at all three layouts, and `ovf4.cjs` reports no out-of-viewport element.

**Gap 2 (Cheeger): closed.**
- F14 now shows two band rows on a shared 0–0.4 axis.
- Recomputed for the two triangles: ν₂ .059358, band [.029679, .34455], φ* .032258.
- Recomputed by exhaustive search for the unequal graph: ν₂ .069645, band [.034822, .373215], φ* .0625.

**Gap 3 (karate network): closed.**
- F35 has a node-link view coloured by side, with the 10 crossing ties dashed.
- Here amber names a side rather than a selection; the caption states this, so I accept it.

**Minors: closed.**
- Secondary tables are in disclosures. F25 is drawn at the reading width. The glued words are fixed.
- Some exact tables still scroll inside `.sg-local-scroll` at 768/200% (15 figures, for example F33 947/411 px), as the author notes. This is acceptable; it is a minor carry-over, not a blocker.

**Regressions: none found.**
- No page or console errors.
- The only NaN/undefined/Infinity hit is the prose word "undefined" in §9.
- The raw-notation scan shows only set braces in a practice prompt.
