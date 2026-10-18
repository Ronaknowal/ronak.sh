# Entropy, Cross-Entropy & KL Divergence — independent review of revision 4

Stage 4 of the lesson-authoring workflow, 17 October 2026. The reviewer did not author the revision and made no edits to lesson source. Scope: the whole lesson as it exists in the working tree (uncommitted revision 4 on top of `f5dffa5e`). That means `EntropyReadingLesson.jsx`, the `Entropy*Drawings.jsx`/`EntropyDrawingElements.jsx`/`EntropyInformationLabs.jsx` components, `entropy-reading.css`, and the 14 programmes under `public/learn-assets/entropy-information/`. The reviewer compared it with the author record `reading-flow-revision.md`. The reference lesson was `causal-inference-do-calculus`, rendered from the same build.

## Evidence the reviewer produced

- **Programmes.** All 14 `.py` files were copied to a scratch directory and run with `python -B` (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0+cu124). Every stdout matches its published `.stdout.txt` except for a trailing newline. Only `entropy_kl_torch.py` wrote to stderr: PyTorch's deprecation warning that `reduction='mean'` "will be changed to behave the same as 'batchmean' in the next major release". No `__pycache__` was written under `public/`.
- **Prose and figure numbers.** About 120 stated values were recomputed by hand and in Python, covering all of §§1–9, practice 1–14 and the figure labels listed under "Verified clean" below. Only the gradient comparison in finding 1 is wrong.
- **Rendered pages.** A private build was made (`vite build --outDir dist-entropy-review`) and served with `vite preview` on 127.0.0.1:5823. Before starting, nothing was listening on 5823, and `::1:5823` was not answering. The reviewer's own Playwright/Edge script captured all 46 figures at 1280, at 390, and at 768 with a 32 px root font, with the sticky header and sidebar made static so they cannot cover the figures. It also captured every range at its minimum and maximum and every select option, at all three layouts, and checked SVG text overlap and clipping, scrolling regions and page overflow. A second script ran draft edits and malformed drafts in E09, E14, E15, E30 and E45. That is 259 images plus about 30 more. Contact sheets of all 46 figures at each layout were inspected, along with full-resolution crops of E27, E30 and E13. There were no page or console errors. Page-level horizontal overflow was 0 at every layout. The server was stopped and `dist-entropy-review/` deleted afterwards. Screenshots stay in the reviewer's session scratch and are not retained in the repository.
- **Reference comparison.** The same build was used to screenshot `causal-inference-do-calculus` at 1280 and at 768 with 32 px text. It has 53 figures: 4 contain a scrolling region at desktop and 26 at 768/200%.

## Findings

### Material

**1. Correctness, material. The softmax cross-entropy gradient is contrasted with squared error for the wrong reason.** `EntropyReadingLesson.jsx:411` says: "The gradient stays bounded by one in each coordinate however wrong the model is, unlike a squared error measured after a saturating softmax." Squared error on softmax outputs also has a bounded gradient: 2·J_softmax·(Q−T), where every Jacobian entry lies in [−¼, ¼]. The real difference is that the squared-error gradient *vanishes* when the model is confidently wrong, because J→0 as Q saturates. The cross-entropy gradient on the target coordinate instead approaches −1. As written, the sentence teaches a false property, in text that is new in revision 4. *Fix:* "However wrong the model is, the target coordinate keeps a gradient near −1. Squared error measured after softmax multiplies by the softmax Jacobian, which vanishes when the output saturates, so a confidently wrong model learns slowly."

**2. Learning experience, material. `h₂` has three meanings, and figures disagree with prose.** Revision 4 defines h₂(p) as the binary entropy function at `:81` and uses it at `:331` and in practice 5. §8 then reuses the same symbol for base-2 differential entropy: `:543` "h₂=log₂w", `:545` "h₂ changes from −2 to 4.643856", the equation at `:553` "h_2(X)", and practice 8 at `:821`. Meanwhile H_2(P) at `:139`/`:275`/`:617` means base-2 Shannon entropy. The figures call binary entropy "H₂(p)": E07, with vertical axis "H₂, bits", and E28, "H(OR)=H₂(¼)". A beginner reading §8 meets "h₂=log₂w" right after learning h₂(p) as a function of a probability, with nothing saying the meaning changed. This is failure mode 6, created by the failure-mode-2 fix. *Fix:* keep h₂(p) for binary entropy and write differential entropy in bits as h(X) with "in bits" (or h_bits). Alternatively, rename binary entropy H_b(p) or 𝓗(p) and use the same name in E07 and E28. Either way, add one sentence in §8 stating the convention.

**3. Learning experience, material. E34 is never walked through, and it gives away practice 6.** The lead at `:479` says "Turn the average log price back into a probability-like scale". The prose after the figure (`:483–489`) defines perplexity and reports models A and B (1.807453 and 2.532164). The figure itself (`EntropyPredictionDrawings.jsx:170`) shows a different, unannounced example: "batch 1" with one row of loss 0 and "batch 2" with nine rows of loss 1, a table with combined perplexity 2.4596, and the caption "Averaging the two batch perplexities, (1+e)/2, …". That is exactly the second half of practice 6 (`:769`, `:781`), where the same data is called "sentences". So the figure arrives with no walk-through (failure mode 1), changes example without a bridge (failure mode 2), and shows the practice answer two subsections early. *Fix:* draw E34 for models A and B (ten correct-label probabilities → geometric mean → reciprocal, 1.807 vs 2.532). Move the pooled-versus-averaged batch picture next to the `:489` token-pooling sentence, with its own walk-through, and change practice 6's numbers so they differ from it.

### Minor

**4. Correctness, minor. The class-weight denominator holds only for class-index targets** (`:443`). For probability (soft) targets, PyTorch's `reduction='mean'` divides by N even when weights are given. The sentence drops that condition (failure mode 5), and the lesson has just taught soft targets. *Fix:* "With class-index targets and class weights, the default mean divides by the summed weights of the non-ignored targets. With probability targets it divides by N."

**5. Correctness/currency, minor. `kl_div` details** (`:449`, `:459`).
- "Distillation uses KL(teacher∥student)" is true of classic soft-target distillation (Hinton et al.). Current LLM distillation also uses reverse KL or generalized JSD on student samples (for example MiniLLM and GKD), and the lesson links straight to the LLM distillation lesson. *Fix:* say "classic distillation", or add one clause about on-policy reverse-KL variants.
- `log_target=True` is not mentioned, although the author record lists it from the documentation. Passing teacher log-probabilities as the target without that flag is a common bug.
- The default `reduction='mean'` is deprecated in the running PyTorch, which warns that it will change. Advise always passing `reduction` explicitly.

**6. Learning experience, minor. The gradient rung skips its one derivative, and E30 never shows Q.** At `:407` the text states that "Differentiating the log-sum gives each class its own softmax probability" without the one line ∂/∂z_j ln Σe^{z_k} = e^{z_j}/Σe^{z_k} = Q_j. The author record says the gradient "reuses E30's class paths in prose". In fact E30 shows shifted scores, exponentials, ln S and log probabilities, but never the probabilities Q=(.866813, .117310, .015876) that the gradient paragraph quotes (`:411`). The reader cannot point to Q or Q−1[j=y] anywhere. *Fix:* add a "probability e^{z−m}/S" step and a "gradient Q_j − target" step to each return path in E30, and write out the derivative line. Optionally link Matrix Calculus.

**7. Learning experience, minor. E30 is a text flow, not a quantitative drawing, and its shared node takes class 0's colour.** E30 (and similarly E29, E31, E32) is a column of labelled values joined by vertical rules (`FlowPath`). On a 390 px phone it is about 2,600 px tall, and the controls sit below it all, so changing the observed class happens out of sight of the paths it changes. The "One shared normalizer" path (`EntropyPredictionDrawings.jsx:101`) uses the `FlowPath` default `identity = 0`, which paints the class-independent normalizer in Class 0's amber circle (failure mode 6). Three class paths in a two-column grid also leave Class 2 alone on its own row, which breaks the side-by-side comparison. *Fix:* give the normalizer a neutral identity. Draw the three logits/exponentials/probabilities as aligned bars on one shared strip, in the lesson's own strip vocabulary, keeping the flow text as the text equivalent.

**8. Learning experience, minor. The new "Deeper: KL as a training term" splits §7's core.** It sits at `:445–459`, before the core subsections "Confidence changes what accuracy cannot see", perplexity and the penguin data. teaching.md says depth goes after the core idea is complete. The core then resumes after the RLHF paragraph with "Give two models exactly the same ten binary test cases" and no bridge. *Fix:* move the deeper subsection to the end of §7, before "Deeper: price differences accumulate as evidence", or add a one-sentence bridge back to evaluation.

**9. Learning experience, minor. Process language survives** (failure mode 12). E35's caption (`EntropyPredictionDrawings.jsx:175`) says "The counts are a projection of the saved programme's observed CSV execution". "Fixture" appears in learner prose at `:91`, `:477`, `:649` and `:913`. `:625` says "We now add a mean editor, after explaining how a changed constraint changes the feasible set". *Fix:* "These counts come from the 344 records in penguins.csv"; replace "fixture" with "example"; rewrite `:625` as a plain bridge.

**10. Learning experience, minor. Interface detail sits inside the theory paragraph** at `:629`: "The numeric interface supports exact endpoint means 0 and 2 and interior means from 10⁻⁶ to 2−10⁻⁶; unsupported or invalid drafts leave the last valid experiment visible…" and "Reset in any view restores…". These are mixed in with the existence/uniqueness argument. *Fix:* move the UI notes into the figure's status or caption and keep `:629` for the mathematics.

**11. Learning experience, minor. A doubled lead before E44.** At `:607` the text says "The linked view below adds the candidate…". Then `:609` adds a second lead, "Compare the same feasible point in probability space and on the entropy curve." (failure mode 11). *Fix:* merge them into one lead.

**12. Learning experience, minor. E19 switches source without a bridge.** The lead at `:245` says "Hold the source fixed". The four-status P has been the running source until here, but E19 uses a two-outcome P=(.8,.2) that appears only in its aria label. *Fix:* name P=(.8,.2) in the lead, and say why a two-outcome source makes the curve drawable.

**13. Learning experience, minor. E09's status mixes units.** It reads "Expected length 1.75 bits per symbol. Realized length 1.75. Fixed two-bit length: 16." (`EntropyCodingDrawings.jsx:52`). The first two are per-symbol rates and the third is a total for 8 symbols. *Fix:* "Fixed two-bit length: 2 bits per symbol (16 bits for this message)".

**14. Learning experience, minor. About 12 missing spaces remain**, despite the record's claim of repair. Examples: "contributes−.125", "contributes−.25" (`:183`); "logits(0,−1000,−2000)" (`:417`); "are(100,44,80)", "Biscoe(28,0,80), Dream(36,44,0), Torgersen(36,0,0)" (`:501`, and again at `:507`); "gives−2", "from−2" (`:543`, `:545`); "represents(q0,q1,q2)", "t to[3/7,5/7]", "is(2+8)/7" (`:597–605`); "only(1/8)×3" (`:673`); "E_qlog h", "equals−KL", "logΣh" (`:639`); "Σ_tlog", "nKL" (`:533`). *Fix:* add the spaces, and add a regex check for `[a-z](−|\()` to the author script.

**15. Learning experience, minor. E27's row labels are not on the rows.** "P(X=0)=0.5" and "P(X=1)=0.5" are printed as two lines under the mosaic, not beside the rows they label. At 768/200% their boxes overlap by 6 px (reviewer geometry check) and sit almost touching. The mosaic cells carry no Y labels; only the key does. *Fix:* put each P(X=x) beside its row and label the cells with Y=0/Y=1 and their joint masses.

**16. Rendering, minor. At 768/200%, 27 of 46 figures need horizontal scrolling inside the drawing, and E06 hides its live marker.** The author record names only E44. Every `Drawing` has a minimum width of 19.375rem, which is 620 px at a 32 px root against a 411 px column. The reference lesson behaves the same way (26 of 53 figures), so the policy is not by itself a regression. Two specific consequences still need fixing:
- In E06, the entropy-curve marker at p=.9 and the curve's right half start off-screen, so the lab's main readout is hidden at its default state.
- E05 prints the same "Scroll this drawing horizontally…" hint four times, once per rectangle, and E06 prints it three times.

*Fix:* lower `minWidth` for the curve drawings, or start their scroll position at the marker. Print one hint per figure. Correct the author record.

**17. Rendering, minor. Phone tables show a scroll hint for 2 px of overflow.** At 390 px, 25 figures report a table 352 px wide in a 350 px column: `min-width:22rem` (`entropy-reading.css`, `@media(max-width:650px)`) is 2 px wider than the column. Each of these tables prints "Scroll this table horizontally to read the remaining columns" even when, as in E22, every column is visible. That contradicts the record's statement that hints appear only for real overflow. Wider tables (E13, E27) do clip their last column, and there the hint is correct. *Fix:* use `min-width:min(22rem,100%)`, or a threshold of about 8 px in the `Table` ResizeObserver.

**18. Learning experience, minor. Lab controls are long stacked rows.** Every lab puts each control on its own full-width row, with a separate "Apply" button per draft. E14 has six control rows: two drafts with Apply buttons, a unit select, Match, Reverse and Reset. E27 has four controls plus Reset. In the reference lesson, the select, checkbox and reset share one compact row. *Fix:* lay controls out as a wrapping inline row, and consider applying a draft on Enter or blur, as E30's script already does.

**19. Evidence, minor. The author record overstates two things.** It says "checked for page overflow; selected images inspected", while the drawing-level scrolling at 768/200% went unrecorded except for E44 (finding 16). It also says text repairs fixed about 70 missing spaces, but some remain (finding 14). The record's other claims checked out: the 13 programme reruns, the new programme's values, the E30 lab states and no page or console errors. It honestly says that 130 screenshots were captured but not inspected; only 8 were retained.

## Verified clean

- **Units and logs.** Surprisal/units (bit = ln 2 nats); 0 log 0 limit; support table; the finite-alphabet support condition; the absolute-continuity statement at `:315` and `:581`.
- **Gibbs.** The derivation ln t ≤ t−1 → KL ≥ 1−Q(S) ≥ 0 with its full equality condition; the uniform maximum on a fixed alphabet.
- **Codes and coding bounds.** Kraft/McMillan, correctly attributed and conditioned on unique decodability. The incomplete code A=0110, B=0111, C=010, D=00 is prefix-free with K=½, R=(1/8,1/8,1/4,1/2), L=3.625 and excess 1.875=.875+1. H ≤ L* < H+1 with the ceiling construction; block rates 1.3/.8/.550925/.550054 and bound .593996.
- **Infinite tail and direction.** The infinite-entropy tail 1/[k(ln k)²]; the ∞−∞ caution. Direction and support (P=(1,0), Q=(.5,.5)); triangle failure 1.757780 > .878890; JS divergence.
- **Conditioning and likelihood.** Chain rule; OR counterexample (.811278, ½); conditional rows .468995594/.521928/.052933; unequal-context .601746695 versus .734497797; likelihood .2 and 1.609437912; sequence .1 and 2.302585093.
- **Logits.** Stable logits (.142932, 4.142932, 2000); softmax Q and the gradient (.866813, .117310, −.984124), sum 0.
- **PyTorch KL and cross-entropy.** `kl_div` argument order (log Q first, target P, giving KL(P∥Q)). Default mean = sum/(N·C), so .083235 is exactly batchmean/3; batchmean .249705; row KLs .141113/.358298; soft CE − KL = H(teacher) = .801819 and ln 2; autograd = Q−P (.166813, −.082690, −.084124). `label_smoothing` = (1−ε)·one-hot + ε/C. Softmax-before-`cross_entropy` caution; soft-target rows not validated.
- **Language-model claims.** RLHF: Ouyang et al. use a per-sample KL(policy∥SFT reference) estimated on policy samples, which the text states correctly. Bits per byte = NLL_nats/(ln 2 · bytes).
- **Evaluation numbers.** Perplexities 1.807453/2.532164 and losses .591919/.929074. Penguins: all counts and losses agree with the rerun programme, and 29/111 and (28.5,.5,80.5)/109.5 are correct.
- **Continuous section.** Differential entropy: density 4/m, −2 → 4.643856 bits under ×100, binning identity, h(Y)=h(X)+log a, Jacobian statement, Normal KL .443147 = ln 2 − ¼, empirical-to-density KL = ∞.
- **Maximum entropy.** Feasible slice (t−3/7, 10/7−2t, t), t∈[3/7,5/7]; endpoint entropies .985228/.863121; p*=(1,2,4)/7 with H 1.378783; the KL certificate and η=ln 2; base weights h=(1,2,1) give 1.5/1.584963 and objectives 2/1.918296; the KL(q∥p_η) identity.
- **Practice 1–14.** Every numerical solution was recomputed: 2 bits; .811278/.188722/.438722/−.25/.207519; CABD and BCA; .321928 and (1, 1.207519, .207519); .934068/.721928/.212140; .375671/1.193216 and exp(.9); 1600 nats; 10.965784; r=(√13−1)/6 → (.616204, .267592, .116204); Kraft 13/16 and 25/16 with rate 31/32; 1000.071466.
- **Labs** (live edits at 390 px). E30 default 4.1429316285; shift ±1000 leaves the loss unchanged; observed class 0/1/2 gives .14293/2.14293/4.14293; (5,0,−5) gives 10.00676; a malformed draft keeps the last state with an alert; reset works. E14 edits give H=2 with CE 2.25 and ∞ on missing support, with a malformed-draft alert; nats switch rescales consistently. E15 with Q(B)=.001 gives CE 4.98433. E27 unequal preset gives .601746695 with excess 0. E44/E45 endpoints and p* match the prose; E45 mean .5 gives H(p*)=1.300207 and rejects 2.1. E09 reversed and fixed codebooks give 2.625 and 2. E06 swap/reset; E38/E39 unit selects.
- **Displayed code.** It matches the downloadable files, which load inside `RemoteCodeBlock`; stated outputs match stdout.
- **Chrome removal.** No title banners or visible E-numbers at any layout. Figures sit in the reading flow; only code, practice and endings keep framing. The A–D identity hues stay consistent through E01–E24, and solid P / dashed Q is used consistently. No duplicated sentences were found by an automated scan of the learner prose.
- **Reference bar.** The tree, interval, simplex, mosaic, density and curve drawings are at least comparable to the reference lesson's DAG and mass-table figures. The exceptions are the §7 text-flow figures (finding 7).

## Readiness

Not ready to accept as is. Findings 1–3 are material: one false statement in new text, one notation collision across sections, and one figure that is not walked through and gives away a practice answer. All three are small, local edits. Minor findings 4–19 can be done in the same correction pass. After the fixes, a focused re-check is enough: §7 prose, E30, E34, §8 notation, E06/E05 at 768/200%, and table hints at 390 px. Nothing else needs a full rerun.

## Closure r4 (17 October 2026)

I checked the author's correction against the corrected working-tree source, not against their notes. I made a fresh private build (`dist-entropy-review`) and served it on 127.0.0.1:5823, which was free on both 127.0.0.1 and ::1. I captured all 48 figures at 1280, at 390, and at 768 with a 32 px root font, plus the lab states, with the same geometry checks as before. I also listed the h2/h3 heading sequence in the DOM. There were no page or console errors, and page overflow was 0 at every layout. The server is stopped and the build directory deleted.

**New numbers recomputed.**

| Quantity | Value |
| --- | --- |
| E34 geometric means | exp(−.591919) = .553265 and exp(−.929074) = .394919; reciprocals 1.807453 and 2.532164 |
| E47 pooled vs averaged | e^.9 = 2.459603; (1+e)/2 = 1.859141 |
| Practice 6 | 10/8 = 1.25, exp(1.25) = 3.490343; exp(.5) = 1.648721, exp(1.5) = 4.481689, mean 3.065205 |
| E48 | Q = (.866813, .117310, .015876); gradient (.866813, .117310, −.984124), sum 0 |

All correct.

| # | Status | Evidence |
| --- | --- | --- |
| 1 | Closed | `:415` now states the vanishing-Jacobian contrast correctly. |
| 2 | Closed | Binary entropy is H₂(p) at `:81`, `:331` and `:761`, matching the H_b convention and the E06/E07/E28 labels. `:551` states that the subscript names the base, with h₂ for differential entropy. No binary-entropy use of h₂ remains. |
| 3 | Closed | E34 now draws A and B with dashed geometric means and is walked through at `:473`. E47 has its own lead and walk-through (`:475–479`). Practice 6's numbers now differ from E47's. |
| 4 | Closed | `:447` |
| 5 | Closed | `:521` and `:531`: classic vs on-policy distillation, `log_target=True`, explicit `reduction`. |
| 6 | Closed | Derivative line at `:407`; E30 return paths show Q; E48 draws Q, T and the signed Q−T. Class hues match E30. |
| 7 | Closed (scope as recorded) | The normalizer path is neutral (`identity={null}`). The quantitative picture is supplied by E48, not by a redraw of E30, which is acceptable. |
| 8 | **Not closed (regression)** | See N1. |
| 9 | Closed | E35 caption rewritten; "fixture" now appears 0 times; the §9 bridge at `:631` reads as plain prose. |
| 10 | Closed | UI notes moved into E45's caption. |
| 11 | Closed | Single lead at `:615`. |
| 12 | Closed | `:245` |
| 13 | Closed | Rendered: "Fixed two-bit code: 2 bits per symbol (16 bits for this message)". |
| 14 | Closed | Spacing scan: the remaining hits are only `Normal(`, `max(`, `exp(` and code. |
| 15 | Closed | Rendered: X=0/X=1 labels sit beside their rows and the cells carry Y and mass labels. The 768/200% overlap is gone (geometry check). |
| 16 | Closed | E06's marker is visible at 768/200%, with one scroll hint per figure. 26/48 drawings still scroll at 768/200%; this is documented and matches the reference lesson. |
| 17 | Closed | The 2 px phone false hints are gone. The remaining phone hints are on tables that really overflow, 12–157 px. |
| 18 | Closed | Controls now wrap inline (`.en-controls` uses flex-wrap; seen in E27). |
| 19 | Closed | The author record's correction section fixes both overstatements. |

**New findings**

- **N1. Learning experience, material.** The heading `"Confidence changes what accuracy cannot see"` was left behind when the KL subsection moved. It now sits empty at `EntropyReadingLesson.jsx:533`: in the DOM, the next element is the H3 "Deeper: price differences accumulate as evidence". Its content (`:449–479`: E33, the evaluation programme, perplexity, E34, E47) now runs on under the tensor-contract material with no heading. The core section order also looks wrong: "Score a small observed dataset" is followed by "Deeper: KL…", then the empty heading. *Fix:* move the H3 from `:533` to just before `:449` ("Give two models exactly the same ten binary test cases."). Reconfirm the section index and the "Return now from evaluation to training" bridge at `:519`.
- **N2. Learning experience, minor.** E47 does not label sentence 1 in the drawing. Its single zero-loss token is a 0-height amber dash marked "0", while sentence 2 has a bracket and label. *Fix:* add a "sentence 1: one token, loss 0" label, as sentence 2 has.

No duplicated sentences were found by the scan. No symbol is used before its definition in the changed passages. The new figure colours follow the existing class and model identity hues: E48 uses Class 0/1/2 as in E30, and E34 uses A amber and B blue as in E33. Programmes are unchanged; their earlier rerun still applies.

**Readiness:** acceptable once N1 is fixed. After that, a focused check of the §7 heading order is enough.

### Closure of N1 and N2

- **N1: closed.** In the source, `EntropyReadingLesson.jsx:449` now holds the H3 "Confidence changes what accuracy cannot see", directly before "Give two models exactly the same ten binary test cases." §7 now runs in this order: core logits and the PyTorch material, Confidence (E33, E34, E47), Score a small observed dataset, Deeper: KL as a training term, then Deeper: evidence. Each heading is followed by prose. The bridge at `:521` ("Return now from evaluation to training") reads correctly after the penguin subsection. The author's `runtime-author-r4/closure/closure-results.json` records the same heading order at all three layouts, no heading directly followed by another heading, all in-page anchors resolving and no page overflow.
- **N2: closed.** E47 (`EntropyPredictionDrawings.jsx:188–190`) now has an amber bracket and the label "sentence 1", plus a "token loss, nats" label. In the author's desktop, phone and 768/200% screenshots the labels do not overlap. The 768/200% capture has the site's sticky header covering the bar tops; that is an artefact of how it was captured, not a fault in the figure.
- **No new problems.** I re-ran the duplicate-sentence and missing-space scan on the edited lesson. It found no duplicated sentences; the only missing-space hits are `Normal(`, `max(`, `exp(` and code. The E47 colours match its bars: amber for sentence 1, blue for sentence 2.
- **Rebuild.** I did not make a new private build for this pass. The change is a heading move plus labels, and the source and the author's DOM and screenshot evidence are sufficient.

**Outcome: revision 4 is accepted by the independent reviewer.** Every finding (1–19, N1, N2) is closed.
