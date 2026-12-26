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
