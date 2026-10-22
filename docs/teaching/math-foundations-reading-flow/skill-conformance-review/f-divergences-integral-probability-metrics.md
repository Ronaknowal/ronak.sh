# f-Divergences & Integral Probability Metrics — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (two focused repairs; the drawing coverage conforms)

**Evidence.**
- Production build at http://localhost:4795/learn/topic/f-divergences-integral-probability-metrics.
- All 56 figures were captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. I looked at the desktop contact sheets, the phone sheet for F49–F56, and single shots of F02 at 200% and F43 at desktop.
- Rendered text is in `text.txt`, geometry in `capture.json`, and the raw-notation scan (KaTeX excluded) comes from `scan.cjs`. Numbers were recomputed with `python -B fd_chk.py`.
- All files are in the scratch folder `conformance/batch08/`. Paths below are relative to `src/learn/components/lesson-labs/`. The lesson is generated from `docs/.../f-divergences-integral-probability-metrics/reading-flow-manuscript-r2.md` by `convert-manuscript-r2.py`.
- The prior independent review (`independent-review-r5.md`, accepted 17 Oct) already covered every correctness claim, lab state and the programme byte-equality. This review does not repeat that work. It applies the updated skill, in particular failure modes 16 and 18 and the foundational-visual check.

## Material findings
1. **[E] Raw subscript and superscript notation in learner prose and figure labels (failure mode 18).** About 30 rendered text runs outside KaTeX contain `_` or `^` source notation.
   - **Prose:**
     - "Multiplication by q_A=.4" (§2, before F04);
     - "q′_z>0" (data-processing proof);
     - "Σ_jα_jD_f(P_j∥Q_j)" (joint convexity);
     - "E_P[aX]−E_Q[aX]" (§4);
     - "Σ_{j≤i}Δⱼ" (summation by parts);
     - "g_v(x)=v·φ(x)", "μ_P−μ_Q" and "‖μ_P−μ_Q‖_H" (§6);
     - "E_Pw−E_Qw=MMD²";
     - "E_Q exp(T−1)", "e^T" and "E_P ln D+E_Q ln(1−D)" (§8);
     - "E_Q[wh]=E_P[h]" (importance weights).
   - **Figures and labels:**
     - F04 key "E_Q t = 1; E_Q f(t) = 0.208473" and "f(1)=0 ≤ E_Q f(t)";
     - F17 "√(1 − e^(−KL))";
     - F24 "S_last = Σ(p−q) = 0";
     - F47 "penalty q·e^(T−1)" (three rows);
     - F48 and F49 "Gap e^c − 1 − c" and "KL + c − e^c + 1";
     - F50 "½t − ½e^(t−1)".
   - These sit on the first-pass route. Subscript expectations (E_Q) are the lesson's main notation for IPMs and critics.
   - Fix: in the manuscript, write subscripts and superscripts with Unicode or `<sub>`/`<sup>` in prose (E<sub>Q</sub>, q<sub>A</sub>, μ<sub>P</sub>, e<sup>T−1</sup>), or move these expressions into inline KaTeX. For SVG/HTML figure keys in `DivergenceCriticDrawings.jsx` and `DivergenceRatioDrawings.jsx`, use `exp(T−1)` or tspan baseline-shift. Then rerun a rendered-text scan that excludes `.katex`.
2. **[D] Practice answers on the page (failure mode 16).**
   - **T5 is the F25 worked example verbatim.** The figure table and the prose after F25 state that P with equal mass at ±1 and Q=(.25,.5,.25) at (−√2,0,√2) "both map to (0,1)". The phrase "A collision marker means distinct laws have the same retained features" gives the conclusion too.
   - **T6 is answered in §7.** The prose before the estimator lab says "With identical two-point lists X=Y=(−1,1) at σ=1, B=0 while U=e⁻²−1≈−.864665". The next paragraph says "replacing U by |U| changes its expectation and loses unbiasedness". The lab F40 opens on exactly that state.
   - **T12's first case also uses X=Y=(−1,1), σ=1.** That is the same F40 default state.
   - **T8 (c=−.5) is printed in F49's table:** "a = 1, c = −0.5: Fenchel 0.101942, DV 0.208473". Its loss of tightness (.106531) is then one subtraction. F48's lab can also be set to the same offset.
   - **T10's decisive question is answered twice.**
     - The prose after `mmd-library-bridge.py` says "The exact test has twenty allocations and right-tail p=.1", which is the minimum for any 3-versus-3 test.
     - The paragraph after `fdiv_project.py` sits outside the solution disclosure (`DivergenceReadingLesson.jsx:810`) and states "p=.1 is not a posterior probability". Together they reveal that the test cannot reject at .05.
   - **T11's numerical answer is outside its disclosure.** `DivergenceReadingLesson.jsx:820` is a `<Prose>` after `</details>`. It prints "Raw rows are approximately (.415888308,−.089257421,0); centered rows are (.115888308,.010742579,.2). Both totals are .326630888 nats" in plain view under the task.
   - Fix:
     - Change T5 to a new collision. For example, P uniform on ±2 against Q putting (1/8, 3/4, 1/8) on (−4, 0, 4): mean 0 and second moment 4 for both.
     - Change T6/T12 to X=Y=(−2,2) at σ=1.5, or similar.
     - Change T8 to c=−1, or to a different critic scale a=2.
     - For T10, either move the "twenty allocations … p=.1" sentence and the post-programme paragraph inside the solution, or use 4-versus-3 data, where 35 allocations allow p=2/35<.05.
     - Move the T11 paragraph inside its `<details>`.
     - Then rescan the answers and setup phrases against the body, the figures and lab ranges.

## Diagram and illustration gaps
No material gaps. The topic's canonical pictures are all drawn as real objects, in reading order, before their walkthrough:
- aligned P/Q mass stems (F01, F08);
- the score rule mapping outcomes to values (F02);
- the generator curve with the ratio point and its weighted area (F03);
- the Jensen chord (F04);
- the support-case stems (F07);
- the channel as arrows between labelled atoms (F11);
- the hidden-index tree (F13);
- signed-mass event selection (F14);
- the two-branch Bayes classifier (F15);
- the Hellinger chord on the root-probability circle (F19);
- bounded, linear and Lipschitz critics drawn as score functions over the positions (F20–F24);
- the moment-feature plane with a collision (F25);
- moving atoms (F26, F37);
- the feature-mean geometry (F28, F32);
- the Gram block heat map with fixed row and column IDs (F31, F33, F39);
- the witness curve with a query (F34);
- the permutation reference as sorted statistics with the observed line (F43);
- the conjugate tangent (F46);
- D* bars (F51);
- a coupling grid (F55);
- the Iris scatter (F56).

Minor improvements:
1. **F10 (data processing on the generator curve).** The two chord endpoints and the merged point carry no labels, and the axis is ticked only at 0 and 2. Label the endpoints "A: t=1.75" and "B: t=.4", and the averaged point "merged A/B: t=1, f=0", directly on the curve. The key below then becomes a check rather than the only way to read the drawing.
2. **F43 (permutation reference).** Label the two violet points at the top "observed (IDs 0–3)" and "complement (IDs 4–7)" so that "tail=2/70" reads from the drawing.

## Minor findings
1. **[C] Exact-value tables inside labs scroll sideways.** At 768/200% they scroll in 23 of 56 figures (for example F31 1686/411 px, F07 1122/411 px and F34 1032/411 px). On the phone they scroll in 8 figures. They duplicate the drawn values; the skill asks labs to drop "tables that repeat what the drawing already shows". Collapse the per-pair tables of F31, F33 and F39 into a disclosure, and keep one exact table per lab.
2. **[C] Generator gallery F06.** Each panel's axis is ticked only at 0 and 4, with no mark at t=1. Put a tick and dot at (1,0) in each panel, since "every generator is zero at one" is the comparison being made.

## Verified clean
- Recomputed with `fd_chk.py`:
  - f(1.75)=.229328 and the row contribution .091731;
  - KL=.208473;
  - Pinsker .322857 and Bretagnolle–Huber .433794 (.929873 at KL=2);
  - Fenchel at c=±.5: .101942 and .059752;
  - U=e⁻²−1=−.864665;
  - .99²⁰=.817907 and .98³⁰=.545484;
  - T11's rows.
- All match the page.
- Page overflow is 0 at all three layouts, there are no console errors, and no SVG label falls outside its drawing or overlaps another. The F02 flag at 200% is a baseline-adjacent "0" that the screenshot shows intact.
- Reading flow:
  - the shared opening, route and section index are present;
  - each section opens with a question and lead sentence, then the drawing, then the walkthrough;
  - deeper branches are marked;
  - figures have no card chrome.
- Colour follows the declared local rule: P is amber circles, Q is cyan squares, and violet marks generators and comparisons. Local role changes (F42 group colour, F55 X/Y) are explained in place.
- Labs open live with no prediction UI, and their controls sit under the drawing. The compact editors and their error lines were rechecked by the prior review.
- Code: 14 programmes plus the shared helper, with displayed code equal to the downloads (prior review, byte-compare). There are 14 practice tasks with hints and solutions.

## Corrections (2026-10-20, topic author)

The lesson body is still generated from `reading-flow-manuscript-r2.md` by `convert-manuscript-r2.py`. The converter's byte-equality and repeated-sentence checks pass. It now renders `<sub>`/`<sup>` in prose. In section 10 it keeps each solution, together with that task's later paragraphs, programme and output, inside the solution disclosure until the next heading. A `Disclosure:` line opens a separate practice disclosure.

| Finding | Resolution | Check |
| --- | --- | --- |
| Material 1: raw `_`/`^` notation | Prose now uses real sub/superscripts throughout (E<sub>Q</sub>, q<sub>A</sub>, μ<sub>P</sub>, Σ<sub>j</sub>α<sub>j</sub>D<sub>f</sub>, ⟨·⟩<sub>H</sub>, e<sup>−KL</sup>, e<sup>T</sup>, O(2<sup>k</sup>k) and others). Function names in link text are now code. Figure keys and readouts were also fixed: F04 E<sub>Q</sub>; F17 and F50 superscripts; F24 Sₙ, with Δᵢ to match the prose; F47 `q·exp(T−1)`; F48 and F49 e<sup>c</sup>. Scientific readouts in `fmt` use superscript digits instead of `×10^`. | `check-conformance-corrections.py` (manuscript prose and drawing-source scan). The browser scan of rendered text, with disclosures opened and code and KaTeX excluded, finds 0 hits at all three layouts. |
| Material 2: practice leaks | T5 now uses ±2 against (1/8,3/4,1/8) on (−4,0,4), giving mean features (0,4) and Gaussian MMD² .857207 at σ=1. T6 is a new thermometer and clipped-dashboard context: X=Y=(18,21) °C, σ=2, U=e<sup>−9/8</sup>−1≈−.675348, and the bias of max(U,0). T8 uses new laws (.25,.75) against (.5,.5) with c=−1: gap .367879, bound −.237067, DV unchanged. T10 is now a 5-versus-3 test with X=(−1,…,1) and Y=(2,2.5,3): statistic 1.255401, p=1/56≈.017857, so it rejects. This makes the section 7 floor of 2/20 a premise instead of the answer; `fdiv_project.py` and its output were regenerated. The T10 programme and paragraph, the T11 numerical paragraph and the shared `fdiv_practice.py` now sit inside disclosures. T12 uses (4,6) and (4,5,6) at σ=1.5 (U −.588887709 and −.392591806; B .011564593), and `fdiv_practice.py` and its output were regenerated. The scan also found leaks the review did not list, and these were changed too. T2 (f=t−1 and 2TV were stated in the body) now uses the flat convex generator max(0,t−2) and scores in [−2,3]. T3 (its H² equalled a D16 leg) now uses P=(.8,.2,0) against Q=(.5,.25,.25) plus a merge. T4 (the "×10" result was in the body) now uses shift-and-scale to (9,15,27). T7 (both redesigns were in the body) now covers channel selection across four sensors. | `check-conformance-corrections.py` recomputes every new number and requires it in its task. It searches each task's answers and setup phrases in the body outside section 10, all drawing and model sources, and every programme output shown outside a disclosure. It reads the lab ranges from source (lists of 2–6 values in [−3,3], σ in [.2,3], fixed critic laws, a 4-versus-4 pool, no virginica) and asserts that no task input is reachable. It also asserts that only prompts are visible in section 10. |
| Minor gap F10 | On-drawing labels "B: t = .4", "A: t = 1.75" and "1: merged A/B, f = 0". | Screenshot tablet200-D09, with no overlap after a repositioning pass. |
| Minor gap F43 | "observed (IDs 0–3)" and "complement (IDs 4–7)" are attached to the drawn points and follow them under any data. | Screenshot desktop-D41; full sweep passes. |
| Minor F06 | A tick and the label 1 at t=1 in every panel; the dot at (1,0) was already there. | Screenshot phone-D06. |
| Minor tables scroll | The per-cell Gram tables (F31, F40) and the 70-row reference table (F43) are collapsed into "Exact values" disclosures. Any table wider than its column now reflows into labelled rows instead of scrolling. | Browser check, with collapsed tables opened: 0 scrolling tables at all three layouts (23 before at 768/200%). |
| Found in checking | Missing space "weight¼" (F38). The F02 digits sat below the drawing at 200%, so the drawing is taller. The F34 query label left the drawing at t=3 and now flips side. | Browser check: 0 missing spaces, 0 labels outside a drawing, 0 overlaps; sweep 0 problems in 394 states. |

Browser evidence: the production build was served at 127.0.0.1:5889 and checked with `check-conformance-corrections-browser.cjs` (Edge) at 1280, 390 and 768 px with 200% text. Page overflow is 0, there are no console errors, every lab's controls sit below its drawing, and the range/select sweep at desktop and phone has 0 problems. Screenshots are in the session scratch folder `fdivfix/shots2` and `fdivfix/shots3`. Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2.

## Closure (2026-10-20, same independent reviewer)

**Verdict: accepted.**

**Checked against the fresh production build at http://localhost:4795.**
- Ran `capture.cjs`, `labs.cjs`, `scan.cjs`, `ovf4.cjs` and `sweep.cjs`. The sweep covers 462 actions at 1280 and at 390 px: every range to Home and End, every select option, and every lab button pressed three times.
- Recomputed the changed practice answers with `recompute.py`.
- Evidence is in the scratch folder `conformance/batch08/closure/`.

**Material 1 (raw notation): closed.**
- The rendered-text scan, with KaTeX and code excluded, finds 0 hits in the body. The only hits inside disclosures are programme file names.
- I looked at the F04, F17, F47–F50 and F24 labels on screen.

**Material 2 (practice leaks): closed.**
- Recomputed the new answers:

  | Task | Recomputed |
  | --- | --- |
  | T5 | both laws have feature mean (0,4); Gaussian MMD² at σ=1 is .857207 |
  | T6 | U = e^(−9/8) − 1 = −.675348 |
  | T8 | gap e^(−1) = .367879, bound −.237067 |
  | T10 | statistic 1.255401, p = 1/56 = .017857 over 56 allocations (so it rejects) |
  | T12 | U −.588888 and −.392592, B .011565 |

- None of these numbers or new setups appears in the body before §10, nor in any visible §10 text: the section shows prompts only.
- T11's numbers, the T10 programme paragraph and the T10/T11 programmes now sit inside disclosures.
- Lab reach:
  - the T5, T6 and T12 inputs (±4, 18–21 °C, 4–6) lie outside the sample lab's [−3,3] coordinate range;
  - T8 uses different laws from the critic lab;
  - T10 is 5 versus 3, while the permutation lab is fixed at 4 versus 4.
- One remark, not a leak: the body still says "The exact test has twenty allocations and right-tail p=.1" after `mmd-library-bridge.py`. T10 now takes the 2/20 floor as its premise, so this is intended.

**Minor gaps and tables: closed.**
- F10 has on-drawing labels for A and B and the merged point; they are legible at 768/200%.
- F06 has a t=1 tick in every panel.
- F43 labels the observed and complement points.
- Visible tables reflow into labelled rows at 390 px and at 768/200% (`tab200-F40.png`). The remaining scroll flags come from tables inside closed "Exact values" disclosures.

**Regressions.**
- No page or console errors, and page overflow is 0 at all three layouts.
- The only "undefined" text is the deliberate p/q cell for the 0/0 row and prose about it.
- One small new issue in F43, not blocking: the observed and complement statistics are equal, so both violet points sit at the top. The "complement (IDs 4–7)" label therefore floats about 70 px below them with no mark beside it. Attach a leader line from the label to the top point, or label the single point "observed and complement (equal statistic)".
