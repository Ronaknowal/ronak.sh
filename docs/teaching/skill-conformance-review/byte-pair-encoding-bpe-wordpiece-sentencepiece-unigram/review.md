# Byte-Pair Encoding (BPE), WordPiece, SentencePiece, Unigram — skill-conformance review

Reviewed: 2026-12-05, source as of commit eca8a984 plus working tree (topic files `src/learn/data/topics/tokenization.jsx`, `SubwordTokenizationLabs.jsx`, `SubwordStructureFigures.jsx` unchanged since 6 October 2026). Rendered on the review server http://localhost:4795 (build dist-review142, started 2026-12-05 09:59:23) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the reading flow, drawings and mechanism ladder are sound; the problems are practice transfer, one lab's control placement and learner-visible file names).

## Material findings

1. [D] Practice 1–3 (`tokenization.jsx:822`, `:834`, WordPiece practice) — three of five practice answers are already on the page or reachable in a lab.
   - Practice 1 asks for `aaa aaa` and then `aaaa aaaa`. The body (§2, `tokenization.jsx:132`) already states the `aaaa aaaa` answer (six overlapping occurrences, four replacements), and the BPE lab's "Explore overlapping pairs" button sets exactly that corpus. Typing `aaa aaa` into the same lab at one merge prints "selected pair count 4, actual replacements 2. Total pieces 6" — the whole solution (probe: `scratchpad/review/tok142/bpe/probe/probe.json`).
   - Practice 2 (vocabulary a, ab, ##bc, [UNK]; encode abc) is the body's §4 worked failure: the "Remove ##c" button gives a, ab, ##b, ##bc, and the prose at `:277` already explains "a | ##bc is valid, greedy takes ab, gets stuck, returns one [UNK], does not backtrack" — the solution's setup and explanation.
   - Practice 3 (p(a)=p(b)=0.4, p(ab)=0.2) is the body's own slider case at `:409` ("Move the slider to 20%… 0.16 … 0.20"), and the Unigram lab at 20 % prints 55.5556 % / 44.4444 %, i.e. the requested posteriors 5/9 and 4/9 (evidence: `unigram-lab-20pct-390.png`).
   Fix: give each task inputs no lab or body example reaches and that need the transfer step, e.g. P1 on a row with three-way overlap and unequal weights (`aaaaa ×3, aab ×2`) asking for merge two as well; P2 with a vocabulary whose failure appears at the third position (e.g. `un, unr, ##e, ##ead, ##ad` on `unread`, or a case where greedy succeeds but differs from the best Unigram path); P3 with unequal p(a)≠p(b) (e.g. .5/.3/.2) which the one-slider lab cannot represent, asking for the EM update. Re-check all practice phrases against body, figures and every lab state afterwards.

2. [C/E] BPE merge lab (`SubwordTokenizationLabs.jsx:56–92`) — the "Completed merges" slider (and the Reset/overlap buttons) change the query encoding strip and the "Learned merge ranks used by the query" table, which sit below the corpus box, the candidate-pair table and the query input. Gap from slider to the rank table: 2,088 px at 390 (viewport 844), 1,422 px at 768 (viewport 1,024), 1,470 px at 1280 (viewport 900); to the query strip 1,244 px at 390. This breaks the control-distance rule. Evidence: `control-gaps-390.json` (and `gap-768.json`, `gap-1280.json` under `scratchpad/review/tok142/bpe/`). Fix: put the query strip and rank table directly under the corpus rows and slider (the rank table is short), then the readout, then the corpus textarea and the candidate-pair table; or split the query part into its own small figure with its own merge-count slider.

3. [D/E] Code blocks (`tokenization.jsx:327, 359, 360, 548, 549, 672, 673, 690, 708`) — all nine inline CodeBlocks have no `filename`, so learners see and download `byte-pair-encoding-bpe-wordpiece-sentencepiece-unigram-example-01.py`, `…-example-03.sh`, `…-output-04.txt`, `…-example-06.sh`, `…-example-08.sh`, `…-example-09.py`, `…-example-11.sh` (also listed in "Code & supporting files"). A stated rule forbids `<topic>-example-NN` names anywhere a learner sees or downloads. Fix: name them, e.g. `count_pairs.py`, `run_subword_tokenizers.sh`, `subword_tokenizers_output.txt`, `run_unigram_model.sh`, `install_tokenizer_libraries.sh`, `train_small_bpe.py`, `run_tokenizer_libraries.sh`.

## Diagram and illustration gaps

None material. The basic object is drawn before behaviour (text → pieces → IDs figure, the weighted first merge, merge tree, saved-rank trace, pair index/linked neighbours, WordPiece trie and greedy path, Unigram lattice, shared-prefix DP lattice, forward/backward credit graph, pruning comparison, sampling tree, SentencePiece space marker, full pipeline to embedding rows, vocabulary/attention cost grids, ID-7 mismatch). Nice-to-have only:
1. WordPiece association proxy (§4 depth) — currently a two-row table. A small pair of bar strips (pair count vs part counts for a+b and x+y) would make "rarely apart" visible; minor.

## Minor findings

1. [E] Words run together in rendered prose where a JSX line ends after an element: "ordinary text?We will build" (`:68`), "mathematical name.You have" (`:161`), "train_wordpiece_proxyimplements" (`:305`), "end_marker=Noneleaves" (`:355`), "wasted work.Dynamic programming" (`:422`), "inspect;encoded.ids", "for a model.vocab_size" (`:700–702`). Add `{" "}` at those joins.
2. [E] Sideways scrolling: the WordPiece "Greedy decisions" table scrolls at 390 (400 px content in 350 px); KaTeX display equations scroll at 390 (pair-count sum 745 px, V(j) 579, q 521, N(t)/p_new 919) and the N(t), p_new display scrolls even at 768 and 1280 (919 px in 760). Break N(t) and p_new into two aligned lines; consider an `aligned` layout for c(a,b).
3. [E] The EM result line "ab → 15/17, a → 1/17, b → 1/17" in the forward/backward credit figure (`SubwordStructureFigures.jsx:195`) renders at 13 px while prose is 23 px; it is the figure's conclusion and reads as a footnote. Raise it to body size.
4. [C] WordPiece trie: the start branch labels its complete entries (a, ab) but the continuation branch does not label ##b, ##bc, ##c beside its double circles; add those labels for symmetry.
5. [B] §7 unknown-span sentence renders as "“Come,, croquet and “But" — the spans' own opening quotes and commas make the list hard to parse. Show them as quoted code chips or list them on separate lines.
6. [B] Author/process language reaches learners in the resources: "Companion code/outline reviewed; full video viewing is not claimed" and "Source bodies reviewed 28 September 2026; outputs concern the supplied local experiment". Replace with learner-facing notes about what each resource is for.
7. [D] Practice 4's acceptance example "b+c then a+b on abc → a|bc" repeats the body's §4 sentence; fine as a check, but pick a different string.
8. [D] Practice 5 has only acceptance criteria (no hint values to reproduce); acceptable for an open experiment, but one exact reproducible number (e.g. HF BPE held-out tokens at budget 120 with the pinned versions) would let the learner verify their setup.

## Verified clean

- Blueprint outcomes all taught: BPE training/encoding with explicit ties and end marker; WordPiece longest-match vs ranks; Unigram path weights, exact EM and sampling; Tokenizers/SentencePiece with matched artifacts; held-out Alice evaluation with unknown spans. Misconceptions (morphemes, WordPiece≠BPE, Viterbi≠EM, SentencePiece is a toolkit, token count ≠ quality) are each addressed in place.
- Numbers recomputed (Python -B): 95→86 weighted pieces; e+s=9; tie order e+w as sixth merge (code-point order; the program's printed merge list confirms); aaaa×2 pair count 6 / replacements 4; 0.6 vs 0.04, 93.75 %/6.25 %; boundary 3−2√2≈0.171573; 0.16 vs 0.20 and 0.2025 vs 0.10; abab F = 1, .2, .64, .128, .4096, best .36; credit .0625/.9375, 1.0625 = 17/16, update 15/17, 1/17, 1/17; 0.01²⁰⁰ ln ≈ −921; 420/3.2 = 131.25, 23.8 % fewer, (100/131.25)² ≈ 0.5805, 31.25 % more; practice 1 and 3 solutions (4/2/6; 6/4/6; 5/9, 4/9, 13/9, 5/13, 4/13).
- Programs run locally (offline): `subword_tokenizers.py` and `unigram_model.py` print exactly the shown output lines. `tokenizer_libraries.py` under locally installed tokenizers 0.22.1 / sentencepiece 0.2.1 reproduces matched inference and HF BPE 867/1, WordPiece 1,013/3 (unknown spans “Come, / croquet / “But), HF Unigram 874/1, SentencePiece BPE 1,044/1; SentencePiece Unigram gave 1,141 here vs the page's 1,151 recorded under the stated 0.2.2 — the page labels its versions, so this is version drift, not an error. The small HF example reproduces ['lo', 'w', 'est</w>'] / lowest. Held-out file: 6 paragraphs, 1,916 characters, 358 words, as stated.
- Rendered text at all three widths: no raw `_`/`^`/TeX, no "imes"/tab damage, no literal undefined/null/NaN/Infinity in any lab state swept; no locale-formatted numbers (`formatNeural` uses toFixed). `find-jsx-comma-text.mjs` clean on the topic and component files. No page-level overflow at 390/768/1280; no console errors.
- Lab sweeps (390, 32 px): BPE slider 0→max, overlap/reset buttons, 32-character words at maximum merges (no overflow); WordPiece 32-character word (no overflow); Unigram slider 1, 17, 18, 20, 99 and ab removed — readouts finite, small weights use exponent notation, winner switches between 17 and 18 as the stated boundary predicts. Text-label checks found no label/label overlaps; the path-near-label flags in the lattice figures are edge labels placed beside their own arcs (checked on screenshots).
- Reading flow: figures precede their walk-throughs, no card chrome, labs state their question first, deeper branches are marked, section bridges present; colour follows piece identity across text, dictionary and IDs.

## Corrections

Fixer pass, 2026-12-05 (TARGETED). Files changed: `src/learn/data/topics/tokenization.jsx`, `src/learn/components/lesson-labs/SubwordTokenizationLabs.jsx`, `SubwordStructureFigures.jsx`, `subword-tokenization-lessons.css`, `subword-structure-figures.css`. No programme, data file or public download changed. Checked on a fresh build (`dist-fix-tok1`, port 7100) in Edge with a real 32 px default font at 390×844, 768×1024 and 1280×900.

### Material findings

1. Practices 1–3 rewritten with setups no lab or body example reaches; answers recomputed in JS (lab model) and Python (`subword_tokenizers.train_bpe`/`apply_bpe`, `unigram_model.forward_backward`), see `practice-check.mjs` in this folder (it also fails if any setup phrase appears in the body, lab/figure sources or programmes).
   - P1: corpus `aaaaa` ×120 and `aac` ×75, two merges, with the tie rule. Merge 1 a+a: count 555, 315 replacements, 1,020 → 705; merge 2 is a+`</w>` by code-point order (three-way tie at 120), 120 replacements, total 585. The lab's corpus box cannot hold this corpus (1,019 characters, limit 600); scaled-down corpora print different numbers.
   - P2: vocabulary `un, unr, ##r, ##re, ##e, ##ea, ##ad` on `unread`: greedy unr → ##ea → fails at the third step; three complete paths, and with stated Unigram probabilities the best is unr | ##e | ##ad (.05 vs .018, .015). The WordPiece lab, if a learner types this setup, prints only the greedy trace and one valid path (un | ##re | ##ad), never the path list or the weights.
   - P3: p(a)=.5, p(b)=.3, p(ab)=.2: posteriors 4/7 and 3/7, expected counts 4/7, 3/7, 3/7 (total 10/7), update .4/.3/.3. The Unigram lab ties p(a)=p(b) and was scanned at every slider value: no state prints 4/7 or 3/7.
   - Practices 4–5 were leak-checked too; P4's acceptance example now uses ranks b+c, a+b, c+d on abcd (a | bc | d versus leftmost-first ab | cd), checked with `apply_bpe` (minor 7).
2. BPE lab split by job. "Build a vocabulary, one merge at a time" (§2) keeps the corpus rows, textarea, overlap/reset buttons, merge slider, readout and candidate-pair table, with controls ordered textarea → buttons → slider so every control sits next to what it changes. The query strip, query box and the "Learned merge ranks used by the query" table moved into a new small lab, "Encode a new word with saved ranks" (§3, after the saved-rank figure), which reads the ranks learned from the lesson's four-word corpus and has its own "Saved ranks used" slider (default 5 → low | est`</w>`). No table or control was removed; the only lost capability is encoding a query against a custom corpus typed into the training lab, which was the coupling that put controls 1,244–2,088 px from their outputs. Lead questions were added before both labs. Measured after the change with post-change positions across every slider step and three corpora (default, `aaaa aaaa`, 24 distinct words): see the evidence list below.
3. All nine inline code blocks now carry learner-facing file names: `count_pairs.py`, `run_subword_tokenizers.sh`, `subword_tokenizers_output.txt`, `run_unigram_model.sh`, `unigram_model_output.txt`, `install_tokenizer_libraries.sh`, `train_small_bpe.py`, `train_small_bpe_output.txt`, `run_tokenizer_libraries.sh`. Rendered HTML has no `-example-NN`/`-output-NN` names.

The SentencePiece Unigram row keeps 1,151 under the stated SentencePiece 0.2.2 (local 0.2.1 gives 1,141); no programme was edited or rerun for output.

### Diagram gap (nice-to-have)

WordPiece association proxy bar strips: not added; the two-row table states the counts exactly and the finding was optional.

### Minor findings

1. Seven JSX run-ons fixed with explicit spaces (§1, §3 bold lead, `train_wordpiece_proxy`, `end_marker=None`, "wasted work.", `encoded.ids`, `vocab_size`); a scan of the source for line-end element joins finds no others.
2. WordPiece "Greedy decisions" table becomes labelled cards in narrow columns (topic-local `CardTable`, container query 22em), so it no longer scrolls. Displays: c(a,b) split into c(a,b)=Σ f(w) n<sub>w</sub>(a,b) plus a separate n<sub>w</sub> line (prose updated); F and V use the shorter t=w[i:j] subscript; q uses a two-line aligned layout; N(t) and p<sub>new</sub> are separate displays. Below 600 px the longest three (n<sub>w</sub>, V, N) switch to stacked aligned forms and display math renders at .92em; measured: no `.katex-display` overflows at 390, 768 or 1280. Code blocks still scroll sideways as code.
3. The EM result line (15/17, 1/17, 1/17) now renders at body size (32 px computed with the 32 px default, same as prose).
4. Trie continuation nodes labelled ##b, ##c and ##bc beside their double circles, matching a and ab.
5. The three WordPiece unknown spans are a short list of code chips, each with a plain description (opening quote, word and comma, etc.).
6. Resource notes rewritten for learners (minbpe: what the repository is for; Gutenberg: source of the excerpt and the provenance record). Also replaced "The supplied train_wordpiece_proxy" with "The program's", "this fixture" with "this example", and the figure label "Text supplied" with "Text typed".
7. Done with P4 above.
8. Not done: an exact held-out count at budget 120 could only be produced here under tokenizers 0.22.1 / sentencepiece 0.2.1, not the pinned 0.23.2 / 0.2.2 the install line tells learners to use; P5 stays an open experiment with acceptance criteria.

Also: the forward/backward credit figure's a and b edge labels moved 6 units down because the label checker found the ab arc within stroke tolerance of them (pre-existing).

### Removed on purpose

- The lab paragraph "The word above uses the rules learned so far… Reset restores that example." Its content now lives in the encoder lab's caption ("Typing a word never adds a rank"), its default state (lowest with five ranks → low | est`</w>`) and the §3 prose.
- The retired practice setups (aaa/aaaa, a/ab/##bc, .4/.4/.2), because the body or labs gave them away.

### Not changed, for a reviewer

- `alice-provenance.json` mentions the repository `.gitattributes`; it must stay byte-identical to the causal-language-modeling copy (checked by `scripts/check-rl-reasoning-content.py`), so a learner-facing rewording needs a coordinated change to both copies.
- The text-clip checker reports the visually hidden header row of the card table at 390/768; that row is screen-reader only by design (each card cell carries its label).

### Evidence (final build)

- `fixer-evidence.json` (this folder): practice recomputation; post-change control gaps for both BPE labs over every merge step and three corpora (worst gap 772 px at 390 against 844, 559 at 768, 463 at 1280; encoder lab 217 at every width); layout probe (no KaTeX or page overflow at 390/768/1280, EM line 32 px = prose, no `-example-NN` names, no author words); label checks (0 issues on all 8 SVGs and every lab state at 390/768/1280). Minimum drawing text 14 px at 390, none below 12.
- The reviewers' `ctrlgap-fig.cjs` still prints FAR for "Explore overlapping pairs" (874) and "Reset corpus" (917) at 390. Both are measurement artifacts: that script takes the control's position before the click and the targets' positions after it, and these buttons change the height of the corpus-row drawing above them (one row ↔ four rows). Measured with both positions taken after the click, the gaps are under 650 px.
- Screenshots: `fix-bpe-trainer-390.png`, `fix-bpe-encoder-390.png`.
- `practice-check.mjs` passes; `scripts/find-jsx-comma-text.mjs` is clean on the three changed JSX files.

## Closure

Closure reviewer (independent), 2026-12-06, round 1. Server http://localhost:4795 (dist-review146, build started 2026-12-05 23:22:36). Every topic source is older than the build: `tokenization.jsx` 14:44, `SubwordTokenizationLabs.jsx` 15:40, `SubwordStructureFigures.jsx` 15:14, `subword-tokenization-lessons.css` 15:40, `subword-structure-figures.css` 14:31; programmes and data under `public/learn-code/…` date from September. Edge with a real 32 px default font (computed 32px) at 390×844, 768×1024 and 1280×900, plus one 16 px pass at 1280. Evidence: `scratchpad/closure/bpe146/`.

Verdict: NOT YET ACCEPTED. There is one material item, the "recorded" wording below, and it is a small wording fix. Every original finding is closed.

### Material (blocks)

1. [B] Revision word attached to runs and outputs. The closure bar forbids "recorded" on programmes, runs or outputs, and the fixer's pass replaced "supplied" and "fixture" but missed these:
   - `tokenization.jsx:712`: "Those are the outputs recorded for this library run."
   - `tokenization.jsx:731`: the table caption "Recorded CPU fits at vocabulary target 160; …"
   - `SubwordStructureFigures.jsx:264`: the figure caption "Recorded Alice fits, vocabulary target 160."
   - `SubwordStructureFigures.jsx:260`: the aria-label "The exact recorded Alice was curious outputs …"
   Fix: use learner-facing wording that names the environment, for example "This run prints:" / "Those outputs come from this library run", "CPU fits at vocabulary target 160 (tokenizers 0.23.2, SentencePiece 0.2.2); …", "Alice fits, vocabulary target 160." and "The Alice was curious outputs …". The plain-meaning "the tokenizer has recorded the spelling" (`:53`) is fine. The component and `data-figure` names are not shown to learners and need no change.

### Original findings, verified

- M1 (practices). I recomputed all of them in Python -B with the lesson's own `subword_tokenizers.py` and `unigram_model.py`, offline:
  - P1: `train_bpe({'aaaaa':120,'aac':75},2)` gives merges a+a and then a+`</w>`; aa|aa|a`</w>`, aa|c|`</w>`; 1,020 → 705 → 585, with count 555 and 315 replacements.
  - P2: `WordPiece` on unread gives `[UNK]` (unr, ##ea, failure at position 5). The three paths are .015, .018 and .05, and unr|##e|##ad is best.
  - P3: `forward_backward` gives total 0.35 and posteriors 4/7 and 3/7; `em_step` gives ab .4, a .3, b .3.
  - P4: `apply_bpe(abcd,[b+c,a+b,c+d])` gives a|bc|d, and leftmost-first gives ab|cd.
  - `practice-check.mjs` passes.
  - Leak check: I captured 315 lab states per width (trainer: every merge step × default, overlap, 18×32-character words, 24 distinct words, empty, invalid; encoder: every rank × 8 queries; WordPiece: 6 states; Unigram: 1–99 plus ab removed) and scanned them for every answer quantity. No setup or answer is reachable. The only hits were digit substrings of Unigram percentages (for example 55.5556 %) and the corpora I typed myself.
- M2 (control distance). I measured every control with control and targets taken in the same state, at all widths and across all of the states above. Worst gaps:
  - 390: trainer textarea → pair table 842 in the error state (limit 844); slider → table 585; Explore → table 540; Reset → table 551 (from the overlap state); WordPiece word → card table 535; encoder 217.
  - 768: at most 602.
  - 1280: at most 506.
  The `ctrlgap-fig.cjs` FAR flags (874/917) are measurement artifacts, as the fixer said: the gap from these buttons to the corpus figure above them does not depend on the figure's height (244 px for Explore and 369 for Reset at 390, the same before and after the click). That script mixes the control's pre-click position with the targets' post-click positions.
- M3 (file names): there are no `-example-NN`/`-output-NN` names in the rendered HTML at any width, and all nine blocks carry learner names.
- Minors 1–7 closed:
  1. No JSX run-ons from line-end joins.
  2. The card table does not scroll; no `.katex-display` overflows at 390, 768 or 1280, and only code `<pre>` blocks scroll.
  3. The EM line is at prose size.
  4. The trie continuation labels are placed and checked by eye at 390 and 1280.
  5. The unknown spans are shown as chips.
  6. The resource notes are rewritten.
  7. P4 is changed.
- Minor 8 (no exact P5 number): acceptable. A number produced under tokenizers 0.22.1 / SentencePiece 0.2.1 would contradict the pinned 0.23.2 / 0.2.2 install line, and P5 is an open experiment with concrete acceptance criteria.

### Other checks

- Page and layout:
  - No page overflow on a direct load at any width.
  - No console errors.
  - CSS braces are balanced (78/78 and 71/71).
  - `find-jsx-comma-text.mjs` is clean.
  - Label checks: 8 SVGs, 74 texts and every lab state at 3 widths, with 0 issues.
  - At 390 the smallest drawing text is 17.5 px; tables are 14 px.
  - The 16 px pass at 1280 is styled, including the tables, the card table (it renders as a real table) and the drawings.
  - The text-clip check flags only the visually hidden card-table header, which is hidden by design.
- Drawings: I looked at every figure, table and lab at 390, 768 and 1280.
- Ledger: all 170 SHA-256 hashes in the current revision of `ledger-row-proposal.json` match the raw bytes. Only the `previousRevisions` entries differ, which is expected.

### Minors (do not block)

1. At 40 % the Unigram lab prints p(a)=p(b)=0.3 and p(ab)=0.4. Those are numerically the P3 update, but nothing ties that state to P3's setup (.5/.3/.2 cannot be set in the lab). No change is needed.
2. Typing P2's vocabulary into the WordPiece lab shows the greedy half of the answer and one valid path (un|##re|##ad), but not the path list or the weights. This is acceptable as a self-check aid.
3. The encoder table caption "Learned merge ranks used by the query" lists every saved rank even when the query uses none of them (for example "wid"). Suggested wording: "Saved ranks available to the query".
4. Existing `<Code> word</Code>` leading-space joins (for example `:44`, `:96`, `:106`, `:139`, `:284`, `:432`) put a space inside the code chip rather than before it. This is cosmetic; `{" "}<Code>word</Code>` would fix it.
5. The `alice-provenance.json` `.gitattributes` mention remains a coordinated two-copy follow-up, as the fixer noted.

## Coordinator follow-up (2026-12-06)

The closure's one blocking item is fixed in the coordinator's hands:

- `tokenization.jsx:712`: now "Those outputs come from this library run."
- `tokenization.jsx:731`: table caption now "CPU fits at vocabulary target 160 (tokenizers 0.23.2, SentencePiece 0.2.2); no timing or quality ranking".
- `SubwordStructureFigures.jsx`: aria-label now "The exact Alice was curious outputs of the two fits differ…", and the caption now "Alice fits, vocabulary target 160. …".
- Minor 3: the encoder table caption now reads "Saved ranks available to the query".

Minors 1, 2, 4 and 5 are left as recorded. The rendered wording is to be checked on the next review build before closing.

Verified on dist-review148 (build start 00:29:03): all four new strings render at 390, the only remaining "recorded" is the plain-meaning one, no aria-label uses it, no overflow and no console errors.
