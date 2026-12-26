# Masked Autoencoders (MAE, BEiT, data2vec)

## Author record

26 December 2026. Design, sources, answers to the sixteen points of the design review, the frozen plan with its changes, and the results: `research.md`.

### What was built

- Page: `src/learn/data/topics/masked-autoencoders.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/masked-autoencoders-reading-flow/`
- Lab models, photographs, results: `src/learn/data/masked-autoencoders-model.js`, `-photos.js` (from `make_photos.py`), `-results.js` (from `collect.py` and `make_results.py`)
- Programs, output and runs: `public/learn-code/masked-autoencoders/`

### Experiments on the page (seeds 1000 to 1009, test mats, 10 labels of each weave, 95% t intervals)

| Experiment | Written beforehand | Outcome |
|---|---|---|
| Evened-out minus brightness, 1,000 steps | above .10 | +.354 [.275, .432]; at 4,000 steps +.029 [.019, .039] |
| Brightness passes .6 later | 9 of 10 | 10 of 10 |
| Words minus pixels, raw patches, 1,000 steps | above 0 | +.252 [.159, .344]; words minus word counts +.107 [.047, .167]; at 4,000 steps +.009 [-.010, .029] |
| Slow copy: gain without a lamp minus gain on mats, 1,000 steps | .10 or more | +.341 [.293, .389]; at 4,000 steps -.089 [-.235, .058], lamp-free score at its ceiling |
| 75% minus 50% hidden, evened-out, 1,000 steps | below 0 | -.078 [-.121, -.035]; 25% minus 50% -.030 [-.068, .009] |
| 75% minus 50% hidden, brightness | none | -.339 [-.393, -.284] |
| Tuned: evened-out minus untrained start | above .10 | +.273 [.219, .327] |
| Tuned: brightness / slow copy minus untrained start | none | +.054 [-.013, .120] / -.196 [-.250, -.143] |

### What changed after the design

- All sixteen review points. The withdrawn row of the old tuning table was measured anew with encoders whose names hold every setting; "pretraining can hurt" now has evidence, for the slow-copy start only.
- Contrast .08 to .10 and 64 instead of 128 pictures a step, settled on seeds 30 and 31 before the plan was frozen. Main comparison at step 1,000 instead of 2,000 for the same reason.
- Three later changes for lack of card time, each approved by the coordinator and written down before the scores concerned were seen: training ends at 4,000 steps, tuning at 1,200, no check at 8,000.
- Shares 25, 50 and 75%, without 90%; brightness at 75% as a direct test of the copying explanation. It does not support that explanation, and the page says that we do not know the reason.
- The opening says "every second time", not "one time in four": .48 after 1,000 steps.
- Card time in stage 2: 91.2 minutes, 1.2 over the last limit.

### Limits

- Every arm chose the highest of three learning rates. Words and slow copy had nine trials, pixels three.
- Tuning choices fell mostly on the edge of the three rates.
- The step for the lamp-free sentence was not named in the frozen plan; the main step was used.
- The drawings and all numbers are about invented mats. MAE, BEiT and data2vec themselves were not run; weights were not downloaded.
- Paper numbers were compared with the text of the papers as HTML, not with the printed PDF.

### Checks on the last build

- `check_page.mjs` at 390, 768 and 1280 px, root 16 and 32 px, opening state and 16 lab states: no text over text, nothing outside its frame, no console errors.
- `check_claims.py`: lab models agree with the Python programs; all listed numbers from the runs are on the page.
- `check_practice.py`, `test_mae.py` (9 tests), `report.py` against its saved output, `npm run check:content`.
- Drawings looked at with the final data; the lab pictures were looked at before the final data, on which they do not depend.
- Local folder names were removed from the `starts` field of the three `tuned_*.json` files. No other field changed.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: not yet. Four blocking defects, all in wording; no result, drawing or lab has to change.**

### Blocking

1. **The simple rival is missing where the reader looks for the answer.** The hand-made stripe rule scores .882 with the same ten labels. At the opening's moment (1,000 steps) it beats the brightness trainee by .405 [.347, .462] and is not behind the evened-out one (evened minus rule -.051 [-.110, .008]). Section 5 says so; the opening, section 10 and sections 6 and 7 do not.
   - Opening: one sentence that a hand-made stripe rule with the same labels does as well or better at this point, and that the lead of the second trainee nearly closes with more practice.
   - Section 10: the same, with when each arm passes the rule. Means at the scored steps: words from evened-out patches .905 at 500 (+.023 [.002, .044]); evened-out .978 and words from raw patches .961 at 2,000; brightness .927 at 3,000; slow copy on mats never (.660 at 4,000, -.222 [-.359, -.085]).
   - Section 6: rule beside the word table and in the slow-copy paragraph. Section 7: the best tuned start (.876) is only level with the rule (.882, twenty label draws; difference -.006 [-.040, .029]).
   - The route line sends a first reader to "sections 1 to 7 and 9". Section 10 holds the answer to the opening: add it.
2. **Section 6 hides that the words had nine trials and the pixels three.** The page says it for the slow copy only, although the words are the arm that leads. Say it beside the word table, with the highest-rate limit, and say what a better-tuned rival could change. The tuning means (validation mats, steps 1,000 and 2,000) allow this: brightness .242, .420, .656; evened-out .746, .821, .910 for rates .0005, .001, .002. So evened-out was ahead at every rate tried, even its worst against the best brightness; but brightness gained most from the higher rate, so the size of the early lead may shrink. Words of raw patches (.588 to .829) are not ahead at every setting. Print these scores in `data-provenance.md` too; now they stand only in the design record.
3. **"A grey that occurs on no mat" (section 6) and "The tone ... never occurs on a mat" (readout of the two-answers lab) are wrong for the mats of this page.** `mats.py` draws sine stripes, which pass through 0 and every value between -1 and 1, and the pictures show it. Write that *this pixel* is never that tone, in both places.
4. **Section 6, normalising against collapse.** "They normalise the features so that a constant answer earns less" does not hold for what the vision version and our `copy_features` do: each patch's own feature row is brought to mean 0 and spread 1, so one and the same row for every picture passes unchanged and is still filled perfectly. The paper says only that normalising "helps", and that for vision the slow copy is sufficient. Say that, without the reason.

### Minor

- Blend lab against the text: the text gives 61, 41 and 70% for coffee (means over 30 masks at 224 pixels); the lab opens at 66, 39 and 67% (one mask, 112 pixels). Say that the text's numbers are averages.
- Route lab counts patches from 1, the printed example and practice 1 from 0.
- Practice 3(b): a wide field shows "only" in the averages. Patches on its edge show the step inside too. Write "inside the field".
- `blending.py` says "Nine photographs"; it uses eleven. The comment in `report.py` says that the end step was fixed before the tuning seeds were opened; 4,000 was set after tuning had begun (no score seen).
- `data-provenance.md`: "Two changes of plan" leaves out the dropped check at 8,000 steps; the unnamed step of the lamp-free sentence and the gate for the slow copy are missing (the first is on the page). The word counts use 128 and 64 words, the networks 64 and 32: say so on the page.
- "95% interval" is used in section 5 without a word of explanation or a link to S1's; "not settled" is explained only in section 7.
- Section 5 says blending on evened-out mats "fills almost nothing". At full strength it is worse than grey (-.56 at 50%), at best strength 5%: one clause, as review point 8 asked.
- The link name for the pretext-task lesson (S2) is declared in the page file and never used.
- `research.md` line 257 still has the "up to 1/4" claim. It is not on the page.

### Checked

- Own code (scratchpad `closure/mae/`): shuffle and way back, holes-only loss for both pixel answers, nearest word and word counts, slow copy replayed over 30 steps (largest difference 6e-7), route example, all hand numbers, sizes of lamp and weave from own mats, bill, neighbour chances.
- From the raw runs: every mean, 95% t interval, share, gain over floors and the tuning table agree with the page. The lamp as cause holds at 1,000 and 2,000 steps with the different floors, also as a share of the room left (0.78 more at 1,000); evened-out pictures agree in direction (+.196 [.150, .241]). The search table agrees with the author's log.
- `mats.py`, `route.py`, `report.py`, `ideal.py`, `library_route.py` print their saved output; `test_mae.py` ran to its last test. 113 of 113 hashes agree. No topic source is newer than the build. No local path or user name found in the public folder, data files, components or record.
- Practices 1 to 5 solved; the corduroy table agrees with own drawings (blocks were drawn a little differently). No answer found in body, labels, outputs or lab states.
- Papers: numbers of MAE, BEiT, data2vec, data2vec 2.0, MaskFeat, BEiT v2 and Vanyan found in the text of the PDF files; SimMIM in its HTML version. Claims on Park, Zhang and Fan agree with the text; Balestriero only with the abstract.
- Browser at 390, 768, 1280 px with root 16 and 32 (not 768 at 16), fonts held back four seconds: no page, table or equation overflow, no text on text, no line through a label, no console error; only code blocks scroll. 84 lab states at each size, readouts compared with own formulas; 15 blend states with an own solver. Largest control gap 337 of 1,024 px. Drawings looked at.
- Sixteen design points: on the page or in the record; point 5 (rival) and 15 are incomplete as in blocking 1.
- Copying explanation at 75% hidden: consistent, "we do not know why". Tuned slow copy: told as not predicted and not tested.

### Not checked

Final trainings were not repeated; an own short training did not finish in time. `blending.py photos`, `rivals.py`, `tune_labels.py` and `score.py` were not rerun. Paper tables were not seen as pictures (no PDF renderer here).

## Corrections

Answer of the author to closing round 1, 26 December 2026. All points accepted; no training, result or drawing changed.

**Blocking**

1. The hand-made rule now stands in the opening, section 5 (when it is passed), section 6 (last row of the word table; slow copy .22 behind it at 4,000 steps), section 7 (best tuned start level with it, -.006 [-.040, .029]), section 10 (with a table: first step above the rule for every way of asking), and Readiness. Gain over the rule at 4,000 steps: +.113, +.113, +.093, +.084, slow copy -.222. The route line includes section 10. `report.py` prints all these differences.
2. A paragraph "Was the search fair?" follows the word table: nine trials against three, highest rate everywhere, what survives and what may shrink. All tuning means stand in `data-provenance.md`, copied from the printed output of the search.
3. "A grey that this pixel never is"; lab readout: "This pixel is never ..., only -1 or +1".
4. Compared with the text of data2vec: the authors say that normalising helps against collapse, and that for vision the slow movement was enough. The page now says that, without a reason.

**Minor**

- Text numbers of blending named as averages at 224 pixels; the lab as one mask on a smaller copy.
- Route lab counts from 0, like the programs, the printed example and practice 1.
- Practice 3(b): "inside a field"; the edge is named.
- `blending.py`: eleven photographs. `report.py`: comment on when the two steps were set.
- `data-provenance.md`: dropped check at 8,000 steps, dropped 90% share, unnamed step, gate for the slow copy, search of the word counts.
- Page: word counts used 128 and 64 words, the networks 64 and 32.
- "95% interval" and "not settled" explained and linked at first use in section 5.
- Blending on evened-out mats: worse than one grey tone, 5% at its best strength.
- Pretext lesson linked in section 3. `research.md`: the "up to 1/4" claim withdrawn.
- `check_claims.py` and `check_practice.py` write no cache files; `check_claims.py` also checks the new numbers.

**Checked again:** `test_mae.py` (9), `test_ssl_eval.py`, `check_claims.py` (nothing missing), `check_practice.py`; `route.py`, `mats.py`, `ideal.py`, `report.py` against their saved output; page at 390, 768 and 1280 px, root 16 and 32 px, opening and 16 lab states, no fault; the two changed tables and two changed labs looked at at 390 px.

## Closure recheck (round 2, 26 December 2026)

Independent reviewer, same as round 1. Copy built 05:11:59 on 26 December, served at port 7648; no topic source is newer. Scope: what changed, then regressions.

**Verdict: ACCEPT.** The four blocking points are closed and nothing new blocks.

1. **Hand-made rule: closed.** Recomputed from the raw runs (rule .882): first scored step above it 500 / 2,000 / 2,000 / 3,000 / not by 4,000; after 4,000 steps +.113 [.108, .119], +.113 [.108, .118], +.093 [.078, .109], +.084 [.074, .094], -.222 [-.359, -.085]. Best tuned start minus rule -.006 [-.040, .029]. The opening, sections 5, 6, 7 and 10 and Readiness agree with this. "About a tenth, only with enough practice" follows for the four ways of asking that pass the rule.
2. **Fairness of the search: closed.** Nine trials against three, highest rate everywhere, .746 against .656, and the ranges quoted are all true to the author's search table; the surviving and the doubtful conclusions are separated. No other sentence claims more.
3. **"A grey that this pixel never is": closed**, on the page and in the lab, also at 5% and 95%; at 0 and 100% the lab says that no doubt is left.
4. **Slow copy and normalising: closed**; agrees with the text of data2vec.

Minors of round 1: word counts, patch numbers from 0 (lab, labels, example, practice 1), practice 3(b), provenance (dropped checks, moved gate, unnamed step), interval explained, pretext link: done.

**Regressions: none.** 113 hashes, 0 wrong. `report.py` rerun on a copy: output identical. No text lost at line ends in the changed files, no local paths or names in the public files. Page at 390, 768 and 1280 px, root 16 and 32, fonts held back 4 s: no overflow outside code blocks, no overlaps, no lines through labels, no console errors; 84 lab states at each size agree with own formulas (504, 0 wrong). Changed tables and labs looked at by eye at all six sizes and at the ends of their ranges. No practice answer leaks. The page is still one story, and the short route now reaches the answer.

**Minor, not blocking**

- Section 6, "the only one that has not passed the hand-made rule by the end": true for the five ways of asking at half hidden. Brightness with 75% hidden (.779, section 5) also stays below. "Of these five ways" would be exact.
- Section 10, "learning gained about a tenth here": the last row of the table did not gain. "Where it passed the rule, learning gained about a tenth" would be exact.

**Not checked:** the search scores against raw runs (those networks were not kept), any new training, real phones, screen-reader software.

## After round 2 (editor)
- Section 6: "the slowest of these five ways, and the only one of them that has not passed the hand-made rule".
- Section 10: "where learning passed the rule, it gained about a tenth".
