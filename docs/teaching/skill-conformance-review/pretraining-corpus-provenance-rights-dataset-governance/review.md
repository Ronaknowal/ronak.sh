# Pretraining Corpus Provenance, Rights & Dataset Governance — review record

## Author record

Revision 1, first written and implemented 17 December 2026 (full mode, new lesson from the
planned blueprint in `src/learn/data/curriculum/cross-domain-expansion.js`). Research record
and claim ledger: [research.md](research.md).

### Scope

A 25-record corpus from seven sources (five Alice paragraphs from the local Project Gutenberg
file, docstrings of four installed packages with their licence metadata and files, and an
invented forum, fan page and quiz) is followed through: capture-time provenance records;
declared terms copied from each source's own text or metadata, kept apart from
fetchability (RFC 9309) and turned into decisions by a written example policy; lineage
through normalisation, contact-detail redaction, exact dedup, chunking and sharding; three
removal requests (author, source, quiz item) traced by identifier, dedup lineage and an
8-gram content scan; versioned manifests with parent hashes; word n-gram benchmark overlap
(GPT-3 convention) at chunk and record level; pattern redaction and its misses; the
Hugging Face `datasets` + dataset-card route; a datasheet-style documentation map and a
failure/diagnosis table.

Legal boundary: stated once in section 1 and in the programme folder's data-provenance.md.
No sentence states that a use is legal or illegal or interprets a licence's effect;
licence texts are quoted only as their own words (short quotes) and recorded as evidence.

Linked rather than repeated: Scientific File Formats section 7 (hashes, manifests,
publication), Data Curation & Deduplication section 8 (keep rules). Next lesson (Train,
Evaluate & Document a Small Language Model) is linked as planned.

### Files

- Topic entry: `src/learn/data/topics/corpus-provenance.jsx`; manifest entry added after the
  LM-batches lesson.
- Drawings: `src/learn/components/lesson-labs/CorpusProvenanceDrawings.jsx` (provenance chain
  of two equal-hash records, terms gate for seven sources, word-cell trace of post f02,
  manifest v1 → v2 shard composition with parent link, chunk boundary).
- Labs: `src/learn/components/lesson-labs/CorpusProvenanceLabs.jsx` (removal lineage: request ×
  keep rule, 6 states; overlap matrix: n 3–13 × unit × item, 132 states), styles
  `corpus-provenance.css`, model `src/learn/data/corpus-provenance-model.js` mirroring the
  Python programmes, data `src/learn/data/corpus-provenance-data.js` generated from the
  programme outputs.
- Programmes: `public/learn-code/corpus-provenance/` — `capture_sources.py`,
  `provenance_common.py`, `corpus_pipeline.py`, `remove_and_verify.py`,
  `contamination_check.py` (standard library), `hf_bridge.py` (datasets 4.8.4,
  huggingface_hub 1.11.0, offline); inputs (`raw-records.jsonl`, `source-inventory.json`,
  `created/`, `policy.json`, `removal-requests.json`, `notices/`), outputs under `build/`, verbatim
  `*.stdout.txt`, README and data-provenance.

### Checks run by the author

Evidence folder (session scratch, named in the hand-off report): `provenance/` with
`r16.json`, `r32.json`, `labelcheck-*.json`, `leak.json`, `shots/`.

- Programmes run locally (Python 3.12.8, offline). Shown outputs are saved stdout, unedited.
  The keep-latest build and removal were run as separate commands, as the lesson says.
- JS model vs Python: node probe reproduces all 6 removal states (matched, survivors,
  content-only chunks, shard counts, remaining) and the overlap flags at n = 13, 8, 5, 3 for
  chunks and records.
- Own production build `dist-new-provenance`, port 7243. Playwright + Edge persistent profiles
  with real 16 px and 32 px default fonts (prose measured 16 px and 32 px), at 390, 768 and
  1280 px: page overflow 0; no text outside the viewport; no scrolling maths (the lesson has
  no display maths); no bare `monospace`; no raw TeX or literal undefined/NaN/Infinity/null;
  no mid-word breaks in inline code, readouts, captions, buttons or table cells; no console
  errors. Both labs swept over every state (removal lab 6, overlap lab 132: every slider step
  3–13 × unit × item): no SVG text outside its drawing, no text–text overlap, no line through a
  label; smallest SVG label 12.2 px at 390 (both fonts), 14.3 px or more at 768/1280.
  Independent label/stroke/fill checker (`labelcheck-fill.cjs`, copied from the
  bias-variance review folder) at 390/768/1280: 0 issues on 7 SVGs and both labs.
  Control-to-drawing and control-to-readout gaps all under one viewport height (largest
  721 px at 390/32 against 844).
- Leak check (`leak.cjs`): practice answer values and setup phrases (new sources, ada/bo/cy
  records, expedition question, shard diagnosis, outline file) searched in the body outside
  practice (including SVG text and code), all 138 lab states and every file in the programme
  folder: no hits apart from one unrelated sentence about RR-03 that led to changing
  practice 4's shard numbers. The labs only reach the lesson's corpus, three requests and six
  quiz items; no practice uses them.
- Screenshots looked at (390/32, 768/32, 1280/16, plus RR-01 keep-latest and n = 5 whole-record
  states). Fixes after looking: mirror detail shortened, attrs terms split over two lines and
  terms column moved (text ran into the decision chip), chunk label kept inside the drawing,
  dropped-chunk strike line replaced by a corner cross, matched-word highlighting changed from
  word identity to positions, chunk-boundary figure corrected from five to six shared words.
- `npm run check:content` passed.
- `node scripts/find-jsx-comma-text.mjs` on the three JSX files: no findings.

### Known limits and open items

- Author self-review only; independent review pending.
- No blueprint file under `curriculum/blueprints/` (needs the shared index), as for the
  sibling LM-batches lesson.
- The next-lesson link points at a planned topic until that lesson is published.
- `hf_bridge.py` fingerprints vary with file locations and library versions (stated in the
  lesson and README).

## Closure

Independent closure review, round 1, 17 December 2026. Server http://localhost:4795 (dist-review262, build started 03:24:48). Every topic source is older than the build start (newest: topic jsx and drawings, 03:13:46). Evidence: `scratchpad/closure/cprov/` (`run/`, `chk/report.json`, `chk/readouts.txt`, `chk/shots/`, `shots2/`, `r4/agg.json`, `cross.txt`, `labcross.txt`, `scripts/`).

**Verdict: NOT ACCEPTED. Three blocking defects (below).**

### What was checked

- **Programs rerun offline** (Python 3.12.8, `HF_*_OFFLINE=1`, on a copy of the folder): `corpus_pipeline.py` (both keep rules), `contamination_check.py` and `remove_and_verify.py` (RR-01, both builds) give stdout identical byte for byte to the shown files. Every file under `build/` is byte-identical after the rerun, including the v2 dataset card. `hf_bridge.py` matches except the two fingerprints, which the lesson says depend on location. RR-02 and RR-03 were also run on both builds: RR-02 drops 4 chunks across all three shards; RR-03 drops only f04#0, and shards 0 and 2 are byte-identical. The prose matches both. `capture_sources.py` could not be rerun because the pg11 file is not on this machine. Instead, its functions were run against the installed packages (requests 2.32.5, attrs 25.4.0, idna 3.10, certifi 2025.10.5): the terms dicts, the docstrings, the notice-file hashes and all 25 text hashes match. al01–al05 match the local Alice paragraphs, and al01 equals m01 (13059a).
- **JS model against Python**: all 22 builds × n × unit overlap states (264 item comparisons) and all 6 removal states agree.
- **Numbers in prose and drawings** were recomputed: 25 → 22, 2 redactions, f08/f05, 39 = 21/11/7 chunks, v2 shards 17/9/5, 8 dropped and 31 left, the hash prefixes (13059a, 26da91 → a627ca, ee94d2, the shard hashes), the f02 word count of 25 split 24 + 1, the f04#1 answer of 2 words, the b1 shared run of 6 words split 3 + 3, and b1's 24 words.
- **Ledger**: all 53 SHA-256 values in ledger-row-proposal.json recomputed with no mismatch. Every file in the programme folder is listed.
- **Sources**: the Longpre, RFC 9309 and Llama 3 quotes were checked on the live pages today. The licence quotes were checked against the shipped notices. The Gutenberg header was checked against source-inventory.json, and the certifi docstring quote against ce01.
- **Wiring**: the manifest entry sits after the LM-batches lesson. Navigation has it at order 200, published, with the blueprint prerequisites. The next-lesson link resolves to the path page, because that topic is still planned (a known limit).
- **Blueprint and reading flow**: all five stages, the visual question, the practice and both misconceptions are covered, and departures are recorded. Figures follow their lead sentences, and labs follow their question.
- **Legal boundary**: no sentence states that a use is legal or illegal. Licence wording appears as short quotes, with one paraphrase (see the minors).
- **Rendering with real profiles at 390/32, 768/32, 1280/32 and 1280/16**: page overflow 0 on direct load; no raw TeX or undefined/NaN/null/Infinity; no console errors; CSS braces balanced (12/12). `find-jsx-comma-text` finds nothing, and no JSX line-break run-ons were found. Item-16 tools: rule4 has R2/R3/R3box/R4 all 0; cross.cjs finds 0 scrollers and 0 crossings at all three widths; labcross-real reports 46 states and 0 issues.
- **Own sweep of every lab state** (removal lab 6, overlap lab 11 n × 2 units × 6 items = 132, per width): no SVG text outside its drawing or overlapping other text, no readout faults. The smallest drawing label is 12.2 px at 390/32. Screenshots of all drawings, both tables, the practice items and the lab extremes were looked at. All practice solutions were opened, read and recomputed, and practice 2 was traced by hand.

### Blocking

1. **Control distance, overlap lab, 390/32.** After choosing an item, the "Item" buttons b1, b3, b4 and b6 sit 858–910 px below the matrix SVG they change (limit 844). The author's 721 px did not include the wrapped Item rows. **Fix:** put the Item choice directly under the matrix, above the word chips and the slider, or make matrix rows selectable and keep the buttons near them. Re-measure every control against the SVG, the word chips and the readout.
2. **Invented data not labelled.** `removal-requests.json` (RR-01/02/03) was written for this lesson, but neither section 5 nor data-provenance.md says so. RR-02 reads "the dataset owner withdraws the requests docstrings", which names a real project. **Fix:** in section 5 and in data-provenance.md, say that the three requests (like the policy) are invented for this lesson. Make "dataset owner" unambiguous, for example "the owner of this corpus".
3. **Practice 3(d) answer is in the body.** Section 7 says "Run it on whole records before chunking … or on windows that overlap", which is the worked answer to (d). **Fix:** have (d) ask for the smallest window overlap that puts every N-word window inside one chunk (answer: N − 1), or drop the remedy sentence from section 7.

### Minor (do not block)

- Section 3 paraphrases Apache section 4 ("asks … that recipients be given a copy of the licence"). Replace it with a short quote of the licence's own words.
- Practice 1(b) is close to the section 3 sentence "A label copied from an aggregator page … is weak evidence" and to the first failure-table row. Consider a less direct setup.
- Section 5 says "line 2 is empty in the first run", but the line reads "surviving copies none".
- Section 7 says "as the programme does in its second column": the output prints chunks/records rows, not columns. "Programme" also clashes with "program" used elsewhere.
- Practice 3: the "…" before "the expedition" could hide "that", which would make 12 shared words. State the preceding word.
- Practice 4: "One of them fails" is ambiguous. Name which check fails in each of the two causes.
- Provenance figure: "chapter I ¶0" (the pilcrow reads like "10") does not match the prose "chapter I, paragraph 0".
- Manifest figure has no colour key. It relies on the terms-gate swatches and on "purple" in the prose.
- The next-lesson link points to a planned topic (recorded known limit).

## Corrections

Author response to closure round 1, 17 December 2026.

Blocking:

1. Control distance, overlap lab. The Item, n and Compare controls now sit directly under the matrix, with the readout straight after them. The word-chip row was removed: at 390/32 it took the readout or the chips more than one screen from the first Item button, and the readout already prints the shared n-gram. The author's gap script now measures every button and the slider input separately, wrapped rows included, against the matrix SVG, the word chips and the readout. Results are recorded in the re-check below.
2. Invented requests. Section 5 now says the three requests were written for the lesson, like the forum and the policy. data-provenance.md has a new paragraph on `policy.json` and `removal-requests.json` saying the same. RR-02 now reads "the owner of this corpus" in the JSON, the prose and the lab label ("source requests-docs"). The new reason text appears in no shown output: all `remove_and_verify` stdout files and `build/v2*` files are byte-identical after rerunning, and `hf_bridge.py` matches apart from its fingerprints. The lab data file was regenerated.
3. Practice 3(d). Section 7's remedy sentence is gone; it now says only that the program prints a records row beside each chunks row. (d) asks for the smallest chunk overlap that puts every N-word window inside a chunk. The answer is N − 1, with the argument why N − 2 is not enough.

Minors:

- Apache section 4(a) is now quoted in its own words, as two short quotes.
- Practice 1(b) is now a README that refers to a missing LICENSE file, with a new solution: record "none found (referenced but missing)", exclude, then obtain and hash the file and rerun the gate. It no longer resembles the aggregator sentence or the table row.
- Section 5: "line 2 says none".
- Section 7: "records row"; "programme" changed to "program" in learner text.
- Practice 3: the record now begins "Beyond the ford the expedition …", and the solution names "ford" as the word before the shared run.
- Practice 4: the solution names the failing check for each cause. Skipped shard: the identifier and n-gram checks fail. Not rehashed: the content checks pass but the recomputed shard-2 SHA-256 disagrees with the manifest.
- Provenance figure label now reads "ch. I, para. 0".
- Manifest figure now has a colour key (Alice, requests, attrs, idna, forum) under the bars, and the caption points to it.

Re-check after corrections (own build, port 7243, real 16 px and 32 px profiles, 390/768/1280):

- Page overflow is 0, there are no page-text issues, and no console errors.
- All lab states were swept: 6 for the removal lab and 132 for the overlap lab. There were 0 SVG problems. The smallest label is 12.2 px at 390.
- `labelcheck-fill` found 0 issues at all three widths.
- Every control was measured button by button and slider by slider, wrapped rows included. The largest gap to the drawing it changes is 569 px at 390/32, and to the readout 557 px; the limit is 844.
- Leak check: no hits. The only match was "ford", and only as a substring of "Stanford".
- `npm run check:content` passed.
- Program stdout and `build/` outputs are unchanged.

## Closure recheck (round 2)

17 December 2026, independent recheck within the round-2 scope. Server http://localhost:4795 (dist-review264, build started 04:45:37). Every topic source is older than the build start (newest: CorpusProvenanceLabs.jsx, corpus-provenance.css and the model, 04:25). Evidence: `scratchpad/closure/cprov/` (`chk2/report.json`, `chk2/readouts.txt`, `chk2/shots/`, `shots3/`, `run2/`, `r4b/`).

**Verdict: ACCEPT.**

- **Blocker 1 (control distance): closed.** Item, n and Compare now sit directly under the matrix. With a real 32 px profile, every button was clicked and measured one at a time, wrapped rows included, along with the slider at both ends, across all 138 lab states. The largest gap to a changed element is 557 px at 390/32 (limit 844), 254 px at 768/32 and at 1280/32, and 127 px at 1280/16. The screenshot at 390/32 shows the controls and readout straight under the matrix.
  - Removing the word-chip row loses no teaching content. No prose referred to it. The readout still prints the shared n-gram and the units it occurs in, the matrix still shows every flag, and the chunk-boundary figure still draws the shared words.
- **Blocker 2 (invented requests): closed.** Section 5 says the three requests were written for the lesson, like the forum and the policy. data-provenance.md has a paragraph saying the same. RR-02 reads "the owner of this corpus" in the JSON and the prose.
  - Rerun on a fresh copy: every shown stdout is byte-identical and every file under `build/` is unchanged, apart from the hf_bridge fingerprints. The RR-02 reason text appears in no output.
- **Blocker 3 (practice 3(d) leak): closed.**
  - The remedy sentence is gone from section 7. In the rendered body (practice removed), these occur nowhere: "N − 1", "N − 2", "overlap of", "windows that overlap", "expedition". The only "ford" is inside "Stanford".
  - Recomputed: the 11 shared words split 7 + 4 (the word before them is "ford", not in the question), and the N − 1 overlap argument is correct.
  - Practice 1(b) (README pointing to a missing LICENSE file) was leak-checked: "referenced but missing", "see LICENSE" and "README ends" do not occur in the body. The answer follows from the policy rule for sources with no terms found.
- **Minors**: all confirmed.
  - The Apache 4(a) quotes match the shipped notice word for word.
  - The section 5 and section 7 wording is fixed.
  - Practice 4 now names the failing check for each cause.
  - The figure label reads "ch. I, para. 0".
  - The manifest figure has a colour key (Alice, requests, attrs, idna, forum), and it does not overlap or cross any stroke.
- **Checks for regressions**:
  - The JS model and Python agree on all 264 overlap comparisons and all 6 removal states.
  - At 390/768/1280 with 32 px and 1280 with 16 px: page overflow 0, no raw TeX or undefined/NaN, no console errors, no SVG text outside its drawing or overlapping. The smallest drawing label is 12.2 px.
  - The item-16 tools are clean: rule4 (all rule counts 0), cross.cjs (0 scrollers, 0 crossings) and labcross-real (0 issues).
  - CSS braces balance (9/9), and find-jsx-comma-text finds nothing.
- **Hashes**: all 53 SHA-256 values in ledger-row-proposal.json recompute correctly, and every file in the programme folder is listed.

Minor, not blocking: the readout says "1 of 6 items are flagged" (grammar, optional fix).
