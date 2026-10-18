# Category Theory (Emerging Use in ML): reading-flow revision 2

Topic ID `category-theory-emerging-use-in-ml` · mode: improve (full) · 17–18 October 2026 · status: content complete, implementation complete through author checks (stages 1–3), **awaiting independent runtime review**. Nothing committed.

## Design, research and coverage map

- Design and deep-dive coverage map: [design-r1.md](design-r1.md) §3 (concept-by-concept coverage table: present, missing, decision), §4 misconceptions, §5 reading order, §6 drawings/labs/practice. Corrections that supersede it: [design-r2.md](design-r2.md) (final symbol table, lab table, practice changes, drawing changes).
- Independent design review and closure: [independent-design-review-r1.md](independent-design-review-r1.md) (8 material, 11 minor; "Closure r2" accepted, with two non-blocking notes resolved below).
- Fixture values: [design-fixtures-r1.py](design-fixtures-r1.py), [design-fixtures-r2.py](design-fixtures-r2.py) with saved outputs.
- Rollback copy of the September lesson with hashes: `original/revision-1-published/` (Git-ignored, local only).

## What changed from the published September lesson

- Card frames removed (`LessonIntro`, `Callout`, `Checkpoint`, titled lab sections). The lesson root is `lesson-flow category-theory-reading`; labs use `FlowLab`/`FlowControls`/`FlowChoice`/`FlowSlider`/`FlowReadout`. "Deeper" extensions are visible, marked sections, not disclosures; practice keeps hint/solution disclosures.
- 22 real drawings replace text-in-boxes figures: C01 (traced composition), C02 (divisors of 12, 18 arrows), C02b (BG of the four cyclic shifts), C03 (matrix category), C04 (free category), C05 (section/retraction), C06 (schema category and its finite-set instance, dotted functor lines), C07 (homology functor and chain square), C08 (naturality square), C09 (component family), C10 (equivariance square), C11 (product cone with mediators), C12 (pullback), C13 (node/edge vs string diagram; interchange law), C14 (Option wire through one Kleisli box, case table), C15 (copy node vs independent draws), C16f/C16 (tangent lanes; static cotangent lane), C17 (lens composition), C18 (image/preimage map), C19 (Yoneda probes), C20 (migration pairs).
- Seven labs, controls per design r2: L1 starting element; L2 click a sensor + stored site; L3 transformation + input list; L4 candidate + click a cell; L5 chance of 1 in 5 % steps; L6 input x only; L7 click elements. Each has Reset; no prediction gates.
- New teaching: "Symmetry is naturality" (BG → Set as group actions, equivariance as naturality, circular-padding/invariance/notation conditions), string diagrams and DisCoPy as the library route, lenses as the composition law of reverse mode (Cockett et al. 2020; Cruttwell et al. 2022) with Backprop as Functor kept distinct, Markov categories and deterministic morphisms named, functorial data migration Σ ⊣ Δ ⊣ Π named, isomorphism vs equivalence of categories after naturality, triangle identities by their content, and a dated section on what categorical ML is used for today.
- Practice: 14 tasks (12 kept with reasoning, 7, 9, 11 changed to remove leaks, 13–14 new), all with hints and solutions.
- Programmes: 13 standard-library programmes plus `discopy_schema.py` (DisCoPy 1.2.2) under `public/learn-assets/category-theory/`, each with its recorded output.

## Author session 2 (18 October 2026, resumed from the stopped author's source)

The stopped author had written the full body, endings, drawings, labs, models and programmes. This session verified and finished it:

- Design non-blocking notes: the adjunction lab's map (a ↦ 0, b, c ↦ 1, d ↦ 2 into {0, 1, 2, 3}) already differs from practice 11's map (a, b ↦ 0, c ↦ 1 into {0, 1, 2}); confirmed by `prose-numbers-r2.py`. The second meaning of `v` (an arrow Q → P in §5's product-uniqueness proof) is renamed `u′`, so `v` is only the input tangent.
- Fixes from inspecting rendered states: L3 "length" readout printed the number 0 as the list "[0]" (now "the number 0"); L7 readout did not state the current S and U (now it does); C06 `deviceOf`/`siteOf` labels touched the object boxes (moved below their arrows); C10's position-weighted note sat between the drawing and its caption (moved into the following prose, with its values); C02b gained the composite label r³ ∘ r² = r¹; the Abstract Algebra link pointed to an `#orbits` id that is an example block, not a section anchor (now `#4-distinguish-moves-from-states`, where actions and orbits are taught).

## Checks actually run (18 October 2026)

| Check | Result |
| --- | --- |
| 13 standard-library programmes, Python 3.12.8, `-B`, UTF-8 I/O, against their `.stdout.txt` | 13/13 identical |
| `discopy_schema.py` in a scratch venv outside the repo (DisCoPy 1.2.2, Python 3.12.8) | identical |
| `check-models-r2.mjs` (lab models vs stated values) | 8/8 |
| [prose-numbers-r2.py](prose-numbers-r2.py): every number in prose, captions, labs and practice recomputed independently, and each stated phrase confirmed present in the source | 41/41 |
| Practice-answer leak scan of body, drawings and labs | no practice answer appears outside §12 |
| Private production build `dist-category-theory` | passed |
| [browser-check-r2.cjs](browser-check-r2.cjs) (Edge) at 1280, 390, and 768 px with 200 % root text: all 22 drawings visible, page errors/warnings, horizontal page overflow, SVG label overlap and labels outside the canvas, then every lab's non-default states (L1 start 2; L2 select s0, keyboard-select s1, repair; L3 sort, length on [ ]; L4 duplicate, missing, (1, 0); L5 End and 35 % by keyboard; L6 x = 2 by keyboard; L7 keyboard and pointer toggles) | 22/22 drawings at each layout; 0 errors; overflow 0; 0 label overlaps; 0 labels outside canvas; smallest SVG label 18 px desktop, 14 px phone and 768/200 % |
| Every internal lesson link on the page opened and its anchor found | 10/10 |
| Rendered-text scan for joined words and process language | none (only point names p00–q00) |

Screenshots opened and inspected (about 15): phone C02, C02b (before and after the label), C06 (before and after), C10, C13, L3 length on [ ], L4 duplicate, L5 at 35 %, L6 x = 2, L7 changed; desktop C07, C14, C20; 768/200 % C06, C17. The 94 captures from the final run were not all opened individually.

## Correction round 1 (18 October 2026): independent review r2

Review: [independent-review-r2.md](independent-review-r2.md), 3 material and 13 minor findings.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 DisCoPy condition | §6 now says `normal_form()` is guaranteed to decide equality only for connected diagrams (Delpeuch and Vicary 2018, added to Technical references), that the two lanes are not connected, and that the printed agreement is a computed result for this pair. | text read in the build |
| M2 practice answered in the body | Practice 2 now imposes only g ∘ f = id_A (five arrows; f ∘ g idempotent; f a section, not an isomorphism). Practice 5 proves head: List ⇒ Option natural (not iso; last also natural). Practice 6's second half uses overlapping A = {x, y}, B = {y, z} (no function on the union; tagged coproduct has 4 elements). Practice 12 applies the Yoneda formula to the swap k on {0, 1} with two concrete probes. | `prose-numbers-r2.py` now 49 checks: each new answer recomputed, plus a phrase/example leak scan per changed task (no hits before §12) |
| M3 raw underscores | `P` (lesson-local wrapper over `Prose`) and figure captions render X_Y as a real subscript through the kit's `subscripts()`, the HTML counterpart of the drawings' `rich()`; practice prompts and hints too. `Dg_{f(x)}` written with `<sub>`. | browser check scans all learner text outside code/KaTeX/SVG for `_`, TeX commands and `_{`/`^{`: 0 hits at all three layouts; screenshots of §8, §4, C09 caption, §10, §11 and practice 12 show subscripts |
| m4 symbols | §5 "Any other v" → u′; §6 v, w vectors → x, y; retraction r → ρ (§2, C05 drawing and caption, practice 3); pullback cone legs r, s → j_A, j_B; site set S → Site (A → Site ← B). Kept: "S" as the South site label in C12 and practice 7, where it names a site value beside "N", not a set. | text read; drawing C05 inspected |
| m5 L3 Length before Const_ℕ | One sentence before L3 names the sort and length options and says length is explained after the definition. | — |
| m6 Cᵒᵖ in §10 | Parenthetical recall of the opposite category from §3's Deeper part. | — |
| m7 prior unnamed | "Using that 2/5 coin as the prior p, …". | phrase checks |
| m8 homology programme | `homology.py` now checks ∂ ∘ c = c ∘ ∂ for the inclusion on all 8 edge chains of K and prints the induced H₁ map sending the cycle class to 0; a sentence after the programme interprets its output. Output regenerated. | rerun identical to the saved output |
| m9 "every lookup drawn" | "every device and site lookup drawn and the selected sensor's stored shortcut". | — |
| m10 C19 caption repeated the definition | Caption now describes the drawing only. | — |
| m11 r · x vs r x | One form: η(r x) = r η(x), with r x defined. | — |
| m12 L6 "12.25" | L6 dots enlarged (r 31), columns shifted, tangent-step labels placed between the lanes. | phone/desktop/768 captures at x = 2.5 inspected |
| m13 record overstated label size | Corrected below. Phone label sizes raised (16.5 / 15.5 px in the ≤ 520 px rule). The browser check now measures effective size (computed font size × SVG scale). | smallest effective label: 13.8 px desktop, 12.3 px phone, 11.7 px at 768/200 % |
| m14 C13 wire labels, L5 cells | Wire labels centred in the gaps between boxes; L5 cells widened (58 units) with column labels centred. | captures inspected |
| m15 C02 crowding | Composite bends chosen by computation so every faint curve clears every other node (≥ 26 units from centres): 1 → 4 and 3 → 12 bend outward, the other three are straight. | desktop and phone captures inspected |
| m16 programmes crash on Windows redirection | The six programmes that print ∘, ⊆, ∂ or † set `sys.stdout.reconfigure(encoding="utf-8")` with a one-line comment. | all 13 run with `PYTHONIOENCODING=cp1252` and redirected output: no crash, outputs byte-identical (homology regenerated for m8) |

Rechecked after the round: 13 standard-library programmes identical; `check-models-r2.mjs` 8/8; `prose-numbers-r2.py` 49/49; private build passed; browser check at 1280, 390 and 768/200 %: 22/22 drawings, 0 errors, overflow 0, 0 label overlaps, 0 labels outside a canvas, 0 raw-markup hits, lab states including L6 at x = 2.5. Screenshots inspected: phone L6 x = 2.5 (twice, before and after the second layout fix), C13, L5 35 %, C05; desktop C02 (twice); the seven text captures above.

**Closure follow-up (m14, after the reviewer's acceptance):** the browser check now also flags any SVG label that overlaps a rectangle without sitting inside it with 2 px to spare. On phone it found C13 wire labels on the lane outlines, C15 values on their cell tops, C06 "deviceOf" on the Device box, C11 "P" on its region edge and C17 "q = 1" on the lens outline. Fixes: C13 lanes laid out from one step constant with each wire label at the middle of its own segment and taller lane outlines; C15 cells 66 units wide, values lower, bars at most 22 units so a full bar never reaches its value; C06 labels further below their arrows; C11 "P" moved inside; C17 label placed beyond the lens. Final run at 1280, 390 and 768/200 %: 0 labels touching an outline, 0 overlaps, 0 outside a canvas, 0 errors, overflow 0. Phone and 768/200 % captures of C13 and L5 at 35 % inspected.

**Correction to the checks table above (m13):** the "smallest SVG label 18 px desktop, 14 px phone and 768/200 %" figures were text bounding-box heights, not font sizes. Measured effective font sizes before this round were 13.8 / 10.7 / 11.7 px; after it they are 13.8 / 12.3 / 11.7 px.

## Open items and limits

- SVG labels are sized in viewBox units, so at 768 px with 200 % root text they stay about 11.7 px (effective) while body text doubles (the same limit recorded for the other math lessons). No drawing scrolls sideways and no label clips.
- In some screenshots thin glyphs ("1", "S") show coloured fringes. This appears to be anti-aliasing in the PNGs, not the painted colour (source tones are muted/text), but it was not confirmed on a physical display.
- `src/learn/data/category-theory-examples.js` is no longer imported (programmes moved to `public/learn-assets/category-theory/`); keep or remove is a coordinator decision.
- No screen-reader pass was performed.
- Learning metadata (read time unchanged at ~110 min + 3–4 h practice) needs no regeneration beyond a normal build.

## Reviewer reading list

`design-r1.md` §3–§6 and `design-r2.md`; `src/learn/components/lesson-labs/CategoryTheoryReadingLesson.jsx` (§1–§5) and `CategoryTheoryReadingLater.jsx` (§6–§12 and endings); `CategoryTheoryDrawings.jsx`, `CategoryTheoryLabs.jsx`, `CategoryTheoryDrawingKit.jsx`, `category-theory-labs.css`, `src/learn/data/category-theory-models.js`; the 14 programmes; `prose-numbers-r2.py`, `check-models-r2.mjs`, `browser-check-r2.cjs`.
