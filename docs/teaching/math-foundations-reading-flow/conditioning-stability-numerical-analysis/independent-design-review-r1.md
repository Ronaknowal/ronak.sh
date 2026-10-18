# Independent design review r1 — Conditioning, Stability & Numerical Analysis

Reviewed 18 October 2026 by an agent that did not author the design. Read-only apart from this file.

Inputs read: `skills/lesson-authoring/SKILL.md` (decisions, 15 failure modes, "Coordinate and close"), `references/topic-design.md` §2–3, `references/teaching.md` (continuity, depth), `references/visuals-and-labs.md` (colour, foundational visual coverage), `references/domain-playbook.md` (mathematics; programming and scientific computing), `docs/teaching/math-foundations-reading-flow/visual-vocabulary.md`, the topic's `design-r1.md`, `design-fixtures-r1.py` and `design-fixtures-r1.stdout.txt`, and the published lesson (`src/learn/data/topics/conditioning-stability-numerical-analysis.jsx`, `src/learn/data/conditioning-stability-examples.js`, `ConditioningStabilityLabs.jsx`). For continuity I checked Numerical Methods (`NumericalReadingLesson.jsx` §2 and §6, drawings NM23–NM25), Matrix Decompositions §6, ODE §10, Numerical PDEs (link only), Entropy §7 (`EntropyReadingLesson.jsx` lines 393–410) and the optimizer lesson (Adam and RMSProp notation).

Environment for every computation below: Python 3.12.8 (MSC v.1942, Windows x64), NumPy 2.4.4, ml_dtypes 0.5.3, PyTorch 2.6.0+cu124. I reran `python -B design-fixtures-r1.py`. It exits 0, and its output is **byte-identical** to the saved `design-fixtures-r1.stdout.txt`. It leaves no `__pycache__`. Scratch output is under the session scratchpad `conditioning-design-review/`.

## Material findings

### M1. The Python `sum` claim is wrong. It is an artefact of integer inputs in the fixture.

- **Evidence.** Fixture I passes `[2.0 ** 53, 1, 1, 1, 1]`, so the four ones are Python **ints**. In CPython 3.12, `sum` uses Neumaier compensation only for float items. An int item that fits in a C long is added to the float total without compensation. Measured under 3.12.8:
  - `sum([2.0**53, 1, 1, 1, 1]) - 2**53` gives **0**. With float ones, `sum([2.0**53, 1.0, 1.0, 1.0, 1.0])` gives **4**, the same as `math.fsum`.
  - In the same way, `sum([1e16, 1, -1e16])` gives **0.0**, while `sum([1e16, 1.0, -1e16])` gives **1.0**.
  - The published runnable example already converts every input to float. Its recorded output shows built-in-style Neumaier giving 2⁵³+4.

  Several statements are therefore false for float data: design §2 row "Summation" ("naive and builtin `sum` 2⁵³"), misconception 5 ("on [2⁵³,1,1,1,1] it returns 2⁵³ while `fsum` returns 2⁵³+4"), and coverage-map row "correct the Python `sum` statement to the measured behaviour". The Python docs say the 3.12 change gives "higher accuracy and better commutativity on most builds".
- **Fix.**
  1. Use float literals everywhere in fixture I and in the lesson code.
  2. State that from 3.12, `sum` over floats uses compensated (Neumaier) summation and is still not correctly rounded. A clean counterexample, verified: `sum([2.0**53, 1.0, 2.0**-53])` returns 2⁵³, while `math.fsum` returns 2⁵³+2, the correctly rounded value of 2⁵³+1+2⁻⁵³. The compensation term 1+2⁻⁵³ itself rounds to 1, and the final 2⁵³+1 is a tie that goes to even.
  3. Optionally, add one sentence: in 3.12, mixing ints into a float sum bypasses the compensation (measured on 3.12.8; later versions may differ, so measure).
  4. Rewrite misconception 5 around the new counterexample, and keep "naive left fold" as the baseline that returns 2⁵³ on `[2⁵³, 1.0, 1.0, 1.0, 1.0]`.

### M2. The one-pass variance value −170.667 holds only under an unstated accumulation.

- **Evidence.** For 10⁹+(4, 7, 13, 16) in binary64:

  | Accumulation of Σx² and Σx | One-pass result |
  | --- | --- |
  | Sequential float64 accumulation, which is what `np.sum` does for 4 elements and what a plain loop does | −170.667 = −512/3 |
  | Python 3.12 built-in `sum` | 0.0 |
  | `math.fsum` | 0.0 |

  Exact sample variance is 30. With `fsum` the sum is exact, but each xᵢ² has already rounded: the gap at 10¹⁸ is 128, and at the 4×10¹⁸ total it is 512. The lesson's scratch code is Python, so a learner who writes `sum(x*x for x in xs)` gets 0.0, not −170.667. That contradicts misconception 4 ("the one-pass formula returns −170.667") and CS07.
- **Fix.** State the accumulation explicitly: a left-to-right float64 loop, matching `np.sum` on four elements. Use the comparison as teaching. The error comes from rounding the squares *and* from summing them, so even an exact sum of the stored squares returns 0, not 30. Draw that distinction in CS07: the hatched offset, plus the lost low bits of each square. Say "can return a negative value" rather than quoting one universal number.

### M3. The Adam ε claim lacks its condition, and CS14 contradicts it.

- **Evidence.** 1e-8 is below half the smallest float16 subnormal (2⁻²⁵ ≈ 2.98e-8), so `np.float16(1e-8)` and `torch.tensor(1e-8, dtype=torch.float16)` both give 0. That part is verified.
  - CS14's own dataflow runs the optimizer in float32 on master weights. That is the AMP / `GradScaler` recipe, and there ε_Adam stays 1e-8. The rounding to 0 happens only when parameters and optimizer state are float16, for example `model.half()` followed by Adam.
  - Measured in PyTorch 2.6 with float16 parameters: Adam with a zero gradient gives **NaN** (0/(0+0)). A gradient of 1e-4 gives **−inf**, because v = (1−β₂)g² = 1e-11 underflows to 0 before ε is even added.
- **Fix.**
  1. Make the condition explicit: "if the optimizer itself runs in float16".
  2. Show this measured failure as the concrete case. It is more convincing than the ε cast alone, and it shows that the underflow of v, not only ε, causes the failure.
  3. Keep CS14 as the remedy: a float32 optimizer, where ε survives.
  4. Write Adam's decay rates in words, so that β₁ and β₂ do not appear next to the reading change β (see M7 / R2).

### M4. Practice 13 as drafted has no solution.

- **Evidence.** Keeping 2⁻³⁰ normal needs s·2⁻³⁰ ≥ 2⁻¹⁴, so s ≥ 2¹⁶. Keeping 50·s ≤ 65504 needs s ≤ 1310.08, so s ≤ 2¹⁰. No power of two satisfies both. Merely keeping the gradient nonzero (subnormal) needs s ≥ 2⁶, which is compatible.
- **Fix.** Either change the numbers, for example a smallest gradient of 2⁻²⁰ (needs s ≥ 2⁶; 50·2⁶ = 3200 is fine, and the largest admissible scale is 2¹⁰), or make the impossibility the deliberate lesson: one tensor-wide scale cannot serve this dynamic range, so the learner chooses bf16, accepts subnormal precision, or uses per-tensor scaling. Compute the answer now. The design's "computed in the content phase" let an unsolvable task through.

### M5. The practice-leak check in design §8 is incorrect.

- **Evidence.** §8 asserts that "q=1/2 plateau 1/50" and "N=8" are distinct from body fixtures. But:
  - Concept-map row 23 puts "plateau 1/50" in the body.
  - Row 24 puts "e₈=255/64" in the body, which is exactly practice 8's answer.
  - Lab L6 (published `ErrorPropagationLab`) offers exactly practice 7's patterns, "+0.01 every step" and "Alternating ±0.01" at q=1/2, so it displays practice 7's answers 51/2560 and 17/2560.
  - The preserved runnable examples' recorded outputs (`conditioning-stability-examples.js`) print the answers of practice 3 (ε=1/128, δ=−1/256 → x=(3/2, 1/2), bound 257/256), practice 5 (`[1e16, 3.0, -1e16]` → 4, 4, 4, 3, 3), practice 7 (51/2560, 17/2560) and practice 8 (N=8 → 255/64).

  The design says "all existing September programmes are preserved".
- **Fix.** Change the body/lab/example fixtures, or change the practice values, so that no practice answer is printed. For example:
  - Practice 7 could use q=1/3 or a disturbance of 1/40.
  - Practice 8 could use N=6.
  - Remove ε=1/128 and `[1e16, 3.0, -1e16]` from the example programmes' loops, or move those cases into the practice solutions.

  Then grep the body, labs, examples and drawings for each solution value before content sign-off.

### M6. Terms are used before they are taught (failure mode 2), and the float16 range sits only in Deeper.

- **Evidence.**
  - CS01 sits in §1 and draws **backward error** arcs, while backward error is first explained with an example in §5 (row 13). Row 14 then "reuses CS01" for forward ≲ κ × backward.
  - CS01's colour/dash contract names a **model** link (long-dash), but its four nodes (intended data, stored data, exact answer of stored problem, computed answer) contain no model or physical-target node. The published §1 table does list model/discretization error.
  - The float16 range (max 65504, ln 65504 ≈ 11.09) is taught only in row 6 (Deeper), but practice 11 and 13 need it. Concept-map row 9's "When it fails" cell ("float16 exp(12)=inf even shifted if not cast") also leans on it. That cell's wording is itself wrong: after the shift every exponent is ≤ 0, so nothing overflows. The overflow belongs to the *unshifted* float16 evaluation.
- **Fix.**
  1. In §1, draw CS01 with the data and arithmetic links and the forward-error arc only. Add the backward-error arc when CS01 is redrawn in §5.
  2. Either add a fifth node ("target in the world") with the model link, or drop the model dash from the contract.
  3. Add one core sentence in row 5 giving float16's max 65504 and its overflow threshold for exp, ln 65504 ≈ 11.09 (float32 88.72, float64 709.78; verified). Alternatively, mark practices 11 and 13 as depending on the Deeper subsections.
  4. Correct the row-9 failure text.

### M7. Cancellation is never shown digit by digit, the basic picture of the mechanism.

- **Evidence.** CS05 shows a stored value at each node of the evaluation graph (1, 1, 0). That shows *that* the answer is lost, not *where the digits went*. CS07 has the same gap. Foundational visual coverage asks for anatomy and one traced operation. The canonical picture (Higham §1.7, Trefethen & Bau Lecture 13) is aligned significands: the leading digits cancel and the surviving digits are the ones already rounded away.
- **Fix.** Add an aligned-digit strip to CS05 before the graph, using the 4-bit toy format already taught. A good choice is √(1+x) with x below the toy u, or the decimal analogue 1.0000001 − 1.0000000 at 7 digits. Show which bits of 1+x fall off the 53-bit (or 4-bit) significand before the subtraction, and the zero bits the subtraction exposes. CS07 then reuses the same strip for 10⁹+vᵢ squared, where the low bits beyond 2⁻⁵² relative fall off.

## Minor findings

1. **"Machine epsilon" ban.** Never using the phrase removes the bridge to the APIs the lesson teaches. `np.finfo(...).eps`, `torch.finfo(...).eps` and `sys.float_info.epsilon` all equal gap(1) = 2u = 2⁻⁵². The published convention warning was correct. Keep one sentence: "libraries call gap(1) `eps`; some texts call u machine epsilon". CS04's table should label its column `gap(1) = finfo.eps`.
2. **CS03 cannot show ±u bands legibly in binary64.** u=2⁻⁵³ is invisible on any axis, and a log axis needs a defined exponent range to show subnormals and the overflow wall. Specify a toy format: 4 significant bits, exponents −2…1, so min normal 1/4, subnormal gap 1/32, max 3.75. Draw it so that the relative half-gap visibly wobbles between u/2 and u (with u=2⁻⁴ in the toy) across each binade. Then state the binary64 constants in reflowing text.
3. **√n·u wording (row 18, misconception 6, CS12).** Higham & Mary (2019) give a *probabilistic bound*, roughly λ√n·u. It holds with probability at least 1 − 2n·exp(−λ²(1−u)²/2) when the rounding errors are independent and mean-zero. It is not a "typical value".
   - For n=10⁶ at 99% confidence, λ ≈ 6.2, so the bar should read ≈ 3.7×10⁻⁴, not 5.96×10⁻⁵.
   - The observed naive float32 error of 1.268e-6 is about 21·u₃₂, which is far *below* even √n·u. Say so rather than "closer to √n·u".
   - Label n·u as the first-order form of the deterministic bound γₙ₋₁ ≈ (n−1)u for recursive summation, relative to Σ|xᵢ| (equal to |s| here because the data are positive).
4. **Normal equations (row 22) need their condition, and Householder QR is unowned.** κ₂(AᵀA) = κ₂(A)² is exact for full column rank. But QR's advantage depends on the residual. For a backward-stable QR solve, the forward error is about κu + κ²u·tanθ, while the normal equations give about κ²u regardless of θ. The fixture has a zero residual, so QR wins outright. Design §2 says "Householder stability is left to Matrix Decompositions", but MD has no backward-stability content (grep for "stabl", "Householder" and "backward" finds none). Add two sentences in the Deeper block with the tanθ condition, or route a note. Do not claim MD owns it.
5. **Loss-scaling exactness (misconception 2).** "Multiplying by a power of two only moves exponents" holds only while every scaled value stays in the normal range: no overflow, and the unscaled value is not subnormal. Add that condition once.
6. **"bf16 needs no scaling" (row 21).** Write "usually needs no loss scaling, because its exponent range matches float32's". It still has only 8 significant bits.
7. **FP8 anatomy (CS04).** E4M3 (`float8_e4m3fn`) has no infinity; its max 448 uses the top exponent. Out-of-range casts give **NaN** in both ml_dtypes and torch (`1000 → nan`, verified). E5M2 follows IEEE conventions (`1e5 → inf`). The bit-field drawing must not imply IEEE-reserved exponents for E4M3. All format values in fixture C were rechecked. Each format's sig bits, gap(1), max, min normal and min subnormal match 2⁻¹⁰ / 2¹⁶−32 / 2⁻¹⁴ / 2⁻²⁴ (float16), 2⁻⁷ / 2⁻¹²⁶ / 2⁻¹³³ (bf16), 2⁻³ / 448 / 2⁻⁶ / 2⁻⁹ (E4M3fn) and 2⁻² / 57344 / 2⁻¹⁴ / 2⁻¹⁶ (E5M2).
8. **Log-sum-exp overlaps Entropy §7 more than §2 says.** Entropy §7 already teaches the max shift on z=(1000, 998, 996), with drawing E30, symbols m = max zⱼ and s = Σe^(zⱼ−m), and the warning about subtracting a huge normalizer. The design calls it "uses stable logits but doesn't analyse them". Recover Entropy's contract by name and link, reuse **m and s**, and contribute only what is new: why the shift is exact algebra, the dtype overflow walls, the underflow side and the Blanchard–Higham–Higham accuracy result. CS06 should be a reduced redraw of E30 plus the walls, not a new picture.
9. **Symbol clashes.**
   - **s** is Entropy's shifted sum (see 8) and the design's loss scale. Rename the loss scale S, or write it as 2ᵏ.
   - **σ²** for sample variance sits beside κ₂ = σ_max/σ_min (MD's notation) in row 22. Write κ₂ in words in row 22, or call the variance "var".
   - **η** is backward error here, sample-error bound in Numerical Methods §6 (which this lesson links when introducing u), and learning rate in the optimizer lesson. Note the change at the NM link, and write "learning rate" in words in CS14.
   - **ρ** (disturbance bound) is RMSProp's decay rate. That clash matters only if §7 names RMSProp.
10. **Numerical Methods continuity.** NM §6 already draws the stored neighbourhood of 1 (NM25: spacings 2⁻⁵³ / 2⁻⁵², 1+10⁻²⁰ = 1) and the 10¹²+x cancellation (NM24). CS02 and CS05 should refer back to them by name and say what is new (the full lattice and ties; the reformulation). The design names NM §6 only as a link for u.
11. **L5 control choice.** The question is whether order matters and which method recovers the lost low part. Make the **input/order** the single control and show all methods as simultaneous rows (naive, balanced, Kahan, Neumaier, fsum). The design instead uses a method control with orders "listed beside" or as a "preset list", which is ambiguous and may be a hidden second control.
12. **Fixture labels.** Fixture J's "shifted softmax in float16" computes in float32 (`z16.float()`) and casts the result. Fixture M's comment says `e0` for v=(0, 1). The nonnormal peak of 10 is attained at n=1 *and* n=2 (10·n·2^(1−n)). Fixture D (stalled counters) takes about 2 minutes because of the 2²⁴-step float32 loop. Replace it with a check at the stall point.
13. **The "four nodes / three links" text in row 1 and CS01** should match whatever node set M6 settles on.
14. **Stage-1 status in §2's research list.** The claim ledger records Higham & Mary 2019 and Micikevicius 2018 as not yet read in full. That is acceptable for design, but the theorem statement in minor 3 must be checked against the paper text before content sign-off, as the design itself notes.

## Answers to R1–R5

- **R1. Placement.** Formats in §2 Deeper, variance in §3 Deeper and the training step in §7 Deeper are right. Log-sum-exp may stay core in §3, because it is the ML instance of "rewrite the evaluation path" (the reformulation hurdle), but only as a short recovery of Entropy §7 with reused notation (minor 8). Any float16 use in it must come after the core range sentence (M6).
- **R2. β for the reading change.** Not ideal. The optimizer lesson uses β₁ and β₂ for Adam, which this lesson's §7 discusses, and β is a regression coefficient later. **Recommend Δb₂.** It is literally the change in the second reading, it reads directly as x = (1 − Δb₂/ε, 1 + Δb₂/ε), and it matches the Δ notation of the backward-error witnesses (ΔA₂₁, Δb₂ in practice 4). "Δ" then means a data change throughout. The published practice-10 hint's δx₂ = δb₂/ε becomes Δx₂ = Δb₂/ε. If β is kept, never write Adam's β₁ and β₂ symbolically.
- **R3. Refinement table.** Acceptable. The object is a short sequence of iterates and residuals, and a table carries exact values better than a plot. Add a column naming which precision computed each entry, mirroring CS14's dtype-on-edge encoding, and link it to the link of CS13 that refinement acts on.
- **R4. L4 scaling.** Neither of the design's two variants is right. (The design is itself inconsistent: the CS10 row says "second preset", R4 says "third".) Scaling changes the *problem*, not the perturbation *model*, so a combined control conflates two variables. Scaling is also Deeper (row 15), so a scaling preset in a core lab is a control for an idea taught later (failure mode 4). Recommend:
  - draw the normwise and componentwise witnesses **side by side, statically**, in core (CS10), so the contrast needs no control;
  - put a single "second row ×10⁶: off / on" control in the Deeper scaling subsection. That gives four visible numbers (η 5e-7 → 1/2; η_c 1 → 1).
- **R5. Practice 11.**
  - **Overflow claim confirmed:** unshifted float16 exp overflows above ln 65504 ≈ 11.09, and every entry of (50, 52, 48) exceeds it.
  - **Shifted results:** log-sum-exp is 52.14293, stored in float16 as 52.16 (52.15625, gap 1/32). Softmax is (0.11731, 0.86681, 0.01588). Accumulate the sum in float32.
  - **Transfer** beyond CS06 is modest: the maximum is not first and the dtype changes. Strengthen it by asking for the float16 storage error of the result (gap 1/32 at 52), or by adding a masked −inf entry. Keep the answers out of the body (see M5).

## Verified clean

Each item below was recomputed independently, or reproduced by the rerun.

- **Toy lattice.** 17/16 → 1 and 19/16 → 5/4 (gap 1/8); 17/8 → 2 and 19/8 → 5/2 (gap 1/4); ties go to even.
- **Binary64.** gap(1) = 2⁻⁵² and u = 2⁻⁵³. 1+u → 1 (tie, even); 1+3u → 1+2⁻⁵¹ = 1+4u (tie, even). Min normal 2⁻¹⁰²², min subnormal 2⁻¹⁰⁷⁴. 10000000000000001 → 10¹⁶ (tie at gap 2, even). The fl(a∘b) model condition (normal range, nonzero) is stated in the published text and should be kept.
- **Stalled counters.** float16 stalls at 2048 = 2¹¹, bf16 at 256 = 2⁸, float32 at 2²⁴.
- **float16 underflow and overflow.**
  - 1e-8 → 0, since it is below 2⁻²⁵.
  - 3e-8 → 2⁻²⁴, since 3e-8 > 2⁻²⁵.
  - 1e-8·2¹⁶ = 6.55e-4 is normal. After unscaling, the relative error is 2.83e-4 < u₁₆ = 4.88e-4.
  - 300² → inf.
  - bf16(1e-8) ≈ 1.00117e-8.
- **Cancellation.** √(1+2⁻⁵⁴) − 1 = 0, while the rationalized form gives 2⁻⁵⁵ = 2.7755575615628914e-17. κ_f → 1. expm1 values are correct.
- **Sensitivity.** A_ε = [[1,1],[1,1+ε]]: κ∞ = (2+ε)²/ε = 1089/16 at ε=1/16. Actual change 1/16, bound 33/256. The bound is attained at the corner (Δb₁, Δb₂) = (−β, β), which CS09 can mark as "attained". The practice values are 3/2, 1/2 and 257/256.
- **Backward error.** For diag(1, 10⁻⁶): η = 5e-7, η_c = 1. The forward ≤ 2κη/(1−κη) bound (κη < 1, normwise data perturbation of both A and b) matches Higham Thm 7.2 with E = A, f = b.
- **Normal equations.** κ₂(A) = 24494.9 and κ₂(AᵀA) = 6×10⁸. 3+2⁻⁵³ is stored as 3, det(G) = 0, and lstsq returns (1, −1) (exact fit).
- **Log-sum-exp.** 1000.4076059644444 (torch agrees); softmax (0.665241, 0.244728, 0.090031). float16 exp(12) = 162754.8 → inf.
- **Summation fixtures with float inputs.** [1e16, 1.0, −1e16]: naive 0, Neumaier 1, fsum 1. Kahan on [2⁵³, 1.0×4] gives 2⁵³+4. n·u₃₂ = 0.0596 and √n·u₃₂ = 5.96e-5 for n = 10⁶.
- **Propagation.** 51/2560, 17/2560, 255/64 and (2ᴺ−1)/N² all check.
- **One meaning per symbol.** The y(t) rename matches ODE §10, which already uses yₙ and y′. α_A and α_b are free of clashes in the connected lessons.
- **Colour contract.** Amber result, pale reference, dashed cyan comparison, no green, dash patterns plus labels for links: this follows `visual-vocabulary.md` and the skill's colour guidance.
- **Foundational visuals.** The set covers the number line with gaps (CS02), the rounding map (CS02 arrows), relative error (CS03), amplification (CS08/CS09), backward error as matrix cells (CS10), ill-conditioned geometry (CS08) and dataflow composition (CS14). Each sits before its lab. The exceptions are the digit-level cancellation strip (M7) and the CS03 specification (minor 2).
- **Labs.** Six labs with 1–2 controls each answer their stated questions. Adjust L4 per R4 and L5 per minor 11.
- **Anchors.** No other lesson links into this lesson's section anchors (grep for `conditioning-stability-numerical-analysis#` across src/docs found none), so keeping the ten H2 anchors is safe.
- **Process language.** The planned removal of the r2 process language and card framing is correctly diagnosed in the published source.

## Closure r2 (18 October 2026)

**Verdict: accepted. All seven material findings and fourteen minor findings are resolved by `design-r2.md`, and R1–R5 are adopted.** Nothing blocks the content phase. The notes below are non-blocking and are to be applied while writing content.

### How the closure was checked

**Fixture rerun.** I reran `python -B design-fixtures-r2.py` with the same environment as the first review (Python 3.12.8, NumPy 2.4.4, ml_dtypes 0.5.3, torch 2.6.0+cu124). It exits 0 in about 9 s, and its output is byte-identical to `design-fixtures-r2.stdout.txt`. It leaves no `__pycache__`.

**Material findings, each confirmed against design-r2:**

| Finding | What r2 now does |
| --- | --- |
| M1 | Uses float literals. On [2⁵³, 1.0, 2⁻⁵³], `sum` gives 2⁵³ and `fsum` gives 2⁵³+2. The int caveat is stated as measured on 3.12.8. The balanced tree gives 0.0 on [1e16, −1e16, 1.0], which matches the published output. |
| M2 | Gives a table by accumulation: −512/3, 0, 0, 30. I recomputed the stored-square offsets (−16, −49, −41, 0) and the Welford trace (M₂ = 0, 4.5, 42, 90). |
| M3 | Makes the failure conditional on a float16 optimizer. CS14 shows the float32 remedy and CS14a shows the failure. The decay rates are written in words. |
| M4 | Splits practice 13. With 2⁻²⁰, any k from 6 to 10 works. With 2⁻³⁰, no single power-of-two scale works; this is deliberate and the alternatives are named. |
| M5 | Changes the practice values. I recomputed each answer independently: 3/4, 5/4 and 65/128; 4 and 5 for `[1e16, 5.0, -1e16]` (ties to even); 91/2430 and limit 3/80; 7/2. |
| M6 | CS01 has five nodes and only the forward arc in §1. Float16's range is in core (ln 65504 = 11.09). The row-9 wording is fixed. |
| M7 | Adds CS05a. 35/32 rounds to 9/8 and √(9/8) rounds to 1, so the direct path gives 0, the rationalized path gives 3/64, and the exact value is 0.045825. All three are correct. |

**Minor findings 1–14 are all addressed.** Spot checks:
- λ = 6.183 gives a bound of 3.69×10⁻⁴.
- The toy format's relative half-gap runs from 1/16 down to 1/30.
- E4M3fn casts out-of-range values to NaN; E5M2 casts them to inf.
- The new notation (Δb₂, the loss scale written 2ᵏ, "var", the 2-norm condition number written in words) introduces no new clash with Entropy, Numerical Methods, ODE or the optimizer lesson.

**Practice-answer search.** I searched design-r1 and design-r2 for every new practice answer and distinctive input. They appear only in the author-facing correction sections (M4, M5, R5), never in planned body rows, labs or example fixtures. The body keeps q=1/2, d=1/100 and N=8 with start error h², which are now distinct from the practice values.

### Non-blocking notes for the content phase

1. **Practice 7 sign.** The published task says the alternation begins negative. That gives +91/4860 at n=6. The r2 fixture's alternation begins positive and prints −91/4860. Either fix the fixture's sign or state the convention in the task, so the solution's sign matches.
2. **CS05a must use the unbounded toy format.** CS05a needs §2's toy (4 significant bits, unbounded exponent), not the ranged toy in CS03. In CS03's range, x = 3/32 is subnormal, and 3/64 is not representable: it would round to 1/16 (tie, even). Say which toy CS05a uses in its caption.
3. **Practice 8's changed starting error.** It uses start error 2h² rather than the body's h². State the starting error 1/18 explicitly in the task text, so it does not read as a misprint of the body convention.
4. **Leak protocol: L1 inputs.** Lab L1 runs over "a fixed list of exact dyadic inputs" on 1…4. Exclude 17/8 and 19/8, practice 1's inputs.
5. **Leak protocol: practice 12 data.** Practice 12's variance data are still unspecified. Keep them distinct from the r1 float32 10⁴ fixture, and keep that fixture out of the body.
6. **Paper reads.** The exact statements from Higham & Mary 2019 and Micikevicius et al. 2018 are still marked "to read". Close them before content sign-off, as r2 states.
