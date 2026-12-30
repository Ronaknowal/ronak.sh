# Neurons, Synapses & Neural Signaling: record

## Author record (26 December 2026, second author, stage 2)

**Page:** `src/learn/data/topics/signalling.jsx`. Eight sections, two parts marked "Deeper"
or skippable, seven drawings, four labs, seven practice tasks. Drawings and labs:
`src/learn/components/lesson-labs/signalling-reading-flow/`. Lab arithmetic:
`src/learn/data/signalling-model.js`. Page data: `src/learn/data/signalling-results.js`
(built by `make_results.py`). Programs, raw runs, settings search and provenance:
`public/learn-code/signalling/`. Design, design review, the checks of the review's numbers,
the frozen plan and the outcomes: `research.md` (the part headed "Stage 2").

**Everything measured is a simulation. No recording is used, no trace is called one, and
the page makes no clinical, safety or patient claim.**

**The answer the page gives.** What travels is a time: the trigger is all-or-nothing, the
waveform is the sender's own. An electrode sees a sum, 150 to about 2,000 times smaller than
the event inside the cell by where it stands, with about 18 audible cells in our model
(recordings are reported to give far fewer). Which picture to build on depends on the
question: on one electrode units win clearly (.45 against .13 for the level); with sixteen
electrodes the depth bands with the level trail units by .03 (.90 against .93); where the
neighbourhood moves together the level alone beats units on one electrode (.91 against .80).

### The review's eleven changes

1. "88 per cent" is gone. Depth split and depth bands are arms; arms are named after what
   they compute; the limit is called a limit. The level is given as a range of shares, a
   ratio of unexplained variance and an exchange in electrodes. **The review's "mostly
   amplitude" did not survive the finals**: with units in their searched form the depth
   split reaches about half of their lead on one electrode, and the page says about half
   and half (success line 3 failed; the coordinator approved this wording).
2. The opposed world is no longer "the one failure of counting"; the cosine axis is scored
   alone in all three kinds; an aligned world was added. **Line 4b failed**: the crossing
   count is worse in the spread world than in the opposed one, and the page says which.
   The note that the count wins in the aligned world only at 3 × MAD is on the page.
3. Owner window moved to the trough and tested on a planted cell (`runs/planted.json`).
   The percentage of short intervals is replaced by observed over expected at the unit's
   rate, with the derivation 1 − Σp², a lab and a drawing; the share of units with too
   little expected is printed. At 16 units per electrode the page says it decides nothing.
4. "9 per cent of their spikes" is gone: 90 % caught, 15 % from outside, 18 cells (9 to
   26). Pedreira's own conclusion is printed against our number. The hash is re-derived
   (28.95 µV) and the law has a stop at 15 µm.
5. The slip is not the hook. The opening is the two drawings with their scale bars; the
   ratio is a table by where the electrode stands (150, about 460, 1,667, and the measured
   pair of 690 from the opening lesson).
6. The band's bias is a curve over the corner; the page says that what the corner buys is
   untested here. The pooled count stands beside the figure the gains predict.
7. α = 1 is a stated limit with its table; the "evidence for a steep law" sentence is gone.
8. Gerstner's conductance time courses and the per-connection 1 mV are printed as textbook
   values; the page says that neither a delay nor a single packet's response could be
   sourced. No new document was opened. Yger et al. was read again (same address as the
   first author) for its tissue, sorter and wording. Henze stays attributed to Pedreira.
9. The decision table says "in our simulation, untested on recordings". Practice 2 and 4
   are replaced; 3 and 5 too, because the body now answers their old forms.
10. See 9. 11. Words follow round 3.

### Numbers that differ from the design review and from round 3, and why

The hash was worked out with the 0.6 ms waveform's integral, as the review asked. So the
threshold is 219 µV (not 182), the edge-of-earshot ratio about 460 to 1 (not 550), and the
α = 1 floor table 1.33 times the review's (43.5 µV at 140 µm, 191 at 1,600). A correction
is appended to N3's own block in `neuro-terms.md`; round 3's text is untouched.

### For the reviewer to look at

- Settings were searched per number of electrodes and per kind of world, by one rule
  (`choose_settings.py`, `settings.stdout.txt`). One list still climbed at its end: the
  opposed world's depth bands at 8 electrodes. The page says so.
- The aligned and opposed kinds were tuned on one world each (3001) with 8 electrodes.
- Line 5 at K = 16 rests on 57 units; the claim is carried at K = 8 and by pooled ratios.
- The sorter is plain k-means on 5 components; waveforms differ in width only. Both are
  said on the page.
- The threshold is set afresh in each one-second trial, as in the first design.
- Journal volume and page numbers in the reference list were written from memory of the
  citations, not re-read on the publishers' pages; titles and identifiers match the
  first author's ledger.
- The link to *Neuronal Dynamics* points at the online chapter address and was not opened
  by me in this stage.
- Practice 1, 5 and 7 have no single answer and were not run; the page says so. Practice
  6 was run once (the bias reverses); its result is not on the page.
- No second seed was run to test the stability of printed digits; instead every world is
  shown and R² is printed with two decimals.

### Not done

The full site build. The ledger, registry and blueprint were not edited; the lesson was
added to the manifest with the given script. No git writes.

### Computing

See `budget.tsv`: every job's own processor time. About 8.6 of the 12 minutes, checks
included. No simulation was run after the finals.

## Author record, continued after the restart (26 December 2026, third author)

The page, labs, results and programs were already on disk when I took over; nothing was
simulated again (processor time after the restart: about 7 s of checks, all logged in
`budget.tsv`; total about 8.7 of 12 minutes). What I checked against the rulings for this
lesson, and what I changed:

- **Line 3** (failed): the page says about half depth, about half shape on one electrode
  (shape's share .36 to .69 over 8 worlds, median .53) and the units' lead over the depth
  split at 16 electrodes (.05). Already on the page; unchanged.
- **Line 4b** (failed): the page names the spread world as the worse one (+.18, interval
  .06 to .26); "the one failure of counting" is absent (now also a checker test). The
  aligned-world win of the crossing count is tied to its own threshold (3 × MAD), and the
  .14 at the spread worlds' 10 × MAD was **hand-typed**: it now comes from the saved
  settings run (`settings_3001_aligned_e8.json`, cosine axis, one electrode, median .1400)
  through `make_results.py` (`check.alignedCrossAt10`) and is checked on the built page.
  The level beats units in the aligned worlds by .10 (interval .04 to .17): on the page.
- **Line 5** at K = 16 "decides nothing" (interval .07 to .83 over 7 worlds): on the page.
- **219 µV and about 460 to 1**: the closing paragraph of "The programs" now prints both
  as ours with the reason (the hash re-derived with its own 0.6 ms waveform; 182 µV and
  550 to 1 came from the wrong waveform). The correction block in `neuro-terms.md` was
  already written; unchanged.
- **Process words and local paths** removed from shipped files: "earlier versions" and
  "earlier drafts" on the page; "version" in a docstring of `stairwell.py` (comment only;
  `exact.stdout.txt` still equals what `exact.py` prints); "design review" in
  `data-provenance.md`; the record folder's path in the programs' `README.md`. `look.sh`
  (it held local paths) was moved out of this folder to the scratchpad. The checker now
  fails if the page text holds review, coordinator, version, draft, first author, Users or
  AppData.
- **Values below 0 drawn at 0**: the kinds figure and the readings lab clamp five world
  values below 0 (spread crossing count −.018 and −.027, spread level −.008, random split
  −.004 and −.053, all one electrode, cosine axis). Both now say so beside the drawing.

Checks after the changes: `check_claims.py` with the built page's text, 0 faults; `npm run
check:content` passed; browser checks one size per call (1280 / 16 px with the page text,
768 / 16 px, 390 / 32 px with pictures, all on the final build; 390 / 16 px with pictures on the build before the two below-0 notes were added): no layout fault in the opening state
or in any of 76 lab states per size, no console error. Server stopped by its pid, dist
folder deleted. `ledger-row-proposal.json` written by `make_ledger_row.py`.

Not done: the full site build; no git writes; ledger, registry and blueprint not edited.

## Closure (round 1)

26 December 2026, independent closure reviewer. Build `dist-review-signal` on port 7713, started 16:51:04; no topic source is newer than that. Evidence in the session scratchpad under `closure/n3c1/`: my recomputation `recompute.py` and `rivals.py`, my own small world `tiny_world.py`, the `exact.py` rerun, logs `b390.log`, `x390.log`, `x768.log`, `x1280.log`, `x1280-16.log`, `claims_page.log`, and pictures in `b390`, `b390-32`, `b768-32`, `b1280-32`, `b1280-16`. Processor time well under 1 minute.

**Verdict: not accepted. Five blocking items.**

### Blocking

**B1. Sources (reference list; section 6, "What published tests of sorters report").** I opened each reference once at its venue. *Neuronal Dynamics* 1.1, 1.2 and 3.1 confirm every figure the page takes from it (100 mV, 1 to 2 ms; −65 mV; 20 to 30 mV above rest; EPSPs of about 1 mV; 20 to 50 inputs; AMPA decay 2 to 5 ms; GABA_A rise about 1 ms, decay about 6 ms; no delay and no quantal size). None of the other six documents could be read by me: PMC answered Howarth with a bot check, eLife's pages for Buccino and Yger did not load, Nature returned 503 (Holderith), Cell 403 (Trautmann) and ScienceDirect 403 (Pedreira). Following the refusal rule, I tried no other route. So:
- The journal volumes and page numbers (32:1222, 15:988, 211:58, 9:e61834, 7:e34518, 103:292) were written from memory, and nobody has confirmed them on a page. Remove them, keeping authors, year, title, journal and the link, or confirm them on a page that opens.
- The figures that stand in the first author's claim ledger (research.md section 13, rows 3 to 9, "read in place") can stay. In the Yger sentence, these details are **not** in the ledger: 37 cells, 22 cells, 24 cells, "rat visual cortex in the living animal", "the paper's reference classifier, which it calls optimal", the quoted "with lower spike size", and "they give no cut-off in microvolts". Bring them down to row 8. Replacement: "Where a second electrode on the cell itself supplied the truth, one group reports error rates for its own sorter of 4.8% for large spikes in tissue outside the body (2.7% for a reference classifier), 15.2% for small spikes there (11.1%), and 67.8% for small spikes in the living animal (64.0%) [source: Yger and colleagues 2018, who write that the higher the waveform, the lower the error rate]." Alternatively, add a ledger row holding the quoted passages from a real read.

**B2. Simple rivals in their best form, where they draw or win (opening, section 7 "Three kinds of neighbourhood", the answer's table, Readiness).** These come from the saved runs, cosine axis, one electrode, 4 worlds, t with 3 degrees of freedom:
- Aligned: the bands with the level minus units is **+.12 (.07 to .20)**, settled and larger than the level's +.10 (.04 to .17). The crossing count minus units is +.03 (−.02 to .07), **level with units, not settled**.
- Opposed: the bands with the level minus units is −.02 (−.22 to .15), **level with units**. The page names only the level (".58 against .20") and says units "stay clearly ahead".
- Spread, opening: "units win clearly (.45 against .13 for a bare level)". The best no-sorting reading is .35, lead **.07 (.04 to .12)**, with units ahead on 88 of 128 electrodes. Sections 7 and 8 print this; the opening does not.

Replacements:
- Opening, after the units sentence: "Against the best reading that sorts nothing, the depth bands with the level, the lead is smaller: .07 (.35), and units were ahead on 88 of 128 electrodes."
- Section 7, aligned paragraph, add: "The depth bands with the level did better still, .93, ahead of units by .12 (95% t interval .07 to .20); the crossing count, .83, is level with units (+.03, −.02 to .07, not settled)."
- Opposed: "In the opposed worlds units stay clearly ahead of the level and the crossing count on one electrode (.58 against .20 and .17), but the depth bands with the level are level with them (.56; −.02, interval −.22 to .15, not settled)."
- Closing table, aligned row, "what our simulation showed": add "bands with the level .93; crossing count .83, level with units".
- Readiness: add "and there the depth bands with the level do better still (.93)".

**B3. A best value at the end of its list.** In the aligned settings world, the crossing count at **2 × MAD**, the end of its widened list, scored .826 (1 electrode) and .920 (8 electrodes), against .822 and .919 at the chosen 3 × MAD. The tie rule (within .005, prefer a setting inside the list) chose 3, and research.md S3 records "2 and 3 tie". But the page and `data-provenance.md` say only that one list still climbed (the opposed bands), and the settings output says "AT THE END OF A LIST: none" for the aligned world. Add beside "its own threshold for that kind of neighbourhood, 3 × MAD": "(2 × MAD, the lowest we tried, scored .004 higher on the settings world, within our tie width of .005; the list was not widened below 2)". Add the same to the provenance file's sentence on lists still improving.

**B4. Module rule: a simulation is never "measured".**
- Page line 63: replace "Everything measured on this page is a simulation of ours" with "Every result on this page that is not quoted from a source is a simulation of ours".
- Page line 227: replace "Measured as a share of the units’ lead" with "Taken as a share of the units’ lead".
- `data-provenance.md` line 3: replace "Everything measured in this lesson is a simulation." with "Every result of this lesson that is not quoted from a paper is a simulation."

**B5. Raw notation.** "P_rel" shows with a raw underscore in the relay lab's drawing label ("measured range of P_rel: 0 to .53") and in its slider name ("Chance that one press gets through, P_rel"). Use P<sub>rel</sub> in one span for the slider, and a lowered tspan in the SVG.

### Minor (exact replacements)

1. Kinds figure note, after "is drawn at 0": "(the spread worlds’ crossing count −.018 and −.027, their level −.008 and random split −.004; the opposed worlds’ random split −.053, the last two shown only in the lab below)".
2. Section 7: "Every setting of every reading … was searched" is false for the random split, which takes the units' K. Its own best K was 4, at the end of its list: .09 against .04 at K = 16 on the settings worlds, still far below units. Replacement: "Every setting of every reading except the random split, which as a control takes the units’ number of groups, was searched …".
3. Revision words. Page line 304: "The first design attributed …" becomes "A window centred on the threshold crossing attributed …"; "The hash level was first worked out with the wrong waveform (21.8 µV …)" becomes "With the integral of the 0.35 ms waveform in place of the hash’s own 0.6 ms one, the hash would be 21.8 µV; it is …". In `exact.py`, print "(With the integral of the 0.35 ms waveform, 2.4e-4 s, it would be 21.8 uV.)" and rerun into `exact.stdout.txt`. In `data-provenance.md`: "With the 0.35 ms waveform's integral it would be 21.8 µV."
4. Practice 6 is partly answered by `exact.py`'s own output: "upper corner at 3000 Hz … lost 19.3%" shows the direction, and it is printed before the learner edits anything. Second half becomes: "…and whether the broad spike could end up audible in as much tissue as the narrow one, or more. Then run it."
5. Listening radius. The page's 26.2 µm equals 50 × √(60/218.8): the law before the band against the threshold after it. Definition (section 5): "the distance at which a spike that the band does not shave just equals the threshold".
6. Terms before use. Section 1's table uses "after the band", "edge of earshot" and the threshold before section 5; add "(the band, the threshold and the edge of earshot are explained in section 5)" to its caption. "r.m.s." appears in section 5 before section 7 defines it. Link k-means to `/learn/topic/k-means-hierarchical-clustering`, and link "95% t interval" at its first use to `/learn/topic/hypothesis-testing-confidence-intervals`.
7. The relay readout at P = 0.60, N = 30 prints "none at all 0.000" for 1.2 × 10⁻¹²: print "under 0.001".
8. Colour. The depth split is amber in the sweep figure and the readings lab, but the kinds caption says amber means "a reading that names senders", and the readings table says the depth split names none. Either recolour it, or change the caption to "amber: detections grouped into units or depth groups".
9. Section 5 Deeper: "gives 28.4 µV, the same as our α = 2 floor" becomes "…close to our α = 2 floor (29.0 µV at 400 µm)".
10. Event figure: "-65 mV" uses a hyphen; use a true minus sign.
11. `check_claims.py` section 7 matches bare fragments such as ".93" anywhere on the page. The page draws these numbers from the data module, so this does not block, but they should be tied to their sentence.

### What holds

- **Line 3.** Units minus depth split +.153 (.116 to .182). Shape's share .390, .587, .487, .436, .686, .564, .586, .356: median .525, range .36 to .69. At 16 electrodes +.050 (.043 to .070). Matches the page.
- **Line 4b.** Opposed minus spread +.176 (.063 to .261), on electrodes 0 to 7 of the spread worlds, as the provenance file states. The spread world is the worse one.
- **The aligned world.** The crossing count at 10 × MAD on `settings_3001_aligned_e8.json` gives .1400. The level minus units in the aligned worlds is +.095 (.037 to .170). The five values below 0 are exactly the ones named.
- **Line 5.** At K = 16, .513 (.068 to .830) over 7 worlds, 57 of 1,985 units: it decides nothing. At K = 8, .603 (.493 to .676).
- **Lines 1 and 2** reproduce.
- **`exact.py`** run through small.sh from a copy: stdout byte-identical to `exact.stdout.txt`, `exact.json` equal. 218.8 µV gives 457, so "about 460 to 1", printed as ours with its reason.
- **My own small world.** A Monte Carlo of the hash from the page's law gives 28.97 µV (page 28.95). Poisson trains with a 2 ms dead time and a 1 ms detector give observed/expected .917 for ten equal cells (page .90, arithmetic 1 − Σp²) and .192 at purity .9 (page .19).
- **`check_claims.py`.** 0 faults with the built page's text, and nothing in the repository was rewritten. It fails on a doctored run file (3 faults) and on doctored page text (.14 to .15, 460 to 450: 3 faults).
- **Ledger.** 44 hashes, all equal to the files' raw bytes; every shipped file is covered.
- **Practices.** Answers to 2, 3 and 4 recomputed (26.6 µm and 23.5 cells, then none audible at 3,000 µV because the stop caps α = 3 at 2,222 µV; 150 expected, ratio .40, and 0.16 expected; 4 spikes, against 12 at the mean). None is on the page or in a reachable lab state: the thresholds 400 and 3,000 and the rates 25 and 0.3 are outside the sliders.
- **Labs.** All 76 lab states at 390/32, 768/32, 1280/32 and 1280/16: no new fault, finite readouts, no console error. Readouts checked against the law at the ends.
- **Layout.** No page overflow on direct load, no drawing or table scrolling sideways, no label under 12 px at 390/32. elementFromPoint: every label and control is clear, apart from the site's fixed header over a tall figure, which is an artefact of the test. The largest control gap is 240 px.
- **Pictures looked at.** Every figure at 390 and 768 with 32 px, the labs at their ends, and the tables, figures and labs at 1280/32 and 1280/16, all styled. CSS braces are balanced; the JSX comma scan is clean.
- **Module rules.** No clinical, device-safety or patient claim. Hodgkin & Huxley 1952 is absent. Textbook, literature and simulation are labelled. The bundle holds no local paths or process words apart from "first design" (minor 3).
- **Borders.** N1 is linked for the markers; N2, N4 and N5 are linked; equations are left to later rows; trace and unit are taught here.

### Not checked

- The six refused documents (B1).
- The authors of *Neuronal Dynamics* as printed: the chapter pages do not show them.
- Every one of the 76 lab-state pictures individually: I looked at about 25.
- Control gaps were measured with my own script, not `ctrl2.cjs`.
- No 390/16 pass.

## Corrections (round 1)

26 December 2026, author. No new simulation. Processor time for this round: about 6 s
(exact.py once through small.sh, 0.2 s; the arithmetic of practice 6 once, 0.2 s;
make_results.py once; check_claims.py four times), logged in `budget.tsv`. Build
`dist-signalling` on port 7718; browser checks 1280 / 16 px (with the page text) and
390 / 32 px (with pictures), one size per call through browser.sh.

### Blocking

- **B1.** Volumes and page numbers removed from all six references that could not be opened
  at closure (Howarth, Holderith, Pedreira, Buccino, Yger, Trautmann); authors, year, title,
  journal and link kept. The Yger sentence is the closure's replacement word for word (ledger
  row 8 only): SpyKING CIRCUS, retina, the cell counts, visual cortex, "optimal", "with lower
  spike size" and the microvolt cut-off are gone. The other quoted figures were checked
  against the ledger: Howarth row 3, Holderith row 4, Pedreira row 6, Buccino row 7,
  Trautmann row 9. Pedreira's "in the order of few hundred" and "up to 6" (section 5) are not
  in rows 3 to 9; they are kept because research.md records them as read in place from the
  served text (design review, "What I recomputed", the Pedreira paragraph). If the
  closure wants rows 3 to 9 alone, that paragraph's two quotations are the next thing to cut.
- **B2.** Opening: the best no-sorting reading on one electrode (bands with the level .35,
  lead .07, units ahead on 88 of 128), and, in the aligned worlds, the bands with the level
  (.93) and the crossing count level with units (.83). Section 7: aligned bands with the
  level .93, ahead of units by .12 (.07 to .20); the crossing count .83, level with units
  (+.03, −.02 to .07, not settled); opposed: units ahead of the level and the crossing count
  (.58 against .20 and .17), the bands with the level level with them (.56; −.02, −.22 to
  .15, not settled). Closing table: aligned row and the one-electrode row (opposed bands with
  the level). Readiness: bands with the level .93, crossing count .83. All from the data
  module; the checker tests the settledness of each interval it describes.
- **B3.** Page, at "3 × MAD": "(2 × MAD, the lowest we tried, scored .003 higher on the
  settings world, within our tie width of .005; the list was not widened below 2)", and a
  closing sentence where the still-improving list is named. `data-provenance.md` states the
  tie with four digits at 1 and 8 electrodes. **The closure's ".004" was rounded twice**:
  the saved run gives .8257 − .8225 = .0032 at one electrode (and .9205 − .9191 = .0014 at
  eight), so the page prints .003. The value comes from `settings_wider_3001_aligned.json`
  through `make_results.py` (`check.alignedCrossTie`); checked unrounded under .005.
- **B4.** The three replacements as worded (page twice, `data-provenance.md` once).
- **B5.** Slider: `P<sub>rel</sub>` in one non-breaking span; drawing: "P" with a lowered,
  smaller tspan "rel".

### Minor

1. Kinds figure note: the five values below 0, generated from the data module, as worded.
2. Section 7: "Every setting of every reading except the random split, which as a control
   takes the units’ number of groups, was searched …".
3. Page, `exact.py` and `data-provenance.md` reworded as given. `exact.py` was rerun through
   small.sh: its output differs from the old `exact.stdout.txt` in that one line only, and
   `exact.json` is equal apart from the key, renamed from `first_design_level` to
   `level_narrow_integral` (value 21.805693372672014 unchanged). "first design" was also in
   `stairwell.py` (a comment and the printed label of the planted-cell check); both now say
   "a window centred on the crossing". No saved output holds that label, and no number changed.
4. Practice 6, second half as worded. Its arithmetic was run once (the broad spike keeps
   more depth than the narrow one at a 1,200 Hz upper corner, so it is audible in more
   tissue); that answer is not on the page.
5. Listening radius: "the distance at which a spike that the band does not shave just equals
   the threshold".
6. Section 1 caption names section 5 for the band, the threshold and the edge of earshot;
   r.m.s. is defined at its first use in section 5; k-means and "95% t interval" (first use,
   section 6) are linked.
7. Relay readout and the drawing's label: "under 0.001" for a chance above 0 that would print
   as 0.000 (seen at P = .60, N = 30 in both browser runs).
8. Kinds caption: "Amber: detections grouped into units or depth groups; blue: readings that
   group nothing."
9. "close to our α = 2 floor (29.0 µV at 400 µm)", from `exact.json`.
10. **Not changed: the source already holds U+2212** (bytes e2 88 92) in "rest, about −65 mV".
    The drawing's monospace font draws the minus about as short as a hyphen, which is what
    the picture shows.
11. Section 7 of `check_claims.py` now matches whole sentences; no bare fragment is left.

### `check_claims.py`, extended

New tests: every new sentence above, tied to its numbers; the tie under .005 (unrounded) and
its provenance sentence; the settledness of each interval the new sentences describe; no
"first design", "first_design" or "everything measured" in any shipped program, record or
lesson source; no raw "P_rel" in the labs' source; no raw underscore in the page's prose or
in any drawing's label (the programs' own code is left out); no sentence where "measured" is
said of the simulation (with a self-test on the withdrawn sentence); no volume or page number
in the references; the withdrawn Yger details and practice 6's answer absent. Result with the
built page's text: 0 faults. On a doctored copy (six changes) it reports 8 faults.

### Checks

`check_claims.py` with the page text: 0 faults. `npm run check:content`: passed. Browser,
1280 / 16 px: no layout fault in the opening state or in any of 76 lab states, no console
error. 390 / 32 px with pictures: the same (run again after the slider label was put into one span, the only change after the 1280 run; pictures of the relay lab and the kinds figure looked at). Server stopped by its pid, `dist-signalling`
deleted (the old `dist-review-signal` was deleted before the build). `ledger-row-proposal.json`
regenerated.

Not done: the full site build; no git writes; ledger, registry and blueprint not edited.

## Closure recheck (round 2)

26 December 2026, the same reviewer. Scope: round 1's items, regressions, new text treated as new. Build `dist-review-signal` on port 7713, started 18:29:57; no topic source is newer. One browser call at 390 / 32 px through browser.sh. Processor time well under 3 minutes. Evidence in the scratchpad under `closure/n3c1/`: `r2-390.log`, `r2-claims.log`, `r2-b390-32/`, `tree2/`.

**Verdict: ACCEPT.**

### Round 1 items

- **B1.** All six references now carry authors, year, title, journal and link, and no volume or page number. The Yger sentence is the replacement word for word, and its figures are those of ledger row 8. Pedreira's "in the order of few hundred" and "up to 6": research.md line 648 (design review, "What I recomputed") records the paper as "read by me" through the Europe PMC full-text service, and quotes both phrases. Under the coordinator's ruling they stay. Closed.
- **B2.** Every new rival sentence checked against its interval, from my own recomputation of the saved runs (round 1, `rivals.py`):
  - Opening: .07 (.35), ahead on 88 of 128. Matches finals (+.071, .036 to .122).
  - Aligned, the bands with the level: .93, +.12 (.07 to .20), settled, so "did better still" is correct.
  - Aligned, the crossing count: .83, +.03 (−.02 to .07), "level with units, not settled". Correct.
  - Opposed: units against the level (−.37, −.68 to −.09) and the crossing count (−.41, −.65 to −.23), both settled, so "clearly ahead" is correct. The bands with the level: .56, −.02 (−.22 to .15), "not settled". Correct.
  - Closing table, aligned row and one-electrode row; Readiness. Both agree with these figures.
  Closed.
- **B3.** The tie is .8257090 − .8224690 = **.00324** at one electrode, and .00139 at eight, from `settings_wider_3001_aligned.json`. The page's ".003" is right; my ".004" came from differencing values that were already rounded. The sentence stands at "3 × MAD", and again where the still-improving list is named and in `data-provenance.md`. Closed.
- **B4.** All three replacements made. No sentence calls the simulation "measured". Closed.
- **B5.** "P<sub>rel</sub>" renders lowered in the drawing label, the slider name and the readout (picture `r2-b390-32/390-32-lab-relay-0.6-30.png`). No raw "P_rel" in the page's prose or labels; the only ones are inside the shown program code. Closed.

### Minors

- 1 to 9 and 11 are done as worded. The kinds note lists the five values correctly and is looked at in `clean-390-32-10.png`. The relay readout shows "under 0.001". The random-split sentence, k-means and t-interval links, r.m.s. definition, listening radius, "close to our α = 2 floor (29.0 µV at 400 µm)" and the amber caption are all present.
- 10 was my error: the source holds U+2212.
- **exact.py.** Its output differs from my round 1 rerun in line 31 only: "(With the integral of the 0.35 ms waveform, 2.4e-4 s, it would be 21.8 uV.)". `exact.json` differs only in the renamed key, `first_design_level` to `level_narrow_integral`; the value is equal and no other key changed.
- "first design", "first_design" and "everything measured" are absent from every shipped file.

### Checks

- **`check_claims.py`** with this build's page text: 0 faults. On a copied tree, clean: 0 faults. With one aligned world's saved scores doctored: 2 faults, exit 1.
- **Ledger.** 44 hashes, all equal to the raw bytes.
- **Browser, 390 / 32 px.** All 76 lab states: no new fault, no console error. No overflow on a direct load, nothing scrolling sideways, no label under 12 px, no label or control covered (elementFromPoint). Largest control gap 192 px.

### Remaining, not blocking

- In the kinds caption, "blue: readings that group nothing" sits a little loosely on the depth bands, which count dips in fixed bands. Possible wording: "blue: readings with no grouping step".

## After round 2 (editor)
Kinds caption: "readings that group nothing" became "readings with no grouping step". check_claims.py rerun: 0 faults. Accepted.

## Diagrams added (27 December 2026)

Owner's request for drawings of the thing itself (visual audit, section 3, and the rule "Draw everything the topic explains"). All new figures are in `SignalFigures.jsx`, use the lesson's own primitives and colour roles (amber the event and units, blue the trace, salmon threshold and dead time, neutral tissue), and have an accessible description and a caption that says what to notice. Prose was added around each to walk through it by its labels; no number, claim, source mark, link, result, practice or code output was changed. One sentence was merged: "That probability has been measured terminal by terminal." now ends the synapse walk-through as "How often the left branch is taken has been measured terminal by terminal."

- **ElectrodesFigure** (audit 3.3), after the opening paragraph on the two drawings, with a one-line lead: a schematic cell with a glass pipette whose tip is inside the soma (~100 mV swing) and a thin tip 50 µm outside (~60 µV dip), a 50 µm dimension, and the far reference both are read against. "Schematic, not to scale."
- **BudgetFigure** (extra), end of section 2: Howarth and colleagues' shares as bars (50, 21, 20, 5, 4 %), resting potentials and action potentials in amber.
- **NeuronFigure** (audit 3.1), section 3 after the block-of-flats paragraph and before EventFigure: dendrites with arriving inputs, soma, trigger zone ("threshold 20–30 mV above rest"), axon with the spike as an amber band, the dead stretch (~2 ms) behind it, "travels one way" arrow, terminals; "inside rests near −65 mV"; schematic. The caption says the trigger zone's place is drawn as textbooks usually do and is not sourced on this page. Followed by a walk-through paragraph that also introduces EventFigure as the same event at one point against time.
- **SynapseFigure** (audit 3.2), section 4 after "…opens channels on the receiving cell": terminal with vesicles (one docked, amber), cleft, receptors, receiving cell; two branches, "released, mean 0.14" and "nothing, spike lost, most of the time"; then channels open and a drawn small, slow current. Caption: Holderith 2012 conditions and the textbook time courses.
- **SortingFigure** (audit 3.4, medium), section 6 after the paragraph defining spike sorting: 1. trace and threshold with true-cell shapes under each dip; 2. snippets laid over each other; 3. two numbers per snippet with two drawn groups: unit 1 one cell, unit 2 two cells (a merge). A drawing, not simulation output; caption gives the page's 5 numbers and 16 units [choice].
- **ReadingsFigure** (extra), section 7 before the readings table: the same drawn trace with the crossing threshold and three shaded depth bands; the crossing count and band counts are computed from the drawn trace; level and units named. Caption: three of the six bands drawn, from 3.5 × MAD [choice].

Checks: built with `build-one-lesson.mjs`; every new figure looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. `check_page.mjs` at 390/32, 390/16, 768/32 and 1280/16: opening state clean, 76 lab states with no new fault, no console error (one "mark outside the drawing" in ReadingsFigure at 768/32 was fixed and rechecked). `check_claims.py` with the rendered page text: 1 fault, pre-existing and not caused by these figures: it still expects the kinds caption's old wording "blue: readings that group nothing", which the round-2 editor changed to "readings with no grouping step". Practice answers checked against all new labels and captions: none present.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Built alone with `build-one-lesson.mjs` (port 7762), page read in order, every new figure looked at in screenshots at 390/32, 768/32 and 1280/16. `check_page.mjs` at those three sizes: opening state clean, 76 lab states with no new fault, 0 console errors. `check_claims.py` with page text, labels and links rendered from this build (390/32): 0 faults. `git diff` of `signalling.jsx`: additions only, plus the one merged sentence the author names; no number, source mark, link, result, practice or program output changed. No practice answer in any new label or caption.

Accepted as drawn: ElectrodesFigure, NeuronFigure (drawing), BudgetFigure, ReadingsFigure. Each is placed where its concept is first explained, keeps the page's numbers and marks, and fits the column at all three sizes.

**Verdict: REQUIRED CHANGES**

1. **SortingFigure, step 3.** It draws 12 points (4 per cell), but step 1 has six dips and the walk-through says "each snippet becomes a point". Also, cell B's triangles and cell C's squares sit on top of each other, so at 390/32 and 768/32 the squares hide the triangles. The caption's point, that only the shapes show unit 2 holds two cells, then can't be seen. And at 390 and 768 the labels "unit 1: one cell" and "unit 2: two cells" are stacked between the two rings, so it is unclear which label goes with which ring. Fix: draw six points (two per cell), spaced so each triangle and square is visible at 390/32, and put each unit label right beside its own ring (for example unit 2 above its ring, unit 1 below or to the left of its ring).
2. **SynapseFigure, the split.** The two branch arrows start below "receiving cell", so released/nothing looks like something that happens after the receiving cell. Release is decided in the sending terminal, and the walk-through says the packet "is released, crosses the cleft". Fix: start the split at the docked (amber) vesicle or terminal face. Draw the released branch as transmitter crossing the cleft, then receptors, channels open and the small, slow current; the "nothing" branch stays at the terminal. Keep the labels and the caption.
3. **NeuronFigure, walk-through.** The new sentence "the button sits where the axon leaves the cell body" states the trigger zone's place as fact. The caption rightly says this page does not source that place. Fix: give the prose the same qualifier (for example "where textbook drawings place it, where the axon leaves the cell body") or cite a source.

Optional: in ReadingsFigure the crossing threshold coincides with the floor of the bands, while the page uses separate thresholds (bands from 3.5 × MAD; the crossing count did best at 8 to 12 × MAD). A clause in the caption ("the two thresholds need not be the same") would prevent that reading. The level is named but not drawn; a bracket for the trace's r.m.s. size would draw it.

Still only in words, worth a drawing: (a) the test bench of section 7: the eight-setting dial, a few cells' tuning (rate highest at the preferred setting), and the linear fit scored by R² on held-out trials; (b) the three kinds of neighbourhood (spread, aligned, opposed) as preference patterns; KindsFigure shows only their results; (c) the short-interval check of section 6: two cells' spike trains interleaved in one merged unit, producing intervals under 2 ms that a single cell cannot give (MergeLab and RefractoryFigure show counts and ratios, not the event).

## After the diagram review (27 December 2026, author)

1. **SortingFigure, step 3:** six points now, two per cell, one per dip of step 1, placed apart so every circle, triangle and square shows at 390/32; "unit 2: two cells" sits right under its ring and "unit 1: one cell" right beside its own ring, on its left. The figure's description says "each of the six snippets".
2. **SynapseFigure:** redrawn so the split starts at the docked vesicle inside the sending terminal. The released branch runs straight down: transmitter dots cross the cleft to the receptors, then "released: mean 0.14", "channels open" and the small, slow current. The nothing branch leaves the terminal to the right ("nothing", "spike lost", "the usual case"). Labels and caption facts unchanged; the caption now opens "Notice that the split happens in the sending terminal". The walk-through now says the arrow splits "at that vesicle, inside the sending terminal" and calls the released branch "the downward branch".
3. **NeuronFigure walk-through:** "the button is drawn where textbook drawings usually place it, where the axon leaves the cell body", the caption's qualifier.
- Optional, done: the ReadingsFigure caption now says the crossing line is drawn at the top band's edge only to save space, that the two thresholds need not be the same, and that in the spread worlds the crossing count did best at 8 to 12 × MAD, deeper than the bands' start.
- Drawn from words (extra): **MergeEventFigure**, section 6 after the paragraph on the 1% convention: two cells' spikes, neither with an interval under 2 ms, and the merged unit with a pair 1.2 ms apart (invented times), with a walk-through sentence. **BenchFigure**, section 7 after the paragraph describing the dial: the dial at setting 3, three cells' rates against the setting with their values at 3, and a row of trials split into the half the fit learns from and the half R² is scored on (100 and 100 on the page), with a walk-through. **NeighbourhoodsFigure**, before KindsFigure: three dials of preferred settings, spread, aligned and opposed.

Checks: rebuilt; new and changed figures looked at in screenshots at 390, 768 and 1280 px with 16 and 32 px default font. `check_page.mjs` at 390/32, 768/32, 1280/16 and 390/16: opening state clean, 76 lab states with no new fault, no console errors. `check_claims.py` with the 390/32 page text: 0 faults. No practice answer in any new label or caption.

## Diagram recheck (27 December 2026, reviewer)

Rebuilt alone (port 7762). Looked at SortingFigure, SynapseFigure, ReadingsFigure and the new BenchFigure, NeighbourhoodsFigure and MergeEventFigure at 390/32, 768/32 and 1280/16, and read their walk-throughs. `check_page.mjs` at the three sizes: opening state clean, 76 lab states with no new fault, no console errors. `check_claims.py` on freshly rendered 390/32 text, labels and links: 0 faults.

- Required change 1 (SortingFigure): done. Six points, one per dip, every shape visible at 390/32; each unit label sits beside its own ring.
- Required change 2 (SynapseFigure): done. The split starts at the docked vesicle in the terminal, transmitter dots cross the cleft, and "nothing" leaves the terminal. The walk-through matches.
- Required change 3 (NeuronFigure prose): done, with the textbook qualifier.
- Optional (ReadingsFigure caption): done.
- New drawings: MergeEventFigure (no within-cell interval under 2 ms; the merged pair 1.2 ms apart; times marked invented). BenchFigure (dial, three tuning curves with the rates at setting 3 marked, learn/score split; 100 and 100 as on the page; rule marked [choice]). NeighbourhoodsFigure (spread, aligned, opposed). Each is correct, placed where its idea is explained, and has a walk-through.

**Verdict: ACCEPT.**

## Full pass (29 December 2026)
- New drawing: ConnectionFigure (two pyramidal cells, axon of A branching to five contacts on B; spike, response at 1.47 ms, 0.43 mV bar, a failure row), with a two-paragraph walk-through replacing "two numbers missing on purpose".
- Sources: Henze 2000 now carries the 60 µV and the density; Jouhanneau 2015, Markram 1997, Allen & Stevens 1994 and Hill 2011 added with conditions; every bare [source] and its variants named and linked (about 12).
- check_claims: 7 new checks (Hill example solved, both connection studies, Henze count, Hill ratio).

## Review fixes (30 Dec)
- Table row: "60 µV at 50 µm" is marked [choice] (the edge of where Henze saw spikes above 60 µV), tags linked. "fail just as often" → "also fail more often than not". The connection-versus-terminal sentence is marked [ours: a reading, not tested here].
- ConnectionFigure's response is drawn with Jouhanneau's time to peak (6.66 ms) and decay (16.22 ms); both added to the reference entry and checked. Cells enlarged (scale 0.9).

## Review fixes, recheck (30 Dec)
- ConnectionFigure: Jouhanneau's 16.22 ms is their decay time from 80 % to 20 % of peak, not a time constant. The caption and reference entry say so; the drawn response's decay is now solved so that its 80→20 % fall takes 16.22 ms with the peak kept 6.66 ms after the start, and the amplitude bar stands exactly at the peak (8.13 ms after the spike). check_claims solves the shape independently, samples the curve and checks both the peak time and the 80→20 % fall.
