# Vocabulary Design & Multilingual Tokenization — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/vocabulary-multilingual.jsx` and `MultilingualVocabularyLabs.jsx` unchanged since 6 October 2026). Rendered on http://localhost:4795 (build dist-review142, started 2026-12-05 09:59:23) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (sound sequence from a two-word dictionary to a real FLORES experiment and a migration; the defects are practice transfer, one lab's control distance and systematic missing spaces in lab labels).

## Material findings

1. [D] Practice A and C (`vocabulary-multilingual.jsx:229, 231`) — answers are drawn in figures and shown by lab states.
   - Practice A (masses 9 and 1; shares at α = 1, .5, 0; allocate 12 draws) is the body's own example: `VocabularySamplingFigure` (`MultilingualVocabularyLabs.jsx:189`) draws "Starting A=9, B=1 → square root → A=3, B=1 → 90/10 % → divide by total 4 → 75/25 %"; `VocabularyAllocationFigure` (`:337`) and the prose at `:107` allocate shares .9/.1 to 12 slots as 10.8/1.2 → 11/1; the helper table at `:156` repeats "Weights 9:1, α=.5 → shares .75:.25"; the α=0 rule is stated at `:90`. Only the 9/3 draw at α=.5 is new. Evidence: `sampling-figure-practiceA-leak-390.png`.
   - Practice C (64,000 IDs, width 2,048; V doubled, T 1,000 → 750): the head-work lab's **default** state (V=128,000, T=750) already prints "Full-attention pairs / baseline: 0.5625×"; setting V=64,000 (step 1,000) prints the head ratio 1.5; the storage lab at V=64,000, d=2,048 (step 256) prints 250 MiB and, untied, 500 MiB. Evidence: `budget-lab-default-practiceC-leak-390.png`.
   Fix: give A three collections or masses the figures do not use (e.g. 16:4:1 with 20 draws, which also exercises a remainder tie) and C dimensions the sliders cannot reach (e.g. V=50,257, d=1,600, T 1,000 → 820), or change the budget lab default to a T that is not the practice's.

2. [C/E] Join-budget lab (`VocabularyJoinsLab`, `MultilingualVocabularyLabs.jsx:324`) — the shared `MixtureView` grows a join trace above the controls; at 16 joins the readout sits 3,440 px above the slider at 390 (viewport 844), 1,312 px at 1280 (900) and 1,154 px at 768 (1,024). The control-distance rule fails. The same component also stacks the share bars and word strips far above the mass and alpha sliders. Evidence: `control-gaps-390.json` (and `gap-768.json`, `gap-1280.json` under `scratchpad/review/tok142/vocab/`). Fix: put the controls directly under the readout and word strips, and move the join trace below the controls (or cap it to the last few joins with a "show all" disclosure for the trace only).

## Diagram and illustration gaps

None material. Every core idea has its own drawing in reading order: vocabulary choice, byte coverage, fertility, parallel counts, sampling transform, three mixture labs with real BPE pieces, largest-remainder allocation, embedding lookup, output dot product, storage rectangle, work grids, normalization collapse, pretokenization regions, shared-word mass, experiment design, recorded results, row compatibility, softmax denominator and the retrieval budget.

## Minor findings

1. [E] Missing spaces after colons and in labels throughout the labs and figures (JSX text ending in ": " before a line break loses the space): "English strings:59.42%", "α=1 reference:80%", "Head work / baseline:3×", "Candidate head:393,216,000,000 MACs; baseline:131,072,000,000", "pairs:562,500", "Reference:12", "Translation:18", "Total:4,000", "question:500", "capacity:3,500", "source:3,200/3,800", "Join1…Join4", caption "SentencePiece0.2.2", references "sections3/5 … effects,2020". Add explicit `{" "}`.
2. [B] §3/§7 — at α=1, 30 slots give 24 : 4.5 : 1.5, so Hindi and Chinese tie on remainder .5; the page reports 24:5:1 without stating the tie rule (the program breaks ties by order). State the tie-break in the largest-remainder paragraph.
3. [E] The softmax-extension display equation (p′ᵢ = …, S = …) scrolls sideways at 390 and 768 (761 px in 350/691); split it into two lines.
4. [D] Practice E's first answer (10:10:10 at α=0) is immediate from the stated α=0 rule; fine as a warm-up, but the evidence questions carry the task.
5. [B] Further learning notes "Article/code reviewed; video not independently watched" are author/process language; describe the resource's use instead.
6. [B] §2 counts Chinese "whitespace units" as a caution; good. The parallel-ratio paragraph could link the per-sentence lengths (the program prints them) to show variation rather than only a mean; nice-to-have.

## Verified clean

- Blueprint outcomes taught: coverage vs fertility vs parallel ratio vs quality; stable mixture weighting and per-language audit; V×d and T×d×V vs T² accounting; SentencePiece training on held-out FLORES text with byte fallback; tokenizer extension preserving row identity with tied embeddings. Each blueprint misconception is addressed in place (whitespace fertility, larger V vs deleted distinctions/unseen characters, no-UNK ≠ compression, appended rows change softmax).
- Numbers recomputed: cat/cats 7 → 3 pieces; 3/2 fertility; 18/12 = 1.5 vs 3/1.5 = 2; 80:15:5 at α=.5 → 59.417/25.728/14.854 %; 30 slots → 24:5:1 and 18:8:4, realized 80/16.67/3.33 % and 60/26.67/13.33 %; 128,000×4,096 = 524,288,000 → 1,000 MiB (2,000 untied); dot product .16; solar 7/12, panel .25, cell 1/6; 1446/1730 ≈ .836; 4,000 − 500 = 3,500; practice B–D arithmetic (250/500 MiB, 1.5, .5625, 43.75 %).
- Programs run offline: `vocabulary_audit.py` and the weighted-solar snippet (shares .75/.25, counts 7/12, .25, 1/6, `['solar</w>']`); `multilingual_sentencepiece.py` under local sentencepiece 0.2.1 reproduces every recorded figure value (EN 1,730/1,781/1,399/1,440; HI 2,387/2,195/1,895/1,708; ZH 1,446/1,446/1,436/1,423; 418 Chinese fallback bytes; one each for English/Hindi; zero unknowns; all round trips); `vocabulary_migration.py` (random tiny GPT-2, no download) confirms preserved IDs, max error 0, tying, 0.25 → 0.20.
- Rendered text at all widths: no raw TeX/`_`/`^`, no "imes"/tab damage; the only undefined/null hits are prose ("ratio is undefined", "null result"); counts use `toLocaleString("en-US")` (locale fixed, not browser-dependent); `find-jsx-comma-text.mjs` clean; no page overflow; no console errors; minimum figure text ≥ 12 px at 390.
- Lab sweeps at 390: alpha 0/1, each mass 0/100, joins 0/16, V and d ends, tie toggle, candidate V/T ends and resets — readouts finite, no marks outside their labs (automated sweep; extreme states not individually screenshotted).

## Corrections

Fixer, 2026-12-05. Files: `src/learn/data/topics/vocabulary-multilingual.jsx`, `src/learn/components/lesson-labs/MultilingualVocabularyLabs.jsx`, `public/learn-code/vocabulary-design-multilingual-tokenization/flores_sample_provenance.md`. Checked on a build served at http://localhost:7101 in Edge with a real 32 px default font at 390, 768 and 1280.

Material findings
1. Practice A and C leaks: closed.
   - A now uses three named collections (news 121, forum 25, legal 4) and 20 draws, with ties broken alphabetically. Answers: α=1 gives 121/150, 25/150, 4/150 and 16 : 3 : 1; α=.5 gives 11/18, 5/18, 2/18 and 12 : 6 : 2; α=0 gives thirds, all remainders tie and the tie rule gives 6 : 7 : 7. With legal at zero, α=0 gives 10 : 10. The tie is something the learner now has to work out. Neither the figures (9:1, 12 slots) nor the mass lab can reproduce the setup: a brute force over every integer mass triple 0–100 finds none that prints either practice share triple, at α=.5 or in the α=1 reference.
   - C now uses V 50,257 → 100,514, d 1,600 and T 1,280 → 1,040. Answers: 80,411,200 parameters, ≈153.37 MiB tied and ≈306.74 MiB untied; head ratio 1.625; pair ratio .8125² ≈ .6602. The storage lab cannot print that parameter count or either MiB value, because its V moves in steps of 1,000 and its d in steps of 256. The work lab cannot print the pair ratio at 4 decimals, and its baseline T is fixed at 1,000, so it cannot set up the practice. The head ratio is a dense value: the work lab can show 1.625 for an unrelated state (for example V=52,000, T=1,000), but it cannot reproduce the practice's setup. The budget lab's default state, .5625, is no longer any practice's answer.
   - Check script: `practice-leak-check.py` in this folder, with output in `practice-leak-check.out` ("all checks passed").
2. Join-budget control distance: closed. `MixtureView` now renders share bars, word strips and readout, then the lab's controls, then the join trace, under a one-line lead ("Learned joins, in the order the trainer chose them:"). The trace is the only part that grows with the join budget, so it now grows below the slider. This applies to all three mixture labs. Re-measured with the reviewer's `ctrlgap-fig.cjs` (figure-local, the one rule) at 390, 768 and 1280 with a 32 px font. The joins slider is now at most 74 px from its readout and the reset at most 170 px. The largest gap of any control on the page is 451 px (Reset storage at 390), and every control changes something.

Minor findings
1. Missing spaces: closed. Explicit `{" "}` was added in every place where JSX dropped a line-end space: Word, Reference/Translation positions, the A/B share labels, collection shares, the "α=1 reference" labels, the readout, Join N, the storage readout, the work-lab ratios and readout, Region N, Collection, solar fraction, × share, the data-sheet labels, the softmax "ID N" labels and sums, logit → probability, and the retrieval labels. The literals were also fixed: "Template + question: 500", "Source capacity: 3,500", "Total: 4,000", "11 A, 1 B", "ID 4", "takes 20%", "remain 0", "SentencePiece 0.2.2", "V=32,000, T=1,000", "sections 3 and 5 … effects, 2020". The storage readout now prints "1,000 MiB" with a thousands separator. The rendered text at 390 was scanned with `runon.py` (only two false positives) and grepped for letter–digit and colon–digit joins.
2. Tie rule: closed. The largest-remainder paragraph now says that equal remainders need a written rule and that the audit program gives the slot to the alphabetically earlier code. Section 7 shows the case: at α=1 the targets are 24, 4.5 and 1.5, Hindi and Chinese tie on .5, and Hindi gets the slot (`hin` before `zho`). This matches `apportion` in `vocabulary_audit.py`.
3. Softmax display equation: closed. It is now three display lines, `S = Σ e^{z_j}`, `p′ᵢ = e^{z_i}/(S+e^u)` and `p′ᵢ = pᵢ·S/(S+e^u)`. The content is the same. At 390 the two-part line had still scrolled (407/350), so the final version uses three lines.
4. Practice E warm-up: kept as is. As the review notes, the evidence questions carry the task.
5. Further-learning process note: closed. "Article/code reviewed; video not independently watched" now reads "worked article with an embedded video; use it after section 6 for training from corpus iterators."
6. Per-sentence lengths: not done. It is a nice-to-have, and the lesson would need numbers that are not printed on the page today; adding them means quoting fresh program output.

Other learner-text cleanup (no content lost):
- "retained budget helper" became "budget helper".
- "supplied inputs/subset" became "sample inputs" and "a small FLORES-200 subset, downloadable below".
- "new domain fixture" became "tiny energy-domain example".
- "BPE owner's" became "subword lesson's".
- "This newer option was researched, while … keep their original version" became "The four results below were run with 0.2.2 and a fixed coverage setting; they do not use this option."
- "Heldout" became "Held-out text".
- "exact inputs/configuration supplied" became "the program and sample above reproduce it".
- "sample provenance supplies exact retained data" became "this lesson's sample provenance file lists the exact sentences used".
- "a retained fallback sequence" became "a fallback sequence that persists".

`flores_sample_provenance.md` was rewritten for learners. These internal notes were removed: ".gitattributes", "teaching fixture" and "This lesson intentionally pins". Every fact stays: source, release, download date and URL, archive, license, attribution, transformations, record counts, the scope caveat, both SHA-256 values and the note on synthetic masses. The sample checksum `3d5295ea…` was re-verified on the file.

No programme was edited or rerun. The shown programme sources are unchanged.

Checks on the final build:
- Page: no page overflow at 390, 768 or 1280, and no console errors.
- `textclip.cjs` at 390 and 768 with details open: 0 clipped words.
- `minfont3.cjs` at 390: every figure and lab has its smallest label at 25.6 px or more, with 0 labels under 12 px.
- `find-jsx-comma-text.mjs`: clean. No control bytes in either source file.
- Every KaTeX display now fits its column at 390 (350/350) and 768 (691/691), with no scrollers.
- The reviewer's `sweep.cjs` at 390 (control ends, buttons) found 0 issues.
- A grid sweep found 0 literal undefined/NaN/null values, 0 elements wider than their lab and no page overflow at 390 and 1280. It covered 284 states: α every .05, each mass at 0/1/25/50/75/100 in all combinations, joins 0–16, storage V×d at the ends and middle tied and untied, and budget V×T.
- The screenshot `joins-lab-controls-390.png` shows the joins slider directly under its readout.

## Closure (round 1)

Closure reviewer, 2026-12-05. Server http://localhost:4797 (dist-review144, build started 15:22:42). All topic sources are older than the build: topic JSX 15:03:14, labs JSX 14:43:32, provenance 14:29:32, CSS and programmes unchanged since October/September. The served page contains the new text ("Learned joins, in the order…", "mass 121"). Edge, real 32 px default font (computed 32px), at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Evidence: `scratchpad/closure/vocab144/` (`states-{390,768,1280}.json`, `gap-*.json`, `leak2.py`, `shots390/`, `shots768/`, `shots1280/`, `shots1280-16/`, `sheet1-4.png`).

Verdict: NOT ACCEPTED. Three material items remain.

### Material

1. **Mixture labs: the share bars are still far from every slider** (`MixtureView`, `MultilingualVocabularyLabs.jsx:251-289`). Moving the join trace fixed the joins readout, but the share bars (`.vocabulary-live-shares`) change with α and with each mass, and they sit above the 2,347 px word-strip block. Gap from slider to the nearest edge of the share bars: 2,698 px at 390 (viewport 844), 2,591 px at 768 (1,024) and 1,280 (900), up to 3,818 px for Reset masses with masses 0/0/100. This affects Rebalance α, all three mass sliders, Reset α and Reset masses. The joins slider and Reset joins change the bars too only when joins differ between the α=1 and α=.5 runs, so they are less affected. The original finding 2 named this ("stacks the share bars and word strips far above the mass and alpha sliders"). Fix: put the controls directly under the share bars, then readout, word strips and trace (or repeat a compact share readout next to the controls). The word strips may stay below the controls because only the nearest edge is measured.
2. **Practice C head ratio from the practice's own numbers.** `V=50,000, T=1,040` in the work lab prints "Head work / baseline: 1.625×", which is the exact answer. This is not a chance value: the lab's 50,000 is exactly 2 × 32,000 × 1,000 / 1,280, so the practice's own V (50,257, rounded to the 1,000 step) together with its new T gives the answer for any new T. A learner who types in the practice's V and new T gets the right number from the wrong method. The fixer's example, V=52,000 and T=1,000, is a chance value and is not a leak. Fix: keep every answer but change the baseline so that 64,000,000 / T₀ is not a multiple of 1,000. For example, use T 1,200 → 975: the ratio is still .8125, the head ratio 1.625 and the pair ratio .66015625. The lab then cannot be set up from the practice, because V=53,333 is not a slider step, and V=50,000 or 51,000 at T=975 gives 1.5234 or 1.5539. Recheck that the pair ratio stays unreachable (T=975 is fine because the lab's baseline T is fixed at 1,000).
3. **Text overflow, overlap and mid-word splits at 390 with a 32 px font.** These are older defects that the earlier passes did not catch. `textclip` misses them because the text spills into the next cell instead of being clipped by an ancestor. Seen in `shots390/`:
   - Embedding rows and output dot products (`vocabulary-embedding-rows`, `vocabulary-output-dot-products`): the matrix values run over their cells and into each other ("-0.20.6", "-0.10.5"), and "-0.2"/"-0.3" are cut at the figure's right edge.
   - Row identity (`vocabulary-row-identity`): "e00 e01 e02" overlap ("e0(e01e02"), and "photovoltaic" breaks as "photo/voltai/c".
   - Dictionary choice (`vocabulary-dictionary-choice`): "Stored cat" breaks as "Stor/ed/cat".
   - Softmax expansion: the five-logit strip breaks "20%" as "20 / %".

   Fix: at narrow widths give `.vocabulary-vector` cells room, for example by stacking the three values under the piece or by using a smaller cell font of at least 12 px. Keep words whole with `overflow-wrap: normal`/`hyphens` or by rewording, and keep "20%" together (`white-space: nowrap` on the value). At 768 and 1280 these figures are clean.

### Minor

- "recorded" is still attached to the run and programme in five places: "The recorded program uses…", "The recorded SentencePiece 0.2.2 CPU run…", the figure label "Recorded SentencePiece 0.2.2 held-out token totals", the note "Recorded CPU run" and Further learning "recorded run used 0.2.2". Plain wording: "The program uses…" / "A CPU run with SentencePiece 0.2.2…".
- Tie rule in §7: at α=1 the program's quotas are 4.500000000000003 (hin) and 1.5000000000000007 (zho), so floating-point order, not the alphabetical rule, gives Hindi the slot. The result is the same and the prose is correct about the rule, but "the alphabetical tie rule gives the last slot to Hindi" describes the outcome rather than what the program did. Optional: round remainders before comparing them, or say "with exact arithmetic the tie goes to `hin`".
- Choice figure: "1 pieces" should be "1 piece" (two places).
- Practice A asks "What changes if legal has mass zero?" but the solution answers only for α=0 (10 : 10). Adding α=1 (17 : 3) and α=.5 (14 : 6) would make the answer complete. Optional.
- Code blocks scroll sideways at 390/768/1280 (3 PRE). This is the known shared follow-up.

### Verified

- Practice A recomputed: 121/150, 25/150, 4/150 → 16 : 3 : 1; 11/18, 5/18, 2/18 → 12 : 6 : 2; thirds → 6 : 7 : 7 by alphabetical tie (exact tie). With legal at 0: 10 : 10. The audit program's `apportion` gives the same results. Leak check with permutations (`leak2.py`): no mass-lab triple, in any order, prints either practice share triple at α=.5 or in the α=1 reference. The α lab never does. The labs print no draw counts. Rendered sweep at 390 (4,501 states: α every .01, joins 0–16, each mass every integer, a 6³ mass grid, storage V every 4,000 × d every 256 tied/untied, budget V × 14 T values) and at 768/1280 (883 states): practice strings appear only as single dense values (for example 11.11 or 6.67 in an unrelated α=1 reference), never as a practice triple.
- Practice C recomputed: 80,411,200 parameters; 153.372 / 306.744 MiB; head ratio 1.625; pair ratio .66015625. The storage lab cannot print the count or either MiB value. The pair ratio is unreachable at 4 decimals. The head ratio: see material item 2.
- Practices B, D and E are unchanged and do not leak (the body uses different numbers and pieces).
- Tie-rule paragraph and §7 text are present and match the program's output (24:5:1, 18:8:4). The softmax equation is now three displays, each fitting its column (350/350, 691/691, 760/760).
- Missing spaces: the listed labels now render with spaces. The run-on scan over every swept lab state found none. No literal undefined/NaN/null, no element wider than its lab and no page overflow on a direct load at any width. No console errors. `find-jsx-comma-text.mjs` is clean, there are no control bytes, and the topic CSS braces are balanced (multilingual-vocabulary 137/137, lesson-flow 31/31, neutral 10/10, token-identity 3/3). The 1280/16 px page is fully styled.
- The joins trace now grows below the controls: the joins slider is 74 px from its readout at every width, the largest storage/budget gap is 451 px, and the trace is 232 px below the slider at 16 joins.
- `flores_sample_provenance.md` compared with `git show HEAD`: every fact is kept (source, 2022 release, download date and URL, archived repository and OLDI successor, license and links, attribution, transformations, record counts, scope caveat, both SHA-256 values, the note on synthetic masses). The sample hash `3d5295ea…` matches the file.
- Ledger proposal: all 15 raw-byte SHA-256 values recompute exactly. The topic JSX is CRLF on disk and its hash is of those raw bytes. The previous row (revision 4) is carried into `previousRevisions` unchanged. The two added files are the edited `MultilingualVocabularyLabs.jsx` and its stylesheet `multilingual-vocabulary.css`; the stylesheet is unchanged but is a real dependency, so this is acceptable.
- `vocabulary_audit.py` reruns offline (draws 80:15:5, 59:26:15, 34:33:33). The programmes are byte-identical to the previous ledger.

## Corrections (closure round 1)

Fixer, 2026-12-05. Files: `src/learn/data/topics/vocabulary-multilingual.jsx`, `src/learn/components/lesson-labs/MultilingualVocabularyLabs.jsx`, `src/learn/components/lesson-labs/multilingual-vocabulary.css`; leak check `practice-leak-check.py` (+ `.out`) in this folder. Checked on build dist-fix-tok3 served at http://localhost:7101 in Edge with a real 32 px default font (computed 32px) at 390×844, 768×1024 and 1280×900. Evidence: `scratchpad/fix-tok3/r1/` (`sharegap.out`, `ctrlgap.out`, `gap-*.json`, `figtext2.out`, `shots390/`, `shots768/`, `shots1280/`).

Material
1. Mixture labs: closed. `MixtureView` now renders share bars, then the lab's controls, then readout, word strips, the join-trace caption and the trace (all three mixture labs). `sharegap.cjs` measured every slider and reset against the share bars and the readout in ten states (α 0/.5/1; masses default, 0/0/100, 100/100/100, 100/0/0; joins 0/4/16). Largest gap: 457 px at 390 and 768 (Reset masses to share bars), 361 px at 1280; the furthest slider (Chinese mass) is 361 px. The reviewer's `ctrlgap-fig.cjs` over all 15 page controls: largest gap 451 px (390, Reset storage), 407 (768), 311 (1280); no control without an effect.
2. Practice C: closed. The test document now drops from 1,200 to 975 tokens. Recomputed: 80,411,200 parameters, ≈153.37 / 306.74 MiB (unchanged), token ratio 975/1,200 = .8125, head ratio 1.625, pair ratio .66015625 ≈ .6602. Leak check: every work-lab state built from the practice's own numbers (V 50,000/51,000/100,000/101,000 × T 975/1,200) prints 1.5234, 1.875, 1.5539, 1.9125, 3.0469, 3.75, 3.0773 or 3.7875 for head work and .9506 or 1.44 for pairs; no lab V step with T 975 or 1,200 prints 1.625 (it would need V 53,333 or 43,333); the pair ratio is unreachable at 4 decimals; the storage lab cannot print the count or either MiB value. "all checks passed".
3. Narrow-width text: closed. `.vocabulary-matrix-table` is now an inline-size container; below 20em the three value cells move to their own full-width line under ID and piece (cells .85em = 27.2 px, `white-space: nowrap`), pieces use `overflow-wrap: normal`. This also fixed the same overlap at 1280, which the new check found there too (the output figure's and row-identity tables are narrow side-by-side columns at 1280/32 px). The hidden-state vector h is drawn as a column. At ≤600 px the choice/reuse pieces keep whole words ("Stored cat" wraps at its space) and the softmax strip cells use .8em with "ID n" and "20%" each `nowrap`. `figtext.cjs` (text ink vs its box, overlapping text runs, touching value cells, split words, ink past the figure) on the five figures: 0 issues at 390, 768 and 1280, except the prose note "0–100%." breaking at its en dash at 390 (a normal line-break point, left as is). No page overflow. Screenshots looked at: all five figures at 390 and 1280, and the masses lab at 0/0/100 at 390 (share bars directly above the sliders).

Minors
- "recorded": all five removed ("The program uses…", "A CPU run with SentencePiece 0.2.2 reached…", figure label "SentencePiece 0.2.2 held-out token totals", note "CPU run with SentencePiece 0.2.2", Further learning "the run above used 0.2.2").
- "1 pieces": `WordPieces` now prints "1 piece" (seen at 390: cat 1 piece, cats 1 piece).
- Tie explanation: now says the remainders tie in exact arithmetic so the alphabetical rule gives Hindi the slot, and that in floating point the program's Hindi remainder comes out a hair larger, giving the same slot.
- Practice A legal = 0: solution now gives α=1 (121/146, 25/146; quotas 16.58, 3.42 → 17 : 3), α=.5 (11/16, 5/16; 13.75, 6.25 → 14 : 6) and α=0 (10 : 10). Note: masses 92/19/0 in the mass lab print 82.88/17.12 % and 68.75/31.25 % because 92/19 ≈ 121/25; that is a chance approximation the learner would have to compute, and the lab prints no draws.

No programme was edited or rerun. Both builds passed (other lessons' JSX warnings only).

## Closure recheck (round 2)

Closure reviewer, 2026-12-06. Server http://localhost:4796 (dist-review147, build started 23:45:08 on 2026-12-05). All topic sources are older than the build: labs JSX and topic JSX 23:15:49, `multilingual-vocabulary.css` 23:36:23, provenance 14:29:32, programmes unchanged since September. The served page contains the round-1 fixes. Edge, real 32 px default font (computed 32px), at 390×844, 768×1024 and 1280×900, plus 1280 at 16 px. Scope: the round-1 closure items and the fixer's "Corrections (closure round 1)", plus regressions. Evidence: `scratchpad/closure/vocab147/` (`sharegap.out`, `ctrlgap.out`, `gap-{390,768,1280}.json`, `figtext.out`, `states.out`, `states-390.json`, `shots{390,768,1280}/`, `my{390,768,1280}/`, `my1280-16/`).

Verdict: ACCEPT.

### Round-1 material items

1. Mixture labs: closed. All three labs now render share bars, then sliders and reset, then readout, word strips and trace (seen at 390 in the default, α=0, masses 0/0/100, masses 92/19/0 and joins 16 states). `sharegap.cjs` over 10 states: largest gap 457 px at 390 and 768 (Reset masses to share bars) and 361 px at 1280, all under one viewport. `ctrlgap-fig.cjs` over all 15 page controls at each width: no control too far away and no control without an effect; 0 console errors.
2. Practice C: closed. Recomputed: 50,257 × 1,600 = 80,411,200 parameters; 153.372 / 306.744 MiB; 975/1,200 = .8125; head ratio 1.625; pair ratio .66015625. The work lab's baseline is fixed at V=32,000, T=1,000. The states that would give 1.625 exactly (V·T = 52,000,000, for example 50,000 × 1,040 or 52,000 × 1,000) are chance values and do not come from the practice's numbers. The practice's own V (50,000/51,000/100,000/101,000 on the step grid) with T 975 or 1,200 prints 1.5234–3.7875, and the pair ratio .6602 cannot be reached by any integer T. The nearest copy of the setup, V=64,000 with T=812, prints 1.624× and 0.6593×, and the learner can only get there after computing .8125 themselves. The rendered sweep at 390 (925 states, with budget T values including 975 and 1,200) never printed 1.625, .6602, 153.37, 306.74 or 80,411,200. The storage lab cannot print the count or either MiB value. The only hits were unrelated dense values (281.25, 468.75 MiB; a 31.25 % share at masses 1/25/100).
3. Text in the five figures: closed. `figtext.cjs` at 390, 768 and 1280 with a 32 px font found no ink spill, overlapping runs, touching value cells, split words or text past the figure. The only hit is "0–100%." breaking at its en dash in the softmax caption at 390, which is an acceptable break. Smallest value-cell font: 27.2 px at 390 and 1280. I looked at all five figures at each width with the site header hidden, and at 1280 with 16 px. At 390 the value cells sit on their own line under ID and piece. At 1280 with 32 px the output-figure and row-identity tables no longer overlap. "Stored cat" and "photovoltaic" stay whole, and the softmax strip keeps "ID n" and "20%" together. No page overflow at any width.

### Minors

- "recorded": no longer in either source file. The remaining "original" uses are plain meaning (original shares, spellings, table, ID).
- "1 piece": renders correctly (cat 1 piece; cats 1 piece).
- Tie text in §7: states the exact-arithmetic tie, the alphabetical rule and the floating-point detail correctly.
- Practice A with legal at zero: the solution now gives α=1 → 17 : 3 (quotas 16.58/3.42), α=.5 → 14 : 6 (13.75/6.25) and α=0 → 10 : 10. Recomputed exactly with fractions, along with the main answers 16 : 3 : 1, 12 : 6 : 2 and 6 : 7 : 7.
- Masses 92/19/0 print 68.75/31.25 % (α=.5) and 82.88/17.12 % (α=1 reference). Exact α=.5 is 68.7547 %, and 92/111 = 82.883 %. These match the legal = 0 shares at two decimals. I judge this NOT a practice leak: the practice's masses (121, 25) are outside the slider range, and the natural scaled setting 100/21 prints 68.57/31.43 and 82.64/17.36. The match requires searching integer pairs, and the lab prints no draw counts, which are the actual answers. The sweep found it only at that one state.

### Regressions and other checks

- No literal undefined/NaN/null, no element wider than its lab, no run-on labels and no page overflow in 925 swept states at 390. No console errors at any width. The 1280/16 px page is fully styled.
- `find-jsx-comma-text.mjs` is clean. `multilingual-vocabulary.css` braces are balanced (150/150).
- Ledger proposal: all 15 raw-byte SHA-256 values recompute exactly.
- New minor (non-blocking): at 1280 with a 32 px font, the "photovoltaic" highlight in the extended table reaches the figure's right edge (not clipped; `figtext` reports no ink past the figure). Code blocks (3 PRE) still scroll sideways; this is the known shared follow-up.
