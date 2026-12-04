# Arrays, Strings & Hash Maps — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. Lesson files unmodified:
- `arrays-strings-hash-maps.jsx`, `ArrayMapFoundationsLabs.jsx`, `BitwiseFoundationsLabs.jsx`;
- `SystemsMechanismFigures.jsx` (`ArrayAddressFigure`), `systems-structures.css`, `bitwise-foundations-labs.css`;
- the example, model and practice data files.

Reviewer: independent.
Verdict: material improvements

The technical content is careful and correct throughout:
- address arithmetic; length versus capacity; amortized doubling;
- code points, UTF-8 bytes and NFC;
- chaining, hashability and the equal-numeric-key rule;
- the inverted index;
- bitsets from truth tables, two's complement and shifts, XOR parity with its promise, `x & (x - 1)` and the two-singleton split.

All 11 programmes reproduce their output, and every practice answer recomputes. The array movement lab is a real drawing with copy arrows and old/new backing stores.

The weaknesses:
- **Practice leaks.** Three of the four closing bitwise practice tasks are reproducible states of the bitwise labs.
- **Hash lab.** Its bucket labels collide with the entries at every width, and the hash table itself is drawn as text rows.
- **Narrow bar.** The address figure fails the 12 px narrow bar.
- **Shift lab.** The word lab's shift labels overrun each other at 390 px.
- **Colour.** The bitwise labs and the movement lab are green/olive.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms & data structures. Drawings were judged against `references/visuals-and-labs.md`:
- the data-structures colour row;
- reading flow;
- the 12 px narrow-label bar.

Evidence: rendered page at http://localhost:4795/learn/topic/arrays-strings-hash-maps.
- **Captures:** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. All ten visuals were captured at each width and inspected:
  - address figure;
  - movement, text and hash labs;
  - packed-set, word, XOR and sparse-bit labs;
  - singleton partition figure.
- **Lab sweep at all three widths** (`scratchpad/review/alg/labs2.cjs`): every select option combination of every lab, every step to the end, and every bit-toggle and row button once.
  - No console errors, no literal undefined/NaN/Infinity, no page-level overflow at any width.
  - The sweep flags the word lab's shift-row labels at 390 px for every shift value (`outside` and `html-overlap` between "fill", "←b7" … "←b0").
  - The hash-lab overlap was found by eye in the captures (the sweep's leaf scan does not test `strong` against `li`).
- **Narrow bar** (`minfont.cjs`, 32 px default font). At 390 px, `ArrayAddressFigure` has 4 of 18 labels at 11.0 px ("bytes 1000–1007" … "bytes 1024–1031"). Every other visual is ≥ 13.6 px. At 768 px every visual is ≥ 12 px.
- **Code** (Windows CPython 3.12.8): all 6 `arrayMapExamples` and 5 `bitwiseExamples` match their printed output. I recomputed every practice answer independently with Python `-B`:
  - A = 26, B = 41, AND 8, OR 59, XOR 51, complement 37, carry 34, borrow 25;
  - 1011 → 11 / −5, logical 5, arithmetic −3, bounded left 6, 22 and −10;
  - [5, 5, 5, 9, 9] → 5; [0, 2, 7, 7] → 2;
  - green 11, owl 13, AND 9 (IDs 0, 3), XOR 6 (IDs 1, 2);
  - [4, 1, 4, 2, 1, 3] → 2.

  All are correct.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file and the four component files: no findings. Set notation is written as strings. The `^` characters in the rendered text are Python's XOR operator, not raw notation.
- **Scratch:** `scratchpad/review/alg/arr/`.

## Material findings
1. [D] Three of the four closing practice tasks (§14) are reproducible lab states (failure mode 16, review item 15).
   - **"Finite-set query: A = {1, 3, 4}, B = {0, 3, 5}"** (`:172–175`). `PackedSetLab` has width 6 and toggleable A/B bits, plus the selects AND, OR, A minus B, XOR and Complement A. Toggling to these sets prints every requested mask: 8, 59, 51 and 37.
     - The complement answer is also in the body: §9 says complementing 37 gives 26 = {1, 3, 4} (`:122`), and the lab's default A is 37.
     - The carry/borrow part repeats §9's own 37 + 4 / 37 − 2 argument (`:121`).
   - **"Word interpretation: decode 1011 at four bits and shift it right once"** (`:177–180`). `WordInterpretationLab` offers 4 bits, toggleable pattern bits and shift 1. It prints unsigned 11, signed −5, logical 0101 = 5, arithmetic 1101 = −3, and the bounded left shift 6 (the lab draws "Left shift by k" too).
   - **"Parity diagnosis: [5, 5, 5, 9, 9]"** (`:182–185`). `XorParityLab` accepts custom events (1–12 integers 0–255), so the learner can type the exact input. Its presets "Odd triple · no singleton" [6, 6, 6, 2, 2] and "Zero is the singleton" [8, 0, 8] are the same setups with other numbers. §11 (`:148`) states the triple conclusion in the same words.
   - **"Bitmap report"** has a new corpus. However, its "power-of-two needs x > 0" and "toggling erases repetitions" explanations are §12's (`:155`) and §9's (`:120`) sentences.

   Fix:
   - Move each task outside its lab's reach: an 8-member universe with a different operation pair, a 6-bit word (the lab offers only 4 and 8), or more than 12 events or a value above 255.
   - Or ask for something the labs do not compute: masks for a universe offset by 1, the signed value after an arithmetic shift by 3 at width 6, or the XOR fold of a stream promised "every value appears three times except one".
   - Replace the two explanation prompts with a case the body does not argue, for example why `x & -x` equals x exactly for powers of two.
2. [E] Hash-lab bucket labels collide with their entries at every width (`hash-lab-bucket-overlap-390-32px.png`). `.foundation-bucket` uses a fixed `grid-template-columns: 76px …` (65px under 620 px) for the "Bucket 0" heading. At the reader's 32 px text size "Bucket" is wider than 76 px, so it runs under the first entry box ("Bucket" overlaps "empty", "10 → 2" and so on). "0/1/2/3" wraps onto a second line. This happens at 1280, 768 and 390 px. Fix: size the label column in em (`minmax(max-content, auto)`), or stack the label above its chain at narrow widths.
3. [C] The address figure fails the narrow bar, and the hash table is not drawn as a structure (failure modes 9 and 15).
   - **Address figure.** At 390 px with a 32 px default font, `ArrayAddressFigure`'s byte-range labels are 11 px (`address-figure-11px-390-32px.png`). It needs a narrow recomposition: stack the four slots vertically as a column of address rows, or drop the byte-range line to a caption, so labels stay ≥ 12 px.
   - **Hash lab.** The core object of §5 is rows of `Bucket n` text followed by bordered "key → value" boxes. No key is drawn passing through the hash function to a bucket index. No chain links connect entries. The comparison sequence is only a step counter ("Key comparisons: 0 · result: not decided") and a sentence. See diagram gap 1.
4. [C] Green/olive colour is used throughout the deeper branch and in the movement lab (theme rule). The `packed-set-lab-green-1280-32px.png` capture shows it.
   - **Bitwise labs:** set bits are filled `#293521` with `#8fb16e` borders. Selects and inputs are `#171a13` with `#686950` borders, the notice panel is `#121710` with `#46513d`, and the panel rules are `#4b4b39` (`bitwise-foundations-labs.css:4,51–61,110–123`).
   - **Movement lab** (`ArrayMovementLab`): cells are filled `#181b15` with sage `#83977b` strokes (`ArrayMapFoundationsLabs.jsx:13`).

   Use the site's amber/neutral palette, with a pattern or weight for "1" and for the active slot.
5. [E] The word lab's shift rows overrun at narrow width (`word-lab-shift-labels-390-32px.png`). In the "Right shift by k" and "Left shift by k" rows, each cell's annotation ("fill", "←b7" … "←b0") is wider than its cell. At 390 px they overlap their neighbours and are clipped ("ilfil", "fillfill"). At 768 px they touch. The sweep reproduces this at every shift value at 390 px. Fix: draw the source→destination movement as short arrows from the pattern row to the result row, with "fill" only on the filled cells, instead of a text label per cell. See diagram gap 3.
6. [C] Every lab is a card, with controls above the drawing (failure modes 1 and 4).
   - **Investigation labs** (movement, text and hash): each carries an eyebrow ("LOGICAL LENGTH ≠ ALLOCATED CAPACITY", "HASH NARROWS · EQUALITY DECIDES"), an h3 title, a lead paragraph and a second "lesson-note" paragraph repeating the instruction. Their selects sit above the drawing.
   - **Bitwise labs:** each has an eyebrow and an h3 ("Can one integer answer a set query?", "What does the highest bit mean?").
   - **Hash lab:** three selects (key, bucket count, operation) where the question needs one or two.

   Fix: drop the eyebrow, h3 and second note, state the question in the lead sentence, and put one compact control row under each drawing.

## Diagram and illustration gaps
1. **Hash-table anatomy and a lookup (§5, material).** Currently: text rows with an overlap defect. Proposed: the key "18" at the left, then an arrow through a box "18 mod 4 = 2", then index 2 of a vertical 4-slot bucket array.
   - From slot 2 hangs a drawn chain: 10 → 2, 14 → 5 and 18 → 1 as linked entry boxes with arrows. Each key keeps one hue across views (10, 14 and 18 distinct).
   - Each comparison step outlines the entry being compared, with "10 ≠ 18", "14 ≠ 18", "18 = 18 ✓" written beside it.
   - With 5 buckets the same keys redistribute (10 → 0, 14 → 4, 18 → 3) and keep their hues, so the reader sees the collision disappear.

   Place it before the lab, or make it the lab's drawing.
2. **A Python list as an array of references (§2, material).** Currently: prose ("a list's backing array stores references to objects … objects themselves can live elsewhere", `:33`). Proposed: a 4-slot backing array (length 3, capacity 4, last slot greyed "spare").
   - Arrows go from each slot to objects scattered below: the int 18, the str "café" and the int 18 again, where both slots point to the same object.
   - Beside it, a NumPy `int64` array of the same values stored inline in 8-byte cells.
   - Labels: "slot = reference (fixed width)" and "object lives elsewhere".

   This is the canonical CPython list picture. The `ArrayAddressFigure` explicitly says it "does not locate the referenced objects".
3. **Shift as movement (§10, minor; it resolves finding 5).** Draw the 8-bit pattern row and the result row stacked. Short diagonal arrows run from each surviving source bit to its destination; bits falling off the end are struck out, and filled positions are hatched with "0" (logical) or "sign" (arithmetic). Arrows scale with the cell grid, so no per-cell text annotation is needed.
4. **Inverted index (§7, minor).** Draw three documents as cards (IDs 0, 1 and 2) on the left and the word map on the right ("red" → {0, 2}, "fox" → {0, 1}, …), with arrows from each posting to its document. Draw the `&` query as the overlap of two posting sets. Reuse it in §9 with the posting sets replaced by bitmap rows.
5. **Code point ↔ byte correspondence (§4, minor).** The text lab highlights only the selected code point's bytes. Draw a bracket from every code point to its byte run at once: c→63, a→61, f→66, e→65 and ◌́→CC 81, with matching hues. Add a top "what you see" row: one grapheme "é" spanning the last two code points.

## Minor findings
1. [B] Reading order: §8 "Find the first unique event" is labelled *Practice* in the section index, but it sits mid-lesson, before five more teaching sections (§§9–13). The lesson's ending practice is §14. Label §8 as a transfer task, or move it next to §14.
2. [C] The circular-queue figure in the next lesson and this lesson's movement lab draw array slots differently: SVG cells here, HTML boxes in the address figure, HTML chips in the text lab. With no module vocabulary, slot shape and colour are not consistent across the section. Record a vocabulary (see the linked-lists record).
3. [E] Shared (not counted per topic): code renders at a fixed 12 px. Fifteen code blocks scroll sideways at 390 px.
4. [D] Guided practice: 387 *First Unique Character* duplicates the in-lesson §8 task, and 136, 191, 231 and 461 are the exact programmes of §§11–12. That is acceptable as a reconstruction stage, but the `focus` text should say so.

## Verified clean
- Blueprint coverage: arrays and addressing, dynamic-array growth and amortized append, text units and normalization, hashing with collisions and hashable keys, ordering guarantees, an inverted-index application, plus the bitwise branch with proofs. Each is taught with a worked example.
- All 11 programmes match. All practice answers recompute exactly.
- The labs never show NaN or undefined at any sweep state. There is no page-level overflow at any width and no console errors.
- The bitwise labs' labels are ≥ 21 px. The movement lab's SVG labels are ≥ 13.6 px at 390 px.
- Correct necessary conditions are retained: the positivity guard in the power-of-two test, the two-singleton promise ("nonzero total does not validate the promise"), and `bit_count` on negatives.
- The next-lesson bridge to Linked Lists, Stacks & Queues is present.

## Corrections

Fixer, 2026-11-27. Changed files:
- `src/learn/data/topics/arrays-strings-hash-maps.jsx`;
- `ArrayMapFoundationsLabs.jsx` and `BitwiseFoundationsLabs.jsx` (rewritten);
- new `ArrayMapFigures.jsx` and `array-map-figures.css`;
- `bitwise-foundations-labs.css`;
- `src/learn/data/practice/arrays-strings-hash-maps.js`.

The lesson no longer imports `SystemsMechanismFigures.jsx` or `systems-structures.css`. Those files are shared with other lessons and were left untouched.

**Vocabulary used.** No section vocabulary exists yet, so the conventions are recorded at the top of `array-map-figures.css`. They follow the linked-lists proposal where it applies:
- a slot is a charcoal rectangle with a sand outline;
- the slot being read or written has an amber outline and tint;
- spare capacity is a dashed, dimmed slot;
- a reference is an arrow leaving a dot in its slot;
- identity hues follow one key, code point or word across views (blue, violet, amber, rose, sand);
- blue dashed cells are positions a shift fills;
- a set bit is amber-tinted and bold.

There is no green or olive.

### Material findings
1. **Practice leaks: closed.** All four §14 tasks were rewritten with new numbers and contexts, and every answer was recomputed.
   - **Bench booking.** A ten-slot universe offset by 8: hours 8–17, A = {9, 12, 13, 17}, B = {8, 12, 15, 17}. It asks for the clash test, the difference, the free hours (complement of the union) and a mis-encoding diagnosis. PackedSetLab tops out at width 8, so no lab state reaches it.
   - **Sensor packet.** Extract a signed 6-bit field from the 16-bit word 0xC667: 38 / −26, `>> 3` gives −4 (word 60), logical gives 4, and the unmasked shift gives 3174. The word lab offers only widths 4 and 8.
   - **Parity diagnosis.** Changed promise: every ID appears three times except one. Stream [261, 18, 261, 9, 18, 261, 18]: the XOR fold is 286; per-bit counts mod 3 give 9; [261, 261, 0, 261] gives 0. 261 is outside the lab's 0–255 input range, and no lab computes mod-3 counts.
   - **Bitmap report.** Kept its corpus. The two explanation prompts were replaced: deciding a single match from `x & -x == x` (8 vs 9), and appending document 4, which gives owl 29 while green AND owl stays 9.
     - Residual: once the learner has built the 4-bit masks, their AND/XOR (9 and 6) can be formed in PackedSetLab at width 4. The task's work is building the postings from the corpus, which no lab does, so it was kept.

   `fix-checks/practice_leak_check.py` recomputes every answer in Python and reads the lab control ranges from source. It also searches the topic outside §14, the labs, figures, models and programme sources for 23 distinctive answers and setup phrases. Result: PASS (`fix-checks/practice-leak-check.json`).
2. **Hash-lab label collision: closed.** The HTML bucket rows were replaced by an SVG drawing (see 3), so the fixed 76 px label column no longer exists. The sweep finds no text/rect or text/text collisions at 1280, 390 or 768 in any state.
3. **Address figure and hash table: closed.**
   - **Address figure.** `ArrayAddressFigure` (now in `ArrayMapFigures.jsx`) was redrawn as a vertical column of four address rows, with an amber "+ 3 slots × 8 bytes = 24" bracket. Its smallest label is 13.6 px at 390/32, previously 11.0.
   - **Hash lab.** It now draws key → hash box ("18 mod 4 = 2") → an amber arrow to that index of a vertical bucket array → a linked chain of entry boxes. Keys keep their hues: 10 blue, 14 violet, 18 amber.
     - Each step outlines the compared entry and writes "10 ≠ 18" / "18 = 18 ✓" under it.
     - With five buckets the same keys redistribute.
     - Controls are reduced to key and bucket count (the "set to 99" select was dropped; set semantics stay in the prose).
4. **Green/olive: closed.**
   - `bitwise-foundations-labs.css` was recoloured to charcoal and amber. A set bit is an amber fill with heavier weight, the status rule is amber, and the partition rule is blue.
   - The movement lab uses the slot vocabulary above.
   - No green or olive value remains in the topic's files.
5. **Word-lab shift labels: closed.** The per-cell "←b7"/"fill" annotations were removed. Each shift is now an SVG drawing:
   - the pattern row;
   - amber arrows from each surviving bit to its destination;
   - dotted cells for bits that fall out;
   - blue dashed cells for filled positions;
   - the logical and arithmetic rows, or the bounded row for a left shift, each labelled with its value.

   Smallest label: 12.6 px at 390/32. No collisions at any width or shift value (widths 4 and 8, shifts 0–8).
6. **Card labs: closed.**
   - **Investigation labs.** They use the shared inline wrapper, with kicker and title visually hidden. Their second "lesson-note" paragraphs were removed.
   - **Bitwise labs.** They drop their eyebrow, and their h3 is now screen-reader only.
   - **Lead sentences.** Every lab has a question-first lead sentence in the prose just before it: movement, text, hash, packed set, word, parity and sparse bit.
   - **Controls.** Controls now sit under the drawing they change.

### Diagram gaps
1. Hash-table anatomy and lookup: drawn as the hash lab's drawing (finding 3).
2. Python list as an array of references: new `ListReferenceFigure` in §2, placed before the paragraph that walks through it.
   - The upper panel has four slots (len 3, cap 4, one dashed spare). Slots 0 and 2 point to one `int 18` object and slot 1 points to `str 'café'`. Labels: "Slots hold references", "objects live elsewhere" and "one int object, two references".
   - The lower panel shows a NumPy int64 array of 18, 25 and 18 in 8-byte cells. The panels stack at every width.
3. Shift as movement: drawn (finding 5).
4. Inverted index: new `InvertedIndexFigure` in §7.
   - Three document cards are linked by word-hued arrows from the map entries blue/fox/red.
   - Below, a document-column grid shows red, fox and red & fox, with only doc 0 kept.
   - It is not reused as bitmap rows in §9, because §9's program uses a different four-document corpus. This gap was minor.
5. Code point ↔ byte correspondence: the text lab is now a drawing.
   - Rows: a "what you see" row with one box per grapheme (é spans e + ◌́), then the code-point row, then the UTF-8 byte row.
   - Every code point is bracketed to its byte run at once, in its own hue.
   - The per-code-point selection buttons and the reset button were removed. The select labels were shortened so they fit at 390 px.

### Minor findings
1. §8 is labelled "Transfer task" in the section index. The anchor is unchanged.
2. Slot shape and colour are now consistent within this lesson (SVG slots everywhere, same vocabulary). A section-wide vocabulary document is a shared change and is left to the coordinator.
3. Shared code-block size and sideways scrolling: shared CSS, not changed here.
4. The guided-practice `focus` text for 387, 136, 191, 231, 461 and 260 now says to reconstruct the lesson's solution without looking. The raw `2^31 − 1` in 191's prerequisite now renders as 2³¹ − 1.

### Verification
- **Build.** `npx vite build --outDir dist-fix-arrays` passes. The page was served on port 5979 and checked in an Edge persistent profile with `default_font_size` 32; computed html font was 32px at 1280, 390 and 768.
- **Sweep** (`fix-evidence/sweep.cjs`, results in `fix-evidence/sweep.json`).
  - States covered: every figure and lab, every select combination, every step to the end, every bit toggle once, and the longest parity input (twelve values of 255/0).
  - Checks: smallest rendered label; SVG text against text, its own rect, other rects and every stroke; text outside its SVG; HTML text crossing its box; root and page overflow; literal undefined/NaN/Infinity/null; console errors.
  - Result: no hits at any width, and 0 console errors.
  - Smallest labels at 390: 13.6 px for the address, list and index drawings; 13.5–13.6 px for the movement and hash drawings; 12.6 px for the text and word drawings; at least 21.8 px for the HTML bit rows.
- **Visual check.** The captures were inspected by eye. Retained captures are in `fix-evidence/`.
- **Rendered text.** §14 was read in the rendered page with all disclosures open; every number matches the Python check.
- **JSX.** `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files: no findings.

## Closure

Closure reviewer (independent; also wrote the original findings), 2026-11-27. Checked on the closure server http://localhost:4799 (`dist-review3`, built 17:58). The fixer's last source edit was at 17:50. The example and model data files are unchanged since 2026-09-24.

**Verdict: ACCEPT.** Every material finding, every material diagram gap and every minor finding is closed, or has an acceptable recorded reason. I found no regressions.

### What was checked
- **Captures.** Edge persistent profile with `default_font_size` 32 (fresh profile under `scratchpad/closure/arr/profile32`). Computed html font was 32px at 1280, 390 and 768.
  - All 19 figure and lab captures were made at each width.
  - At 390 px the same views were re-shot with the site header hidden (`shots.cjs`) and inspected by eye: address column, list-of-references, movement, text, hash, inverted index, packed set, word/shift, parity, sparse bit and partition.
- **Lab sweep** (`labs2.cjs`, every select combination × every step × every toggle/button once, at all three widths): no flags. That means:
  - no text outside its lab;
  - no SVG text overlap;
  - no line through text;
  - no HTML leaf overlap;
  - no sideways scroller;
  - no literal undefined/NaN/Infinity/null;
  - 0 console errors.

  The page has no overflow at any width.
- **Capture geometry scan.** Two kinds of hit, both inspected and benign:
  - At 768 and 1280 px the address figure's "1000" and "bytes 1000–1007" line boxes touch inside each row. They do not visibly overlap.
  - At 390 px the hash drawing's amber bucket-pointer path's bounding box overlaps the [0]/[1] rows. The path runs in the left margin, clear of the labels (`closure-evidence/hash-lab-390-32px.png`).
- **Narrow bar** (`minfont.cjs`, 390 px with a 32 px default font). Every drawing is ≥ 12 px:
  - address 13.6 (was 11.0);
  - references 13.6;
  - movement 13.6;
  - text 12.6;
  - hash 13.5;
  - index 13.6;
  - word/shift 12.6;
  - bit rows ≥ 21.8.

  At 768 px every drawing is ≥ 23.
- **Practice.**
  - **Recomputed with Python `-B`:** 562, 657, 528, 34, 691, 332 (hours 10, 11, 14, 16), 143872 → 512 → complement 511; 38 / −26, −4 (word 60), 4, 3174; fold 286, bit counts [4, 3, 3, 1, 3, 0, 0, 0, 3] → 9, [261, 261, 0, 261] → 0; 8 & −8 = 8, 9 & −9 = 1, 13 | 16 = 29. All match the rendered solutions.
  - **Leak scan:** none of the distinctive answers or setups (562, 657, 528, 691, 332, 143872, 0xC667, 3174, 286, 261, "three times", "mod 3", −26, "x & -x") appears in the rendered body before §14 or in any reachable lab state at 1280. The one "691"-like hit is the incidental number 6912 in the word lab.
  - **Ranges:** the bench task needs 10 bits (the set lab maxes at 8); the packet needs a 6-bit field from a 16-bit word (the word lab offers 4 and 8 bits); 261 is outside the parity lab's 0–255 input.
- **Rendered text.** No raw TeX or `_`. The `^` characters are Python's XOR operator. Set notation renders. §8 is labelled "Transfer task" in the index.
- **Colour.** No green or olive hex value remains in the topic's CSS or JSX. Bits use amber, identity hues are blue/violet/amber/rose, and fills are blue dashed.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic file, `ArrayMapFoundationsLabs.jsx`, `BitwiseFoundationsLabs.jsx` and `ArrayMapFigures.jsx`: no findings.

### Item dispositions
- **Material findings 1–6:** closed as recorded. The hash lab is now an SVG with key → hash → bucket → chain and per-key hues. The word lab draws shift arrows with fall-out and fill cells, which I inspected at 390 (`closure-evidence/word-shift-390-32px.png`).
- **Material gaps 1–2:** closed. The hash anatomy is drawn, and `ListReferenceFigure` shows the shared `int 18` object and the inline NumPy cells.
- **Minor gaps 3–5:** closed (shift movement, inverted index and code-point ↔ byte brackets). Not reusing the index figure in §9 is acceptable, because the corpora differ.
- **Minor findings 1, 2 and 4:** closed.
- **Minor finding 3** (shared code blocks) and the LessonTable stacking: shared items, not topic defects.

### Residual accepted
Once the learner has built the bitmap report's 4-bit posting masks, their AND/XOR (9 and 6) can be formed in the packed-set lab at width 4. This is acceptable. The task's substance is deriving the postings from the corpus and the new three-word query, the `x & -x` single-match test and the append case, and no lab computes any of those. The lab only evaluates an operation the learner has already set up.

Evidence: `closure-evidence/` (address, hash, text and word-shift drawings at 390 px with a 32 px default font). Scratch: `scratchpad/closure/arr/`.
