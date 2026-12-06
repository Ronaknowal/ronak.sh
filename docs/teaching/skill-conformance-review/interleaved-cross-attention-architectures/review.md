# Interleaved / Cross-Attention Architectures — skill-conformance review

Reviewed: 2026-12-04, source as of commit eca8a984 plus working tree. Reviewer: independent.
Verdict: material improvements

Files reviewed: `src/learn/data/topics/interleaved-cross-attention-architectures.jsx`; the `CrossAttentionFlow*` files in `src/learn/components/lesson-labs/`; `public/learn-code/` and `public/learn-assets/interleaved-cross-attention-architectures/`. Line numbers without a file name refer to the topic file.

Build checked: `dist-review128` on http://localhost:4797, started 2026-12-04 19:57:19. All files for this topic are older.

Ledger: revision 4, complete; recorded hashes match. **No unfinished plan or redesign.**

Classification: **reading-flow rework.** The topic order and the worked numbers can stay. Nearly every figure has to be drawn for the first time, and the labs need to be split up and shortened.

## Programme reruns

Python 3.12.8, NumPy 2.4.4, torch 2.6.0+cu124; nothing installed or downloaded.
- `cross_attention_mechanisms.py`, `cross_attention_cache.py` and `saved_cross_image.py` (with the arguments on line 341) run and pass their own checks.
- `cross-attention-study.py` runs in 108 s. The three flat rows reproduce. **Some cross and gated rows do not**: cross seed 11 gets 139/160 (page 140), cross seed 29 139 (140), gated seed 47 141 (137). Do not regenerate this study here without updating the page, the saved model and every quoted number.
- The page shows no programme output.

## Material findings

1. [C] **Figures are stacked tables joined by "↓" and a sentence.** Only the first read (35) has drawn wires, and it is cut off at every width. Flamingo, BLIP-2, LLaVA/Idefics2 and the classifier (239–261, 279) are columns of identical small grid icons with sentences between them; a 16×8 and a 64×8 array look the same, and "Grid silhouette shows at most8 rows and12 coordinates" is repeated under every icon. This is the "formatted text" case the skill rules out. Fix: redraw as listed under diagram gaps.
2. [E] **Figures scroll sideways at every width**: 73 scrolling tables or drawings at 1280, 78 at 768, 167 at 390, up to 3,453 px wide. At 390 many two-column tables show only their row labels. Fix: recompose for the column; show only the cells the paragraph discusses.
3. [C] **Controls too far from what they change in their own lab**: 170 of 411 controls at 390 and 155 at 1280. Examples (1280 / 390): YOCO token coordinate 6,818 / 8,680 px; cache availability bits 6,631 / 8,631; "Swap reader and donor counts" 5,095 / 6,265; "Block every donor" 4,355 / 5,617. Fix: one small drawing per question, with one to three controls directly under it.
4. [C] **Labs change each other** through three page-wide providers: 218 controls change something outside their own lab that is more than a screen away, up to 27,779 px at 1280 and 41,051 px at 390. Fix: give each lab its own state.
5. [D] **Practice answers are on the page or in a lab** (423–579). Give each task new numbers and a new situation:
   - 1: the permission lab accepts these values and the blocked donor.
   - 2: line 79 works the same shapes.
   - 4: the gate lab accepts X=2, F=−1, target 0, and F=0.
   - 6: the cache lab accepts these counts.
   - 7: line 187 states the same answer, and the collision lab accepts both memories.
   - 8: lines 143, 199 and 317 answer all three claims.
   - 9: line 107 gives the first part; setting "Third donor V coordinate0" to 3 gives the second.
   - 10: line 129's drawing uses this grid, with a "Use wrong polarity" button.
6. [E] **Missing spaces throughout**, about 330 in the rendered text: "Rows and columns0–7", "divide by√2", "source79", "most4×4", "Rate.1 updates α to.4", "credit is−4" (205), "classroom study:real" (269), "within−4…4". They are in the prose, drawings, buttons and select options. Fix and rescan the rendered text.
7. [B] **Process words reach the learner**: "retained" (25 uses), "native" (17), "actual" (45), "declared", "contract", "ownership", "protected native two-head state", "Historical study", "no historical classifier fitting", "The two new programs" (59, 81, 87, 229, 287–293, 319–339, 365–385, 593, drawing labels). Rewrite for learners.
8. [E] **Internal file name** in a code header (133): `interleaved-cross-attention-architectures-example-01.py`.
9. [E] **Select options are clipped at 390**: "source79,original digit0" needs 365 px and has 268. Shorten them.

## Diagram and illustration gaps

1. [Material] One cross-attention read (§1) — currently one cut-off drawing followed by tables. Proposed: an image on one side and a question on the other; lines from the question to three image regions, thickness showing the share; the returned mixture arriving back at the question.
2. [Material] Cross-attention inside a Transformer block (§2–3) — never drawn. Proposed: a text block with self-attention, then a visual read fed from a separate image memory, then the feed-forward part; beside it, the same text and image tokens in one shared stream.
3. [Material] Interleaved input (139–149) — currently a numbered list of buttons and allowed/blocked tables. Proposed: a left-to-right strip image A, question A, answer A, image B, question B, answer B, with arcs showing which image each text piece may read.
4. [Material] Flamingo (239), BLIP-2 (247–253) and LLaVA/Idefics2 (261) — currently grid icons and sentences. Proposed: one drawing of each path from picture to language model in the same layout, with row counts drawn to scale and frozen parts shaded.

## Minor findings

1. "row / coordinate" heads every table, including one-value tables.
2. The "First pass" paragraph and prerequisites repeat the opening.
3. Wide KaTeX displays scroll inside their own box (known shared follow-up).

## Verified clean

- Recomputed: the first read and its masked version, gate step (α .4, Y 1.759898, loss .768927), credit example, cache payloads (72, 2 and 18 MiB), practice answers.
- Links and downloads resolve; `find-jsx-comma-text.mjs` prints nothing; no console errors; no undefined, NaN or Infinity; no page overflow at 390, 768 or 1280 with a real 32 px font; no drawing label below 12 px.

Evidence: session scratchpad, `review/dl2831/ic/`. No images are kept in this folder.

## Corrections

2026-12-05. The order of ideas and the worked numbers are kept. All drawings and labs are new, in `src/learn/components/lesson-labs/cross-attention-reading-flow/`.

### Material findings

1. **Stacked tables.** Every figure is now a drawing. No grid icons or sentence arrows remain.
2. **Sideways scrolling.** Drawings are sized to their column, and tables become cards when they do not fit.
3. **Control distance.** 20 small labs, one question each, with the controls directly under the drawing.
4. **Labs changing each other.** The three page-wide providers are gone. Each lab has its own state.
5. **Practice.** All ten tasks have new situations and numbers. `practice-check.py` recomputes the answers; `leak-check.py` compares them with the page and the swept lab states.
6. **Missing spaces.** The prose is rewritten and the rendered text was scanned.
7. **Process words.** Rewritten in the lesson, the programs and `data-provenance.md`.
8. **File name.** The code header is `read_example.py`.
9. **Selects.** Three remain, with short options that take the full row.

### Diagram gaps

1. Section 1 draws a question reading three pieces of an image, with line thickness for the share and the mixture returning.
2. Section 3 draws two Transformer blocks side by side: a separate image memory and one shared stream.
3. Section 3 draws the interleaved input as a strip with arcs to the readable images.
4. Section 5 draws Flamingo, BLIP-2, LLaVA and Idefics2 in one layout, with row counts to scale and frozen parts grey. The row counts were checked against the papers; 256 for LLaVA is 16 × 16 patches.

### Minors

"Row / coordinate" headers and the repeated opening are gone. Wide equations are split.

### Also changed

- Three programs now show their real output (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0): `read_example.py`, `cross_attention_mechanisms.py` and `cross_attention_cache.py`.
- `cross-attention-study.py` has new comments only; its logic is identical. It was not rerun. The stored results and the saved model are unchanged, and the page states their environment and that other versions give slightly different cross and gated counts.
- The link to the self-attention program points to `trajectory_attention.py`.
- In the old indirect-route example, image A was not added again in later layers while image B was. Both are added now; the two-layer result is the same.

The earlier `CrossAttention*` component files are no longer imported by the lesson. They were left in place because several scripts read them.

Final check on the built page with a real 32 px default font at 390, 768 and 1280 px, and 16 px at 390: 20 labs and 44 drawings, 816 lab states at 390 px and 669 at the wider sizes. No label is crossed, overlapped, cut off or below 12 px. Only code scrolls sideways. There were no console errors. The largest control gap is 754 px at 390 and 557 px at the other widths.

## Closure (round 1, 2026-12-05)

Verdict: **not accepted yet.** Four small text and drawing fixes block. Every finding and diagram gap of the review is otherwise closed. Build: `dist-review135`; all topic sources are older than its start.

### Blocking

1. **The shade key is reversed (sections 4 and 6).** "Darker violet means a larger share" stands before the resampler drawing and before the reads lab. On the dark page, larger shares are drawn *lighter*. Write "Brighter violet".
2. **Flamingo drawing (`XaModelFigures.jsx`).** It runs text layers, gated read, text layers, gated read. Flamingo puts the gated block *before* the frozen layers (appendix B.1.1: "Before each transformer block"), so the model does not end with a read. Draw gated read, text layers, gated read, text layers.
3. **Correct content of the committed version is missing.** Restore each in a sentence:
   - the `is_causal=True` caveat: it cannot express which images have arrived, so pass the explicit grid (section 2);
   - the later LLaVA with an MLP connector is a different recipe (section 5);
   - raw image features, if kept, are stored on top of the keys and values (section 7);
   - if the resampler depends on the question, its output cannot be reused for another question (section 7 or 8);
   - YOCO's total cache grows with sequence + layers, not sequence × layers, given small local caches (section 7);
   - for video, how frames are sampled and whether rows summarize a frame or the whole clip (section 8);
   - the D2L Transformer link (section 10).
4. **Process words in a heading:** "Inspect a recorded read at its actual spatial address". Reword, for example "See which patches each head reads". "Recorded epochs" in the loss paragraph can become "five epochs".

### Minor

- Reads lab: the shade stops changing above a share of 0.625, so 0.65 and 0.98 look equal.
- "Stays near 0.34": the checking loss is 0.36, 0.41 and 0.34 at the last three marks.
- "With this pixel darker": ink is drawn light. Say "with more ink".
- Questions are numbered 0–2 in the heads lab and 1–3 in section 7 for the same layer.
- Steps lab: "−10.7" touches its cell edge (step "after the network", "digit?").
- The first comment of `xa-reader.css` names another lesson.

### Checked

- Route through earlier text: recomputed for all 20 states. Two layers give 5, of which 1 came through text 1.
- Row counts: Idefics2 729 to 64 and 5 × 64 = 320 confirmed in the paper. LLaVA 224/14 gives 256. Flamingo 64 and BLIP-2 257 to 32 agree with the committed text or known architecture; those papers' counts were not looked up again.
- Merged map viewer: only three extra zeros are gone. Nothing useful for learning is lost.
- Study: code identical to HEAD apart from comments and docstrings; not rerun. The page's table, gates, baselines and stated environment agree with the stored results.
- The other three programmes with shown output reproduce it exactly; `saved_cross_image.py` runs and gives class 10.
- All ten practice answers recomputed. No leak in the body, drawings or swept lab states; the few number matches are coincidental.
- 5,078 lab states at each of 390, 768 and 1280 px with a real 32 px font, and 1280 px with 16 px: no label crossed, overlapped, cut off or under 12 px except the minor above. The match, shapes and edit labs were swept over each control's full range but not every combination; all others completely.
- Largest control gap 754 px at 390 and 557 px at 768 and 1280. No page overflow, mid-word splits, clipped selects or console errors. Only code scrolls. CSS braces balance.
- Drawings viewed at 390, 768 and 1280 px; page viewed at 1280 px/16 px and 390 px/32 px.
- All 23 file hashes of the current revision in `ledger-row-proposal.json` match.

Evidence: session scratchpad, `closure/ic135/`.

## Corrections (closure round 1)

Blocking items:

1. The shade key now says "Brighter violet" in sections 4 and 6.
2. The Flamingo drawing runs gated read, text layers, gated read, text layers. Its label and the sentence below it say the same.
3. All seven missing pieces are back, each in the section named above. The resampler that depends on the question is in section 7.
4. The heading is now "See which patches each head reads", and the loss paragraph says "five epochs".

Minors: the shade in the reads lab keeps changing up to a share of 1. The checking loss "does not fall below about 0.34". "With more ink in this pixel" replaces "darker". The heads lab numbers its questions 1 to 3. Cells in the steps lab show numbers of 10 or more without decimals, so "−11" fits. The stylesheet comment names this lesson.

Checked on a production build with a real 32 px default font at 390, 768 and 1280 px: 5,078 lab states at each width with no label crossed, overlapped, cut off or under 12 px; no page overflow or console errors; largest control gap 754, 557 and 557 px. The changed drawings were viewed at all three widths. At 390 px a file name can break in the shared code block's placeholder link until its programme loads. No practice, programme or stored result changed, and the study was not rerun.

## Coordinator follow-up (2026-12-05)

Checked the round 1 blocking items in the source and on `dist-review138`. The shade key, the Flamingo order and the reworded headings are right, and all seven missing pieces are back. The changed drawing has no overlaps, page overflow or page errors at 390 and 1280 with a 32 px default font.
