# Stochastic Processes (Markov Chains, Brownian Motion, Poisson) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/stochastic-processes-markov-chains-brownian-motion-poisson. All 48 `main figure` drawings (F00–F47) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. A rendered-text notation scan, an SVG text out-of-box/overlap scan, a scroll-container scan and a console-error check were run at all three layouts. The full rendered text was read in page order. Python `-B` recomputed the weather five-step law, the Erlang deadline .456187, the bridge crossing .082085, the marking factorization .096786, the biased reserve h₂=.1/t₂=3.2, the CTMC exponential rows, the expected exposures 3.28 h / 16.08 h and the coal held-out empty-year prediction 4.515. All agree with the page. Scratch is in `conformance/batch09/` (`sp-scan.txt`, `sp-text.txt`, `sp/`).

## Material findings
1. [D] Most practice answers are already on the page (failure mode 16). Of the 15 practice tasks, at least 11 are answered in the body, in a figure or in a reachable lab state:
   - **Practice 2 (always-alternating chain):** answered in the body paragraph after F10 ("The always-switch chain has unique π=(½,½)… marginal alternates forever. Its time fraction… tends to ½"). The lazy fix is drawn in F10.
   - **Practice 3 (frozen fair bit):** answered in the strict-stationarity paragraph after F03 ("The frozen device has ensemble mean ½ but one path's average is always 0 or 1").
   - **Practice 4 (reserve 0..5 from 2):** the first-passage lab lets B run from 3 to 8 with any start, and it prints h=0.4 and t=6. The censoring question is answered by "Calling every still-moving path a failure would underestimate eventual success".
   - **Practice 5 ((.1,.4) vs (.01,.04)):** the mixing lab's custom a,b fields accept these values and print the stationary law. The shared flow lab then shows the step-2 law.
   - **Practice 7 (mark .3, total mean 4):** this is the body's own second example (F22 and the following paragraph). It gives means 1.2/2.8, unconditional covariance 0 and conditional covariance −.84.
   - **Practice 8 (zero for two minutes, then 3/minute):** the F24 caption states "Under a zero first rate followed by 3/minute, operational time 1.5 maps to physical 2.5 minutes". The scheduled-clock lab accepts first rate 0 and second rate 3, and prints the (0,3] zero-count probability.
   - **Practice 9 (On→Off 1, Off→On 3):** the device lab's α,β fields (.05–6) accept these rates, and the exposure table prints "Stationary On time fraction" and the embedded visit fraction.
   - **Practice 11 (bridge .2,−.1,.5,.8, u=.25, b=.7):** this is exactly F34 and the bridge lab's "Changed" preset. They show mean .125, variance .06 and crossing .08208.
   - **Practice 12 (walk stopped at ±2 or step 4):** this is exactly F41 and its caption. They give masses 3/8, 1/4, 3/8, Eτ=3 and mean 0.
   - **Practice 13 (temporal audit):** the training arrivals, λ̂=2/minute, the held-out count triples (2,2,2)/(3,0,3) (F44 and the paragraph after the audit programme) and the [0,1,1]/[2,2,0] transition fit (F43) are all in the body.
   - **Practice 14 (coal, split 1907, then 1887):** the body gives every 1907 number, and the coal lab's 1887 button prints the changed split.

   Fix: give every practice task new values or a new structure that no lab range reaches:
   - practice 4: boundaries 0..10 from 3 (or restrict the lab to B≤8 and use 9);
   - practice 5: (.15,.35) entered in a lesson whose fields reject arbitrary entries, or a three-state chain;
   - practice 7: r=.25, μ=6;
   - practice 8: rates 0 then 2.5 and intensity time 4;
   - practice 9: rates outside the lab's applied range, or a three-state generator;
   - practice 11: new endpoints, for example (.3, .1, Δ=2, σ=.5, b=.9);
   - practice 12: barrier ±3 with a six-step cap;
   - practice 13: new training and held-out arrivals and new paths;
   - practice 14: ask for a split the lab does not offer (1917) or a different diagnostic (variance/mean in each window);
   - practices 2 and 3: rewrite them as applications to a three-state cycle and to a "copy with probability .9" process.
2. [E] Drawings scroll horizontally instead of recomposing, and half of many core drawings is hidden at 768 px with 200% text (failure mode 9; the "plan label size for text zoom" rule).
   - The scan finds 215 scrolling containers at 768/200%, mostly `div.sp-local-scroll` overflowing by 309 px. In `z768-F14` the reader sees reserve nodes 0–2 and "h = ¼" but not node 3 or "h = ¾", and only one branch of each first-step tree.
   - At 390 px, 164 containers overflow by about 10 px. Each one prints "Scroll left or right to read the complete diagram. Focus the region and use the Left/Right Arrow keys." above nearly every drawing (see `sheet-phone-02.png`), which buries the reading flow in repeated instructions.
   - At 1280 px, F29 (the √Δt versus Δt squared-area strips, SVGs 76–77) is already cut off ("Δ -", "Are") and shows the scroll note.

   Fix:
   - stack the side-by-side panels (F02, F10, F14, F18, F19, F24, F25, F38, F40, F44, F47) at narrow widths;
   - wrap F29's eight-square strips onto two rows;
   - remove the ~10 px phone overflow, which is a fixed min-width/padding;
   - show the scroll instruction only when a drawing genuinely cannot recompose.
3. [C] Labs are spread across sections and share state, so a lab's controls often do not sit under the visual they change (the "controls directly under the visual" and "only the controls its question needs" rules).
   - The section 2 prose says "Later switching controls change the shared matrix". The mixing lab's six presets and two a/b fields rewrite the flow lab in the previous section.
   - The section 3 caption says "Change the shared initial law in the preceding investigation".
   - The exposure lab says "Read the current α,β and initial state from the preceding controls".
   - The routing and scheduled-clock labs repeat each other's controls ("The routing and draw controls already taught remain shared"), and Reset restores state in other sections.
   - Prose before the labs spends whole paragraphs explaining this coupling (for example "Changing that law returns the horizon to 4; Reset restores both linked investigations").

   Fix: give each lab its own state and keep only its question's controls (one to three) directly under it. Drop the cross-section coupling and the prose that explains it. If a comparison needs the previous lab's matrix, show it as a fixed labelled input.
4. [B] Author/process language reaches learners (failure mode 12) throughout. Examples:
   - "The original five-day weather calculation", "The preserved program rounds…" and "The retained program rounds this to .0006";
   - "The original no-arrival calculation" and "The original five-step Brownian sample";
   - "The following simulation owns the two-state specialization";
   - "Reuse the concrete downstream owners: Queueing's FCFS/SimPy bridge…";
   - "the full programmes stay after their latest taught dependency";
   - "The maintained Brownian route", "the maintained programme" (F15 caption) and "Python's maintained random.Random";
   - "The complete event program is now ready to interpret".

   Fix: describe what each programme computes ("Five-day weather forecast", "This programme rounds…"). Delete the ownership and ordering sentences, and replace "maintained" with nothing or "this".

## Diagram and illustration gaps
None material. The basic objects are drawn before behaviour plots:
- the time-indexed sample path and its law as enumerated histories (F00–F03);
- the transition graph with its matching matrix rows and the two-step tree (F04–F06);
- a hidden-state coarsening (F07);
- probability flow and balance (F08–F10) and return cycles (F12);
- the gambler's-ruin path and the first-step trees (F13–F14) and Q/R blocks with visit counts (F15);
- the count staircase with waits (F17), the Erlang/count correspondence (F19), shared intervals (F20) and marking/merging (F21–F23);
- accumulated intensity with operational time (F24);
- the CTMC rate diagram, competing clocks and uniformization ticks (F25–F28);
- random-walk scaling, drift/noise decomposition and the covariance as a shared interval (F29–F31);
- the bridge, reflection, squared variation, left/right sums, filtrations and stopped histories (F34–F41);
- real coal data (F45–F46).

Minor, optional additions:
1. Brownian motion's canonical "many sample paths with a √t envelope" exists only in the family lab, not as a static drawing at the definition. A static fan of 5–8 coupled paths with the ±1.96√t envelope, placed just after the definition paragraph in section 8, would give first-pass readers the textbook picture before the controls.
2. Section 3 states that "some power Pᵐ has all entries positive" without drawing it. A 3×3 cell-grid strip of P, P², P³ for a small aperiodic chain, with zero cells going positive, would make the contraction proof concrete.

## Minor findings
1. [E] Every plotted chart prints a visible range string beneath it, for example "Observation time: [0, 3]; Binary state: [-0.25, 1.25]." (F00) and "Step: [0, 4]; P(A): [0, 1]." (F10). This looks like an accessibility text that is not visually hidden. Hide it visually or turn it into a sentence.
2. [C] F31's covariance matrix uses the transition-table header "Now / next". Label it "s \ t".
3. [C] At 1280 px, the label "X₂" in F00 sits on the amber path inside the selection band.
4. [E] The sticky site header covers the tops of tall drawings mid-scroll (F08, F15, F34). This is a site-shell matter.
5. [B] The opening paragraph's sentence "Browser examples are computed laws or labelled synthetic draws; the recorded coal sequence is introduced separately with provenance" is process-flavoured. Fold it into one plain sentence.

## Verified clean
- Coverage: Markov property, Chapman–Kolmogorov, stationarity versus convergence (with correct sufficient/necessary qualifications), absorption (Q/R/F), Poisson counts/waits/Erlang, thinning/superposition, nonhomogeneous time change, CTMC generator, uniformization, explosion, Brownian definition/covariance/bridge/reflection/quadratic variation, martingales and bounded optional stopping, MLE fitting and temporal validation on real data. No false statement found; necessary conditions (finite state, accessibility, positive σ, bounded τ) are stated.
- All numbers spot-checked recompute (listed above).
- No raw `_`/`^`/TeX in learner text. The scan hits are programme filenames and legitimate set braces.
- No SVG text overflows its SVG or overlaps another label at any layout. No document-level overflow. No console errors.
- Colour: amber selected/observed, pale neutral reference, cyan dashed comparison, consistent with the module vocabulary. No green or olive.
- Scratch (standard library, fractions) and library (NumPy/SciPy) routes are both present with outputs. All 15 practice tasks have hints and solutions.

## Corrections

Author: 2026-10-20. Lesson files changed: the topic entry, `StochasticProcessesDrawings.jsx`, `StochasticProcessesFlowLabs.jsx`, `StochasticProcessesMarkovFigures.jsx`, `StochasticProcessesClockFigures.jsx`, `StochasticProcessesBrownianFigures.jsx`, `StochasticProcessesFigures.jsx`, `stochastic-processes-flow.css`, `src/learn/data/stochastic-processes-programmes.js` (three titles, one docstring) and `public/learn-code/stochastic-processes-markov-chains-brownian-motion-poisson/brownian_bridge_library.py` (the same docstring; still byte-identical to the embedded programme). No shared reader component, ledger, registry, manifest or vocabulary was edited. Checks (local, topic folder): `conformance-numbers.py` (`python -B`; recomputes every new or changed number, output `conformance-numbers.json`) and `check-conformance-corrections.cjs` (browser geometry of all 65 figures and labs at 1280 px, 390 px and 768 px with 200% root text; full control sweeps at 1280 px and 390 px; rendered-notation scan; scan for "undefined", "null", "NaN", "Infinity" and empty table cells in every item and swept state; practice-leak scan over the body, every swept readout, the programme file and the downloadable programmes). Final run against a fresh production build (`conformance-corrections-browser-summary.json`): page overflow 0 at all layouts; no SVG text or mark outside its SVG and no label overlaps; 0 scrolling regions and 0 scroll hints at all three layouts (was 215 at 768/200%); 376 swept states with no issue; no console errors; no leaks; lab controls 16 px under their drawing in 14 labs (the coal lab 58 px, one sentence of legend). I looked at screenshots of every changed figure and lab at all three layouts and at the extreme sweep states (B=8 reserve graph, alternating routing, 6/minute arrivals, level 8 grid).

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 practice leaks | Practices 2–9 and 11–14 rewritten with new contexts and numbers that no lab range reaches: 2 robot-vacuum three-room loop plus stay ¼ (1/16, 3/8, 9/16); 3 copy-with-.9 relay (P(X₀=X₃)=.756, ergodic time average); 4 board-game squares 0–10 from 3 (h=.3, t=21, ⅛ absorbed at 0 by move 3; lab B≤8); 5 three-genre playlist (1−ε)I+ε1π, ε=.6/.06 (P(Jazz)=.58/.9418; mixing lab is two-state); 6 108/hour over 50 s (mean 1.5, .223130, .191153, 100 s); 7 urgent tickets r=.25, mean 6 (−1.125; marks lab mean is 7.5); 8 help line closed 45 s then 2.4/min (e⁻³, operational 1.8 → 1.5 min; lab switch fixed at minute 2); 9 three-state Run/Idle/Down cycle (time law 2/7, 4/7, 1/7, visits ⅓, flux 4/7, Run row (−1,2,0); lab is two-state); 11 reservoir bridge (.3,.1,Δ=2,σ=.5,u=.25,b=.9: .25, .09375, .146607; lab has two fixed presets); 12 ±3 with six-step cap (7/32, 9/64, 9/32; Eτ=81/16; mean 0); 13 door-sensor audit (2.25/min, .105399, (2,3,2,2) vs (5,0,0,4), rows from [1,0,0,2],[2,1]); 14 coal split 1917 (152/66, 105.939 vs 39 events, 4.597952 vs 22 empty years, window dispersion 1.282/1.309; lab offers 1887/1907/1927 only). Practices 1 and 10 were not leaked and are unchanged. | `conformance-numbers.py`; leak scan |
| M2 drawings scroll instead of recomposing | Canvases are fluid (width 100%, no minimum width). The reserve graph wraps into a two-row snake at five nodes per row (B up to 8). Square strips (F29, F50, the grid lab) lay out up to four per row in one drawing; F29 now has two labelled rows per scaling. Tables recompose into label/value rows in narrow containers; matrices stay cell grids with a smaller font. Axis ticks avoid the corner collision. SVG labels rise to 14 px when the text is enlarged relative to the column. The scroll hint still exists but appeared nowhere in the final run. | `scrollers`, `hints`, `overflow` in summary |
| M3 coupled labs | The shared provider is removed; each lab keeps its own state and reset. The horizon lab fixes the fair B=4/start 2 walk; the exposure lab fixes α=.5, β=2, On start; the marks lab fixes 2.5/min over (0,3]; the schedule lab no longer carries routing; the Brownian increment, family and grid labs fix their other parameters (grid lab gained its own drift select). All coupling prose was removed and replaced with one sentence naming the fixed inputs. Tables in labs now sit below the controls. | `labGaps`; sweeps |
| M4 process language | Programme titles now "Five-day weather forecast", "Probability of no arrival in three minutes", "Five unit-time Brownian steps"; "preserved/retained/maintained program(me)" → "this programme"/"library route"; "owns", "downstream owners", "full programmes stay after…", "now ready to interpret" removed; F15 caption reworded; docstring "Maintained" removed. | body-text read |
| Gap 1 Brownian fan | New `BrownianFanFigure` after the definition: six standard paths (128 increments each), one amber, with dashed ±1.96√t envelope labelled on the drawing. | screenshot |
| Gap 2 positive power | New `PositivePowerFigure` in the deeper section: P, P², P³, P⁴ cell grids for A=(0,1,0), B=(0,½,½), C=(1,0,0); zero cells dashed, newly positive cells amber; δ=⅛, dδ=⅜ stated. | `conformance-numbers.py`; screenshot |
| m1 range strings | Now visually hidden sentences. | screenshot |
| m2 F31 header | Corner reads "Row s / column t". | screenshot |
| m3 F00 X₂ label | Moved above the amber path. | overlap scan |
| m4 sticky header | Site-shell matter; not changed (shared). | — |
| m5 opening sentence | Replaced with one plain sentence about exact laws, synthetic draws and the coal record. | body-text read |
| Coordinator addition: literal undefined/null/NaN/Infinity | Table and `fmt` placeholders now print "—" (non-finite numbers print ∞/−∞); the browser check scans all items and swept states for those words and for empty cells: none found. | summary `itemIssues`, `sweepIssues` |

Left open: at 768 px with 200% text the smallest SVG labels are 15 px against 32 px prose (ratio 0.47); matching prose size would need every 360-unit drawing recomposed. The raw-notation scan reports only set/indicator braces (inf{…}, 1{τ>k}), which are intended mathematics. `StochasticProcessesLabs.jsx` and `stochastic-processes-labs.css` are unused legacy files and were not touched.

## Closure

Checked: 2026-10-20 against the fixer's working-tree changes on commit 189457cd (fresh build at http://localhost:4795). Evidence (in `conformance/batch09/`):
- all 50 figures captured at 1280×900 and 768×1024@200% (`sp2/`, contact sheets `sp2/sheet-z768-0*.png`);
- scans at 1280, 390 and 768@200% (`sp2-scan.txt`), with no document overflow, no SVG text outside or overlapping, and no console errors;
- the rendered text re-read (`sp2-text.txt`);
- a full-range sweep of all 6 sliders and every option of the 23 selects (`sp2-probe.txt`), with no marks or labels outside their SVG and no NaN/Infinity. The only "undefined" hits are the intended mathematical "conditioning … is undefined" sentences;
- a display-formula overflow probe at 768@200%.

Verdict: **ACCEPT** for every material finding. One rendering defect remains to fix (minor 1 below).

1. Material finding 1 (practice leaks): **closed.** Practices 2–9 and 11–14 have new contexts and numbers. None appears in the body, and none is reachable in a lab; I checked each against the live ranges and options:
   - the reserve lab has B ≤ 8, but the board-game task needs 10;
   - the schedule lab switches only at minute 2, but the help-line task closes for 45 s;
   - the bridge lab offers only the standard and changed presets, but the reservoir task uses .3/.1/Δ=2/σ=.5;
   - the coal lab offers splits 1907/1887/1927, but the task uses 1917;
   - the three-state playlist and machine tasks and the relay task are outside the two-state labs;
   - the ±3/six-step walk is new.
2. Material finding 2 (drawings scroll): **closed for drawings.** At 768@200% no drawing scrolls (the review found 215 scrolling regions), and F29's squares wrap. At 390 px the only scrolling regions are code blocks.
3. Material finding 3 (lab coupling): **closed.** The "shared matrix", "preceding investigation/controls", "Later switching controls" and "restores both linked investigations" texts are gone. Each lab has its own reset under its drawing.
4. Material finding 4 (process language): **closed.** The "original", "preserved", "maintained", "owners" and "latest taught dependency" phrasings are gone. The remaining uses of "original" refer to the original arrival times.
- Diagram additions: the fan of six coupled Brownian paths with the ±1.96√t envelope (F30) and the P, P², P³, P⁴ cell grids are present. The P-power entries recompute exactly (P⁴ all positive, δ=⅛).
- Earlier minors:
  - The covariance table header now reads "Row s / column t".
  - The repeated scroll instruction is gone.
  - The visible axis-range strings are gone.

Remaining items (not blocking):
1. At 768@200%, 12 display equations still scroll inside their box (`div.sp-equation`), by 39–147 px of a 411 px column. The worst are:
   - s(t)=π_On+…e^{−(α+β)t} (147 px);
   - E[Qₙ]=T, Var(Qₙ)=2T²/n (142 px);
   - s_{n+1}=b+(1−a−b)sₙ … (132 px);
   - P=(…), p_{n+1}=pₙP (131 px);
   - the Erlang P(S_k≤t) block (130 px);
   - the drifted quadratic-variation moments (99 px).

   Fix: break the `\qquad`-joined pairs onto separate lines (as was done in Queueing), and split the long first rows.
2. At 768@200% the SVG labels render at about 15 px against 32 px prose. The fixer lists this as open. They are readable but small. This is the shared narrow-column follow-up.
3. The sticky site header overlaps tall figures mid-scroll. This is a site-shell matter.

### Follow-up: display equations (2026-10-20)

After acceptance, 12 display equations still scrolled at 768 px with 200% text. The two `\qquad`-joined pairs (P with pₙ₊₁=pₙP; E[Qₙ]=T with Var(Qₙ)) and H=FR, t=F1 now sit on separate lines. The long lines of the sₙ₊₁ block, the first-step equations, the Erlang block, the marking factorization (both bracketed Poisson factors kept), the Λ-increment law, s(t), the Brownian increment and the squared-sum moments are broken at operators. Display maths in a column narrower than 18 rem (only when text is enlarged) renders at 1 em instead of KaTeX's 1.21 em. Check: `check-equation-overflow.cjs` against a fresh production build gave 19 equations, 0 scrolling, 0 hints, 0 KaTeX errors and no console errors at 1280 px, 390 px and 768 px with 200% text (`equation-overflow-report.json`). I looked at the factorization, generator and weather-matrix equations at 768/200%.

### Closure follow-up (2026-10-20)
- Remaining item 1 (scrolling display equations): **closed.** A probe over all 19 display equations finds none scrolling at 1280, 390 or 768@200%. The `\qquad` pairs are split and the long blocks wrap (`kx3.cjs`).
