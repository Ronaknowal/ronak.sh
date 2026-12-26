# SSL for Audio & Speech (wav2vec 2.0, HuBERT, AudioMAE)

## Author record

26 December 2026. Design, sources, design review with answers, frozen plan, settings step by step and results: `research.md`.

### What was built

- Page: `src/learn/data/topics/ssl-audio.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/ssl-audio-reading-flow/`
- Lab models and results: `src/learn/data/ssl-audio-model.js`, `src/learn/data/ssl-audio-results.js` (from `make_results.py`)
- Programs, outputs, raw scores: `public/learn-code/ssl-audio/`

### Changes from the frozen plan

- Seven final worlds instead of eight: the third cut of the plan. It paid for a check of the listening step at the real length, decided before any final network was trained.
- Straight readers on names at four minutes only: the first cut.
- The penalty list of the straight readers was widened from 0 to 3 up to 30 for all kinds, because the best stood at the edge. By then the tuned networks had been marked on tray T; the readers had not.
- The pilot's exam of the lost sound had no margin beside the sound, although its text said so. The repaired exam gives much lower scores, and both listeners stay below a table that is told the neighbours. The design review's sentence that they use more of the row was dropped.

### Limits

- Everything measured is about an invented language of 60 words in random order. No published listener was run.
- Settings were chosen at four written minutes in two worlds. The listener with stretches took the tuning step of the listener with single frames; its listening step was checked at 1e-3 to 4e-3.
- Hand rule and listener together were not run in the control worlds.
- The written minutes go round the speakers: 25 voices in one minute.
- Not run: shifted copies of the written minutes, self-training on the hour, a second round of names. The page says so.
- Card time in stage 2: 56.2 minutes of 56 approved, 80 seconds of it estimated.

### Checks on the last build

- `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px root, opening state and 54 lab states: no text over text, nothing outside its frame, no console errors. With the 32 px root two labs are taller than an 844 px window: the hole lab (1,020 px at 390, 865 px above) and, in some states at 768, the minutes lab (857 px). After that run two sentences in sections 4 and 5 changed; 1280 px with 32 px root was checked again.
- `check_claims.py page.txt`: lab models agree with the programs, `report.py` prints its saved output, all listed numbers are on the page.
- `test_audio.py`, `npm run check:content`, link ids against `generated/navigation.js`.
- Every drawing and the three labs looked at. Of the last sections (practice to readiness) only the layout program was used, not the eye.

## Closure (round 1, 26 December 2026, independent reviewer)

**NOT ACCEPTED.** Two blocking points, both closed by a sentence each. Everything else I checked holds; the measured work is sound and unusually candid.

### Blocking

1. **The lost comparison is missing from the opening and from section 8.** The design review's change 6 (`research.md`, "Four are worth sixteen") says: *"Print both comparisons in opening, section 5, answer, closing table and Readiness."* It stands in section 5 and in the Readiness line only. The opening (`ssl-audio.jsx` line 22) and the answer in section 8 (lines 154–161, table included) give 14 / 23 / 17 / 12 at four written minutes and stop there, so a reader who leaves after either carries away "listening plus the rule is the best there is" when the measured best at the page's own budgets is sixteen written minutes with the hand rule (.105 against .123; the difference is +.017 [.007, .027] in the same seven languages). Required: one sentence in the opening and one in section 8 (or a row of the closing table) naming that comparison. In the same sentence, "And the best result, 12, comes from using both" needs its condition: unqualified it is wrong, because the lowest number on the page is .080 (both ways, sixteen minutes).

2. **Section 7 does not say that the stretch listener never had its own step size for learning to write.** The frozen plan gives P8 P1's tuning setting (2e-3) without a list of its own; `data-provenance.md` records it, the page does not. Section 7 (line 132) prints "In writing the stretches were *worse*, by 0.014 edits per sound (0.004 to 0.024)" — a difference of the size that a step-size choice moves in this very experiment (P1's writing-step curve runs .133 / .106 / .096 / .101 / .127). Section 5 gives exactly this caveat for the rule-and-listener lead (".020 with their own steps, .013 with the same step"); section 7 should carry one too. Mitigating, and worth saying in the same clause: P8 lost at both listening steps it *was* searched over at the real length (.118 / .115 against P1's .096 / .102 / .099), so the direction is unlikely to turn.

### Minor (not blocking)

- `SslauFigures.jsx` `LengthFigure`, lower panel: in world 107 the two values are .1077 and .1085, and `Mark hollow` fills with `ink.ground`, so the hollow mark hides the filled one completely. The reader sees one point where there are two. Draw the hollow mark first, or give it `fill="none"`.
- The straight readers' penalty list was widened from {0, .3, 3} to {0, .3, 3, 10, 30} after the tuned networks had been scored on tray T (`research.md`, 08:42). It favours the rivals, so it cannot inflate the method, and it followed the pre-agreed edge rule — but `data-provenance.md`'s sentence about the widening should say when it happened.
- Section 4, line 91: "the first three keep it in each of the seven languages" — in fact all four arms keep the order in all seven worlds at all three sizes.
- Section 3 quotes 0.25 for 100 heaps of spectral features (HuBERT Table IV) and the section 6 table gives 0.243 for the same thing (Table V). Both are right; naming the table in section 3 would save a double-take.
- The minutes lab's axis label "written minutes" overhangs the bottom of its `svg` box by 3.2 px at 768 px / root 32 and 1.0 px at 390 / 32. Nothing is clipped (`overflow: visible`); cosmetic.
- Code blocks scroll sideways at every width — the known shared follow-up, noted and not blocked.

### What holds

- **Nothing is claimed about how the clips sound.** No `<audio>` element, no audio file in the bundle, no qualitative sound claim anywhere; section 1 states the limit outright.
- **Every number recomputed from `runs/scores.jsonl` and `runs/lost.jsonl`** with my own script (7 final worlds 101–107, t intervals): the whole section 4 table to three decimals, the four headline figures (+.014 [.004, .023]; +.040 [.030, .049]; +.017 [.007, .027]; −.009 [−.022, .005]), the leads .041 / .028 / .018, HP − P1 at sixteen (−.007, upper end −.0001), stretches in writing +.014 [.004, .024], the lost sound 25 / 36 / 47 / 52 with +.107 [.088, .127], the three control worlds and their .010 lead. All agree with the page. The opening's and section 8's 14 / 23 / 17 / 12 are .1449 / .2279 / .1732 / .1227.
- Hand arithmetic of sections 2, 3 and 6 and of practices 1, 2 and 3 solved independently: .489, 14.7, 26.9, .693, .325, .531, 102,400, ln(1+m), p = .0252, 26.4 frames / 264 ms, .75, ln 41 = 3.71, ln 40 = 3.69. All right.
- **Papers, opened as page images:** wav2vec 2.0 Appendix A ("14.7 time-steps, corresponding to 299ms", "about 49%", "the task becomes trivial when spans with length one are masked, leading to poor performance") and Table 5 (baseline p = .075 → 7.97; M = 8 → 8.33, M = 12 → 8.19, M = 15 → 8.43); HuBERT Tables IV and V (MFCC-100 PNMI .251/.253; Table V α = 1.0: .243/17.86, .276/18.40, .637/11.91, .704/10.75, .809/10.38, and α = 0.0 MFCC-100 96.37). Every figure the page quotes from these two papers is right, including the 96.4% for naming visible frames. The other papers were not reopened; the ledger addition is taken as read for them.
- **Fairness of the rivals:** every arm, whole network and straight reader, is scored on the same tray T (worlds 101–107, the 20 exam speakers) — checked row by row in `scores.jsonl`. Writing settings were chosen at four minutes on tray V for all ways alike; both searches were widened at their edges for all kinds alike. The one departure is the timing noted above.
- **Programs rerun here and identical byte for byte:** `holes.py`, `names.py`, `listen.py` (3m05 on one thread; `3.99 … 1.80`, `0.365`, `0.276`). `test_audio.py`: all checks passed. `report.py` reprints `results.stdout.txt` exactly.
- `check_claims.py page.txt` on a plain Windows console (PowerShell): hole lab 15 states, names lab 121, minutes lab 164, "all numbers found", exit 0, and it writes nothing into the repository.
- `ssl_eval.py` equals the frozen shared ruler (`57a18bcb…`), as the README claims.
- All 30 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: no mismatch. No topic source is newer than the build start (10:20:58; latest source 10:16:14, dist 10:21:17). No local path and no user name in any shipped file.
- **Layout** at 390, 768 and 1280 px with a real 16 px and a real 32 px default font (six passes, Edge persistent profile): no page overflow, no label under 12 CSS px, no label outside its drawing, no label over a label, no clipped cell, no KaTeX error, no console error, in the opening state and across 220 lab states per pass. Control distance measured by the single rule (gap from each control to the nearest edge of each thing it changes): no gap anywhere near one viewport height — the controls of all three labs sit between their drawing and their readout. The tall labs the author flagged (hole lab 1,033 px at 390/32, minutes lab 954 px at 768/32) are therefore not a control-distance fault. The two sentences changed after the author's layout run were covered again at all six sizes, and the sections the author never looked at (end of 8, Run it yourself, Practice with every solution open, Further learning, references, Readiness) were covered both by the scripted pass and by eye at 390/32.
- Labs: every reachable state swept (hole lab 5 × 3 plus reseeds, names lab both sliders over their whole range × both heap modes, minutes lab every slider step × all three rivals). Readouts are sane at both ends; the model code was read and its formulas recomputed. No state is shared across sections; each lab opens in the state its prose describes, and the minutes lab opens on the hand rule as the design review asked.
- **No practice leak.** The four computable answers (.0252 / 26.4 / 264; .75; 3.71; 3.69) appear nowhere but in their own solutions — searched in the body, the drawing labels, every lab readout of every swept state, all program sources and outputs, the raw score files and the provenance. The names lab cannot reach .750 (brute-forced over all 121 states); the hole lab cannot reach M = 20 or a 40% share.
- `find-jsx-comma-text.mjs` clean; no JSX line-break run-on in any topic file; no process word in learner-facing text (the four hits are the papers' authors and a press that was never recorded); all 13 topic links resolve in `generated/navigation.js`.
- Design-review changes 1–5 and 7–14 are all carried out; only change 6 is half done.

### Not checked

- Only Edge headless; no other engine, and no real device.
- `study.py` and `prepare.py` were not rerun: they need the card or half a minute a world, and no card time was spent on this review.
- data2vec Table 2, Audio-MAE Table 2, BEST-RQ Table 5 and wav2vec 2.0 Tables 1, 4 and 9 were not reopened; the author's ledger addition is taken as read for those nine figures.
- Processor time used: about four minutes (three of them `listen.py`). No card time.

## Author's corrections after round 1 (26 December 2026)

1. Opening, section 8 and its closing table now name the lost comparison: 16 written minutes with the hand rule .105 against .123 for both ways at 4 minutes, +.017 [.007, .027]. "The best result" carries its condition, and the table names .080 as the lowest number.
2. Section 7 says that the stretch listener had no writing-step search of its own, that such a choice moves the single-frame listener by about as much, and that stretches lost at both listening steps tried at the real length (.118 / .096, .115 / .102).
3. Minors: in the lower panel of the length drawing the hollow mark is a larger ring behind a smaller dot, so both show at world 107; `data-provenance.md` says when the penalty list was widened; section 4 says all four ways keep the order; section 3 names Table IV beside .25; the minutes lab and the result drawing are 6 units taller, so the axis label lies inside.
4. Bounds and approximate words read again against the raw scores: "about a third" and "about as few" in sections 5 and 4 replace two exact-sounding phrases.
5. `check_claims.py` now also checks points 1 and 2 against the raw scores. Layout program run again at all six sizes. No new experiment.

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**ACCEPT.** Both blocking points are closed, every minor is repaired, and the two phrases the author softened on their own are right. No regression found. Build start 11:13:57, dist written 11:14:10; the newest topic source is `ssl-audio.jsx` at 11:00:47, so the page I read is the repaired one.

### Blocking point 1 — closed, and the conditioned claim is exactly true

The opening now ends: "The best result *with four written minutes*, 12, comes from using both. More writing would still beat it: sixteen written minutes and the hand rule, without the hour, make 11." Recomputed from `runs/scores.jsonl`:

- .1227 is the lowest four-minute mean on the page — lower than every other arm and every straight reader at four minutes. "The best result with four written minutes, 12" is exactly true, and the italic condition is the whole of what was missing.
- .1054 → 11 is the right rounding of the hand rule at sixteen minutes, on the same scale as the 14 / 23 / 17 / 12 beside it.
- "More writing would still beat it" is backed by +.0173 [.0071, .0275], an interval clear of zero.

A reader who stops at the opening now carries away all three things the page actually measured: the hour helps at a fixed budget, a rule of a few lines gets most of that, and more writing still beats the lot. Section 8 states it in full (.105 against .123, the lead .017 [.007, .027], "the hour does not replace twelve more minutes of writing" — and 16 − 4 = 12), and its closing table has the new choice row with .080 named as the lowest number on the page. .0798 is indeed the global minimum over every arm, reader and size.

### Blocking point 2 — closed; the left-out .099 is right, not convenient

Section 7 now says the stretch listener had no writing-step search of its own and took the single-frame one, and keeps the mitigation in the same paragraph with the paired listening steps (.118 against .096, .115 against .102 — both confirmed in `settings.stdout.txt`), ending "the direction will probably stay, but the 0.014 may not". That is the right strength.

On the omitted third listening step: at 6,000 steps the single-frame listener was run at 2e-3, 4e-3 and 8e-3 (.096, .102, .099) and the stretch listener only at 2e-3 and 4e-3. There is no stretch run at 8e-3, so .099 has no partner and could not enter a paired comparison. Nor would it have helped the stretches if quoted: all three single-frame values (.096, .099, .102) lie below both stretch values (.115, .118), so showing it would widen the gap, not narrow it. The omission is correct, and the page's "two step sizes for the listening on both" is literally true of both arms.

One wording note on that paragraph, not blocking: "that choice alone moves the single-frame listener by about as much". The single-frame writing-step curve in the two tuning languages is .133 / .106 / **.096** / .101 / .127 for 5e-4 / 1e-3 / 2e-3 / 4e-3 / 8e-3. Forcing it one or two steps off its best costs .005 to .010; across the whole searched list the swing is .037. So .014 sits inside what the choice can do, but "about as much" is nearer the upper reading than the lower one. It errs toward caution about the page's own result, so it misleads nobody; "by .005 to .010 between neighbouring steps, and by more across the whole list" would be exact.

### The two phrases softened without being asked — both right

- Section 5, "about a third of that lead may be tuning": the lead is .02015 with own steps and .01345 with the same step, so tuning accounts for .0067 of .02015 = 33.2%. Exact.
- Section 4, "0.146, *about as few* as the tuned listener without the rule": the frozen hand-rule-and-listener reader is .1465 and the tuned listener .1449, a paired difference of +.0016 [−.0096, +.0128], with the reader worse in 3 of the 7 worlds and better in 4. The two are indistinguishable, so "about as few" is the right strength — and a real repair, because the earlier "as few as" asserted an equality the numbers do not quite hold.

### The other minors — all repaired

- `LengthFigure` now draws the hollow mark at size 5 first and the filled one at size 2.2 over it. Looked at it at 390 px / root 32: at world 107 (.1077 against .1085) the small dot sits plainly inside the ring, and both marks read at every other world too. (The key still draws both at size 4.4, so the key's filled dot is larger than the plot's; fill and shape still tell them apart. Cosmetic only.)
- `data-provenance.md` now dates the widening of the penalty list: "after the tuned networks had been marked on tray T, but before any straight reader was marked there; it can only help the rivals and the two frozen listeners." Accurate on both counts.
- Section 4 now says the order holds "at every number of minutes and in each of the seven languages" — true of all four ways at all three sizes, as I recomputed.
- Section 3 now names Table IV beside the .25 and points at the .243 of the section 6 table. Both figures are right and the reader is no longer left to reconcile them.
- The result drawing (214 → 220 units) and the minutes lab canvas (156 → 162) are 6 units taller. Re-measured: no `text` lies outside its `svg` box at 768/32 or 390/32 — the "written minutes" overhang is gone.

### Regressions — none

- Layout at 390, 768 and 1280 px with a real 16 px and a real 32 px default font, six passes: no page overflow, no label under 12 CSS px, none outside its drawing, no label over a label, no clipped cell, no KaTeX error, **no console error**, in the opening state and across the full lab sweep in each pass. Control distance by the single rule: no gap approaches one viewport height in any pass. Only the known shared follow-up remains (code blocks and the hidden KaTeX MathML spans scroll sideways) — noted, not blocking.
- Lab readouts are identical to round 1 in every swept state at every size; `check_claims.py` re-verifies 15 hole states, 121 names states and 164 minutes states against Python, and `report.py` still reprints `results.stdout.txt` exactly.
- `check_claims.py page.txt` on a plain Windows console (PowerShell): "all numbers found", exit 0. Its new assertions derive the opening's "11", section 8's whole sentence with its interval, the ".080, the lowest", and section 7's two listening-step pairs from the raw scores, so those four repairs are now machine-checked.
- All 30 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: no mismatch. No topic source is newer than the build start. No local path or user name in any shipped file; no process word in learner-facing text; `find-jsx-comma-text.mjs` clean and no JSX line-break run-on; the four computable practice answers still appear nowhere but in their own solutions.

### Not checked this round

No new experiment was run and none was needed. I did not rerun `holes.py`, `names.py`, `listen.py` or `test_audio.py` — none of them changed, and all four reproduced byte for byte in round 1. The papers were not reopened; the figures quoted from wav2vec 2.0 and HuBERT were verified against the page images in round 1 and are unchanged. Only Edge headless. No card time; a few processor seconds.


## After round 2 (editor)

Took the non-blocking wording note: section 7 now says the step choice moves the single-frame listener by 0.005 to 0.010 between neighbouring steps and by more across the whole list, instead of "by about as much". The reviewer was right that the old phrase leaned to the upper reading, even though it erred against the page own result. The key marks at size 4.4 against the plot 5 and 2.2 are left; fill and shape still tell them apart.

## Re-review on Opus 5.5 (round 1)

26 December 2026, independent re-reviewer, full fresh closure review. Build `dist-rr-sslaudio` started 20:04:13; the newest topic source is `ssl-audio.jsx` at 11:36:10, so the page read is current. Evidence and my own programs: the scratch folder `closure/rr-sslaudio/` (`recompute.py`, `mutate.py`, `look.mjs`, `dump.mjs`, `out/`).

**NOT ACCEPTED.** The measurements, sources, labs and drawings hold. Six blocking points remain. Three are about wording: an interval that holds 0 is described as a lead or as equal. One is a checker that cannot catch numbers moved between sentences. One is the process word "version" in shipped text, and one is a raw caret in prose.

### Blocking

1. **Section 5, `ssl-audio.jsx` line 101: a tie is worded as reaching the target.** "The rule and the listener together do reach four times, if the other side has nothing but its written minutes." Rule and listener with 4 minutes minus written minutes only with 16 minutes is −0.0085, 95% t interval (−0.0222, +0.0052), lower in 5 of 7 languages: not settled. The page's own table prints this interval. Replace with: "Against sixteen written minutes alone, rule and listener together with four are not settled: −0.009 (−0.022 to 0.005). They may reach a saving of four times, or fall just short of it."
2. **Section 5, line 107: a lead that is not settled.** "The listener is still ahead, but by 0.010 and not by 0.028." In the three control languages, listener minus hand rule is −0.0103, t interval with 2 degrees of freedom (−0.0320, +0.0114): not settled, even though it is lower in 3 of 3. The closing table itself says "not settled" for this row, so section 5 and section 8 disagree. Replace with: "The listener's average is lower by 0.010, against 0.028 in the main languages. With three languages that is not settled: the interval runs from −0.032 to 0.011."
3. **Section 4, line 93: a tie is worded as equality.** "With the rule before it, the frozen listener makes 0.146, about as few as the tuned listener without the rule." The difference is +0.0016 (−0.0096, +0.0128), lower in 4 of 7. Replace with: "With the rule before it, the frozen listener makes 0.146. Against the tuned listener without the rule (0.145) that is not settled: +0.002 (−0.010 to 0.013)."
4. **`check_claims.py` does not tie numbers to their sentences.** I ran a mutation test on copies of the page text. Each change below still printed "all numbers found" with exit 0:
   - the opening's "makes 23" changed to "makes 32";
   - "down to 17" changed to "down to 19";
   - the two cells of the listener row in the 4-against-16 table swapped;
   - "not settled" in the closing table changed to "settled";
   - "do reach four times" changed to "clearly beat four times";
   - "The order is the same" changed to "The order changes";
   - "about as few as" changed to "far fewer than".

   A changed cell in the section 4 table is caught (exit 1), so the checker can fail, but only where whole rows are checked. The causes:
   - `need(*["{:.0f}".format(...)])` finds "23", "17", "14" and "12" anywhere on the page, for example inside "0.023".
   - `need(*[span(a, b) ...])` finds each interval anywhere, whatever its column.
   - Nothing compares settled or level wording with its interval.

   Required changes:
   - Check the opening as whole phrases ("where the same network without the hour makes 23", "already gets down to 17", "The best result with four written minutes, 12").
   - Check the 4-against-16 table and the control table as flattened rows: name of the way, then the cells in order, as the section 4 table already is.
   - For each comparison sentence, derive its word from the interval: "settled" or a stated lead only where the interval excludes 0, "not settled" otherwise. This covers points 1 to 3, the closing-table control row and the 16-minute rule-added sentence.
   - Rerun the mutation test until every change above fails.
5. **Process word "version" in shipped text (the binding ruling lists "version").**
   - `ssl-audio.jsx` line 35: "In a first version speakers differed" becomes "In the first form of the language, speakers differed".
   - Line 107: "In the first version, with a frozen listener, the rule even won." becomes "In the first form of the language, with a frozen listener, the rule even won."
   - `public/learn-code/ssl-audio/data-provenance.md`: "1 to 3: first version." becomes "1 to 3: the first form of the language."; "Version 1 had 80 words" becomes "The first form had 80 words"; "Version 2 has 60 words" becomes "The present form has 60 words".
   - Re-hash both files in the ledger row.
6. **Raw caret in prose, `ssl-audio.jsx` line 56 (FlowCheck answer).** It renders as "1 − 0.2^(1/10) = 0.149". Replace the sentence with: `The chance p is now <M>{"1 - 0.2^{1/10} = 0.149"}</M>, and the mean hole is <M>{"0.8 / (0.2 \\cdot 0.149) = 26.9"}</M> frames.`

### Minor

- Section 7, line 145 (BEST-RQ): "just as with names from learned codebooks (1.6% and 2.9%, 1.6% and 3.1%)". The Transformer quantiser's 3.1 is not "just as" 2.9, and the paper gives one run with no spread. Replace with: "close to the figures with names from trained quantisers (1.6% and 2.9%, 1.6% and 3.1%; one run each, no spread given)".
- Section 6 table caption, line 113: the Table V models were trained for 100,000 steps and then learned from 10 written hours (paper, section IV-D). Replace with: "HuBERT, base size, 960 hours of English without transcripts, 100,000 listening steps. Word errors after learning from 10 written hours, on LibriSpeech dev-other (Table V of the paper)".
- Closing table row "little time for training" (line 163), third cell. Name the simple rival that wins there: "0.146 at four minutes; without the rule 0.195, which loses to the hand rule with a network that keeps learning (0.173)". That result is settled: +0.022 (0.003 to 0.040).
- Readiness, line 247: "and it beat a hand rule against different throats, by less" becomes "and it beat a hand rule against different throats, by less (where speakers differ only in throat and microphone, that lead was not settled in three languages)".
- Section 1, line 32: "keep the one that makes it most like the written minutes". `data-provenance.md` says the rule's heaps come from the first written minute only, at every number of minutes. Write "most like the first written minute", and say in the provenance that a reference from more minutes or from the hour was not tried.
- Names lab: the option "each split at random" halves every heap exactly, so the readout "nothing gained" shows the expected value, not a random split. Rename the option to "each split in half".
- Strip drawing: the last sound label "j" is wider than its narrow cell at the right edge (looked at at 390/32 and 768/32). Cosmetic.
- Listening drawing: "loss = -ln(...)" uses an ASCII hyphen. Use "−".
- Straight readers: five kinds chose 400 steps, the lower end of {400, 1,200}. The penalty is chosen from the inside of its list for every kind, so the edge matters little, but the provenance could say so.
- Code blocks scroll sideways at every width. This is the known shared follow-up; noted, not blocking.

### What holds

- **Every success line and printed comparison recomputed from `runs/scores.jsonl` and `runs/lost.jsonl` with my own program.** I used paired differences over worlds 101–107 and a t interval (df 6; df 2 for the control worlds).
  - All of section 4's table to three decimals.
  - The order L > H > P1 > HP in every world at 1, 4 and 16 minutes.
  - +0.014 (0.004, 0.023), +0.040 (0.030, 0.049), −0.009 (−0.022, 0.005) and +0.017 (0.007, 0.027).
  - The leads 0.041, 0.028 and 0.018, all settled.
  - Rule added at 16 minutes: −0.007 (−0.0142, −0.0001), settled by a hair, so "ends at zero" is fair.
  - Stretches in writing: +0.014 (0.004, 0.024).
  - Lost sound: 25, 36, 47 and 52; stretches over single frames +0.107 (0.088, 0.127).
  - Control means 0.145, 0.098 and 0.088.
  - The share of the gain the rule gets: 66%, so "more than half" is right.
  - 0.105 against 0.123, and the 11 in the opening.
- **Hand arithmetic** of sections 2, 3 and 6, the FlowChecks and practices 1 to 4 solved independently: 0.489, 14.7, 0.149, 26.9, 0.693, 0.325, 0.531, 102,400, 0.0252, 26.4 / 264 ms, 0.75, ln 41 = 3.71, ln 40 = 3.69, 100 frames.
- **Sources opened once each at arXiv, as page images in the PDF viewer** (none refused):
  - wav2vec 2.0: Table 1 (10 min, LARGE LV-60k, Transformer LM, 4.8 / 8.2), Table 4 (7.97, 8.58, 11.18, 12.18, three seeds, dev-clean and dev-other together) and Table 9 (None: 40.2 / 38.7).
  - HuBERT: Table IV (MFCC-100 PNMI 0.251 / 0.253) and Table V (0.243 / 17.86, 0.276 / 18.40, 0.637 / 11.91, 0.704 / 10.75, 0.809 / 10.38; α = 0 gives 96.37; mask start p = 8%).
  - data2vec Table 2 (15.6 / 15.3 / 12.3; 10.3 / 10.1 / 8.4).
  - BEST-RQ Table 5 (1.6 / 2.9, 1.6 / 2.9, 1.6 / 3.1) and Figure 2's caption.
  - Audio-MAE Tables 1c and 2 (local decoder: AS-2M 47.3, SPC-2 98.3, SID 94.8).

  Every figure the page quotes from these tables is right. These page images close the gap left by the author's ledger addition, which was read through ar5iv as text.
- **Rivals.** Every way and every straight reader is scored on tray T of the same seven worlds. Step-size lists for writing (5e-4 to 8e-3) have their best inside the list for all four ways, and the penalty lists for all seven readers likewise. The hand rule is named in the opening, sections 4, 5 and 8, the closing table and Readiness. The 16-minutes-with-the-rule comparison is in the opening, section 5, section 8 and the closing table.
- **Programs.** `holes.py` and `names.py` were rerun on copies and match their saved outputs byte for byte. All three Output blocks on the page equal their `.stdout.txt` files. `check_claims.py` on the current page text: "all numbers found", exit 0, and it writes nothing into the repository.
- **Ledger.** All 30 raw-byte SHA-256 hashes in `ledger-row-proposal.json` and all 31 in the progress ledger row match. The review.md hash will change with this section, as expected.
- **Layout**, Edge headless with a persistent profile, one size per call: 390/32, 768/32 and 1280/16.
  - Direct load: no page overflow. Equations do not scroll. No KaTeX error, no console error, no mid-word split (only "line-up" breaks at its hyphen at 1280/16).
  - Labels: none under 12 px; none outside its drawing; none on another label. elementFromPoint finds no covered label. The line-crossing sampler (200 points along every stroked path, line, rect and circle) finds no crossing. The only flags are the sound letters sitting in their own grey cells, which is intended.
  - Lab sweep, 428 states per size: hole lab 5 × 3 × 4 draws; names lab 11 × 11 × 2; minutes lab 41 × 3. Same clean result in every state.
  - Largest control-to-element gap: 203, 320 and 338 px at 390 (viewport 844); 194, 493 and 582 px at 768 (viewport 1024); 146, 225 and 314 px at 1280 (viewport 900).
  - I LOOKED at every drawing and lab at all three sizes, including the extremes (hole 16 / 70% and 1 / 30%, names 100 / 0 split and 0 / 100, minutes 0.05 with "both together" and 0.45 with the hand rule). The hollow and filled marks of the length drawing both show at world 107. No green or olive: the colours are blue, coral, amber, violet and greys. CSS braces are balanced (46 / 46).
- **Leaks.** The practice answers (0.0252, 26.4, 264, 0.75, 3.71, 3.69, ln(1 + 39), "39 of", "100 frames" for strokes) appear nowhere outside the practices: not in the body, the drawing labels and aria labels, any of the 1,284 lab readouts, the bundle files or the results module. The names lab cannot reach 0.750.
- **Sound.** There is no audio element and no audio file in the bundle. Nothing on the page says how a clip sounds ("We say nothing about how it sounds").
- **Borders and hygiene.**
  - Frames and bands and CTC are linked to Audio Sampling and Speech Recognition, not taught again; neither of those lessons mentions wav2vec or HuBERT.
  - V-JEPA Extensions sends sound to this lesson and covers A-JEPA and Audio-JEPA from abstracts; this page does not touch them.
  - No local path, user name, "design", "review" or "coordinator" in shipped files. "Frozen" is used only as the defined term for a network that stops learning.
  - `find-jsx-comma-text.mjs` is clean, and there is no JSX line-break run-on.

### Not checked

- wav2vec 2.0 Appendix A and Table 5: not reopened (round 1 read them as page images; the figures are unchanged).
- Read neither as page images nor as text by me: the fairseq code, the Pasad papers, the Hugging Face page, and the text-only claims "top eight layers" (data2vec), "400 ms" (BEST-RQ) and Audio-MAE's masking ablation.
- `listen.py`, `study.py`, `prepare.py` and `test_audio.py` not rerun.
- Sizes 1280/32, 390/16 and 768/16 not run this round.
- Only Edge headless.
- Processor time about 1.5 minutes; no card time.

## Corrections (re-review round 1)

26 December 2026, repair author. Every number the re-review brought was first recomputed with its own `recompute.py` from `runs/scores.jsonl` and `runs/lost.jsonl`; all agree (paired t intervals, df 6 and df 2). No new runs; about one processor minute (checker, two mutation runs).

### Blocking

1. **Section 5, B1.** Replaced with the reviewer's text: "Against sixteen written minutes alone, rule and listener together with four are not settled: −0.009 (−0.022 to 0.005). They may reach a saving of four times, or fall just short of it." (−0.0085, interval −0.0222 to +0.0052; lower in 5 of 7.) The following "is then ahead of both" stays: both rows against sixteen minutes with the rule are settled (+0.040, +0.017).
2. **Section 5, B2.** Replaced with the reviewer's text: "The listener’s average is lower by 0.010, against 0.028 in the main languages. With three languages that is not settled: the interval runs from −0.032 to 0.011." (−0.0103, −0.0320 to +0.0114.) Section 5 and the closing table now agree.
3. **Section 4, B3.** Replaced with the reviewer's text: "With the rule before it, the frozen listener makes 0.146. Against the tuned listener without the rule (0.145) that is not settled: +0.002 (−0.010 to 0.013)."
4. **`check_claims.py` rebuilt.** The lab and `report.py` checks are unchanged. The page part now reads the page's innerText with its line structure and checks:
   - every table (section 4, the 4-against-16 table, the control table, four closing-table rows) as whole rows, cells in order;
   - the opening, section 8, and every comparison sentence as whole phrases built from the raw scores. No bare digits are searched anywhere.
   - every settled / not-settled / "loses to" / "ahead of both" / "does not quite reach" / "ends at zero" / "fewer than either" / "more than half" / "the order is the same" word is derived from its interval or raw scores, so the opposite wording cannot pass.
   - "best with four minutes" and "0.080, the lowest" are asserted as the minimum over every arm and reader.

   On the rendered page: "all numbers found", exit 0. The reviewer's `mutate.py`, run on a copy pointed at the new page: all six of its eight changes that still find their pattern exit 1. The two rewritten sentences ("do reach four times", "about as few as") no longer exist; their equivalents are in my own list. My own mutation test (35 changes: the reviewer's seven adapted into nine, plus 26 more covering B2, Readiness, the closing-table rows, the s4 "loses to", the leads, the opening and section 8 numbers, the control row, intervals, "ends at zero", "still beat it", "about a third", "fewer than either", "does not quite reach it", "not enough"): every change exits 1, the unchanged page exits 0.
5. **"version".** Section 1 now reads "In the first form of the language, speakers differed", and section 5 "In the first form of the language, with a frozen listener, the rule even won." In `data-provenance.md` the reviewer's three replacements are applied ("1 to 3: the first form of the language.", "The first form had 80 words", "The present form has 60 words"). The technical references line also said "in the web versions of the papers"; it now reads "Read online on 26 December 2026." No "version" is left in any shipped file. Both files are re-hashed in the ledger row.
6. **FlowCheck caret.** The answer now uses `<M>{"1 - 0.2^{1/10} = 0.149"}</M>` and `<M>{"0.8 / (0.2 \\cdot 0.149) = 26.9"}</M>`. I looked at it opened at 390/32: it renders as a superscript 1/10 with a proper minus and dot, and nothing overflows. 1 − 0.2^0.1 = 0.1487 and 0.8 / (0.2 · 0.1487) = 26.9, unchanged.

### Minor

- **BEST-RQ.** Applied the reviewer's text ("close to the figures with names from trained quantisers (1.6% and 2.9%, 1.6% and 3.1%; one run each, no spread given)").
- **HuBERT caption.** Applied the reviewer's text (100,000 listening steps; 10 written hours). I did not reopen the paper (no new reads in this task). The figure matches the reviewer's page-image reading of section IV-D.
- **Closing table, "little time for training".** The third cell now reads "0.146 at four minutes; without the rule 0.195, which loses to the hand rule with a network that keeps learning (0.173)". Settled: +0.0216 (0.0032 to 0.0400). The checker derives "loses to".
- **Readiness.** Now "…by less (where speakers had no personal way of saying single sounds, that lead was not settled in three languages)". I did not use the reviewer's "differ only in throat and microphone". The control worlds also keep pitch, tempo, the noise and the glides (`data-provenance.md`: "take the deviations out again and keep everything else"). "No personal way of saying single sounds" is the exact description.
- **Line 32 and the provenance.** Now "most like the first written minute" (`prepare.py` line 67, `hand_rule(keep['a'][:25])`). `data-provenance.md` adds: "A reference built from more written minutes, or from the hour, was not tried in the runs on this page."
- **Names lab option.** "each split at random" is now "each split in half". The label fits its button at 390/32.
- **Strip drawing "j".** A sound letter is now drawn only if its cell is wider than 9.5 units (was 7). At 390/32 the narrow last cell is left without a letter. At 1280/16 the "j" still shows, inside its wider cell. The aria label still names every sound. No other letter is lost (compared with the reviewer's 390/32 picture).
- **"−ln" minus. Already right; no change.** The source has U+2212 (`loss = −ln(chance of name 31)`). The reviewer's own `labels.json` shows "−" too. In the monospace drawing font the minus glyph is as short as a hyphen, which is probably why it looked like one.
- **400 steps.** `data-provenance.md` adds: "Five kinds chose 400 steps, the shorter of the two; shorter runs were not tried. Every chosen penalty lies inside its list." This was checked: hand rule, names, names after the rule, untrained network and frozen hand rule and listener chose 400; the penalties are .3, 3 and 10, all inside 0 to 30.
- **Code blocks scrolling.** The known shared follow-up; not a topic file.

No reviewer number was wrong. The only correction to the re-review is the "−ln" item, which was already right.

### Checks

- Build `node scripts/build-one-lesson.mjs dist-sslaudio-fix 7755 …`, rebuilt once after the references line changed. Edge headless, one size per call, with the reviewer's `look.mjs` pointed at port 7755:
  - **390/32:** no page overflow; no KaTeX error, no console error, no mid-word split. The only label flags are the sound letters inside their own grey cells (intended, as in the re-review). Largest control gaps 203 / 320 / 338 px (viewport 844), 428 lab states.
  - **1280/16:** same, plus "line-up" breaking at its hyphen as before. Gaps 146 / 225 / 314 px (viewport 900).
- Looked at: the strip drawing (390/32, 1280/16), the listening drawing (390/32), the FlowCheck answer opened (390/32), and the names lab with "each split in half" (390/32).
- `node scripts/find-jsx-comma-text.mjs` on the three changed .jsx files: clean. `npm run check:content`: exit 0. Server stopped by its pid; `dist-sslaudio-fix` deleted.
- `ledger-row-proposal.json` is revision 2, with the current ledger row (revision 1) unchanged in `previousRevisions`. Changed hashes: `ssl-audio.jsx`, `SslauFigures.jsx`, `SslauLabs.jsx`, `data-provenance.md`. `make_ledger_row.py` still writes revision 1 and was not used this time.

## Re-review recheck (round 2)

26 December 2026, the same re-reviewer. Build on port 7758 started 20:46:23. The newest topic source is `ssl-audio.jsx` at 20:38:03 and `check_claims.py` dates from 20:45:39, so the page I read is the repaired one. Evidence is in the scratch folder `closure/rr-sslaudio/out2/` (my `look2.mjs`, `dump2.mjs` and `mutate2.py`).

**ACCEPT.** All six round-1 blocking points are closed, and I found no regression.

### Round-1 blocking points

1. **Closed.** Section 5 now has "Against sixteen written minutes alone, rule and listener together with four are not settled: −0.009 (−0.022 to 0.005). They may reach a saving of four times, or fall just short of it." My recomputation gives −0.0085 (−0.0222, +0.0052). "Is then ahead of both" stays, and it is right: +0.040 and +0.017 are both settled.
2. **Closed.** The control sentence gives −0.010 (−0.032 to 0.011), "not settled", which agrees with the closing table. My recomputation gives −0.0103 (−0.0320, +0.0114) with df 2.
3. **Closed.** Section 4 gives +0.002 (−0.010 to 0.013), "not settled". My recomputation gives +0.0016 (−0.0096, +0.0128).
4. **Closed.** The rebuilt `check_claims.py` passes on my own 1280/16 text dump of the 7758 page ("all numbers found", exit 0). I ran my mutation test again with 16 changes against the new text. Every one exits 1, each naming the row or phrase that broke. The changes:
   - the earlier seven, with the two rewritten sentences replaced by their new forms;
   - B1, B2 and B3 flipped to "settled";
   - B1's "may reach" sentence dropped;
   - B2's interval end changed;
   - Readiness flipped;
   - "loses to" changed to "beats";
   - a moved 0.195;
   - section 7's 0.014 changed;
   - the lost sound's 47 changed.

   Settled wording is now derived from each interval, and the tables are checked as whole rows.
5. **Closed.** No "version" is left in `ssl-audio.jsx`, the lab components or the bundle's Markdown. The rendered text shows "In the first form of the language" twice. `data-provenance.md` carries the three replacements.
6. **Closed.** The FlowCheck answer renders as math (looked at in the opened state at 390/32). The values 0.149 and 26.9 are unchanged and right.

### Departures from my round-1 wording

- **"−ln": the author is right and my minor was wrong.** The source and the rendered label both hold U+2212: `labels.json` shows bytes e2 88 92. The monospace font draws the minus as short as a hyphen.
- **Readiness wording "where speakers had no personal way of saying single sounds": accurate, and better than mine.** The control worlds 121–123 differ from the main worlds only by taking out the personal deviations; pitch, tempo, noise and glides stay (`data-provenance.md`; `worlds.stdout.txt` shows "own deviations 0.0"). My "differ only in throat and microphone" would have been wrong.
- **Strip drawing: acceptable.** A letter is now drawn only in cells wider than 9.5 units. At 390/32 the last, cut-off cell is grey without a letter; all other letters show, and none overflows. The aria label names every sound. See the minor below.
- **References line "Read online on 26 December 2026.": fine.** It is plain and has no process word.
- **HuBERT caption: correct.** On the page image of the paper in round 1, section IV-D reads "pre-trained for 100k steps and fine-tuned on the 10-hour libri-light split"; the new caption matches it.
- **The other minors, as applied, are right:**
  - "most like the first written minute" (`prepare.py` builds the reference from the first 25 recordings);
  - "each split in half" (fits its button at 390/32);
  - "close to the figures … one run each, no spread given";
  - the closing-table "loses to … (0.173)", settled at +0.022 (0.003, 0.040);
  - the provenance notes on the hand rule's reference and on the 400 steps.

### Regressions: none

- **390/32 and 1280/16, Edge headless, one size per call, 428 lab states each.** Results:
  - no page overflow on direct load;
  - no KaTeX error, no console error;
  - no mid-word split ("line-up" breaks only at its hyphen at 1280/16);
  - no label under 12 px, outside its drawing, on another label, covered (elementFromPoint) or crossed by a line. The only flags are sound letters in their own cells, which is intended.
  - Largest control gaps: 203, 320 and 338 px against an 844 px window; 146, 225 and 314 px against 900.
- **Looked at at 390/32:** the strip, the listening drawing, and the names lab split at 100 / 0.
- **Ledger:** the proposal is revision 2 with revision 1 in `previousRevisions`, and all 30 hashes match.

### Minor (not blocking)

- **Strip caption.** Add after "One column is one frame, 20 ms.": "A cell without a letter at the right edge is a sound cut off by the end of the strip."

### Not checked this round

- 768/32 and 1280/32.
- `listen.py`, `test_audio.py` and the other programs not rerun; their outputs and hashes did not change.
- No paper reopened.
- About 1 processor minute, no card time.

## After re-review round 2 (editor)
Minor applied: strip caption now explains the unlettered right-edge cell. Accepted (revision 2).
