# Transfer Learning vs. Meta-Learning: review record

## Author record (26 December 2026)

- **Page:** `src/learn/data/topics/transfer-meta.jsx`; drawings and labs in `src/learn/components/lesson-labs/transfer-meta-reading-flow/`; exact formulas `src/learn/data/transfer-meta-model.js`; measured numbers `src/learn/data/transfer-meta-results.js`, written by `make_results.py`.
- **Programs and all runs:** `public/learn-code/transfer-meta/`. Plan, frozen settings, results and deviations: `research.md`, sections 17 to 21.
- **Checks:** `python -B check_claims.py` (numbers of the page against runs, outputs and arithmetic; writes nothing). `node check_page.mjs <url> <width> <root size> <folder> [shots|text]` (layout, all lab states).

- **Browser (Edge, own profile):** 390, 768 and 1280 px at root 16, 390 and 1280 px at root 32: no overflow, no clipped or overlapping labels, no console errors, labels at least 12 px, both labs (drawing to readout) within one screen of 844 px, in 5 states of the first and 24 of the second. Not checked: 768 px at root 32, reduced motion, screen reader.

### Limits
- One made-up world, five versions, one training run each. Eight versions were planned; time ended after five; decided by the clock, before scores were seen.
- With 20 past clients neither plan is reliably ahead. Those five worlds were scored twice, the second time after the fault of the first closing review was known.
- No run with mixed numbers of marks, none with 50 clients; longer training only in one earlier trial at another step size.
- "Judged on the same ten marks" also learns from half as many marks at each step. The arm that uses all twenty was tried only in two earlier worlds.
- With 200 clients that arm was searched on one tuning world only (four settings).
- The client from outside is scored with the last layer only; the good result of the same-marks arm there is unexplained.
- Paper numbers were read in the ar5iv text of each paper.

## Closure, round 1 (26 December 2026, independent reviewer): NOT ACCEPTED

Own runs used the shipped `painter.py` and the page's error measure; about 5 processor minutes. Error after 5 marks with the learned habit unless named.

### Blocking
1. **The rival in section 6 is still badly set.** One decay serves both the eye and the clients' corrections (`own[who] * (1 - now * decay)`). With 20 clients the search took 3 for the eye, and so 3 for the corrections. Practising learns its own pull. I gave the corrections their own decay (eye .1 : 3 unchanged) and chose it on worlds 902 and 904 by the author's criterion: decay .3 / 1 / 3 / 10 gives .515 / .511 / .531 / 1.12, so 1 (.3 is nearly tied; on the finals it gives .458 at 5 marks, +.036 [-.048, .119]). On the five final worlds:

| Marks | corrections, page | corrections, decay 1 | practising | decay-1 corrections minus practising |
|---|---|---|---|---|
| 3 | .746 | .606 | .622 | -.016 [-.060, .028] |
| 5 | .590 | **.432** | .423 | +.009 [-.049, .067] |
| 10 | .441 | .281 | .239 | +.042 [.004, .081] |
| 100 | .264 | .133 | .120 | +.013 [-.005, .031] |

   Practising gains nothing from finer decays (.01 with 5, 10, 15 on the same worlds: .501, .466, .463). So the lead of .01 to .37 is mostly this setting, and "with 100 marks ready products are level with transfer" falls too (.254 against .133). With 200 clients decay 1 is the best of .1, .3, 1, 3 (world 902): the settled lead of .029 stands. Fix: search this dial for every cell, run it on the finals, mark it on the page as found after the finals, and rewrite sections 1, 6, 8, closing table, practice 6, Readiness, drawing, provenance.
2. **"A rule practised for ten marks": the reason is wrong and the advice fails.** Trained with 3 marks, the practised rule leaves .712 at 3 marks (worlds 920 to 924), against .512 for ready products: difference -.200 [-.274, -.127]. Trained with 1 mark: 1.116 against .842 at 1 mark. The saved runs say the same: transfer's own rule, never practised with ten marks, also loses to the products at 1, 3 and 5 marks (5: .446 against .377, -.069 [-.109, -.029]), and even the true qualities with the one-pull rule only draw at 1 and 3 (.853, .496). What differs is one pull for all directions against the learned habit. Fix: say this; withdraw "practise with as many marks as you will really get" as a repair (sections 2, 5, 8 step 5, closing table, section 1, Readiness); print transfer's own rule beside practising's.
3. **Final answer to the opening.** "Give every past client a correction, and you have most of what can be had" is true only with the learned habit. With five marks and its own rule that plan (.446) loses to the ready products (.377). Fix: name the habit in the answer and the rival in half a sentence.
4. **Section 8 contradicts its own table.** "An eye that never saw gloss cannot be taught it by a last layer" and "Neither plan can supply them" stand beside .19 for an arm that never saw gloss and changes only the last layer. Gloss read off the eyes (worlds 920, 921, 922): untrained .62, .74, .64; corrections .05, .05, .05; practising .01, .10, .02; same ten .84, .83, .84. Fix: the two trained eyes have *lost* gloss; this one kept it.
5. **Triantafillou row lacks a condition that matters here.** In that study the practising methods could start from weights of a classifier trained the plain way, and this often helped. Fix: add it, and soften "a practised method leads".

### Minor
- Marks lab: like 1.5, 2 marks: "marks alone" is 2.05, the line is cut at ±4 and drawn with 2.0. Widen the frame.
- With 200 clients practising's best decay, .3, is the smallest of its list. A smaller one could only help practising; say it in the provenance.
- "Same ten" with 200 clients: searched by me (nine settings, two stops, world 902), .01 : 3 is better: .259 on the finals. Still behind practising, +.085 [.067, .102], and behind the corrections, +.055 [.044, .066]. The conclusion holds; print these or keep the note.
- Section 6, 10 marks: say that several comparisons were made, so an interval that only just leaves out 0 is a hint (now only in the provenance).
- "Often much cheaper" rests on one row (Wang).
- Limits: say that the number of worlds was decided by time before scores were seen.

### Holds
- Stop at five worlds: rule written after timing world 920, seconds only; `seconds.txt` adds up to 18.6 minutes after 924. The page says eight were planned.
- All means and intervals recomputed from `final.jsonl`; 28 hashes; no source newer than the build; `check_claims.py` passes on a plain console; the four program outputs reproduce exactly; no local paths or names.
- Practices 1 to 7 solved; no leak found. Hand cases, lab states against own calculation.
- Papers read through a page reader (ar5iv): Chen, Tian, Wang (4 better, 2 level, 2 worse is the paper's own count), Triantafillou's ranks, Miranda, MetaOptNet. No sentence depends on Dhillon, Collins or Dumoulin.
- Borders: no contradiction with M1, M4, M13, M14 or the published transfer lesson.
- Layout at 390, 768, 1280 px with root 16 and 32 (768 at 32 included): no overflow, no label under a line, controls at most 269 px from what they change, no console errors; late fonts at 390 / 32 fine.

### Not checked
R2-D2 not opened again. Lab states at 390 px / root 32 only in part (the picture tool failed); reduced motion, screen reader. Decay of the corrections at a = .9 and 1 not searched. The new setting for 20 clients was tried only with eye .1 : 3. For finding 2 the setting (.03 : .3) was the one chosen for ten marks.

## Author's answer to round 1 (26 December 2026)

1. **Decay of the corrections.** Own dial (`own_decay` in `painter.train`), searched on tuning worlds in every cell: 20 clients decay 1, stop 1,000 (lists and scores: `research.md`, section 21); 200 clients 1 as before; a = .9 (used for a = 1) 10. Finals again: corrections .564 / .386 / .257 / .133 after 3 / 5 / 10 / 100 marks, practising .622 / .423 / .239 / .120. Difference at 5 marks -.036 [-.130, .057], at 10 +.018 [-.031, .068]. With all 1,500 steps the numbers of the review come out (.432; at 10 marks +.042 [.004, .081]); they are printed in a note with the remark on several comparisons. The page tells that the fault was found after the finals. Sections 1, 6, 8, the closing table, practice 6, Readiness, the drawing and the provenance are rewritten.
2. **One pull for everything.** New table in section 5 with transfer's own rule, practising with ten and with three marks, and ready products. The advice is withdrawn. The cause was tested: the same eye with the same habit but one pull in all directions goes from .343 to .972 after three marks (`runs/control.jsonl`). The products had the learned habit in that comparison; with one pull they leave 1.057. The page says so.
3. **Final answer** names the learned habit and the simple rival.
4. **Gloss** is measured in every eye (`runs/gloss.jsonl`); lost against kept; the two sentences are gone; step 6 changed.
5. **Triantafillou**: condition added, sentence softened.
6. **Minors.** Marks lab: frame widened, no cut (largest value 4.10, frame 4.3). Practising at decay .1 with 200 clients: .313 against .309. "Same ten" with 200 clients has its own setting (.259). "Much cheaper" is tied to the one study that timed both. Limits name the rule of the stop.

## Closure recheck, round 2 (26 December 2026, same reviewer): ACCEPT

All five blocking points and the minors of round 1 are closed.

1. **Stopping after 1,000 steps is fair.** The four stops were in the first plan (section 18) for both plans with 20 clients, and practising was scored at all of them in the same two tuning worlds: it chose 1,500 (.465; at the same rate and decay 1,000 steps .516, 500 steps .483). The rule, not the final scores, picks 1,000 for the corrections (.493, .497, .511). Section 21 gives 08:29 for the choice; the tuning file ends at 08:29:25 and the reruns at 08:33. `research.md` was edited later, so the file dates alone do not prove the order. The page's note separates the two stops and says that among so many comparisons the 10-mark interval is a hint.
2. **Knowing the five final worlds did not make the result.** I trained both plans on five worlds nobody had opened (925 to 929), settings unchanged. Corrections minus practising:

| Marks | 925 to 929, 1,000 steps | 925 to 929, 1,500 steps | all ten, 1,000 steps | all ten, 1,500 steps |
|---|---|---|---|---|
| 3 | -.060 [-.141, .022] | +.048 [-.075, .172] | -.059 [-.102, -.016] | +.016 [-.040, .072] |
| 5 | -.031 [-.156, .095] | +.071 [-.045, .187] | -.034 [-.094, .026] | +.040 [-.015, .095] |
| 10 | +.017 [-.058, .092] | +.097 [.003, .191] | +.018 [-.017, .052] | +.070 [.026, .114] |
| 30 | +.026 [-.012, .064] | +.068 [.005, .132] | +.026 [.006, .045] | +.048 [.018, .078] |

   At the page's setting the fresh worlds repeat its answer: nothing settled in five worlds. Ten worlds hint at corrections with 3 marks and practising with 30. With 200 clients the lead repeats: +.023 [.006, .041] on fresh worlds, +.029 [.012, .046] on the page, unchanged.
3. **Section 5.** All numbers agree with the runs. My own control kept the habit's average and gave it one pull whose size was tuned on world 902: .84 to 1.10 after three marks in the five worlds, against .33 to .36 with the full habit. So .97 is not the result of a badly chosen pull. The withdrawn advice is gone from sections 1, 2, 5, 8, the closing table and Readiness.
4. **Gloss** in five worlds agrees with my three; "lost most of it" and "kept it" are right; step 6 fits.
5. **Final answer, Triantafillou, minors**: done. Marks lab: largest line value 4.10, frame 4.3, nothing cut.
6. **Regressions: none.** 32 hashes match; no source of this lesson newer than the build; `results.py` repeats its saved output; `check_claims.py` passes on a plain console. 768 / 32, 390 / 16, 390 / 32 and 1280 / 16: no overflow, no label on a line, no console errors, all lab states of `check_page.mjs` clean; late fonts at 390 / 32 fine. At 768 / 32 the marks lab is 847 px from drawing to readout in a window of 844; every control is within 238 px of what it changes, so the rule holds.

**Optional:** say in the note of section 6 that practising was offered the same stops and took 1,500 steps. The page could also use the ten-world figures above.

**Not checked:** 768 / 16 and 1280 / 32 after the changes; reduced motion; screen reader.


## After round 2 (editor)

The limits now say that each way was offered the same four stops (150, 500, 1,000, 1,500) and chose its own on the tuning worlds: practising 1,500, the corrections and "same ten" with 20 contradicting clients 1,000. The other optional notes were left: the page reports five worlds, so its statement stands.
