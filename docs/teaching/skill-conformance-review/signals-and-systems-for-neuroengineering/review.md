# Signals and Systems for Neuroengineering: record

## Author record (27 December 2026, stage 2)

**Page:** `src/learn/data/topics/systems.jsx`. Nine numbered sections, "What held and what did not", the answer, a closing table, seven practice tasks with hints and solutions, further learning, references, readiness. Drawings and labs: `src/learn/components/lesson-labs/systems-reading-flow/` (six drawings: car, chain, frequency response, spike through the band, over-prediction, tiring synapse; three labs: convolution builder, band on a spike, how far one response carries). Page data: `src/learn/data/systems-results.js`, built by `make_results.py` from the JSON files in `public/learn-code/systems/`. Programs, outputs, finals and provenance: `public/learn-code/systems/`. Design, both design reviews, the frozen plan, the stage-2 changes: `research.md`, `design-review.md`. Checker: `check_claims.py` (writes nothing into the repository). Layout check: `check_page.mjs` (one size per call).

**Everything measured is a simulation. No recording is used, and the page makes no clinical, safety or patient claim.**

**The answer the page gives.** For a linear time-invariant system one response predicts all by convolution; the doubling, adding and delay tests say whether a system is one. A filter reshapes a spike (causal 300–6000 Hz band, second order: narrow trough keeps 0.717 of its depth, broad rebound 1.70 times its trough; filter-made deepest point in 6 of 27 settings; one-delay rule off by more than 50 µs in 22 of 27); forward-backward keeps the trough within 30 µs but moves up to 0.125 of the depth before the spike. The membrane fed by conductances is linear only near its operating point: the rest response over-predicts by ΔV/(ΔE − ΔV); the free driving-force rule is the best predictor at 200 and 500 Hz, the fitted kernel (told the input times) at 1000 Hz (not settled) and 1500 Hz (settled); the averaged response stays behind the rule within 1,200 test inputs. A tiring synapse is time-invariant but not additive; over-shoot 1 + φRτ_P.

**Lines:** E1a, E1c, E1d hold; E1b fails. S1–S6 hold. E3a holds; E3b fails. Both failures printed on the page.

**Checks run:** `python -B check_claims.py <page.txt>` (with `--e2` to rerun E2); `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px default font, all lab states (157 per size); `npm run check:content` passed. `npm run check:repository` stopped on another lesson's `public/learn-code/neurorepair/__pycache__`, not on this lesson's files.

**Open for the coordinator:** the signalling lesson's waveform window (research.md, stage 2); that row's printed "narrow (0.30 ms)" against its program's 0.330 ms (round 8).

## Closure (round 1, 27 December 2026)

**Verdict: BLOCKED. Four items must be fixed.** Everything else checked holds. Minors are listed below.

Checked against: the design review (round 8, ten changes), the re-check (round 15, two items), research.md (its responses and stage 2) and the brief's rules. Served from dist-review-systems on port 7725, build started 02:10:01. Every topic source is older than the build (newest: SysLabs.jsx at 02:00:57). Ledger proposal: all 22 raw-byte SHA-256 hashes recomputed and matching.

### Blocking
1. **The one-delay rule is computed wrongly at order 4.** Found in `e1_band.py` `measure()`. The rule converts the band with `signal.sos2tf` and calls `group_delay` on the transfer-function form. At 200 kHz, an order-4 band with a 150–500 Hz corner is numerically ill-conditioned in that form, so all nine order-4 values are wrong. Examples: −9.5 and −6.2 µs where the true values are 595 and 1513 µs, and 3.6 where the true value is 145. I checked this two ways, by summing the per-section group delays and by differentiating the sosfreqz phase; both agree, and they also match the stored order-1 and order-2 values exactly (script: scratchpad/closure/systems/gd.py). What this changes:
   - section 6 says "predicted shifts of −9 µs to +639 µs"; the true range is about 54 to 1513 µs;
   - E1a gives 22 of 27 on the page, in finals.txt, the answer, the closing table and Readiness; by my count it is 26 of 27 (the line still holds);
   - lab B's readout at order 4 prints the wrong values, including the malformed "+-9 µs" and "+-6 µs".
   **Fix:** compute the group delay per SOS section, or from the sosfreqz phase. Rerun E1 (0.4 s) and rebuild the results. Let check_claims.py recompute the group delay independently, and format negative values correctly in the lab.
2. **The opening's "once the cell is depolarized by 9 mV or more" is not measured.** The data have a settled lead for the fitted kernel only at 12.2 mV (1500 Hz). At 8.70 mV (1000 Hz) the kernel is ahead but not settled (interval −0.0004 to 0.0422). Nothing was measured between those two points. **Fix:** say it as measured. For example: "at 12 mV above rest (1500 Hz), settled; at 8.7 mV ahead but not settled".
3. **Round 15 item 2 is not fully met in the answer.** Answer point 2 gives the rule's errors only at 200 and 500 Hz and none of the fitted kernel's errors. **Fix:** give rule and kernel side by side at all four claimed rates, with settled or not settled for each: 0.025/0.064 and 0.050/0.064 settled; 0.088/0.056 not settled; 0.122/0.050 settled.
4. **Section 6 ends with "Which filter, and which side of the spike a detector reads, changes the bias by more than the corner did."** No measurement supports this, and it is unclear what "the corner did" refers to. The causal largest-deflection reading moves the bias from 29.9 % to 2.4 %, which is less than the band's own effect. **Fix:** remove the sentence, or replace it with the measured numbers: 29.9 % with zero phase, 48.7 % causal reading the trough, 2.4 % causal reading the largest deflection.

### Verified as required (the points the coordinator asked to test hard)
- **Section 8 is correct.** The delay test gap is 1.1e-16 mV, so time-invariance holds. Sum ÷ joint is 1.456, 1.663 and 1.755 for the tiring synapse and exactly 1.000 for the static one. Paired-spike shares match 1 − φe^(−Δ/τ_P) to 1e-12. The time-varying case is described in words only.
- **The baseline fix is in place.** `windows()` subtracts the mean of the 5 ms before each test input. The estimator check on the current-driven membrane gives errors of 0.237, 0.111, 0.045 and 0.022 mV, so error × √N falls from 2.05 to 1.49 (S4 ratio 1.37).
- **The reversal is stated with its limit.** The rule is ahead within 1,200 test inputs at every claimed rate. At 4,800 it is ahead at 200, 500 and 1000 Hz and behind at 1500 Hz (0.052 against 0.122, one draw). The page says the conclusion turned twice while the experiment was built.
- **Settled and not settled are right** at 200 and 500 Hz (settled), 1000 Hz (not settled) and 1500 Hz (settled), recomputed from the per-seed differences. Section 7's table gives every claimed rate.
- **Both failed lines are printed where they belong.** E1b fails at 25 µs against 20 and is printed in section 6. E3b fails at 3.82 % and is printed in section 8, with its explanations labelled "tested afterwards, not planned".
- **The cut waveform.** The signalling copy stops at +1.4 ms with the tail still at 0.261 of the depth; I recomputed this from the formula. The full window leads, and the cut copy's numbers stand beside it (1.52 ms, 0.199, 8 of 27).
- **No claim against the published Signalling lesson** beyond what is measured. It prints 0.33 ms and says nothing about that page.
- **The car mapping.** The figure caption maps the car's swing below rest onto the band, not the membrane. Sections 1 and 4 carry the washboard sentences.
- **Claims stay below 15 mV.** The 2000 and 3000 Hz points are drawn hollow and labelled "spikes blocked".
- **Symbols** are g_e (nS), g_L, E_e, ΔE = 65 mV, and f_c as the −3 dB corner of a first-order stage; orders are stated.
- **All programs reproduce their stored outputs byte for byte**, including e2_membrane.py (check_claims.py --e2: 0 faults). check_claims.py on the built page's text: 0 faults.
- **No practice answer leaks.** Searched the body, the lab readouts of all 157 states, the screen-reader labels and the program files. Practice answers recomputed: P1 [3, 2, 7, 4, 2]; P2 6.37 Hz and 0.126; P5 0.564; P7 5.
- **Layout:** check_page at 390/32, 768/32 and 1280/32, 157 lab states each: no faults, no overflow, no console errors, control gaps within the rule. Looked at the drawings at 390/32 and 1280/16; the smallest label is 14.8 px at 390. The CSS braces balance.
- **Process words:** none in the page or the programs.

### Checked afterwards, not blocking
The fitted kernel, the averaged response and twin runs are all scored with the test run's own mean voltage (`V.mean()`); the rule and the rest response are not. I rescored the kernel using its own fitting run's mean (scratchpad/closure/systems/fair.py). The results barely move: 0.066, 0.061, 0.057 and 0.050. At 1000 Hz the interval becomes +0.0005 to +0.0418, which is marginal. The page should still say what these arms are told (minor 1).

### Minor
1. State that the measured arms and the limits are scored around the test run's own mean voltage, and that this was checked for the kernel.
2. "At the six rates it differed by at most 0.14 points" includes the spike-blocked rates (0.14 comes from 3000 Hz; over the claimed rates it is 0.05). finals.txt prints this S1 under the heading "claimed rates".
3. Section 7 says the blocked membrane "is shown only once", but it also appears in the over-prediction figure and at lab C's 2000 Hz. Lab C's readout should use the words "spikes blocked".
4. E3b's follow-up runs covered only 5, 10 and 50 Hz, and the page gives only the combined result. Give both numbers: 100 trains alone still reach +1.01 %; leaving out the first second brings every gap within 0.23 %. Name the rates.
5. "About 0.03 mV" for the baseline shift is an estimate (4/s × about 10 mV·ms ≈ 0.04 at rest). Mark it as an estimate. Also give the faulty version's numbers, per the brief's rule on saying what the first version showed.
6. The closing table is titled "Five ways" but has seven rows. Its "averaged response: enough with 4,800 at 1500 Hz" row should add that the kernel stays ahead there (0.050).
7. Answer point 1 repeats itself: "for the broad waveform, made the broad waveform's rebound".
8. Lab C's readout prints the driving-force rule twice when that arm is selected.
9. data-provenance.md lists the waveform as "copied unchanged" and leaves out the full-window change from "Changed after a first run".
10. E_L is used in ΔE = E_e − E_L but never named as the resting value. g_L has no unit.

Evidence: scratchpad/closure/systems/ (o, o768, o1280: check_page outputs; s390, l, l16: pictures; gd.py; fair.py; e2rerun.log).

## Corrections (author, after closure round 1)

**B1.** `e1_band.py` now sums the group delay over the second-order sections. E1 was rerun in 0.4 s. The one-delay rule now predicts +53 to +1513 µs, and E1a counts 26 of 27; the page reads both from the data. check_claims.py recomputes the delay independently from the sosfreqz phase slope (all 27 within 0.5 µs) and checks the count of 26. Lab B now formats negative values with a true minus.

**B2.** The opening now says the fitted kernel is "clearly" ahead at 12 mV above rest, ahead by a margin that "only just clears the noise" at 9 mV, and that nothing was simulated between those two points.

**B3.** Answer point 2 gives the rule against the kernel at all four claimed rates, with a verdict computed from each interval ("only just" when its near end lies within 0.005 of zero): 0.025/0.066, rule ahead, settled; 0.050/0.061, rule ahead, settled but only just (interval ends at −0.0025); 0.088/0.057, kernel ahead, settled but only just; 0.122/0.050, kernel ahead, settled.

**B4.** The sentence is replaced by the measured values: 29.9 % forward-backward, 48.7 % causal reading the trough, 2.4 % causal reading the largest deflection.

**Fairness ruling.** `e2_membrane.py` now scores the fitted kernel around its fitting run's mean voltage and input. The averaged response is scored around the voltage just before its test inputs and its runs' input rate, and the twin runs around their own runs. The first scoring is kept as `own_mean` and printed once on the page, which also says the scoring was changed after an independent check found the asymmetry.
- E2 rerun: 221 s of processor time.
- Kernel trace error: 0.066, 0.061, 0.057 and 0.050.
- At 1000 Hz the difference is now settled, but only just (+0.0005 to +0.0418); under the first scoring it was not settled (−0.0004 to +0.0422).
- All E2 lines hold as before.
- In all, the finals have now used about 7.6 processor minutes of the 8, including this rerun as directed.

**Minors**
- m1: a paragraph on how each arm is scored, with the first scoring beside it.
- m2: the S1 gap is given over the claimed rates (0.05 points), with the value at all six rates beside it.
- m3: the page says where the spike-blocked membrane appears; lab C's readout says "spikes blocked".
- m4: the E3b follow-ups name 5, 10 and 50 Hz and give both numbers (100 trains alone up to 1.01 %; leaving out the first second, within 0.23 %).
- m5: the baseline shift is marked as our estimate, and the faulty average's 0.267 (pilot_s8d.out) is printed beside the repaired 0.129.
- m6: the table is titled "Seven ways", and its averaged-response row adds the kernel's 0.050.
- m7: the repeated wording in answer point 1 is fixed.
- m8: lab C no longer repeats the selected arm.
- m9: data-provenance.md lists the window, the delay and the scoring changes.
- m10: E_L is named as the resting potential, and g_L carries its unit (nS).

## Closure recheck (round 2, 27 December 2026)

**Verdict: ACCEPT.** All four blocking items and all ten minors from round 1 are closed. I found no regression. Build started 03:02:49; every topic source is older. All 22 ledger hashes were recomputed and match.

**Blocking items from round 1**
- **B1, the one-delay rule:** closed. The group delay is now summed over the filter sections. My own phase-based check (gd.py) gives the same values: +53 to +1513 µs, off by more than 50 µs in 26 of 27 settings. The page, the closing table, Readiness and finals all read 26. Lab B's readouts are correct in all 27 states and no longer print "+-".
- **B2, the opening:** closed. It now says the kernel is clearly ahead at 12 mV, only just at 9 mV, and that nothing was simulated in between.
- **B3, the answer:** closed. Point 2 gives the rule against the kernel at all four claimed rates, each with its verdict.
- **B4, the unsupported sentence:** closed. It is replaced by the measured numbers (29.9 %, 48.7 %, 2.4 %).

**Fairness ruling:** done. The first scoring is printed once (0.064, 0.064, 0.056, 0.050; not settled at 1000 Hz), and the page says it was changed after an independent check. The new kernel numbers (0.066, 0.061, 0.057, 0.050; 1000 Hz +0.0005 to +0.0418) match my own rescoring. All E2 lines still hold. The averaged response is rescored and still behind the rule within 1,200 test inputs; at 4,800 it is ahead only at 1500 Hz (0.053).

**"Settled, but only just":** the wording is fair. It never over-states.
- At 1000 Hz (+0.0005, about p = .045, and the verdict depends on the scoring) it is the right word.
- At 500 Hz (−0.0025, about p = .015) it is conservative and cuts against the rule's own win.
- The threshold is not stated on the page, though. The 0.005 rule lives only in the code (systems.jsx, `verdict`) and was chosen after the results (minor r1).

**Checks run:**
- check_claims.py on the new page text: 0 faults, including its new independent group-delay check and the count of 26.
- check_page at 390/32 and 1280/32, 157 lab states each: no faults, no overflow, no console errors.
- No practice answer leaks.

**Minors, not blocking**
- r1. Give the "only just" rule on the page in one clause ("the interval's near end lies within 0.005 of zero"), marked as worded after the results.
- r2. Section 6 now prints the three tissue-loss numbers twice in a row: the old sentence plus the new "So the same 300 Hz corner gives …". Drop one.
- r3. The S1 sentence reads "at the six rates it differed … by at most 0.05 percentage points over the four claimed rates (0.14 at all six …)". Drop "at the six rates".

Evidence: scratchpad/closure/systems/r2, r2b, gd.py.

**After closure recheck round 2 (accepted):**
- r1: section 7 states the "only just" rule in one clause (the near end of the interval lies within 0.005 of zero), marked as a wording chosen after the results.
- r2: section 6's repeated listing of the three tissue-loss numbers is dropped; the first statement stays.
- r3: "at the six rates" is dropped from the S1 sentence.
Nothing else changed.
