# Temporal & Dynamic Graph Networks (TGN, TGAT): review record

## Author record

New lesson, revision 1, full mode, written 17 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** Every outcome, sequence step, misconception, the visual brief and the review focus of
the blueprint (`generativeGraphBlueprints` in `src/learn/data/curriculum/generative-graph-expansion.js`)
are taught; the mapping, research record, coverage decisions, claim ledger and recorded departures
are in [research.md](research.md). Ranking and MRR are linked to the link-prediction lesson
(`#3-rank-every-candidate-then-filter-the-known-answers`), not retaught; GRU and GAT are linked to
their prerequisite lessons. The drawing primitives are a copy of the link-prediction lesson's
(`TgShared.jsx`, `tg-reader.css`), with the same split colours and mark shapes.

**Route and reading order.** Shared opening (summary, prerequisites, exploration, first-pass
route), then nine numbered sections and the shared ending:

1. A graph that keeps arriving: StreamFigure (twelve edits on an editor × hour timeline, and the
   same log as a static multigraph with one line per edit), event tuple, CTDG vs DTDG, the task.
2. A prediction may read only the past: chronological split, SplitLab (chronological vs shuffled
   split, which events a score reads, EdgeBank evidence from the future), streaming setting,
   `make_edit_stream.py`, `temporal_common.py`, `split_leak.py` with verbatim output and
   interpretation (pair count 0.187 → 0.401 under the shuffle; full-log popularity leak), a check question.
3. Memory: MemoryUpdateFigure (Ana's GRU update at event 3 with every number), TGN equations 1 and 4,
   MemoryLab (timeline linked to the node-memory table; step 0–12; which events each memory
   carries, directly or relayed), staleness.
4. Encode how long ago, not when: TimeCodeFigure (two cosines and the time score), φ(Δt), link to
   positional encodings, Bochner derivation (deeper).
5. Temporal attention (TGAT layer): score with a memory part and a time part, AttentionLab (query
   hour, window; later edits excluded), vector equations, TGN as a family (TGAT, Jodie), one layer
   with memory vs two without.
6. Batches must not read ahead: the gradient problem, PipelineFigure (raw-message store order,
   after TGN figure 2), BatchLab (batch size, predicted event; missed same-batch events, dropped
   messages, memory seen vs event by event), `memory_trace.py` with verbatim output, PyG vs paper
   within-batch neighbour choice.
7. Train and choose honest negatives: `tgn_lite.py` (TGN with GRU memory, last aggregator,
   raw-message store, one temporal attention layer; memory-only and attention-only variants; three
   seeds), random / historical / all negatives, EdgeBank, verbatim output, ResultsFigure,
   NegativesLab (saved scores for 428 test edits), BatchSizeFigure (same weights, prediction batch
   1–1000), the leak experiment (0.693 with the leak, 0.351 honestly), a check question.
8. Deeper: PyG route (`pyg_bridge.py`, not run, labelled), TGN-paper protocol vs TGB protocol
   with published numbers and surprise index, new nodes / deletions / snapshot models, TGNv2,
   applications.
9. Practice: eight tasks with hints and solutions (five core, three deeper; one code task with a
   run-checked solution).

**Programmes.** `public/learn-code/temporal-graph-networks/`: README.md, data-provenance.md,
make_edit_stream.py, edit-stream.csv (generated, described as made up), temporal_common.py,
split_leak.py, memory_trace.py, tgn_lite.py, pyg_bridge.py, and the saved outputs
tgn-results.json and test-scores.json. All shown outputs are verbatim stdout of runs here (Python
3.12.8, NumPy 2.4.4, PyTorch 2.6.0, CPU). `tgn_lite.py` was made fully seeded after a first run
showed that the first model's initial weights were drawn before seeding; it was then run twice and
both runs printed identical text apart from the elapsed time (which the page says varies); the
generator rewrote a byte-identical CSV. PyG is not installed, so `pyg_bridge.py` was not run and the
page says so. Nothing was installed or downloaded; no caches are left under `public/`.

**Numbers in prose and labs.** The JavaScript model (`src/learn/data/temporal-graph-models.js`) was
checked against `memory_trace.py` for all twelve updates, all six batch sizes (missed events,
dropped messages, end memories) and both attention reads (`scratchpad/temporal/tools/check-model.mjs`,
`check-batch.mjs`). Prose values for event 10 under batches of 3 and 4 were taken from that check.
The negatives lab's MRR over all test edits agrees with the programme for the seed-1
memory-and-attention model and EdgeBank; for attention only it differs by 0.001 because the saved
scores are rounded to three decimals (stated on the page; `check-neg.mjs`). Test edit 41's ranks
(EdgeBank 3.5 historical, 1 random; memory + attention 2 historical) were computed the same way.

**Wiring.** Manifest entry added in `src/learn/data/lesson-manifest.json`
(`temporal-dynamic-graph-networks-tgn-tgat` → `./topics/temporal-graph-networks.jsx`), after the
link-prediction entry. The blueprint stays in `generative-graph-expansion.js`; no blueprint file
was needed. Generated navigation is rebuilt by the build. No shared component or CSS was edited.

### Checks run

On the final build (`dist-new-temporal`, port 7245) with Edge persistent profiles at a real 16 px
or 32 px default font. Scripts and logs: session scratch folder `scratchpad/temporal/`
(`tools/*.cjs`, `tools/*.mjs`, `ts-*.txt`, `final-*.txt`, `final-cd*.json`, `shots/f-*.png`).

- Page overflow: none at 390/32, 768/32, 1280/16 and 390/16 (document width = window width); no
  console or page errors in any run.
- Rendered text (`textscan.cjs`, four configurations): no raw TeX outside code listings, no
  `undefined`/`NaN`/`Infinity`/`null`, no scrolling math display (three displays were rebroken
  into aligned lines after the first scan), no clipped text, no mid-word breaks; the only breaks
  inside words are after hyphens of ordinary compounds. Ranges use word joiners around en dashes;
  `tgbl‑wiki`/`tgbl‑review` use non-breaking hyphens; inline code of up to 20 characters is kept on
  one line, longer identifiers break only at FileName's points. The process-word scan finds only
  "historical", the subject term (historical negatives). No `<select>` is used.
- `node scripts/find-jsx-comma-text.mjs` on every changed .jsx file: clean; no JSX line-break run-ons;
  no control bytes.
- Practice leak check: every practice answer and distinctive setup word (bike, rental, Harbour,
  Mill, Ivy, Lee, Ola, Pim, Rus, song, listener, payment network, 0.123, 0.522, 0.398, 0.403, 2.911,
  1.339, 0.935, 0.993, 8.4, 11.2 …) searched in the rendered body without the practice section, at
  four configurations: no hits. Against all 1,923 distinct numbers the labs can print at their own
  rounding (`lab-strings.mjs`), only incidental values coincide (reciprocal ranks 0.25 and 0.333,
  two-decimal scores, and some three-decimal memories or attention weights of the twelve-edit
  example equal to intermediate values of practice 2); no lab can reach any practice setup, because
  the labs' events, weights and saved scores are fixed and differ from every practice. Practices 2,
  4 and 5 and one body check question were changed during authoring to move away from lab readouts
  and a worked example (EdgeBank's six-way tie). Raw data files contain some of the same digits as
  data values only.
- Practice 7 solution: run (split 6/2/2, quantiles 8.4 and 11.2; the assertion passes, and fails
  when the record line is moved below the updates).
- Drawing labels (`minfont.cjs`, final build): smallest label 14.8 px at 390/32 and 28.8 px at
  768/32 and 1280/32 in all 11 figures and labs; none below 12 px.
- Lab sweeps (`planesweep.cjs`, every choice combination × every slider step with the other
  sliders at default, minimum and maximum; the 428-step test-event slider sampled every sixth value
  plus both ends; 2,584 states per width): 0 issues at 390/32 and 768/32 (no text outside its
  drawing, no label overlap, no stroke or small mark through a label, no literal, no console error).
  Earlier rounds found and fixed: the "now" line through event numbers (now broken around nearby
  events), row lines visible through faded dots (faded marks are now opaque mixed colours and row
  lines leave gaps at dots), the attention query label running out of the drawing and gap labels
  overlapping (query label moved below the axis and clamped by its length; gaps shown without
  units), batch-box borders through event numbers (boxes are now fill only), and stacked labels in
  the batch bars and memory table header at 768/32 (spacing increased).
- Label–stroke check (`labelcheck.cjs`, all page SVGs plus every lab driven through its controls):
  0 issues at 390/32 and 768/32 on the final build.
- Control distance (`ctrldiffg.cjs`, every control operated, every drawing's markup diffed): 28
  controls, 0 over one screen at 390/32, 768/32 and 1280/32; largest gap 719 px at 390 (batch lab's
  event slider), 472 at 768, 420 at 1280. The negatives lab's key was removed (its rows are labelled
  in the drawing) and its choice labels shortened after the first run put its model buttons at
  998 px. Four controls change no drawing: three already-selected default buttons, and the window
  slider moved to 4 at query hour 12, where Ana has only 3 earlier edits (a correct null case).
- Screenshots (`shots.cjs`; every figure and lab at 1280/16, 390/32, 768/32 and 390/16, plus
  informative states looked at during fixing: SplitLab shuffled event 7, MemoryLab at 3 and 12
  events, AttentionLab at hours 1, 13.5 and 18, BatchLab sizes 1, 3, 4 and 12, NegativesLab
  event 41 under each protocol): `scratchpad/temporal/shots/`.
- `npm run check:content`: passed.

### Open items for the reviewer

- `pyg_bridge.py` is unrun (PyG absent); written from the PyG documentation, example and source.
- The data are generated, not a published dataset (recorded in research.md and on the page); a
  real temporal benchmark would need a download.
- On the generated log the memory-only, attention-only and combined variants overlap within the
  seed spread; the page says so rather than claiming the paper's ablation.
- The page-identity hues (`pageHue`) and model marks are lesson-local encodings; the Deep Learning
  visual vocabulary has no entry for them. The split colours follow the link-prediction lesson.
- Not done: a screen-reader pass and an observed beginner walkthrough.

## Closure (round 1, 17 December 2026)

Independent closure reviewer; I did not write the lesson. Server http://localhost:4795 (`dist-review267`,
build started 08:18:42). Every topic source is older than the build (newest: TgFigures.jsx 08:06:38,
manifest 08:13:25). Evidence: session scratch `scratchpad/closure/tgn/` (`run/`, `tools/`, `sweep/`,
`rule4/`, `text-*.txt`).

**Verdict: not accepted; one material item, minors below.**

### Material

1. **TGB protocol for the cited tgbl-wiki number** (section 8, "Benchmarks and their protocols"). The page
   says TGB uses "MRR against many negatives, half historical and half random where enough historical ones
   exist" and then gives tgbl-wiki and tgbl-review results "under it". Checked against TGB arXiv v2 (the PDF I
   fetched is byte-identical to the author's copy): Table 2a is "with all negative edges per each positive edge"
   (tgbl-wiki ranks against every possible destination); only Table 2b, tgbl-review, uses 100 sampled
   negatives, half historical and half random. The 0.571 and 0.025 are EdgeBank_tw (EdgeBank_∞: 0.495, 0.0229).
   The blueprint's review focus is exactly "match negative-sampling protocols to the benchmark being cited",
   and the same paragraph ends "comparable only under the same negatives". Required fix: one or two sentences
   that say tgbl-wiki is ranked against all destinations and tgbl-review against 100 negatives (half historical,
   half random), and name EdgeBank's time-window variant. Update the claim-ledger row to match.

### Verified (no finding)

- **Programmes, rerun offline here** (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 on CPU, offline env
  vars set, nothing downloaded). `make_edit_stream.py`, `split_leak.py` and `memory_trace.py`: stdout identical
  to the shown blocks; the CSV is rewritten byte-identically. `tgn_lite.py` (one run, 153 s): stdout identical to
  the shown block apart from the elapsed time, and both `tgn-results.json` and `test-scores.json` are
  byte-identical to the published files, so it is seeded and reproducible. `pyg_bridge.py`: PyG is absent here
  (`ModuleNotFoundError`), the page shows no output for it and says so; nothing is invented.
- **Temporal leakage in the code and labs.** `tgn_lite.py`: each batch is predicted from memory with only
  earlier batches' raw messages applied; raw messages and neighbour lists take the batch only after
  prediction; batches never straddle splits; `replay` is under `no_grad`, so test events update memory but no
  weights; validation MRR is saved but not used to choose anything; EdgeBank reads only lower-indexed events.
  The leak path is the labelled `leak=True` branch only. `pyg_bridge.py` follows PyG's order (`update_state`
  and `insert` after scoring; `memory.eval()` flushes the store). Labs: `readSet` (chronological) reads only
  `t < t_k`; `attend` reads edits and memories strictly before the query; BatchLab predicts from memory left by
  earlier batches and carries only the last message's event. No lab or programme lets a future event into
  memory or a neighbourhood outside the labelled leak demonstrations.
- **Content against the papers.** TGN eq. 1/4 message and GRU update, identity message in experiments,
  last/mean aggregators, raw-message store order (§3.2, figure 2), batch 200, the zero-memory extreme,
  98.46 vs 95.34 AP (Table 2), "nearly 4% higher precision" (§5.2), most-recent sampling (A.4.1), Jodie's
  `(1 + Δt w) ∘ s`; TGAT's Bochner derivation, cosine form, gaps fed directly, attention over `t_j < t` with
  `φ(0)` in the query; TGB surprise indices 0.108/0.987 (Table 2 captions), TGN 0.396/0.349, historical
  negatives as `E_t \ E_train`; PyG `TemporalDataLoader` (no shuffle, uniform `randint` negatives, no
  collision check, fetched source) and `TGNMemory` training/eval behaviour.
- **Prose numbers recomputed**: the twelve-edit trace, the event-3 GRU gates, the time scores 1.563/0.677/0.187
  and the monotone fall on 0–20 h, attention weights and read 0.709, batch-4 values (Glacier −0.035, Cai 0.289),
  batch-3 Glacier −0.027, 6/6 and 27/17 missed/dropped, the shuffled-split facts for events 5 and 7, all §2 and §7
  comparisons, the batch-size and leak paragraphs, and NegativesLab MRRs (0.437/0.734/0.671; attention only
  0.435/0.667 vs programme 0.436/0.668, the stated rounding difference) and test edit 41 (3.5, 1, 2).
- **Practice**: all eight solutions read; 1–5 recomputed (P2 0.765/0.522/0.398/0.403 → 0.123; "up to about 31
  hours" = 10π; P3 5 and 5; P4 2.911/1.339/0.935; P5 ranks 2, 4, 1, 3), P7 solution run: split 6/2/2,
  quantiles 8.4/11.2, assertion passes, and fails when the record line is moved below the updates.
- **Leaks**: rendered body without the practice section plus all SVG text, at 1280/16: no practice setup word or
  answer (only "8.4" inside "98.46"). Twelve-edit labs over every state print 286 distinct values; the only
  practice-number coincidences are two attention weights (0.123 at hour 15.5/window 3, 0.522 at 17.5/4),
  unrelated to the practice setup. Saved test scores cover most three-decimal values by density; not a leak.
- **Item 16, tools copied to `scratchpad/closure/tgn/tools/`, real Edge profiles (32 px and 16 px)**:
  `labcross-real.cjs` and `cross.cjs` at 390/32, 768/32, 1280/16 and 1280/32: 0 issues. `rule4.cjs`: R2, R3,
  R3box, R4 all 0. My own exhaustive sweep (`full.cjs`): every choice combination × every slider step (others at
  default, min and max; the 428-step test-event slider at every value for the default combination at 390/32,
  every 3rd value plus ends otherwise): 1,895 states at 390/32 and 1,611 at each of 768/32, 1280/16, 1280/32;
  0 crossings of labels by lines, markers or fills, 0 labels outside a drawing, 0 overlaps, 0 literals, 0
  console errors. Smallest drawing label 14.8 px at 390/32, 28.8 px at 768/32 and 1280/32, 14.4 px at 1280/16.
  No page overflow on direct load or after mounting at any configuration. Labels are tied to their marks (event
  numbers above their dots, gap under its dot, weight above its bar, values at their bar rows).
- **Control gaps** (every choice button and slider operated, gap to the nearest edge of the drawing and the
  readout): largest 719 px at 390 (BatchLab event slider), 472 at 768, 420 at 1280/32, 151 at 1280/16; all
  under one viewport.
- **Looked at** every figure and lab default at 390/32, 768/32 and 1280/16, plus extremes (attention at hours 1,
  13.5 and 18 with windows 1 and 5, batch 12 event 12 and batch 1 event 1, memory 12 Volcano, shuffled event 7,
  negatives memory + attention against all 19). Element screenshots of tall labs show the sticky header; that is
  a capture artefact, not a page defect.
- **Text**: no raw TeX, no literals; `find-jsx-comma-text.mjs` clean; CSS braces balanced (35/35); no
  JSX line-break run-ons; process words only the subject term "historical" and plain "recorded memory" in P7.
- **Data labelled**: the twelve-edit weights and the 2,856-edit log are called made up on the page, in the README
  and in `data-provenance.md`.
- **Results honesty**: the overlap of variants is stated with the numbers, the paper's ablation is not claimed,
  and the batch-size paragraph reports the mixed small-batch result.
- **Wiring**: manifest entry present; generated navigation lists the topic (deep-learning-fundamentals, order
  127, between link prediction and graph generative models); the link-prediction lesson links forward to it;
  all cross-lesson anchors used exist.
- **Three labs instead of one**: justified. The skill asks for as many distinct labs as materially help and for
  few controls directly under the drawing they change; each lab answers one question where it arises, and
  MemoryLab still keeps the blueprint's timeline linked to the node-memory table.
- **Ledger hashes**: all 17 raw-byte SHA-256 values in `ledger-row-proposal.json` match the files.

### Minor (fix or record)

1. Section 7 "The three variants overlap": against all 19 pages the memory + attention range (0.437–0.457) sits
   just above attention only (best 0.436); the overlap is real for random and historical negatives. Say so, e.g.
   "differ by less than the seed spread; against all 19 pages they only touch".
2. Section 8: `TemporalDataLoader` "refuses to shuffle" → it ignores a `shuffle` argument and always iterates in
   order (source pops the keyword, no error).
3. AttentionLab key "later than the query" also marks an edit at exactly the query hour (hour-1 query); use
   "at or after the query hour".
4. ResultsFigure: no axis title (test MRR), and at 390 px the three seed marks of a model fuse, so the seed spread
   the prose relies on is hard to see. Add a "test MRR" axis title; consider a little vertical jitter per seed.
5. `split_leak.py` docstring says "two counting rules"; the programme has three.
6. Comet (#83b4e8) and Glacier (#9fb0c4) dots are close blues; the letters carry the identity, so this is cosmetic.
7. MRR is a working prerequisite (LessonIntro) but the link-prediction lesson is not in the navigation
   prerequisites; the page links it at first use, so record rather than fix if the blueprint is to stay as is.
8. Not done by anyone: a screen-reader pass and an observed beginner walkthrough (as the author records).

## Corrections

Closure round 1 (author, 17 December 2026).

- **Blocking: TGB negatives (section 8).** The paragraph now says that tgbl‑wiki ranks each true edge against all possible destinations (TGB Table 2a) and tgbl‑review against 100 sampled negatives, half historical and half random where enough historical ones exist (Table 2b). It names both EdgeBank variants: EdgeBank<sub>tw</sub> 0.571 and EdgeBank<sub>∞</sub> 0.495 on tgbl‑wiki; EdgeBank<sub>tw</sub> 0.025 and EdgeBank<sub>∞</sub> 0.023 on tgbl‑review. The claim-ledger row in research.md was corrected and marked as corrected.
- **Minor 1 (section 7).** Reworded: the variants overlap against random and historical negatives. Against all 19 pages, memory + attention (0.437–0.457) is highest in every seed, and the best single-part runs (0.429, 0.436) come just below its lowest.
- **Minor 2.** `TemporalDataLoader` now "silently ignores a `shuffle` argument" (it drops it and passes `shuffle=False`).
- **Minor 3.** AttentionLab key entry changed to "at or after the query hour".
- **Minor 4.** ResultsFigure has a "test MRR" axis title. The three seed marks of each model are offset vertically by 5 units, and each model gets a 16-unit band, so they stay separate at 390/32 (screenshot `shots/r2-390-font32-8-tg-results.png`).
- **Minor 5.** The `split_leak.py` docstring now says three counting rules. Rerun: stdout byte-identical to the shown output.
- **Minor 6.** Glacier's hue changed from slate `#9fb0c4` to lilac `#d9b3da`, so it is distinct from Comet's blue. It is not used for violet computed marks.
- **Minor 7.** research.md records ranking with MRR as a working prerequisite, taught in link-prediction section 3. Catalogue and navigation are unchanged.

Rechecks on the rebuilt `dist-new-temporal` (port 7245), with real 16 px and 32 px default fonts:
- Text scans at 390/32, 768/32, 1280/16 and 390/16: no raw TeX outside code, no literals, no scrolling maths, no clipped text, no overflow, no practice leaks. The only process word is "historical", the subject term.
- Lab sweeps at 390/32 and 768/32: 0 issues in 2,584 states each.
- Label–stroke checks at 390/32, 768/32 and 1280/32: 0 issues.
- Control distance: 28 controls, 0 over one screen; largest gap 719, 472 and 420 px at 390, 768 and 1280.
- Smallest label 14.8 px at 390/32.
- Screenshots of every figure and lab at 1280/16, 390/32, 768/32 and 390/16; no console errors.
- Lab-state leak check: unchanged, with only the incidental numeric coincidences already recorded.
- `find-jsx-comma-text`: clean.
- `npm run check:content`: passed.

ledger-row-proposal.json regenerated, with new hashes and completedAt.

## Closure recheck (round 2, 17 December 2026)

Recheck scope only: the round-1 items and regressions from the corrections. Server http://localhost:4796
(`dist-review270`, build started 09:05:54); every topic source is older (newest 08:48:57). Evidence:
`scratchpad/closure/tgn/run2/`, `sweep2/`, `tools/full2.cjs`, `text2.cjs`, `shots2.cjs`.

**Verdict: not accepted. The material item is closed, but correction 4 caused one regression.**

### Round-1 items

- **Material (TGB protocol): closed.** Section 8 now gives tgbl-wiki ranked against all destinations
  (Table 2a: TGN 0.396, EdgeBank_tw 0.571, EdgeBank_∞ 0.495) and tgbl-review against 100 sampled negatives,
  half historical and half random (Table 2b: TGN 0.349, EdgeBank_tw 0.0253 → 0.025, EdgeBank_∞ 0.0229 → 0.023).
  Each number matches the TGB v2 text, and the surprise indices 0.108 and 0.987 are unchanged and correct. The
  research.md ledger row is corrected.
- **Minor 1: closed.** Checked against `tgn-results.json`. The variants overlap for random negatives
  (m+a 0.734–0.746, attention only up to 0.746) and for historical negatives (m+a 0.6415–0.677, attention only
  up to 0.668). Against all 19 pages, m+a is highest in every seed: its lowest is 0.4371, and the best runs of
  the other two are 0.4291 and 0.4356.
- **Minor 2: closed** ("silently ignores a `shuffle` argument", which matches the source).
- **Minor 3: closed** (key "at or after the query hour", seen at 1280/16).
- **Minor 4: axis title and seed offsets added, but see the regression below.**
- **Minor 5: closed.** The docstring says three rules, and the `split_leak.py` rerun stdout is byte-identical
  to the shown block.
- **Minor 6: done** (Glacier `#d9b3da`). See minor A.
- **Minor 7: recorded** in research.md.

### Regression checks

- Sweep (`full2.cjs`, every choice combination × every slider step, the same as round 1): 1,895 states at 390/32
  and 1,611 at each of 768/32 and 1280/16. Results:
  - 0 crossings, labels outside a drawing, overlaps, literals or console errors;
  - the page-wide static scan is clean, with no overflow on direct load;
  - smallest label 14.8 / 28.8 / 14.4 px;
  - largest control gap 719 / 472 / 151 px.
- Rendered text at 1280/16: no practice words or answers (the only "8.4" is inside 98.46), no raw TeX and no
  literals. The labs' numbers are unchanged (models.js and the saved JSON have the same hashes), so the
  round-1 lab-state leak result still holds.
- Ledger: all 17 SHA-256 values in the regenerated `ledger-row-proposal.json` match.

### Blocking (regression)

1. **ResultsFigure: the protocol rows now run into each other** (`TgFigures.jsx`, `ResultsFigure`; seen at
   390/32 and 768/32 in `sweep2/fig8-*.png`). Each protocol row is 64 units apart, but its marks span from
   y − 5 (EdgeBank) to y + 53 (the third attention-only seed). That leaves 6 units between one row's last
   triangle and the next row's EdgeBank diamond, while marks inside a row are 11–16 units apart. So each
   EdgeBank diamond now sits nearer the previous protocol's marks than its own. Against random negatives the
   0.508 diamond reads as a second "all 19" EdgeBank mark, and the 0.286 historical diamond reads as part of the
   random row. That blurs the comparison the figure exists for (EdgeBank 0.508 → 0.286). In round 1 the rows were
   clearly separate.
   **Required fix:** separate the protocol bands clearly, for example a row pitch of at least the band height
   plus about 20 units, or a faint separator rule between protocols. Each protocol label must sit visibly with
   its own marks at 390/32, 768/32 and 1280/16.

### Minor

A. Glacier's lilac (`#d9b3da`) is close to the violet used for computed marks (`#c7a5ee`, the carried-event
   rings, table squares and attention bars). Roles stay apart by shape (fill vs ring or bar), so this is
   cosmetic. A hue further from violet and pink would separate identity from role better.
B. Section 8 now shows that the two datasets use different negatives, yet still says "The difference is the
   surprise index". TGB offers this as "one explanation". Soften it to "TGB attributes much of the difference
   to ...", which also fits the paragraph's closing sentence.

Closure recheck round 2 (author, 17 December 2026).

- **Blocking: ResultsFigure protocol grouping.** The row pitch is now 84 units, up from 64. Each row's marks span 64 units including mark size, so 20 units separate one protocol's group from the next. A faint dashed rule is drawn in each gap, and each row label is centred on its own group. In the screenshots `shots/r3-{1280-font16,390-font32,768-font32}-8-tg-results.png`, every EdgeBank diamond and row label sits visibly within its own protocol.
- **Minor: Glacier hue.** Changed from lilac `#d9b3da` (too close to the computed violet `#c7a5ee`) to warm grey `#b5aca0`. It stays distinct from Comet's blue, Delta's cream and Volcano's terracotta (`shots/r3-*-0-tg-stream.png`).
- **Minor: section 8.** The sentence now reads: the negatives differ between the two, and one explanation TGB offers for the reversal is the surprise index.

Rechecks on the rebuilt site:
- Screenshots of every figure and lab at 1280/16, 390/32 and 768/32: no overflow, no console errors.
- Lab sweeps at 390/32 and 768/32: 0 issues (2,584 states each).
- Label–stroke checks at 390, 768 and 1280: 0 issues.
- Text scans at 390/32 and 1280/16: clean.
- Smallest label: 14.8 px at 390/32.
- `npm run check:content`: passed.

ledger-row-proposal.json regenerated, with new hashes and completedAt.

## Closure recheck (round 3, 17 December 2026)

Recheck scope: the round-2 regression and its two minors. Server http://localhost:4796 (`dist-review272`,
build started 09:31:10); changed sources are older (TgFigures.jsx, TgShared.jsx and the topic file, all
09:19:22). Evidence: `scratchpad/closure/tgn/sweep3/` (`rf-Test-*.png`, `rf-Uppe-*.png`, `x-*.png`,
`y-all*.png`), `tools/cross3.out`, `tools/lc3.out`.

**Verdict: ACCEPT.**

- **ResultsFigure regression: closed.** Rows are now 84 units apart. Each group spans y − 5 to y + 53, so
  26 units separate one group's last triangle from the next group's diamond. The dashed rule sits at y + 65,
  mid-gap, and each label is centred on its group. Looked at 390/32, 768/32 and 1280/16: every EdgeBank diamond
  (0.20, 0.51, 0.29) sits inside its own protocol's band, above its own seed marks and below the rule. The axis
  title, ticks and gridlines are intact, and nothing is clipped. (In the 768 shot the sticky site header covers
  the top edge; that is a capture artefact.)
- **Glacier colour (`#b5aca0`, warm grey).** It is distinct from Comet blue, Delta cream, Volcano terracotta,
  the violet computed marks and the pink test ring. It is lighter than the training-ring grey and much lighter
  than faded "not read" dots, so the states stay readable (StreamFigure 390/32; SplitLab shuffled event 7 and
  the lab states at 390/32 and 1280/16). No finding.
- **Section 8 wording: closed.** It now reads "The negatives differ between the two, and one explanation TGB
  offers for the reversal is the surprise index". That matches TGB's "One explanation …".
- **Item 16 scans** (copied tools, real 32 px and 16 px profiles): `cross.cjs` at 390/32, 768/32, 1280/16 and
  1280/32 found 0 scrollers and 0 crossings. `labcross-real.cjs` at the same four configurations found 0 issues.
  The colour change moves no geometry, so the round-2 exhaustive lab sweep still applies.
- **Hashes:** all 17 SHA-256 values in `ledger-row-proposal.json` match the files.

No blocking or new minor items. The open round-1 minors were closed or recorded in rounds 2–3. Still not done
by anyone: a screen-reader pass and an observed beginner walkthrough.
