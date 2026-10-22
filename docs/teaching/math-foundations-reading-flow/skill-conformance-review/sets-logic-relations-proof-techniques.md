# Sets, Logic, Relations & Proof Techniques — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/sets-logic-relations-proof-techniques.
- **Captures:** all 33 figures and 7 labs (`figure.sets-logic-figure`, `section.sets-logic-lab`) were captured at 1280 px with their controls. The 27 SVG drawings were also captured at 390×844 and 768×1024 with `html{font-size:200%}`. Everything was inspected as contact sheets.
- **Rendered text:** the full learner text was extracted with every disclosure open (code and KaTeX excluded) and scanned for raw notation and practice phrases.
- **Programme output:** the recorded output of the `policy` programme was read from `src/learn/data/sets-logic-examples.js`.
- **Scratch:** `conformance/batch11/sl/`.

## Material findings
1. [D] Six of the thirteen practice tasks are wholly or partly answered on the page (failure mode 16):
   - **K. Audit a specification:** the `policy` programme (`sets-logic-relations-proof-techniques.jsx:269`) is shown outside any disclosure, directly after the exercise. Its printed output is the whole solution: “before … uncovered: ['Scan'], unqualified assignments: {'Scan': ['Ada'], 'Audit': ['Cam']} … after adding Bo … after removing unqualified … common: ['Bo']”. Line 271 then gives the changed-input result (“all three jobs uncovered, no unqualified assignments…”).
   - **L. Change a symbolic argument:** `:96` states “The changed conclusion does not follow: p false, q false and r true…”, and the SymPy programme prints that countermodel. `:96` also gives the p ⇒ r proof.
   - **M. Tree claim:** `:203` proves L = I + 1 structurally and says the one-child case is outside the class. The `BinaryTreeInductionFigure` caption repeats it. The practice is the same task.
   - **I (third part):** `:198` and `BrokenInductionFigure` (“claim: 3 divides 2ⁿ … false base”) answer “what fails in trying to prove 2ⁿ divisible by 3”.
   - **C (last part):** the empty-domain table at `:110` gives “J empty, R nonempty: true / true”, which is exactly the no-jobs, two-reviewers case.
   - **A:** it reuses C = {1, {2}} from `NestedMembershipFigure`, whose drawing and label already settle 2 ∈ C and {2} ∈ C.
   - Fix:
     - K: move the `policy` programme and line 271 into K's solution disclosure, or give K a different roster.
     - L: give it a different chain, for example p ⇒ q, r ⇒ q with conclusion p ⇒ r.
     - M: replace it with a ternary-tree claim (L = 2I + 1).
     - I: use 3ⁿ + 1 divisible by 2 for n ≥ 1, or another false-base example.
     - C: change its domain case to one job and no reviewers.
     - A: use C = {{1}, 2}.
2. [C] The canonical pictures for two core mechanisms are missing, and the figures that stand in for them are sentences placed in SVG (failure mode 15). See diagram gaps 1–3. `ProofScopeFigure`, `ProductParityFigure`, `OddWitnessFigure`, `RepresentativeAdditionFigure`, `BrokenInductionFigure` and `FiniteTestingFigure` are text lines joined by ↓ arrows or strokes. They do not draw the objects (numbers as parity pairs, classes, the chain of cases). For a proof lesson some text figures are appropriate. The three named in the gaps are not, because a spatial picture exists and is canonical.

## Diagram and illustration gaps
1. **Mathematical induction (§9).** No drawing of the induction mechanism itself. `OddSquareLab` draws one claim's geometric step, which is good, and `BrokenInductionFigure` is two lines of text. Proposed drawing, before “Mathematical induction is a way to prove…”: a row of case nodes P(0), P(1), P(2), P(3), …. The base node is filled amber and labelled “base proved”. A generic step arrow P(n) → P(n + 1) is drawn once in a bracket labelled “arbitrary n: assume P(n), derive P(n + 1)”, then repeated faintly along the row to show coverage. Reuse the layout for `BrokenInductionFigure`: (a) a hollow base node with all step arrows present (2ⁿ divisible by 3: nothing starts); (b) a filled base with the first arrow dashed and crossed (every n is 0: the chain stops at 1).
2. **De Morgan's law (§6, a core set identity).** The only picture is a truth table (`DeMorganFigure`). The lab's six selection rules do not include “neither”, so U ∖ (A ∪ B) is never shaded on a Venn diagram. Proposed drawing, before the proof paragraph: three small copies of the workshop Venn diagram on the same universe. One shades U ∖ (A ∪ B) (outside both, Dee). One shades U ∖ A (Cam, Dee) with one hatching and U ∖ B (Ada, Dee) with another. The third shows their overlap: Dee again. Keep the table beneath as the element-wise proof. Adding a “neither” rule to `SetRegionsLab` would also cover this.
3. **Well-defined operations on classes (§7).** `RepresentativeAdditionFigure` is four text lines. Proposed drawing: reuse `ModuloPartitionFigure`'s three class columns, extended to 0–11. Draw two choices of representatives (1 from [1] and 2 from [2] in amber; 4 and 5 in cyan dashed) with sum arrows landing on 3 and 9, both inside column [0]. Add a contrasting “return a” rule whose arrows from 1 and 4 land in different places, so “not well-defined” is visible.
4. *(Nice-to-have, not material)* **Power set as a lattice.** `PowerSetChoicesFigure` is a table. A square of the four subsets of {Ada, Bo} ordered by inclusion (∅ at the bottom, {Ada, Bo} at the top) would connect §2 to the Hasse diagrams of §8.

## Minor findings
1. [E] Raw TeX-style notation in an SVG label: `FiniteTestingFigure` (`SetsLogicFigures.jsx:184`) renders “q_N(x) = x(x − 1)…(x − N)”, and the 390 px and 1280 px screenshots show the literal underscore. Use q with a subscript N (tspan baseline-shift or the Unicode subscript form).
2. [E] At 768 px with 200 % text, `SetRegionsLab`'s membership table is cut at the right edge: the “badged B” column header and cells are clipped. Let the table wrap or stack its columns at that width.
3. [C] Labs carry more controls than their questions need:
   - `SetRegionsLab`: a select, eight bit cells and three buttons;
   - `QuantifierWitnessLab`: nine cells, three selects and three buttons;
   - `TruthArgumentLab`: an argument select, six premise toggles, a conclusion select and Reset.
   Editing entities is valuable, but each could drop the preset buttons and keep the cells plus Reset.
4. [B] Prediction prompts remain in the prose: “Read the question first, predict the result” (`:53`) and “Try a prediction:” (`:61`). The skill removed prediction framing from labs. Rephrase as “Try this:”.
5. [B] Process and authoring language reaches learners:
   - “The eleven original programs” (`:53`) and “Browser investigations use separate bounded JavaScript models” (`:53`);
   - “These two-variable fixtures…” (`:88`), “For an n-by-n fixture…” and “These five fixtures verify the implementation” (`:196`);
   - “not just the six displayed by a preset” (`:162`).
6. [B] Repeated caution and stale reference: `:57` and `:60` both say the circle sizes are schematic. `:60` says “The circle sizes below” although the lab is above it. Keep one sentence.
7. [B] Every programme walkthrough ends with complexity and scope hedges (`:72`, `:88`, `:114`, `:124`, `:154`, `:171`, `:187`, `:196`, `:209`, `:223`, `:270`), such as “expected linear work under ordinary hashing” and “they do not validate actual organizational records”. State the finite-check versus proof caution once (§9 already owns it) and trim the rest.
8. [C] The canonical relation and quantifier views are cell grids, which is the right representation. But `ImplicationFigure`, `ContrapositivePathsFigure` and `DeMorganFigure` show the same kind of 0/1 board three times in a row. `CantorMembershipFigure` is a 2×2 table that restates the sentence. Consider dropping `CantorMembershipFigure`, since `DiagonalSubsetLab` already shows the diagonal.
9. [B] §9 and §12 name later topics (Counting, Combinatorics & Mathematical Induction; Algorithm Correctness; Real Analysis) without links. Link them.

## Verified clean
- **Coverage:**
  - sets, membership versus containment, the empty set and nesting;
  - operations, products, power sets, bit vectors and empty families;
  - propositional connectives, converse and contrapositive, validity versus consistency, with a SAT library route;
  - quantifier order, negation and vacuous truth;
  - direct, case, contrapositive and contradiction proofs (√2 by least denominator);
  - double inclusion, images and preimages, injectivity and surjectivity;
  - equivalence relations and partitions (both directions), well-definedness;
  - partial orders, Hasse covers, minimal versus least;
  - ordinary, strong and structural induction, finite testing versus proof;
  - Cantor's theorem, including the empty case.
  - Necessary conditions are stated: positivity for divisibility antisymmetry, a declared universe for complements, the integer domain for parity, and the defined constructor class for trees.
- **Real drawings where they matter most:** the Venn roster (also the live lab), list versus set, nested membership boxes, input/output mapping diagrams for image, preimage and composition, modulo-3 class columns, the distance chain with its missing pair, the relation-property lab with its failing tuple, the Hasse lab, the odd-square border lab, the prime factor tree, the binary expression tree, ℕ ↔ even numbers, and the diagonal lab. Each appears before its walkthrough.
- **Colour:** amber marks selected or satisfying members and cyan dashed or rose dashed the comparison or missing pair, consistently across the mapping, relation and Venn views. No green or olive appears.
- **Labs:** they show results immediately with no answer gate. Entities are editable (membership bits, approval cells, relation cells, diagonal bits) and each lab has Reset.
- **Rendering:** page width equals the viewport at all layouts, with no console errors. The learner text has no raw `_` or TeX except the SVG label in minor finding 1.
- **Practice:** 13 tasks with hints and explained solutions. Seven (B, D, E, F, G, H, J) change both numbers and context and are not answered on the page.

## Corrections (2026-10-20/21, topic author)

Two fixer passes: the first was interrupted and the second finished the work. Files changed: `src/learn/data/topics/sets-logic-relations-proof-techniques.jsx`, `src/learn/components/lesson-labs/SetsLogicFigures.jsx`, `SetsLogicLabs.jsx`, `SetsLogicDrawings.jsx`, `sets-logic-labs.css`, and `src/learn/data/sets-logic-examples.js` (the `policy` programme was replaced).

Check scripts, all local in the topic folder:
- `conformance-check.py` covers practice-phrase leaks against the body, figures, labs, models and programmes; reachable lab domains; raw notation; removed controls and process phrases; later-topic links; and re-execution of all 11 programmes. It reports 0 failures.
- `conformance-apply-text.py` holds the text replacements from the first pass.
- `conformance-policy.py` and `conformance-update-policy.mjs` regenerate the K programme and its output.
- `conformance-ledger-proposal.py` writes `ledger-row-proposal.json`.

### Material 1: practice leaks
- **A:** now uses U = {2, 4, 6, 8} and C = {{1}, 2}, so `NestedMembershipFigure` no longer settles it.
- **C:** the domain part now asks the question over ℕ and over {0}. The page's empty-domain table no longer answers it.
- **I:** the false-base case is now 4ⁿ + 1, with the step 4ⁿ⁺¹ + 1 = 4(4ⁿ + 1) − 3. The page figure still uses 2ⁿ.
- **K:** now a new roster (Eve, Fay, Gus and Hal; certified and insured sets; Mon, Tue and Wed shifts) with a lapsed-insurance part. The `policy` programme, rewritten for this roster, now sits only inside K's solution, and the old line-271 text was removed. Its output was re-executed.
- **L:** the premises are now p ⇒ q and r ⇒ q, with ¬q added and then p added. The SymPy programme on the page only runs p ⇒ q, q ⇒ r.
- **M:** now the ternary-tree claim L = 2I + 1, extended to the k-ary case.
- **E and H** were also changed, because H was reachable from the divisibility lab's `4, 6, 12, 24` domain:
  - E is now the distributive law, with its refutation.
  - H now uses {2, 3, 4, 12, 18}. The lab cannot reach that set.

### Material 2 and diagram gaps 1–4
- **Gap 1:** the new `InductionChainFigure` sits before “Mathematical induction is…”. It shows a bracketed arbitrary-n step, an amber base and faint reused arrows.
- **Gap 1, broken induction:** `BrokenInductionFigure` is redrawn as two chains: (a) a hollow rose base with every step present, and (b) an amber base with the first step dashed and crossed.
- **Gap 2:** `DeMorganFigure` is now three Venn panels (shaded “neither”; hatched U ∖ T and U ∖ B; their overlap), each showing Dee. The panels stack at narrow widths. The element-wise proof stays in the prose.
- **Gap 3:** `RepresentativeAdditionFigure` now shows class columns for 0–11. Amber 1 + 2 lands on 3 and cyan dashed 4 + 5 lands on 9, both in [0]. Below, the rule [a] ↦ a has rose arrows that send 1 and 4 to different values.
- **Gap 4:** `PowerSetChoicesFigure` is now a four-node inclusion square that keeps the include bits.

### Minor findings
1. **q_N:** now an SVG `tspan` subscript. A rendered scan finds no raw `_`, `^` or TeX, and no literal undefined, null, NaN or Infinity.
2. **768@200% table:**
   - `SetRegionsLab` now uses the corner label “name”, with narrower padding and header size under 900 px.
   - The `TruthArgumentLab` headers were shortened (premises, conclusion and “fails”, with soft hyphens).
   - At 1280, 390 and 768@200%, no `.sets-logic-matrix-scroll` overflows, page overflow is 0 and the console has no errors.
3. **Lab controls:** the preset buttons were removed from `SetRegionsLab` and `QuantifierWitnessLab`. The argument-preset select was removed from `TruthArgumentLab`, whose prose now walks through the toggles. Every lab keeps its cells and Reset.
4. **Prediction prompts:** now “Try this:”, and “Before running:” is now “Question:”.
5. **Process language:** removed (eleven original programs, bounded JavaScript models, fixtures, “displayed by a preset”).
6. **Repeated caution:** one schematic-circle caution remains, and the stale “below” is gone.
7. **Walkthrough hedges:** the complexity and scope hedges were trimmed from every programme walkthrough. The finite-check caution stays in §9.
8. **Repeated boards:** `ImplicationFigure` is now a four-square drawing of the roster's truth assignments, and `ContrapositivePathsFigure` is now an even/odd mapping with the one impossible crossed path. `DeMorganFigure` is covered by gap 2. `CantorMembershipFigure` was dropped.
9. **Later-topic links:** §9 and §12 now link Counting, Combinatorics & Mathematical Induction, Algorithm Correctness, Loop Invariants & Termination (module data-structures-algorithms) and Real Analysis, Sequences & Modes of Convergence by their real routes.

### Evidence and open items
- **Evidence:** a private build was checked at 1280, 390 and 768@200%. All 33 figures and 7 labs were captured, and the changed ones were inspected as contact sheets: scratchpad `sets-fix/shots/`, `sets-fix/report.json` and `sets-fix/sheetA–F.png`.
- **Open, shared:** the page's end-of-page programme download index lists `sets_policy.py`, which contains K's solution. It is reachable only by a deliberate download, after the practice section. This comes from the shared RunnableExample/download component and is not changed here.

### Follow-up after closure (2026-10-21, topic author)

- **Remaining 1 (`{0}` in practice C):** fixed by the coordinator; not changed here.
- **Remaining 2 (modulo-3 board overflow):**
  - Fix: `sets-logic-labs.css` under 900 px. Bit cells drop their side padding but keep a 44 px button target, headers use 0.2rem side padding, and the corner header is 0.8em and may wrap.
  - Check, mod-3 board (`check-relation-board-r5.cjs`): no scroll overflow at 390 or at 768@200%.
  - Check, every option of every select plus every cell toggle (`check-lab-options-r5.cjs`, 111 states per layout): 0 scroll overflows, overlaps or out-of-box marks at 1280, 390 and 768@200%.
  - Screenshots looked at: `mod3-390.png` and `mod3-768.png`. All six columns and the whole caption are visible.
- **Reruns:** `conformance-check.py` reports 0 failures. `ledger-row-proposal.json` keeps revision 4, with the hashes of the topic entry and the CSS refreshed.

## Closure

Checked: 2026-10-21 by an independent closure reviewer, against the production build at http://localhost:4795.

Verdict: **ACCEPT.** Both material findings and all diagram gaps are closed. Two minor items remain; the first should be fixed before commit.

What was checked:
- Regression scan at 1280, 390 and 768 with 200% text (`sl/scan.txt`):
  - 0 SVG overlaps or out-of-box labels;
  - 0 page overflow and 0 console errors;
  - no `undefined`, `null`, `NaN` or `Infinity`;
  - the raw-notation hits are only intended set braces and file names, and q_N now renders as a subscript.
- All 33 figures and 7 labs were captured at three layouts (`sl/shots/`). Contact sheets `sheet-desk-0…4.png`, `sheet-psel.png` and `sheet-zsel.png` were looked at.
- Lab sweep (`sl/selects.cjs`): every select option and every cell toggled once, 111 states per layout.
- All 13 practice solutions were read in the rendered page (`sl/open.txt`, lines 1601–1813). They were checked by hand: A, C, E, F, H (covers, extremes, and removing 4), I, J, K and M; L by truth table.
- The K programme was re-executed from the page text (`sl/policy_run.py`), and its output matches the displayed output exactly.
- Leak search of the body before §11 for 24 practice setup and answer phrases (Fay, Hal, rota, 4ⁿ, ternary, 2I + 1, r ⇒ q, A ∩ (B ∪ C), "12, 18", "same parity", "{{1}, 2}", "x + y = 0", cache, n(n + 1)/2, …): 0 hits. "Eve" matches only "every". "2n + 1" and "a²" occur only in the odd-square and √2 proofs. The truth lab has only P and Q, so L is unreachable, and H's set is not a divisibility-lab domain.

Findings from the original review:
- **Material 1 (leaks): closed.**
  - A, C, E, H, I, K, L and M now use objects the page does not show.
  - With disclosures closed, the K programme appears nowhere in the page text: it sits inside K's "Show explained solution" disclosure.
- **Material 2 and gaps 1–4: closed.** These are real drawings:
  - the induction chain with the bracketed arbitrary-n step;
  - the two broken chains, with a hollow rose base and a crossed first step;
  - three De Morgan Venn panels that stack at 390;
  - the 0–11 class columns, with amber 1 + 2 → 3, cyan 4 + 5 → 9 and the rose "return a" counterexample;
  - the inclusion square.

  The implication and contrapositive figures are now drawings, and CantorMembershipFigure is gone.
- **Minors 1–9: closed.** That covers:
  - the q_N subscript;
  - the SetRegionsLab table at 768 px with 200% text;
  - preset controls removed;
  - "Try this:";
  - process language and hedges trimmed;
  - one schematic caution;
  - later-topic links present.

**sets_policy.py in the download list: acceptable, no change required.**
- The end-of-page index puts it in its own "Practice and optional files · 1" group.
- That group is collapsed by default: neither the file name nor its contents are in the closed-state page text.
- Its visible title, "Audit the rota after each repair", reveals nothing.
- Reaching the answer takes an expansion and a deliberate download after the practice section. That is equivalent to opening K's solution disclosure, which shows the same programme.

Remaining:
1. Minor, notation. In `sets-logic-relations-proof-techniques.jsx:236` (practice C solution), `{0}` is a JSX numeric expression, so the page prints "Over 0 both are true". Write `{'{0}'}`. `find-jsx-comma-text.mjs` cannot detect single-element sets; a numeric-literal scan (`closure/jsx-singleton.mjs`) finds only this case in the topic's sources.
2. Minor, layout.
   - Where: the relation-property lab (lab 3), with Relation = "Same remainder modulo 3". Its 6 × 6 matrix overflows its scroll region at 390 (387/350) and at 768 px with 200% text (503/411).
   - What the learner sees: column 5 and the end of the caption "Relation pairs: row R column" are cut off until the region is scrolled (`sl/mod3-768.png`).
   - It is a labelled, focusable region that says "scroll horizontally if needed", so nothing is lost. But the correction record's claim of no matrix overflow covered only the default relation.
   - Suggested fix: narrow the cells under 900 px so that six columns fit, or keep the caption outside the scroller.

Scratch: `conformance/closure/sl/`.

### Closure recheck (2026-10-21, independent reviewer)

Against the production build at http://localhost:4795, at 1280, 390 and 768 px with 200% text. Scratch: `conformance/closure/sl/r6.cjs`, `r6.txt` and `r6/lab3-*.png`.

Verdict: **CONFIRMED.** Both remaining items are closed. One cosmetic residual is noted below.

- **Practice C:** the opened solution reads "Over {0} both are true" at all three layouts. `find-jsx-comma-text.mjs` and `jsx-singleton.mjs` on the topic file report no hits.
- **Relation-property lab, every option of both selects (4 properties and 4 relations):**
  - At 1280 and 390 nothing scrolls, at a 1 px threshold.
  - At 768 px with 200% text only "Same remainder modulo three" overflows, and only by 3 px (`.sets-logic-matrix-scroll` 414/411). All six columns, the right border of column 5 and the whole caption are visible (`r6/lab3-768z-sel1-moduloThree.png`).
  - At 390 the 6 × 6 board fits with margin (`r6/lab3-390-sel1-moduloThree.png`).
  - Page overflow is 0 and there are no console errors.
- **Residual (cosmetic, optional):** the 3 px overflow at 768@200% means the region is still technically scrollable. Trimming 2–3 px from the header or the bit-cell gap would remove it.
