# Language-Model Batches, Attention Masks & Loss Alignment — review record

## Author record

Revision 1, first written and implemented 17 December 2026 (full mode, new lesson from the
planned blueprint in `src/learn/data/curriculum/cross-domain-expansion.js`). Research record
and claim ledger: [research.md](research.md).

### Scope

Two real GPT-2-tokenized excerpts from *Alice* ("Oh dear!", "Dinah my dear!") are followed
through the four batch tensors (input IDs, attention mask, position IDs, same-length labels),
right and left padding, the combined causal and key-padding pattern, empty query rows and the
blocked fill value, left-padding positions, mask spellings across PyTorch and Hugging Face,
packing under one-stream and separate-documents policies with cumulative sequence lengths,
the counted denominator, structural tests and a diagnosis table. Conventions are stated in
section 1 (no BOS, EOS appended, first token context only, PAD = EOS = 50256); the shift
convention (same-length labels, model shifts) in section 3; the denominator in sections 3 and 8.

Linked rather than repeated: Causal Language Modeling (objective, causal mask, perplexity,
BOS packing exercise), Mini-Batches section 5 (accumulated denominators), Self-Attention,
Supervised Fine-Tuning. The next lesson (Train, Evaluate & Document a Small Language Model)
is linked for the complete experiment; this lesson trains nothing.

### Files

- Topic entry: `src/learn/data/topics/lm-batches-masks.jsx`; manifest entry added after
  causal language modeling.
- Drawings: `src/learn/components/lesson-labs/LmBatchDrawings.jsx` (tokenize chips, padded
  grid, batch shift, pipeline, mask conventions, padding versus packing).
- Labs: `src/learn/components/lesson-labs/LmBatchLabs.jsx` (padded mask lab: side × row ×
  query; packing policy lab: policy × query; masked loss lab: four counting rules), styles
  `lm-batches.css`, model `src/learn/data/lm-batches-model.js` (mirrors `batch_builder.py`;
  GPT-2 values copied from the programme output).
- Programmes: `public/learn-code/lm-batches/` — `batch_builder.py` (NumPy),
  `batch_tests.py` (PyTorch, from-scratch tiny model), `gpt2_batch_check.py` (Transformers,
  local GPT-2), each with verbatim `*.stdout.txt` from a local run, README and
  data-provenance.

### Checks run by the author (evidence in the scratch folder named in the hand-off report)

- Programmes run locally (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, Transformers 5.5.4,
  offline). Shown outputs are the saved stdout of those runs, unedited.
- JS model compared with the Python programme by a node probe: right/left rows, packing
  labels, cu_seqlens 0/4/11, allowed cells 66/38, targets 10/9, loss rules 5.991 / 4.493 /
  6.009 / 6.154 from the displayed three-decimal values.
- Own production build `dist-new-lmbatch` on port 7241. Playwright + Edge persistent profiles
  with a real 16 px and 32 px default font, at 390, 768 and 1280 px: page overflow 0; no
  display maths scrolls; no text outside the viewport; no bare `monospace`; no raw TeX; no
  mid-word breaks in inline code, readouts, captions, buttons or table cells; no console
  errors. Every lab state swept (28 + 20 + 4 states): no SVG text outside its drawing, no
  text–text overlap, no line through a label; smallest SVG label 12.4 px at 390 (both fonts),
  14.6 px or more at 768/1280. Control-to-drawing and control-to-readout gaps all under one
  viewport height (largest 553 px at 390/32 against 844).
- Leak check: practice answer values and setup phrases searched in the body (outside the
  practice), drawing text, all 52 lab states and every programme/output file: no hits.
  The labs only reach the two Alice documents; every practice uses other documents, IDs or
  numbers.
- Screenshots of every figure and lab looked at (390/32, 768/32, 1280/16); fixes made after
  looking: equation split, inline identifiers that could not break removed from prose,
  convention notes moved to HTML, token key wrapping, pipeline arrow labels, packing header
  column width, empty mask rows drawn without cell outlines behind their label.
- `npm run check:content` passed. `node scripts/find-jsx-comma-text.mjs` on the three JSX
  files: no findings.

### Known limits and open items

- Author self-review only; independent review pending.
- No blueprint file under `curriculum/blueprints/` (needs the shared `index.js`).
- The next-lesson link points at a planned topic until that lesson is published.
- `batch_tests.py` values depend on PyTorch's random initialisation; another version can
  print different losses with the same PASS pattern (stated in the README).

## Closure

Closure review, round 1, 17 December 2026. Independent reviewer (did not write the lesson).
Server http://localhost:4795 serving `dist-review260` (build started 02:14:50). Every topic
source is older than the build start (newest: `lm-batches-masks.jsx` 02:03:39). The 13
raw-byte SHA-256 hashes in `ledger-row-proposal.json` were recomputed and all match.

**Verdict: NOT ACCEPTED: 2 blocking defects (both one-line text fixes), plus minors.**

### Blocking

1. `src/learn/data/topics/lm-batches-masks.jsx:159` (section 10 table, row "Left padding with
   default positions"). "Learned or rotary positions shift; results depend on batch partners"
   contradicts section 5, which says correctly that a common RoPE offset cancels in exact
   arithmetic. For rotary models, results do not depend on batch partners apart from rounding.
   Fix: e.g. "Learned absolute positions shift, so results depend on batch partners (rotary:
   only rounding changes)".
2. `lm-batches-masks.jsx:158` (section 10 table, row "Padding slots in the denominator").
   "Rows with more padding weigh less" is false for the rule the lesson teaches (section 8 and
   the lab's "every slot": one global count of 12). Every counted target still gets weight 1/12;
   only the whole batch is scaled down. Fix: e.g. "Loss looks lower; batches with more padding
   count less". Alternatively, name the per-row slot-mean variant where the current wording
   holds.

### Minor

1. Line breaks at 390/32: the packing-lab readout breaks number ranges after the en dash
   ("keys 0–" / "3") in 10 of 20 states. "GPT-2" breaks at its hyphen at 768/32 (state
   separate, query 3). The conventions key `1 1 1 0` (a mono span) splits across lines. These
   are legal break points, not mid-word splits. Wrap `range()` output and the mask string in
   `white-space: nowrap`.
2. Section 6 (line 109): "reproduces each document's losses exactly". Block 5 of the programme
   compares only document B. Say "document B's losses", or print A as well.
3. Practice 6 solution: the skeleton's Test 2 changes `ids[0, 4]`. In a left-padded copy that
   is a real token, so the "confirm that test 2 fails on a left-padded copy" instruction needs
   the padding index (`ids[0, 0]`). The comment `model(ids, allowed(mask))` also does not match
   `TinyCausalLM.forward(input_ids, position_ids, allowed, blocked_value)` in
   `batch_tests.py`, which the solution tells the learner to reuse.
4. `src/learn/data/topics/hybrid-search.jsx:586` still calls this lesson "a planned lesson".
   It is now published.
5. `lm-batches-model.js` `NLL.streamCross = 5.4571` is unused, and no printed output contains
   it. The value is correct: recomputed here as stream slot 3 on local GPT-2. Remove it or
   print it.
6. Section 7 (line 124): "mostly because ␣dear and ! have just appeared" is an attribution.
   Those two slots fall by 0.93 and 1.71 nats of the net 3.53, and the slot predicting `ah`
   also falls by 1.80. Optional fix: cite the slot numbers instead.
7. Practice 5's solution uses "fixtures" in its plain software-testing sense (the learner's
   test inputs). This is acceptable and noted only for the process-word sweep.

### What was checked (all clean except the items above)

- **Programmes.** The three programmes were rerun offline (`HF_HUB_OFFLINE=1` and the
  Transformers and datasets offline flags; local HF-cache GPT-2; Python 3.12.8, NumPy 2.4.4,
  PyTorch 2.6.0+cu124, Transformers 5.5.4). All three stdout files are byte-identical to the
  shown `*.stdout.txt`. Library claims were checked against the local sources:
  - `DataCollatorForLanguageModeling` masks pad-ID labels (data_collator.py:792);
  - `DataCollatorWithFlattening` writes a `separator_id` first label, restarting
    `position_ids` and `cu_seq_lens`;
  - `masking_utils` fills with `finfo(dtype).min` and returns a 4-D mask as-is;
  - GPT-2 `eager_attention_forward` adds the mask;
  - `F.cross_entropy` uses `ignore_index=-100` by default.
- **Numbers.** Python `-B` recomputed:
  - loss lab: 5.991, 4.493, 6.009 (42.066 / 7), 6.154 (row means 6.642 and 5.666);
  - packing readout: 30.4614 and 33.9947;
  - counts 9/12, 66/10, 38/9 and cu_seqlens 0/4/11 (also in the `batch_builder.py` output);
  - 3/14 ≈ 21%;
  - every practice answer: P1 7 of 8; P2 positions `[0, 0, 1, 2, 3]`; P3 1.75 / 1.4 / 2.0 /
    1.6667 and weights 1/6 and 1/10; P4 `[0, 3, 5, 9]`, 6 targets, 19 cells, 45 cells and
    8 targets, queries 4–8.
- **Correctness and reading flow.** The full source was read against SKILL.md, review.md
  items 1–16 and the blueprint inventory. All outcomes, sequence steps, misconceptions and
  the review focus are covered: special tokens, shift and denominator are stated in sections
  1, 3 and 8.
  - The opening route is present. Figures come before their walkthroughs, with no cards.
  - Colours are consistent: A blue, B violet, padding grey dashed, amber accent; no green.
  - The canonical block-diagonal mask is drawn.
  - The lab's position-ID row appears in section 4 before section 5 explains it, but section 5
    refers back to it explicitly. Acceptable.
- **Practice leaks.** No leaks. Each practice's answer and setup phrases were searched in the
  rendered body (390/32 text dump, solutions opened), drawing text, every lab state, all
  programmes and outputs, the README and provenance. The labs reach only the two Alice
  documents; the practices use other IDs, a BOS tokenizer, a 3/2/4 pack and invented losses.
  Practice 2's empty-row idea is the taught concept applied to new data, not a reproduction.
- **Wiring.** The manifest entry follows causal language modeling. `lesson-imports.js` and
  `navigation.js` list the lesson as published (order 199, section "Language-Model Data,
  Objectives & Complete Workflows", prerequisites causal LM and mini-batches). Mini-Batches
  links in. The next link targets the planned lesson, as the author recorded.
- **Item 16.** Real Edge profiles (32 px at 390/768/1280, 16 px at 1280), direct load. Checks
  run:
  - the copied tools `rule4.cjs` (R2/R3/R3box/R4 = 0 at all widths and across lab sweeps) and
    `cross.cjs` (0 scrollers, 0 crossings at 390/32, 768/32 and 1280/16);
  - my own `sweep.cjs`, which drives every combination of the lab buttons: 28 + 20 + 4 states
    at each of four layouts, with the cross.cjs stroke/label scan in each state.

  Results:
  - 0 label crossings, 0 labels outside their SVG, 0 label overlaps;
  - page overflow 0, no console errors, no `undefined`, `null`, `NaN` or `Infinity` in any
    readout (NaN appears only in explanatory prose);
  - smallest SVG label at 390/32: figures 12.43 px (pad grid, shift), labs 12.57 px;
  - no bare `monospace` (named stacks in `lm-batches.css`); CSS braces balanced (25/25);
  - `find-jsx-comma-text.mjs` on the three JSX files: no findings; no JSX line-break run-ons;
  - largest control-to-drawing/readout/key gap: 807 px at 390/32 (packing lab, under 844),
    460 at 768/32, 110 at 1280/16.

  Screenshots of every figure and table, and of the extreme and representative lab states,
  were looked at:
  - 390/32: left padding with empty rows, query 6 with no slot, stream versus separate,
    boundary query 3, all four loss rules;
  - 1280/16: tables styled and figures laid out.
- **Process words.** The learner text, labs and bundle files contain no process words.
  "fixtures" (minor 7) and "new pipeline" are used in their plain meanings.

Evidence: scratch folder `closure/lmb/`:
- `run/` (reruns);
- `r4/results.jsonl`;
- `sw/sweep.json`;
- `sw/shots/` and `sw/clean/` (screenshots);
- `sw/text-390-32.txt`;
- `tools/sweep.cjs` and `tools/shots.cjs`.

The full path is in the closure reply.

## Corrections

Closure round 1, 17 December 2026.

### Blocking

1. Diagnosis table, row "Left padding with default positions": now says "Learned absolute positions shift, so results depend on batch partners (rotary: only rounding changes)", in line with section 5.
2. Diagnosis table, row "Padding slots in the denominator": now says "batches with more padding count less", which matches the batch-count rule the lesson teaches.

### Minor

- Added `nowrap` to the key ranges in both lab readouts, to "GPT-2" in the packing readout, and to the `1 1 1 0` mask string in the conventions panel and its caption. The `.lmb-nowrap` rule is now lesson-wide.
- Section 6 no longer says the boolean sdpa mask "reproduces each document's losses". It now says document B, the document that block 5 compares. No rerun was needed and the shown output is unchanged.
- Practice 6 skeleton: added the counted `positions`. The call now matches `TinyCausalLM.forward(input_ids, position_ids, allowed, blocked_value)`. Test 2 now names a padding slot: `ids[0, 4]` in the right-padded copy, `ids[0, 0]` in a left-padded copy.
- Removed the unused `NLL.streamCross` from `lm-batches-model.js`.
- Section 7 now cites the slot changes: a net drop of 3.53 nats, of which the `␣dear` and `!` slots drop 0.93 and 1.71 nats, while other slots rise or fall. The old "mostly because" wording is gone, because one other slot drops 1.80.

### Verification

- Rebuilt `dist-new-lmbatch` and served it on port 7241. Ran the same Playwright sweep with a real 16 px and 32 px font at 390, 768 and 1280 px. Results:
  - page overflow 0, no issues;
  - smallest drawing label 12.4 px;
  - all 52 lab states clean;
  - no console errors;
  - control gaps unchanged.
- Leak check: no hits.
- `npm run check:content` passed. `find-jsx-comma-text` is clean.
- Server stopped, port free, dist deleted. `ledger-row-proposal.json` hashes were regenerated afterwards.

## Closure recheck (round 2)

17 December 2026. Independent closure reviewer. Server http://localhost:4795 serving `dist-review261` (build started 02:42:13). Topic sources are all older than the build: the newest is `lm-batches-masks.jsx` at 02:32:38. The programme files are unchanged since round 1. All 13 raw-byte SHA-256 hashes in `ledger-row-proposal.json` were recomputed and all match.

**Verdict: ACCEPT.**

Listed items, each verified in source and in the rendered text of the new build:

- Blocking 1 is closed. The diagnosis row now reads "Learned absolute positions shift, so results depend on batch partners (rotary: only rounding changes)". This agrees with section 5.
- Blocking 2 is closed. The row now reads "batches with more padding count less". This is correct for the global count.
- The `nowrap` minor is closed. The key ranges in both readouts, "GPT-2" and `1 1 1 0` (key and caption) are now wrapped. The split detector found 0 breaks in all 52 states at 390/32, 768/32, 1280/16 and 1280/32, compared with 10 + 1 in round 1. Nothing overflows: page overflow is 0, and rule4 reports 0 R3/R3box.
- Section 6 now says "reproduces document B's losses exactly", which matches block 5.
- Practice 6 skeleton: the call is now `model(ids, positions, allowed(mask), finfo.min)`, and Test 2 names `ids[0, 0]` for a left-padded copy. I executed the skeleton with `TinyCausalLM` copied from `batch_tests.py`. It returns logits of shape (2, 5, 50257) and a finite mean loss of 11.0238. The call matches the model's signature.
- `NLL.streamCross` has been removed and nothing references it.
- Section 7 now cites a net drop of 3.53, with the ␣dear and ! slots dropping 0.93 and 1.71. These match the stdout slot values: 4.7762→3.8434 and 3.1900→1.4837. The sum goes from 33.9947 to 30.4614.

Regression checks:

- `rule4.cjs` reports R2/R3/R3box/R4 = 0 at every width and across its lab sweeps.
- The full `sweep.cjs` covered 28 + 20 + 4 states at four layouts:
  - 0 stroke/label crossings, 0 labels outside their drawing, 0 overlaps;
  - no console errors, and no undefined/null/NaN/Infinity in any readout;
  - smallest label at 390/32 is 12.43 px in figures and 12.57 px in labs;
  - the largest control gap is still 807 px at 390/32, against the 844 px limit.
- The changed packing lab and the conventions figure were looked at in screenshots at 390/32.
- `find-jsx-comma-text` on the topic's JSX files: clean. CSS braces are balanced (25/25).
- Practice-answer strings were re-searched in the rendered body: no hits.

Remaining minor, which does not block: `src/learn/data/topics/hybrid-search.jsx:586` still calls this lesson "a planned lesson". This was round-1 minor 4 and is not addressed in the Corrections.

Evidence is in the scratch folder `closure/lmb/`:
- `r4b/results.jsonl`
- `sw2/sweep.json`
- `sw2/clean/`
- `sw2/text-390-32.txt`
