# Category Theory (Emerging Use in ML): reading-flow design r1

Topic ID `category-theory-emerging-use-in-ml` · mode: improve (full) · design written 17 October 2026 · status: awaiting independent design review. No lesson source has been changed. The published lesson (ledger revision 1, recorded complete, now stale) is copied with hashes in `original/revision-1-published/`. Every number below comes from [design-fixtures-r1.py](design-fixtures-r1.py) ([saved output](design-fixtures-r1.stdout.txt)), standard library only, plus the DisCoPy 1.2.2 probe described in §7.

## 1. What the current lesson does well, and what is wrong with it

The September lesson (`src/learn/data/topics/category-theory-emerging-use-in-ml.jsx`, `CategoryTheoryLabs.jsx`, `category-theory-models.js`, `category-theory-examples.js`) is mathematically careful. It types every arrow, separates finite checks from proofs, refutes sorting as a natural transformation with a real counterexample, proves the product's uniqueness up to unique isomorphism, gives the Kleisli associativity case split, distinguishes copying from independent sampling, keeps the derivative's base point, proves image ⊣ preimage from elements, and proves Yoneda with the 1,024 → 4 finite count. It already consumed the Topology note (homology as a functor that loses information). **Keep all of this mathematics, its twelve sections' order of ideas, all twelve practice tasks' reasoning (with changed numbers where noted) and every programme.**

What fails the current skill:

1. **The basic objects are never drawn (failure mode 15).** Only two SVGs exist (a function-table path and two triangles). The schema triangle is a line of text with arrow characters; the naturality square is a CSS grid of spans with "→" and "↓"; the chain square, parallel lanes, Option branches and stochastic "wires" are sentences in boxes. A commuting square, a functor between two categories, a natural transformation, a string diagram, a universal cone and a pullback square — the field's canonical pictures — never appear.
2. **Card framing.** Every lab is a titled `<h3>` section with intro paragraph; `Callout`, `Checkpoint` cards, `LessonIntro`, `LessonTable` and three titled "Deeper:" boxes break the reading flow. The lesson does not use `lesson-flow` / `LessonFlow.jsx`.
3. **Too many controls.** The composition lab has five selects (input, three functions, grouping); the tangent lab has four (function choice, x, v, w); the naturality lab three. Several controls answer questions taught later or not at all (the grouping select changes only a bracket).
4. **Figure before walkthrough is inverted** in §3 and §5: prose describes the lab before it appears; the product lab explains its grid in its own intro.
5. **Missing ML-practice and deep-dive coverage** (see §3): equivariance as naturality (the most concrete established ML use), lenses as the composition law of reverse-mode differentiation, string diagrams as a calculus, DisCoPy as an ordinary library route, Markov categories named, functorial data migration named, and an honest map of how limited categorical ML practice currently is.
6. **Small defects found reading the source:** "and1", "section4" style joined words in practice 6 and notes; "−4 fails immediately ;" spacing; the Sources block claims "full book was not reviewed" style authoring language ("The course map and recording identity were checked; full-video viewing and specific timestamps are not claimed"), which is process language reaching learners; practice 9 and 10 reuse values that the labs display at their defaults (the copy lab at p = 1/4 is reachable; acceptable, but practice 9 moves to p = 3/10, see §6).

## 2. Scope, title and prerequisites

- **Title kept**: "Category Theory (Emerging Use in ML)". The parenthetical is honest and the stable ID depends on it. No title change.
- **Scope**: the eleven blueprint outcomes, plus equivariance as naturality and lenses/reverse derivatives as the two ML connections with established mathematics behind them. Excluded (named in "Where to go next", not taught): 2-categories, enriched and higher categories, toposes, operads, sheaves, quantum/ZX calculus, DisCoCat language models, full Markov-category conditioning theory, monad transformers, Kan extensions beyond one sentence about Σ/Δ/Π data migration.
- **Recorded prerequisites** (catalogue): Python Basics, Matrix Calculus & Jacobians, Probability Distributions & Bayes' Theorem, Topology & TDA. **Recommended additional link** (not a catalogue change): Sets, Logic, Relations & Proof Techniques — §6 functions (`#6-move-between-sets-and-functions`), §7 equivalence (`#7-decide-when-two-objects-count-as-equivalent`), §8 orders (`#8-order-without-forcing-every-pair-to-compare`). The lesson re-teaches function, preorder and monoid in one sentence each and links there; it does not assume them.
- **Exact links reused**: Matrix Calculus §4 chain rule (`#4-compose-local-maps-with-the-chain-rule`) and §5 vector–Jacobian product (`#5-bring-a-scalar-gradient-back`); Bayes §2 (`#2-reverse-the-question-with-bayes`); Topology §3 cycle vs hole (`#3-distinguish-a-cycle-from-a-hole`, anchor preserved by the parallel Topology revision — re-verify at implementation); Abstract Algebra (optional, later in the catalogue) for groups and actions (`#orbits`, `#representations`). Backpropagation & Automatic Differentiation is the onward engine lesson.
- **Onward**: Differential Geometry (the tangent map's retained base point becomes the tangent bundle).

## 3. Deep-dive coverage map

Canonical treatments read for structure and order: Leinster, *Basic Category Theory* (CUP 2014; arXiv:1612.09375) ch. 1–4 and 6; Riehl, *Category Theory in Context* (Dover 2016; author PDF) §1.1–1.4, 2.2–2.4, 3.1–3.3, 4.1–4.2; Fong & Spivak, *Seven Sketches in Compositionality* (CUP 2019; arXiv:1803.05316) ch. 1, 3, 4; Mac Lane, *Categories for the Working Mathematician* (2nd ed., Springer GTM 5, 1998) ch. I–IV for definitions and the coherence theorem; Milewski, *Category Theory for Programmers* (2019) for the programmer's functor/monad route and its known overstatements.

| Concept | Present and correct | Missing / outdated | Decision |
| --- | --- | --- | --- |
| Typed composition, identity, associativity | Yes, with a finite table lab | No drawing of the three typed sets with arrows as the *object of study*; grouping control is noise | Keep proof; new drawing C01; lab L1 reduced to one control |
| Category definition, Hom, size | Yes | Examples only in a table; no drawn small category | New drawing C02 (divisors of 12 as a preorder category: 6 objects, 18 arrows, 12 non-identity), C03 (matrices: arrow 2→3 is a 3×2 matrix; composite of 2→3→2→4 is 4×2) |
| Free category, commuting diagrams | Yes | Never drawn; "drawing a triangle does not make it commute" stated but not shown | New C04: graph A⇄B with the path count per length (2 at every length → infinitely many arrows) |
| Isomorphism vs one-sided inverse | Yes | — | Keep; C05 draws section/retraction on {0} ⇄ {0,1} |
| Monic/epic, equivalence of categories | Yes (deeper) | Boxed | Keep as marked deeper prose, unboxed |
| Functor laws; schema instance; List | Yes, proofs correct | Schema triangle is text; functor never drawn as two categories with arrows between them | New C06 (schema category beside its FinSet instance, functor drawn as dashed mapping arrows); lab L2 kept, one control |
| Faithful/full, opposite | Yes | — | Keep deeper prose |
| Homology as a functor | Yes (consumed TDA note) | Chain square is a CSS grid | New C07: real commuting chain square + triangle pair, reusing the Topology lesson's notation (faces ρ per Topology design r2) |
| Natural transformation, naturality square | Yes; reverse vs sort | Square is spans; no picture of "a family of arrows, one per object" | New C08 (the square, two routes coloured amber/cyan-dashed) and C09 (η as a family of components over the whole List functor); lab L3 reduced to two controls |
| **Equivariance as naturality** | Absent | The most concrete, established ML connection: a group G is a one-object category BG; a G-set is a functor BG→Set; an equivariant map is a natural transformation (Riehl Ex. 1.6.9-type; Bronstein et al. 2021 for the ML use). | **Add** §4 subsection + C10: circular convolution with kernel (1,2,−1) on x=(1,0,2,−1) commutes with the cyclic shift (both routes give (−1,1,−1,5)); position-weighted scaling does not ((−1,2,0,8) vs (−4,1,0,6)) |
| Universal properties: product, terminal/initial, coproduct, pullback, limits | Yes, proofs correct | Product grid is a table; cone/mediator never drawn | New C11 (product cone with dashed unique mediator ⟨a,b⟩), C12 (pullback square), lab L4 kept with one control |
| Monoidal categories, interchange, coherence | Yes | No string diagrams at all | **Add** string diagrams (Joyal–Street 1991; Selinger 2011 survey): C13 shows the interchange law as one picture read two ways; DisCoPy library route (§7) |
| Tensor vs product in Vect | Yes | — | Keep |
| Kleisli/Option, monad laws | Yes | Branch figure is text | C14: drawn branching wire; monad laws kept as deeper prose; cite Moggi 1991 for effects-as-monads |
| Finite stochastic maps, copy vs independence | Yes, correct | "Wires" are text; Markov categories not named | C15: string diagrams with a copy node vs two independent coin boxes; lab L5 kept (one slider); name Markov categories (Fritz 2020) as the general theory |
| Bayes reversal not an inverse | Yes | — | Keep; fixture H3 confirms the round trip gives rows (5/8, 3/8) |
| Tangent maps, base point, cotangent | Yes | Lanes are text blocks; four controls | C16: drawn primal/tangent forward lanes and cotangent backward lane; lab L6 two controls (x, and the cotangent w) |
| **Lenses / reverse derivative composition** | Mentioned only via Backprop-as-Functor | Cruttwell et al. (ESOP 2022) make "forward + backward using the saved input" the composition law; this is exactly the base-point lesson | **Add** deeper subsection + C17 (lens as a box with a forward wire and a backward wire that reads the saved forward input); fixture I4: composite lens forward 64, backward 384 at x=2, dz=2 |
| Backprop as Functor | Yes, hypotheses stated | — | Keep, cite LICS 2019 |
| Adjunction (image ⊣ preimage), unit/counit, preservation | Yes | Lab uses checkboxes in fieldsets; no drawing | C18 bipartite map drawing; lab L7 kept (click elements on the drawing); map extended to target {0,1,2,3} so 3 is unreached and the counit is strict |
| Hom-set adjunction, triangle identities | Hom-set form yes | Triangle identities absent | Add one deeper paragraph with the unit/counit triangle identities checked on the powerset example |
| Functorial data migration (Δ, Σ, Π) | Absent | Spivak 2012 is the database application the capstone already gestures at | Name in capstone: our migration is a natural transformation between instances; Δ (pullback of instances along a schema map) has adjoints Σ ⊣ Δ ⊣ Π. One paragraph, no proof |
| Yoneda | Yes, with 1,024 → 4 | No drawing of probes | C19: probes X→A fanning into A, precomposition arrow; keep proof |
| Capstone migration | Yes, correct | — | Keep; drawing C20 of the two pullbacks and the induced non-surjective map (2 old pairs → 4 new pairs, 2 reached) |
| Categorical deep learning research | Mentioned with caveats | Needs an honest dated map | §11 "What categorical ML is used for today": theory papers (Fong–Spivak–Tuyéras 2019; Cruttwell et al. 2022; Shiebler–Gavranović–Wilson 2021 survey; Gavranović et al. ICML 2024 position paper), tools (DisCoPy; AlgebraicJulia/Catlab named only), and the plain statement that mainstream frameworks do not expose categorical APIs and that these papers make no performance claims |

**Deliberately left out**: Kan extensions beyond the Σ/Δ/Π sentence; 2-categories (the ICML position paper uses them — say so, link, don't teach); monads beyond Option (list/probability monads named in one sentence); quantum circuits / ZX; DisCoCat; Haskell syntax (Python only).

## 4. Misconceptions to address, with where they are met

| Misconception (blueprint + research) | Met where |
| --- | --- |
| Associativity allows swapping order or caching stateful code | §1 C01 + prose (g∘f ≠ f∘g; g(f(4)) = 10, f(g(4)) = 9) |
| Every directed graph is a category / every drawn diagram commutes | §2 C04 and the schema lab L2 default (s1 violates) |
| One inverse equation proves an isomorphism | §2 C05 |
| A functor is any pipeline / must preserve information | §3 constant functor; C07 homology loses the cycle |
| "Functor" means Python `map` only | §3: List is one functor; schema instance and homology are others |
| One successful square proves naturality | §4 lab L3 (sort passes [2] and [ ] but fails 318 of 1,080 finite cases) |
| Equivariance is a separate idea from naturality | §4 C10 |
| A universal object only needs existence / must be literally identical | §5 lab L4 (missing and duplicate candidates) |
| A tensor always has projections and copying | §6 tensor vs product; §7 copy |
| Copying a random output = sampling twice | §7 L5 |
| A derivative can be composed without its evaluation point | §8 L6 (wrong derivative 0 vs correct 2 at x=0 for x+1 then y²) |
| Backprop "is just a functor" with no hypotheses | §8 deeper: the LICS theorem's step-size and invertible-loss-derivative hypotheses |
| An adjoint is an inverse | §9 unit adds b, counit drops 3 |
| Yoneda means any feature vector determines an object | §10 closing paragraph |
| Category theory makes models better | §11 honest status |

## 5. Concept map and reading order

Hurdle order for a learner who knows functions and Python but no category theory. Each section opens on its question, shows the drawing, walks it, then names it in an equation and code. Sections keep their current anchors where the heading is unchanged.

1. **Start with things you can connect** — question: when can two lookups be chained, and what does regrouping change? C01 drawing first (three typed sets, the function tables as arrows, traced element in amber), then composite notation, associativity proof, identity. Lab L1 (one control: starting element; the three functions fixed at cycle, merge, flip, showing h∘(g∘f) = (h∘g)∘f = (2,0,2) and the path 0→1→0→2, and the separate fact g∘f = (0,2,0) ≠ f∘g = (1,1,0)). Programme `original`.
2. **Name the system and its laws** — C02 preorder category, C03 matrix category, C04 free category, then the definition; equality/inverse/isomorphism with C05. Deeper (marked, unboxed): monic/epic, equivalence.
3. **Translate a whole system** — C06 functor drawn between schema and FinSet; L2 schema lab; List proof; constant functor; homology C07 linking Topology §3. Deeper: faithful/full/opposite.
4. **Compare two compatible translations** — C08 square, C09 family; L3; **new subsection "Symmetry is naturality"** with C10 and the BG→Set reading; database instances.
5. **Specify an object by what it must do** — C11 product cone, L4, uniqueness up to unique iso, terminal/initial, coproduct (union counterexample), C12 pullback; deeper limits/colimits.
6. **Compose parallel work and possible failure** — **string diagrams introduced** with C13 (interchange law), coherence, tensor vs product in Vect; C14 Option wire; Kleisli; deeper monad.
7. **Compose randomness without losing dependence** — matrix convention, C15 copy vs independent, L5, Bayes reversal; name Markov categories.
8. **Keep the point when you differentiate** — C16 lanes, L6, reverse sensitivities, worked w(wx+b) example (prediction 14, loss 8, gradients 52 and 8); **new deeper "Lenses: the composition law of reverse mode"** with C17; Backprop as Functor with its hypotheses.
9. **Answer a forward question with a backward filter** — C18, L7, proof, unit/counit containments; deeper hom-set form, triangle identities, preservation.
10. **Reconstruct a system from compatible probes** — C19, Yoneda proof, 1,024 → 4.
11. **Audit a complete data migration** — C20, programme `capstone`, Σ/Δ/Π sentence; then **"What categorical ML is used for today"** (dated 17 October 2026).
12. **Practise the reasoning** — practice (§6), ending, next lesson, annotated resources.

## 6. Foundational-visual decisions, labs and practice

Notation (one meaning each): objects A, B, C, X, Y, Z; arrows f, g, h, k, u, v; composite g∘f read right to left, diagrammatic order written `>>` only in DisCoPy code with an explicit sentence; functors F, G, H (H only for homology Hₖ — say so where it appears); natural transformation η (component η_A) — **θ** for the Yoneda transformation; product P with projections π_A, π_B and mediator ⟨a,b⟩; stochastic channel P(y|x) — **rename the channel to K** (K(y|x)) because P is the product object; tangent map T, Jacobian D f_x, cotangent w; lens (forward, backward). Group G, its one-object category BG. "Hom" upright.

Colour (module vocabulary): amber = the traced element/route under attention and results; pale neutral = the fixed structure (all arrows of a function, objects); muted cyan dashed = the comparison route in every commuting square, and the second translation G in naturality; categories are drawn as rounded regions with a label, not as coloured fills; distinct objects are distinguished by labels and position, never by hue alone. No green/olive.

Drawings (all real SVG drawings, labels on the parts, text equivalent below each; IDs stable for verification via `data-mechanism`):

| ID | Drawing | Purpose |
| --- | --- | --- |
| C01 | Four three-element sets A–D as dot columns, three functions as arrows, traced element amber | the object of study in §1 |
| C02 | Hasse-style picture of divisors of 12 with all 18 arrows (identities as loops on hover-free small arcs) | preorder as category; at most one arrow per pair |
| C03 | Dimension objects 2, 3, 4 with matrix arrows labelled by shape | composition = multiplication, type = shape |
| C04 | A⇄B graph with a ruler of path lengths 0–5, two paths at each | free category is infinite |
| C05 | {0} ⇄ {0,1}: r∘i = id, i∘r sends 1 to 0 | one-sided inverse |
| C06 | Schema category (Sensor, Device, Site, three arrows, commuting triangle) beside FinSet instance (row sets, lookup arrows), dashed functor arrows between | functor as translation of objects and arrows |
| C07 | Edge triangle → filled triangle, and the commuting chain square ∂∘c₁ = c₀∘∂ | homology as a functor that loses information |
| C08 | Naturality square F(A)→G(A)→G(B) amber, F(A)→F(B)→G(B) cyan dashed | the two routes |
| C09 | Several objects A, B, C each with a component η_A, η_B, η_C stacked as a family | "one arrow per object" |
| C10 | Ring of 4 signal positions; shift then convolve vs convolve then shift; failing weighted map beside | equivariance = naturality |
| C11 | Product cone: Z with a, b to A and B, P above with π's, dashed unique ⟨a,b⟩ | universal property shape |
| C12 | Pullback square sensors × technicians over sites with the 4 of 9 compatible pairs | join as pullback |
| C13 | String diagram of f⊗g then h⊗k, with the "slide" reading (h∘f)⊗(k∘g) | interchange law, string diagrams |
| C14 | Option wire splitting into None bypass and Some(b)→g | Kleisli composition |
| C15 | Coin box → copy node vs two coin boxes in parallel, each feeding a 2×2 joint grid | copy vs independence |
| C16 | Primal and tangent lanes forward, cotangent lane backward with saved points | base point |
| C17 | Two lens boxes composed: forward wires left→right, backward wires right→left reading saved inputs | lenses |
| C18 | Bipartite map {a,b,c,d} → {0,1,2,3}, S and T highlighted | image ⊣ preimage |
| C19 | Probes from X, Y into A, precomposition arrow v: Y→X | Yoneda |
| C20 | Old and new pullbacks with the induced map; 2 old pairs reach 2 of 4 new pairs | capstone |

Labs (each sits under its drawing, controls directly below, current output always visible, reset; no prediction gates):

| Lab | Question | Controls (max 2) |
| --- | --- | --- |
| L1 | Does regrouping change any result? | starting element (0/1/2) |
| L2 | Does this instance satisfy the schema equation? | stored direct site for the selected sensor; click a sensor row on C06 to select; plus "repair" |
| L3 | Do the two routes agree for this transformation? | transformation (reverse / sort / length); input list — element function fixed at flip (2,1,0), the counterexample map |
| L4 | Does this candidate give exactly one mediator for every pair? | candidate (complete / missing / duplicate); click a cell to choose the pair |
| L5 | Does copying one draw equal two draws? | chance of 1 (0–100 %) |
| L6 | Where must g′ be evaluated? | input x; output cotangent w (tangent fixed at v = 1, function fixed at x+1 then y²; a second preset x² then y³ is static in C16) |
| L7 | Do f(S) ⊆ T and S ⊆ f⁻¹(T) always agree? | click source elements; click target elements on C18 |

Programmes (scratch, standard library, Python 3.12; existing seven kept: `original`, `schema`, `homology`, `naturality`, `universal`, `option`, `probability`, `tangent`, `adjunction`, `yoneda`, `capstone`) plus two new: `equivariance` (convolution vs weighted map, fixture D2) and `lens` (lens composition, fixture I4). **Library route**: one new programme `discopy_schema.py` using DisCoPy 1.2.2 (`discopy.symmetric.Ty/Box/Functor`, `discopy.python.Category`): builds deviceOf >> siteOf, interprets it as Python functions (F(route)('s2') = 'South'), and shows the interchange law holds after `normal_form()` while raw diagram equality is False — teaching that diagram equality is equality modulo the axioms. Install line `pip install discopy==1.2.2` (requires Python ≥ 3.10), executed in a venv outside the repository.

Practice (keep the twelve tasks' reasoning; change numbers that the text or a default lab state already shows):

| Task | Change |
| --- | --- |
| 1 | keep (f=x−2, g=3x, h=x² at 4: 36; g∘f 6 vs f∘g 10) |
| 2–4 | keep |
| 5 | keep (length natural; checked in fixture D) |
| 6 | keep; fix "and1" spacing |
| 7 | **change**, because the current data equal C12's worked pullback: sensors s0 at N, s1, s2 at S; technicians t0, t1 at N, t2 at S → compatible pairs (s0,t0), (s0,t1), (s1,t2), (s2,t2) (fixture M) |
| 8 | keep pipeline; add input 5 → 6/5 as the transfer case |
| 9 | **change** p = 1/4 → p = 3/10: copy (7/10, 0, 0, 3/10), independent (49/100, 21/100, 21/100, 9/100), disagreement 21/50 (fixture H2) |
| 10 | keep (f=x², g=y³ at 2: tangent −1→−4→−192, cotangent 2→96→384, pairing −384) — C16 shows only x+1 then y² live, so no leak |
| 11 | keep map a,b→0, c→1 into {0,1,2} (target 2 unreached) — differs from the lab's map |
| 12 | keep |
| 13 (new) | equivariance with a changed map and signal: x ↦ (x₁+x₂, x₂+x₃, x₃+x₄, x₄+x₁) commutes with the cyclic shift (on (3,−1,0,2) both routes give (5,2,−1,2); a proof by index, with the 81-signal finite check as evidence only); x ↦ (x₁,0,0,0) does not ((2,0,0,0) vs (0,3,0,0)) (fixture M2) |
| 14 (new) | lens with a changed function pair: f(x)=3x+1, g(y)=sin y at x=0, dz=1 → forward sin 1 ≈ 0.841471, backward 3 cos 1 ≈ 1.620907 (fixture M3) |

## 7. Library route probe (DisCoPy 1.2.2)

Executed in a scratch venv outside the repository (Python 3.12.8): `deviceOf >> siteOf` has dom Sensor, cod Site; a `Functor(ob=…, ar=…, cod=discopy.python.Category())` sends the route to a Python function returning 'South' for 's2'; `((f @ g) >> (h @ k)).normal_form() == ((f >> h) @ (g >> k)).normal_form()` is True, raw `==` False. The content stage will save this as the executed output of `discopy_schema.py`.

## 8. Implementation contract

Root class `lesson-flow` with `src/learn/components/lesson-labs/lesson-flow.css` and `LessonFlow.jsx` (`FlowLab`, `FlowControls`, `FlowChoice`, `FlowSlider`, `FlowReadout`). Remove `LessonIntro` / `Callout` / `Checkpoint` / `LessonTable` cards in favour of the shared opening and plain prose/tables; deeper material as visible marked prose, not dropdowns; practice keeps hint/solution disclosures. Topic-owned files: rename nothing that other lessons import (check none do). New topic files: `CategoryTheoryDrawings.jsx` (C01–C20), revised `CategoryTheoryLabs.jsx`, `category-theory-reading.css`, revised models/examples. Stable ID/URL; section anchors kept where headings are unchanged.

## 9. Questions for the design reviewer

- R1: Is the BG→Set reading of equivariance stated with the right direction and scope for an ML reader (natural transformations between functors BG→Set are exactly G-equivariant maps)?
- R2: Is the lens subsection (Cruttwell et al. 2022) kept within its source — in particular, does the lesson's "backward reads the saved forward input" match their reverse-derivative-category lens composition?
- R3: Is introducing string diagrams in §6 (not §2) the right place, given that §4's naturality square is drawn conventionally?
- R4: Does renaming the stochastic channel P → K and keeping H only for homology create any clash with the Bayes and Topology prerequisites?
- R5: Are seven labs with at most two controls sufficient, and is fixing L3's element map at flip (2,1,0) acceptable for the sort counterexample?
